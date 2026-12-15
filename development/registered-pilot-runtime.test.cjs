'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {renderRegisteredPilotFactories,prepareRegisteredPilot}=require('./registered-pilot-runtime.cjs');
const {catalog,CORE_CONTRACT}=require('./module-registry.cjs');
const {regions}=require('./sync-feature-sources.cjs');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const bundle=read('FactionStaxx.user.js'),original=catalog(root,regions);
const candidate=()=>prepareRegisteredPilot({read,bundle,manifests:original.modules,appVersion:original.appVersion,coreContract:CORE_CONTRACT});
test('candidate registers a single shared factory and explicit Settings dependency without changing the installed source',()=>{
 const a=candidate(),b=candidate();
 assert.equal(a.candidate,b.candidate);
 assert.equal(a.report.sourceCount,original.sourceCount);
 assert.deepEqual(a.settingsManifest.required,[{id:'core.registry',version:'0.1.0'}]);
 assert.equal((a.candidate.match(/function createPreferencePilotScope\(/g)||[]).length,1);
 assert.equal((a.candidate.match(/function fsCreateSharedModuleFactories\(/g)||[]).length,1);
 assert.equal((a.candidate.match(/function fsModulePilotApprovedPlayer\(\)\{return null;\}/g)||[]).length,1);
 assert.equal(read('FactionStaxx.user.js'),bundle);
 assert.equal(a.report.appVersion,original.appVersion);
 assert.throws(()=>prepareRegisteredPilot({read,bundle:bundle.replace('function fsModulePilotApprovedPlayer(){return null;}','function fsModulePilotApprovedPlayer(){return 123;}'),manifests:original.modules,appVersion:original.appVersion,coreContract:CORE_CONTRACT}),/Disabled production pilot gate/);
});
test('candidate legacy wrappers and coordinated factory are dormant and retain existing entrypoints',()=>{
 const {core,settings}=renderRegisteredPilotFactories(read);
 let calls=0;const unexpected=()=>{calls++;throw Error('Unexpected work');};
 const factory=vm.runInNewContext(core+'\n'+settings+'\n({shared:fsCreateSharedModuleFactories,legacy:fsCreateModulePreferencePilot,context:fsCreateIntegrationFactories})',{URL,AbortController,fsBindGymSummaryPreference:unexpected});
 const deps={readState:unexpected,request:unexpected,now:()=>1000,elapsedNow:()=>1000,setTimer:unexpected,clearTimer:unexpected,platform:{},resolveHost:unexpected,isGymForeground:unexpected,readSummary:unexpected,subscribeSummary:unexpected};
 assert.equal(typeof factory.context().createBoundary,'function');
 assert.equal(typeof factory.legacy(deps).mount,'function');
 const coordinated=factory.shared().createCoordinated(deps);
 assert.ok(coordinated.lifecycle);assert.ok(coordinated.integration);assert.equal(calls,0);
});
test('candidate fails closed on generated source drift or conflicting manifest dependency',()=>{
 assert.throws(()=>renderRegisteredPilotFactories(p=>p==='development/coordinated-pilot-runtime.js'?read(p)+' ':read(p)),/parity required/);
 const manifests=original.modules.map(m=>m.id==='feature.settings'?{...m,required:[{id:'core.registry',version:'0.1.0'}]}:m);
 assert.throws(()=>prepareRegisteredPilot({read,bundle,manifests,appVersion:original.appVersion,coreContract:CORE_CONTRACT}),/Unexpected manifest state/);
});
