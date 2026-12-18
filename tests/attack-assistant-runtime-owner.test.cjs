'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createAttackRuntimeOwner}=require('../development/attack-assistant/runtime-owner.cjs');
const {createAttackTransportLifecycle}=require('../development/attack-assistant/transport-lifecycle.cjs');
function fixture(){
 const now=200000000,token='a'.repeat(64),state={identity:{id:1,member:true},verified:{id:1,permissions:['personal','status_bar','war']},session:{id:1,token,expires:now+120000},connectionConsent:true,featureConsent:true,attackDeveloperOptIn:true,connectionEpoch:1,consentEpoch:1};
 const transport=createAttackTransportLifecycle({readState:()=>state,now:()=>now,elapsedNow:()=>100,setTimer:()=>1,clearTimer:()=>{}});
 const grant=()=>transport.completeDispatch(transport.beginDispatch('me','GET',token),{id:1,permissions:state.verified.permissions,attackAssistantPilot:{version:1,enabled:true,audience:'developer',playerId:1,modules:['feature.attack-assistant']}});
 let created=0,disposed=0,mounted=0,removed=0,pulses=0,refreshes=0,loads=0,enabled=false;
 const manager={snapshot:()=>({contexts:['status-bar'],foreground:true}),subscribe:()=>()=>{}};
 const factories={createRuntime(){created++;return {dispose(){disposed++},snapshot(){return {actorId:1,epoch:'1',diagnostics:{actorId:1,epoch:'1',at:now,sources:{preferences:{status:enabled?'ready':'not-loaded',ageMs:0,secret:'fixture-secret'},unknown:{status:'ready'}}}}},async load(){loads++;enabled=true;return true}}},createAttackBrowserCandidate({isAdmitted}){const adapter={id:'feature.attack-assistant',required:[],initialize(){},activate(scope){mounted++;scope.own(()=>removed++)}};return {adapter,contextManager:manager,readPlan:()=>({mounts:[{id:adapter.id,contexts:['status-bar'],requires:[],permitted:isAdmitted(),enabled,available:true}],services:[]}),onShellTick:async()=>{if(enabled)pulses++;return enabled},onNativeRefresh(){refreshes++;return true}}}};
 const owner=createAttackRuntimeOwner({transport,factories,manager,request:()=>{throw Error('Unexpected request')}});
 return {owner,transport,grant,state,counts:()=>({created,disposed,mounted,removed,pulses,refreshes,loads})};
}
test('no grant means no runtime, request or native callback',async()=>{const f=fixture();assert.equal(await f.owner.tick(),false);assert.equal(await f.owner.load('preferences'),false);assert.equal(f.owner.nativeRefresh(),false);assert.equal(f.counts().created,0)});
test('admitted ticks never load records automatically',async()=>{const f=fixture();assert.equal(f.grant(),true);assert.equal(await f.owner.tick(),false);assert.equal(f.counts().created,1);assert.equal(f.counts().loads,0);assert.equal(f.counts().mounted,0);await f.owner.close()});
test('explicit scheduler load enables shared coordinator and shell ticks',async()=>{const f=fixture();f.grant();assert.equal(await f.owner.load('preferences'),true);assert.equal(await f.owner.tick(),true);assert.equal(await f.owner.tick(),true);assert.equal(f.counts().mounted,1);assert.equal(f.counts().pulses,2);assert.equal(f.owner.nativeRefresh(),true);await f.owner.close();assert.equal(f.counts().removed,1);assert.equal(f.counts().disposed,1)});
test('permission withdrawal synchronously denies callbacks and retires runtime',async()=>{const f=fixture();f.grant();await f.owner.load('preferences');await f.owner.tick();f.state.featureConsent=false;assert.equal(f.owner.nativeRefresh(),false);assert.equal(await f.owner.tick(),false);await f.transport.whenSettled();assert.equal(f.counts().removed,1);assert.equal(f.counts().disposed,1)});
test('replacement generation never reuses previous runtime',async()=>{const f=fixture();f.grant();await f.owner.load('preferences');await f.owner.tick();f.owner.transition();await f.transport.whenSettled();assert.equal(f.grant(),true);await f.owner.tick();assert.equal(f.counts().created,2);assert.equal(f.counts().disposed,1);await f.owner.close()});

