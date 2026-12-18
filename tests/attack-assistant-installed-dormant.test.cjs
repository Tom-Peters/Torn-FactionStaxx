'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {readReadableBundle}=require('../development/readable-bundle.cjs');
const {renderAttackInstalled}=require('../development/sync-feature-sources.cjs');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
test('installed Attack Assistant source exactly matches the reviewed components and is catalogued without capability grants',()=>{
 const installed=readReadableBundle();
 for(const [file,source] of Object.entries(renderAttackInstalled(read))){
  assert.equal(read(file),source);
  const name=path.basename(file,'.js').toUpperCase();
  assert.equal(installed.split('// BEGIN ATTACK ASSISTANT '+name+'\n'+source.slice(0,-1)+'\n// END ATTACK ASSISTANT '+name).length,2);
 }
 assert.equal((installed.match(/function createResourceScope\(/g)||[]).length,1);
 assert.ok(read('src/features/attack-assistant/transport.js').includes('const shared=fsCreateSharedModuleFactories();'));
 const match=installed.match(/^const fsModuleCatalog=(.*);$/m);assert.ok(match);
 const manifest=JSON.parse(match[1]).modules.find(m=>m.id==='feature.attack-assistant');
 assert.ok(manifest);assert.equal(manifest.stage,'source-only');assert.deepEqual(manifest.capabilities,[]);assert.deepEqual(manifest.extensions,[]);
 for(const name of ['fsAttackRuntimeShellTick','fsAttackRuntimeNativeRefresh','fsAttackTransportTransition','fsAttackTransportDispatch'])assert.ok(installed.includes(name+'('));
 assert.equal((installed.match(/void fsAttackRuntimeShellTick\(\)/g)||[]).length,1);
 assert.equal((installed.match(/fsAttackRuntimeNativeRefresh\(\);/g)||[]).length,1);
});
test('executing installed module definitions does not construct an owner, register timers or dispatch requests',async()=>{
 const src=Object.values(renderAttackInstalled(read)).join('\n');
 let calls=0;const fail=()=>{calls++;throw Error('dormant owner must not activate');};
 const api=vm.runInNewContext(src+'\n({owner:fsAttackRuntimeOwner,transport:fsAttackTransportOwner,tick:fsAttackRuntimeShellTick,refresh:fsAttackRuntimeNativeRefresh,capture:fsAttackCaptureNativeEvidence,transition:fsAttackTransportTransition})',{setTimeout:fail,setInterval:fail,fetch:fail,fsCreateSharedModuleFactories:fail});
 assert.equal(api.owner(),null);assert.equal(api.transport(),null);assert.equal(await api.tick(),false);assert.equal(api.refresh(),false);assert.equal(api.capture(),null);api.transition();assert.equal(calls,0);
});
test('existing request scheduler delegates exactly once and preserves success and rejection while dormant',async()=>{
 const sent=[],response={ok:true,data:{id:3}},original=Error('offline');
 let rejected=false;
 const api=vm.runInNewContext(read('src/features/attack-assistant/transport.js')+'\n'+read('src/core/api/worker-scheduler.js')+'\n({request:v3Request,reads:()=>backgroundWorkerReads})',{
  V3:'https://fixture.invalid/',warWorkspaceActive:()=>true,fsModulePilotTransportBegin:()=>null,fsModulePilotTransportComplete(){},fsModulePilotTransportFail(){},
  fsDeveloperBegin:()=>null,fsDeveloperComplete(){},fsDeveloperFail(){},
  session:{token:'fixture'},verified:{},workerHttp:async(...args)=>{sent.push(args);if(rejected)throw original;return response}
 });
 assert.equal(await api.request('reports','GET','fixture'),response.data);assert.equal(api.reads(),0);assert.equal(sent.length,1);
 rejected=true;await assert.rejects(api.request('reports','GET','fixture'),e=>e===original);assert.equal(api.reads(),0);assert.equal(sent.length,2);
});
test('native energy hook records only an actual visible read with the original reading time',()=>{
 const body=read('src/features/war/native-energy.js'),start=body.indexOf('function fsWarEnergy('),end=body.indexOf('function fsNativeEnergyMutation(',start);
 let native={current:125,maximum:150},captures=0,records=[];const ticket={};
 const fn=vm.runInNewContext(body.slice(start,end)+'\nfsWarEnergy',{verified:{id:1,permissions:['personal']},identity:{id:1},document:{},Date:{now:()=>20000},fsAttackCaptureNativeEvidence:()=>{captures++;return ticket},fsReadNativeEnergy:()=>native,fsAttackRecordNativeEvidence:(...a)=>records.push(a),warStackSummary:()=>({energy:75}),freshWarResources:()=>({})});
 assert.equal(fn(10000),125);assert.equal(captures,1);assert.equal(records.length,1);assert.equal(records[0][1],ticket);assert.equal(records[0][2].at,20000);
 native=null;assert.equal(fn(10000),75);assert.equal(captures,2);assert.equal(records.length,1);
});

test('assembled account adapters resolve boot-local authority, not nonexistent global session variables',()=>{
 const source=readReadableBundle(), boot=source.indexOf('function boot(){');
 assert.ok(boot>0);
 const regions=['OWNER','TRANSPORT'].map(name=>{
  const start=source.indexOf('// BEGIN ATTACK ASSISTANT '+name+'\n');
  const end=source.indexOf('\n// END ATTACK ASSISTANT '+name,start);
  assert.ok(start>=0&&end>start);
  return {start,body:source.slice(start,end)};
 });
 // Preserve the actual bundle's lexical placement, but isolate unrelated DOM
 // and API startup. No global identity, verified, session or consent stubs.
 const external=regions.filter(r=>r.start<boot).map(r=>r.body).join('\n');
 const internal=regions.filter(r=>r.start>boot).map(r=>r.body).join('\n');
 const scope=vm.runInNewContext(external+'\nfunction boot(){\n'+internal+`\n
  let identity={id:123,member:true},verified={id:123,permissions:['personal','status_bar','war']};
  let session={id:123,token:'a'.repeat(64),expires:Date.now()+60000},connectionEpoch=7,connecting=false;
  const consentFor=id=>id===123;
  return fsAttackReadAccountAuthority();
 }\nboot();`,{location:{href:'https://fixture.invalid/torn'},document:{hidden:false}});
 assert.equal(scope.identity.id,123);assert.equal(scope.verified.id,123);assert.equal(scope.session.id,123);
 assert.equal(scope.connectionEpoch,7);assert.equal(scope.foreground,true);assert.equal(scope.connectionConsent,true);
 assert.equal(scope.pageToken,'1');
 assert.ok(regions.every(r=>r.start>boot),'Both account-bound adapters must live inside boot');
});
