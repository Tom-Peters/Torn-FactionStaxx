'use strict';
const {readReadableBundle,readableBundlePath}=require('./readable-bundle.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {renderRegisteredPilotFactories,prepareRegisteredPilot}=require('./registered-pilot-runtime.cjs');
const {catalog,discover,CORE_CONTRACT}=require('./module-registry.cjs');
const {regions}=require('./sync-feature-sources.cjs');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const bundle=readReadableBundle(),original=catalog(root,regions,readableBundlePath()),rawManifests=discover(root);
const candidate=()=>prepareRegisteredPilot({read,bundle,manifests:rawManifests,appVersion:original.appVersion,coreContract:CORE_CONTRACT});
test('installed registration is deterministic and matches canonical sources and manifest',()=>{
 const a=candidate(),b=candidate();
 assert.equal(a.candidate,b.candidate);
 assert.equal(a.candidate,bundle);
 assert.equal(a.core,read('src/core/registry/integration-runtime.js'));
 assert.equal(a.settings,read('src/features/settings/module-pilot-runtime.js'));
 assert.equal(a.report.sourceCount,original.sourceCount);
 assert.deepEqual(a.settingsManifest.required,[{id:'core.registry',version:'0.1.0'}]);
 assert.equal((a.candidate.match(/function createPreferencePilotScope\(/g)||[]).length,1);
 assert.equal((a.candidate.match(/function fsCreateSharedModuleFactories\(/g)||[]).length,1);
 assert.equal((a.candidate.match(/function fsModulePilotApprovedPlayer\(\)\{return null;\}/g)||[]).length,1);
 assert.equal(readReadableBundle(),bundle);
 assert.equal(a.report.appVersion,original.appVersion);
 assert.throws(()=>prepareRegisteredPilot({read,bundle:bundle.replace('function fsModulePilotApprovedPlayer(){return null;}','function fsModulePilotApprovedPlayer(){return 123;}'),manifests:rawManifests,appVersion:original.appVersion,coreContract:CORE_CONTRACT}),/Disabled production pilot gate/);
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
 const manifests=rawManifests.map(m=>m.id==='feature.settings'?{...m,required:[{id:'core.registry',version:'9.9.9'}]}:m);
 assert.throws(()=>prepareRegisteredPilot({read,bundle,manifests,appVersion:original.appVersion,coreContract:CORE_CONTRACT}),/Unexpected manifest state/);
});

// Exercise the existing legacy integration and Settings entrypoints against
// the proposed shared factory, rather than accepting syntax alone.
test('candidate preserves legacy preference load, edit, gym binding and revocation',async()=>{
 const {core,settings}=renderRegisteredPilotFactories(read);
 let bound=null,calls=[],record={userId:'123',version:1,revision:0,values:{}};
 const state={pilotEnabled:true,pilotPlayerId:123,identity:{id:123,member:true},verified:{id:123,permissions:['personal','status_bar']},session:{id:123,token:'a'.repeat(64),expires:2000},connectionConsent:true,preferenceConsent:true,connectionEpoch:1,consentEpoch:1};
 const make=vm.runInNewContext(core+'\n'+settings+'\nfsCreateModulePreferencePilot',{fsBindGymSummaryPreference:reader=>{bound=reader;return ()=>{bound=null;};}});
 const pilot=make({readState:()=>state,now:()=>1000,request:async(route,method,auth,body)=>{
  assert.equal(route,'module-preferences');calls.push(method);
  if(method==='PUT')record={...record,revision:record.revision+1,values:{...record.values,...body.patch}};
  return structuredClone(record);
 }});
 assert.deepEqual(calls,[]);const release=pilot.bindGymSummary();
 assert.equal(bound(),null);assert.equal((await pilot.controller.load()).status,'READY');assert.equal(bound(),true);
 assert.equal((await pilot.controller.change('training.gym-summary',false)).status,'SAVED');assert.equal(bound(),false);
 state.preferenceConsent=false;state.consentEpoch++;
 assert.equal(bound(),null);release();assert.equal(bound,null);assert.deepEqual(calls,['GET','GET','PUT']);
});
test('candidate preserves legacy contextual navigation and teardown',async()=>{
 const {core}=renderRegisteredPilotFactories(read);
 const window=new EventTarget(),document=new EventTarget(),timers=new Map(),events=[];
 let next=0,admitted=false;
 window.location={href:'https://www.torn.com/gym.php'};
 window.setInterval=fn=>{timers.set(++next,fn);return next;};window.clearInterval=id=>timers.delete(id);
 document.hidden=false;document.hasFocus=()=>true;
 const create=vm.runInNewContext(core+'\nfsCreateBrowserActivationBoundary',{URL,AbortController});
 const boundary=create({platform:{window,document},admitted:()=>admitted,
  adapters:[{id:'gym',required:[],initialize(){events.push('init');},activate(scope){events.push('start');scope.own(()=>events.push('stop'));}}],
  readPlan:()=>({mounts:[{id:'gym',contexts:['gym'],requires:[],permitted:true,available:true,enabled:true}],services:[]})});
 assert.equal((await boundary.start()).status,'UNAVAILABLE');assert.equal(timers.size,0);
 admitted=true;assert.equal((await boundary.start()).status,'APPLIED');assert.deepEqual(events,['init','start']);assert.equal(timers.size,1);
 window.location.href='https://www.torn.com/item.php';window.dispatchEvent(new Event('popstate'));
 await new Promise(resolve=>setImmediate(resolve));assert.deepEqual(events,['init','start','stop']);
 assert.equal((await boundary.close()).status,'CLOSED');assert.equal(timers.size,0);
});