test('diagnostic reads never initialise or fetch and retire with authority',async()=>{
 const f=fixture();assert.equal(f.owner.diagnosticSnapshot(),null);assert.equal(f.counts().created,0);
 f.grant();assert.equal(f.owner.diagnosticSnapshot(),null);assert.equal(f.counts().created,0);
 await f.owner.load('preferences');const d=f.owner.diagnosticSnapshot();
 assert.deepEqual(d.sources,{preferences:{status:'ready',ageMs:0,retained:false}});
 assert.equal(f.counts().loads,1);assert.equal(JSON.stringify(d).includes('fixture-secret'),false);
 f.state.featureConsent=false;assert.equal(f.owner.diagnosticSnapshot(),null);
 await f.transport.whenSettled();await f.owner.close();
});

test('installed owner uses one bridge, real runtime scheduler and exclusive leadership projection',async()=>{
 const {createAttackRuntimeServices}=require('../development/attack-assistant/runtime-services.cjs');
 const {createWarPolicyBridge}=require('../development/attack-assistant/war-policy-bridge.cjs');
 const now=200000000,token='a'.repeat(64);
 const state={identity:{id:1,member:true},verified:{id:1,groups:['inner_circle'],permissions:['personal','status_bar','war','orders','stats_all','activity_all','reports','review'],war:{mode:'war',warId:5,opponentId:10,observed:now}},session:{id:1,token,expires:now+120000},connectionConsent:true,featureConsent:true,attackDeveloperOptIn:true,connectionEpoch:1,consentEpoch:1,foreground:true,pageToken:'p1'};
 const transport=createAttackTransportLifecycle({readState:()=>state,now:()=>now,elapsedNow:()=>100,setTimer:()=>1,clearTimer:()=>{}});
 const grant=()=>transport.completeDispatch(transport.beginDispatch('me','GET',token),{id:1,permissions:state.verified.permissions,attackAssistantPilot:{version:1,enabled:true,audience:'developer',playerId:1,modules:['feature.attack-assistant']}});
 let mounted=0,destroyed=0,visible=true,view=null,runtime=null,calls=0;
 const manager={snapshot:()=>({contexts:[],foreground:true}),subscribe:()=>()=>{}};
 const factories={createRuntime:d=>createAttackRuntimeServices({...d,policy:{record:x=>x}}),createWarPolicyBridge:d=>createWarPolicyBridge({...d,mount:({session})=>{mounted++;view=session;return {refresh(){},destroy(){destroyed++;}}}}),createAttackBrowserCandidate(d){runtime=d.runtime;const adapter={id:'feature.attack-assistant',required:[],initialize(){},activate(){}};return {adapter,contextManager:manager,readPlan:()=>({mounts:[],services:[]}),onShellTick:async()=>true}}};
 const owner=createAttackRuntimeOwner({transport,factories,manager,clock:()=>now,readFaction:()=>9,request:async(route,method,auth,body,fence)=>{assert.equal(route,'attack-war-policy');assert.equal(method,'GET');assert.equal(fence(),true);calls++;return {warId:5,revision:1,policy:{mode:'below',maxSeconds:30},canEdit:true};}});
 const host={},settings={host,readVisible:()=>visible};
 assert.equal(owner.refreshWarPolicySettings(settings),false);
 assert.equal(grant(),true);
 assert.equal(owner.refreshWarPolicySettings(settings),true);assert.equal(owner.refreshWarPolicySettings(settings),true);assert.equal(mounted,1);assert.equal(calls,0);
 assert.equal(await owner.load('policy'),false);assert.equal(await runtime.load('policy'),false);assert.equal(calls,0);
 await view.load();assert.equal(runtime.snapshot().leadership.maxSeconds,30);assert.equal(owner.diagnosticSnapshot().sources.policy.status,'ready');assert.equal(calls,1);
 visible=false;owner.dropWarPolicySettings();assert.equal(destroyed,1);assert.equal(runtime.snapshot().leadership.maxSeconds,30);
 state.featureConsent=false;assert.equal(owner.diagnosticSnapshot(),null);await transport.whenSettled();assert.equal(runtime.snapshot(),null);
 await owner.close();
});
