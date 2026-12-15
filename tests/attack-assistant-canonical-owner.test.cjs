'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {renderAttackOwner}=require('../development/attack-assistant/render-owner.cjs');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
test('canonical runtime owner uses the shared factories and matches the draft',()=>{
 const source=renderAttackOwner(read),installed=read('FactionStaxx.user.js');
 assert.equal(source,read('src/features/attack-assistant/owner.js'));
 assert.ok(installed.includes('// BEGIN ATTACK ASSISTANT OWNER\n'+source.slice(0,-1)+'\n// END ATTACK ASSISTANT OWNER'));
 assert.equal((installed.match(/void fsAttackRuntimeShellTick\(\)/g)||[]).length,1);
 assert.equal((installed.match(/fsAttackRuntimeNativeRefresh\(\);/g)||[]).length,1);
 const shared=vm.runInNewContext(read('src/core/registry/integration-runtime.js')+'\nfsCreateSharedModuleFactories();',{});
 assert.equal(typeof shared.createActivationExecutor,'function');assert.equal(typeof shared.createContextActivationCoordinator,'function');
});
test('disabled owner does not construct shared factories or callbacks',async()=>{
 const api=vm.runInNewContext(renderAttackOwner(read)+'\n({owner:fsAttackRuntimeOwner,tick:fsAttackRuntimeShellTick,refresh:fsAttackRuntimeNativeRefresh})',{fsCreateSharedModuleFactories:()=>{throw Error('Unexpected construction')}});
 assert.equal(api.owner(),null);assert.equal(await api.tick(),false);assert.equal(api.refresh(),false);
});
test('enabled fixture dispatches existing callbacks without a second timer',async()=>{
 const source=renderAttackOwner(read).replace('function fsAttackRuntimeOwner(){return null;}','function fsAttackRuntimeOwner(){return fixtureOwner;}');
 let ticks=0,refreshes=0;const api=vm.runInNewContext(source+'\n({tick:fsAttackRuntimeShellTick,refresh:fsAttackRuntimeNativeRefresh})',{fixtureOwner:{tick:async()=>{ticks++;return true},nativeRefresh:()=>{refreshes++;return true}}});
 assert.equal(await api.tick(),true);assert.equal(api.refresh(),true);assert.equal(ticks,1);assert.equal(refreshes,1);
});

test('generated owner and transport retire an admitted generation with an outstanding explicit load',async()=>{
 const api=vm.runInNewContext(
  read('src/core/registry/integration-runtime.js')+'\n'+
  read('src/features/attack-assistant/transport.js')+'\n'+
  read('src/features/attack-assistant/owner.js')+'\n'+
  '({createTransport:fsCreateAttackTransportLifecycle,createOwner:fsCreateAttackRuntimeOwner})',
  {AbortController}
 );
 const now=200000000,token='a'.repeat(64);
 const state={identity:{id:1,member:true},verified:{id:1,permissions:['personal','status_bar','war']},session:{id:1,token,expires:now+120000},connectionConsent:true,featureConsent:true,attackDeveloperOptIn:true,connectionEpoch:1,consentEpoch:1};
 const transport=api.createTransport({readState:()=>state,now:()=>now,elapsedNow:()=>100,setTimer:()=>1,clearTimer:()=>{}});
 const counts={created:0,disposed:0,mounted:0,removed:0,pulses:0,refreshes:0,loads:0};
 let resolveLoad;
 const manager={snapshot:()=>({contexts:['status-bar'],foreground:true}),subscribe:()=>()=>{}};
 const factories={
  createRuntime(){counts.created++;return {dispose(){counts.disposed++},load(){counts.loads++;return new Promise(resolve=>{resolveLoad=resolve})}}},
  createAttackBrowserCandidate({isAdmitted}){
   const adapter={id:'feature.attack-assistant',required:[],initialize(){},activate(scope){counts.mounted++;scope.own(()=>counts.removed++)}};
   return {adapter,contextManager:manager,readPlan:()=>({mounts:[{id:adapter.id,contexts:['status-bar'],requires:[],permitted:isAdmitted(),enabled:true,available:true}],services:[]}),onShellTick:async()=>{counts.pulses++;return true},onNativeRefresh(){counts.refreshes++;return true}};
  }
 };
 const owner=api.createOwner({transport,factories,manager,request:()=>{throw Error('Unexpected request')},clock:()=>now});
 assert.equal(await owner.tick(),false);assert.equal(counts.created,0);
 assert.equal(transport.completeDispatch(transport.beginDispatch('me','GET',token),{id:1,permissions:state.verified.permissions,attackAssistantPilot:{version:1,enabled:true,audience:'developer',playerId:1,modules:['feature.attack-assistant']}}),true);
 assert.equal(await owner.tick(),true);assert.equal(await owner.tick(),true);
 assert.equal(counts.mounted,1);assert.equal(counts.loads,0);assert.equal(counts.pulses,2);
 assert.equal(owner.nativeRefresh(),true);assert.equal(counts.refreshes,1);
 const pending=owner.load('preferences');assert.equal(counts.loads,1);
 state.featureConsent=false;
 assert.equal(owner.nativeRefresh(),false);assert.equal(await owner.tick(),false);
 await transport.whenSettled();
 assert.equal(counts.removed,1);assert.equal(counts.disposed,1);
 resolveLoad(true);assert.equal(await pending,false);
 assert.equal(counts.refreshes,1);assert.equal(counts.pulses,2);
 assert.equal(await owner.close(),true);
});
