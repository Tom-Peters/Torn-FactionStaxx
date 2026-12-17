'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createAttackAccountConsent}=require('../development/attack-assistant/account-consent.cjs');
const {createAttackPilotAdmission}=require('../development/attack-assistant/pilot-admission.cjs');
function setup(){
 let time=1000,invalidations=0;
 const auth='a'.repeat(64),state={identity:{id:123,member:true},verified:{id:123,permissions:['personal','status_bar','war']},session:{id:123,token:auth,expires:100000},connectionConsent:true,connectionEpoch:1,featureConsent:true,attackDeveloperOptIn:true,consentEpoch:999};
 const consent=createAttackAccountConsent({readAuthority:()=>state,now:()=>time,onInvalidate:()=>invalidations++});
 const choose=(key,value)=>consent.setChoice(consent.openSettings(),key,value);
 return {auth,state,consent,choose,time:v=>time=v,count:()=>invalidations};
}
test('connection consent and supplied flags never imply separate explicit choices',()=>{
 const {consent,choose}=setup();
 assert.equal(consent.snapshot().available,true);
 assert.equal(consent.readState().featureConsent,false);
 assert.equal(consent.readState().attackDeveloperOptIn,false);
 assert.equal(consent.readState().consentEpoch,0);
 assert.equal(choose('featureConsent',true),true);
 assert.equal(consent.readState().attackDeveloperOptIn,false);
 assert.equal(choose('attackDeveloperOptIn',true),true);
 assert.equal(consent.readState().featureConsent,true);
 assert.equal(consent.readState().consentEpoch,2);
 assert.equal(Object.hasOwn(consent.snapshot(),'token'),false);
});
test('stale, closed or forged settings views cannot opt in',()=>{
 const {consent}=setup();
 const first=consent.openSettings(),second=consent.openSettings();
 assert.equal(consent.setChoice(first,'featureConsent',true),false);
 assert.equal(consent.setChoice({},'featureConsent',true),false);
 assert.equal(consent.setChoice(second,'featureConsent','true'),false);
 assert.equal(consent.setChoice(second,'featureConsent',true),true);
 assert.equal(consent.setChoice(second,'attackDeveloperOptIn',true),false);
 const third=consent.openSettings();consent.closeSettings(third);
 assert.equal(consent.setChoice(third,'attackDeveloperOptIn',true),false);
});
for(const [label,change] of Object.entries({
 account:s=>{s.identity.id=456;s.verified.id=456;s.session.id=456;},
 membership:s=>s.identity.member=false,
 permission:s=>s.verified.permissions.pop(),
 session:s=>s.session.token='b'.repeat(64),
 expiry:s=>s.session.expires=1000,
 sessionRenewal:s=>s.session.expires=100001,
 connection:s=>s.connectionConsent=false,
 connectionEpoch:s=>s.connectionEpoch++,
 verifiedAccount:s=>s.verified.id=456
})){
 test(label+' change retires both choices and the view',()=>{
  const {state,consent,choose,count}=setup();
  choose('featureConsent',true);choose('attackDeveloperOptIn',true);
  const view=consent.openSettings(),epoch=consent.snapshot().consentEpoch;
  change(state);
  assert.equal(consent.setChoice(view,'featureConsent',true),false);
  assert.equal(consent.readState().featureConsent,false);
  assert.equal(consent.readState().attackDeveloperOptIn,false);
  assert.ok(consent.snapshot().consentEpoch>epoch);assert.equal(count(),3);
 });
}
test('explicit transition retires even a restored connection',()=>{
 const {consent,choose}=setup();choose('featureConsent',true);choose('attackDeveloperOptIn',true);
 consent.transition();assert.equal(consent.snapshot().featureConsent,false);assert.equal(consent.snapshot().attackDeveloperOptIn,false);
});
test('clock rollback and invalidation failure fail closed',()=>{
 const {consent,choose,time}=setup();choose('featureConsent',true);
 time(999);assert.equal(consent.snapshot().available,false);time(1001);assert.equal(consent.openSettings(),null);
 const {state}=setup();const c=createAttackAccountConsent({readAuthority:()=>state,now:()=>1000,onInvalidate:()=>{throw Error('cleanup');}});
 assert.equal(c.setChoice(c.openSettings(),'featureConsent',true),false);assert.equal(c.readState().featureConsent,false);assert.equal(c.openSettings(),null);
});
test('choices and authenticated server admission are independent, revoking choices retires pending grant',()=>{
 const {consent,choose,auth}=setup();
 const gate=createAttackPilotAdmission({readState:consent.readState,now:()=>1000,elapsedNow:()=>100,onRetire:()=>true});
 const grant={id:123,permissions:['personal','status_bar','war'],attackAssistantPilot:{version:1,enabled:true,audience:'developer',playerId:123,modules:['feature.attack-assistant']}};
 choose('featureConsent',true);
 assert.equal(gate.beginDispatch('me','GET',auth),null);
 choose('attackDeveloperOptIn',true);
 assert.equal(gate.approvedPlayer(),null);
 let ticket=gate.beginDispatch('me','GET',auth);assert.ok(ticket);
 assert.equal(gate.completeDispatch(ticket,grant),true);assert.equal(gate.approvedPlayer(),123);
 choose('featureConsent',false);assert.equal(gate.approvedPlayer(),null);
 choose('featureConsent',true);ticket=gate.beginDispatch('me','GET',auth);assert.ok(ticket);
 choose('attackDeveloperOptIn',false);assert.equal(gate.completeDispatch(ticket,grant),false);
});
test('live lifecycle receives synchronous invalidation and retires existing scope',async()=>{
 const {createAttackTransportLifecycle}=require('../development/attack-assistant/transport-lifecycle.cjs');
 const {state,auth}=setup();let lifecycle,cleanup=0;
 const consent=createAttackAccountConsent({readAuthority:()=>state,now:()=>1000,onInvalidate:()=>lifecycle.transition()});
 lifecycle=createAttackTransportLifecycle({readState:consent.readState,now:()=>1000,elapsedNow:()=>100,setTimer:()=>1,clearTimer:()=>{}});
 assert.equal(consent.setChoice(consent.openSettings(),'featureConsent',true),true);
 assert.equal(consent.setChoice(consent.openSettings(),'attackDeveloperOptIn',true),true);
 const ticket=lifecycle.beginDispatch('me','GET',auth);
 const grant={id:123,permissions:['personal','status_bar','war'],attackAssistantPilot:{version:1,enabled:true,audience:'developer',playerId:123,modules:['feature.attack-assistant']}};
 assert.equal(lifecycle.completeDispatch(ticket,grant),true);
 const scope=lifecycle.acquireScope();assert.ok(scope);scope.own(()=>cleanup++);
 assert.equal(consent.setChoice(consent.openSettings(),'featureConsent',false),true);
 assert.equal(scope.signal.aborted,true);assert.equal(scope.isCurrent(),false);
 assert.equal(lifecycle.approvedPlayer(),null);assert.equal(await lifecycle.whenSettled(),true);assert.equal(cleanup,1);
});
