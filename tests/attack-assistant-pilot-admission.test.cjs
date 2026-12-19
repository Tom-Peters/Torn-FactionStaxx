'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createAttackPilotAdmission}=require('../development/attack-assistant/pilot-admission.cjs');
const {createRuntime}=require('../development/attack-assistant/browser-entry.cjs');
function fixture(){
 let wall=200000000,elapsed=1000,retired=[],requests=0,cleanup=true;
 const token='a'.repeat(64),state={identity:{id:1,member:true},verified:{id:1,permissions:['personal','status_bar','war']},session:{id:1,token,expires:wall+120000},connectionConsent:true,featureConsent:true,attackDeveloperOptIn:true,connectionEpoch:1,consentEpoch:1,foreground:true,pageToken:'p1',pilotEnabled:true,pilotPlayerId:1};
 const me={id:1,permissions:state.verified.permissions,attackAssistantPilot:{version:1,enabled:true,audience:'developer',playerId:1,modules:['feature.attack-assistant']}};
 const gate=createAttackPilotAdmission({readState:()=>state,now:()=>wall,elapsedNow:()=>elapsed,onRetire:r=>{retired.push(r);return cleanup}});
 const runtime=createRuntime({readState:gate.guardedState,clock:()=>wall,request:async()=>{requests++;return {}}});
 return {state,me,gate,runtime,token,begin:()=>gate.beginDispatch('me','GET',token),grant:()=>gate.completeDispatch(gate.beginDispatch('me','GET',token),me),advance:(w,e=w)=>{wall+=w;elapsed+=e},retired,requests:()=>requests,cleanup:v=>cleanup=v};
}
test('local developer flags cannot grant admission or authorize runtime requests',async()=>{const f=fixture();assert.equal(f.gate.approvedPlayer(),null);assert.equal(f.runtime.current(),null);await assert.rejects(f.runtime.request('attack-preferences','GET',f.token,null));assert.equal(f.requests(),0)});
test('fresh dedicated server grant enables verified runtime',async()=>{const f=fixture();assert.equal(f.grant(),true);assert.equal(f.runtime.current().actorId,1);await f.runtime.request('attack-preferences','GET',f.token,null);assert.equal(f.requests(),1)});
test('Training grant or unknown audience cannot grant Attack Assistant',()=>{const f=fixture();assert.equal(f.gate.completeDispatch(f.begin(),{id:1,permissions:f.me.permissions,modulePreferencePilot:{version:1,enabled:true,modules:['training.gym-summary']}}),false);f.me.attackAssistantPilot.audience='ordinary';assert.equal(f.grant(),false)});
test('explicit opt-in and current consent and permissions required',()=>{for(const k of ['attackDeveloperOptIn','connectionConsent','featureConsent']){const f=fixture();f.state[k]=false;assert.equal(f.begin(),null)}const f=fixture();f.state.verified.permissions=['personal','status_bar'];assert.equal(f.begin(),null)});
test('wrong server player, route, key or obsolete ticket rejected',()=>{const f=fixture();assert.equal(f.gate.beginDispatch('attack-preferences','GET',f.token),null);assert.equal(f.gate.beginDispatch('me','GET','b'.repeat(64)),null);const a=f.begin(),b=f.begin();assert.equal(f.gate.completeDispatch(a,f.me),false);f.me.attackAssistantPilot.playerId=2;assert.equal(f.gate.completeDispatch(b,f.me),false)});
test('wall or elapsed expiry blocks runtime without adding a timer',()=>{for(const [w,e] of [[60000,1],[1,60000],[-1,1]]){const f=fixture();assert.equal(f.grant(),true);f.advance(w,e);assert.equal(f.runtime.current(),null);assert.equal(f.retired.length,1)}});
test('consent generation or token replacement invalidates previous grant',()=>{for(const k of ['connectionEpoch','consentEpoch']){const f=fixture();f.grant();f.state[k]++;assert.equal(f.gate.approvedPlayer(),null)}const f=fixture();f.grant();f.state.session.token='b'.repeat(64);assert.equal(f.runtime.current(),null)});
test('explicit retirement prevents stale response restoring authority',()=>{const f=fixture();const t=f.begin();f.gate.transition();assert.equal(f.gate.completeDispatch(t,f.me),false);assert.equal(f.runtime.current(),null)});
test('cleanup failure blocks new grant until explicit cleanup retry',()=>{const f=fixture();f.grant();f.cleanup(false);f.gate.transition();assert.equal(f.begin(),null);f.cleanup(true);assert.equal(f.gate.retryCleanup(),true);assert.equal(f.grant(),true)});

test('fresh me permission envelope must match the existing verified member authority',()=>{const f=fixture();f.me.permissions=[...f.me.permissions,'reports'];assert.equal(f.grant(),false);assert.equal(f.gate.approvedPlayer(),null);});

test('member-specific authenticated grant enables only its own consenting account',async()=>{
 const f=fixture();f.me.attackAssistantPilot.audience='member';assert.equal(f.grant(),true);assert.equal(f.runtime.current().actorId,1);
 f.state.featureConsent=false;assert.equal(f.gate.approvedPlayer(),null);assert.equal(f.runtime.current(),null);
 const g=fixture();g.me.attackAssistantPilot.audience='member';g.me.attackAssistantPilot.playerId=2;assert.equal(g.grant(),false);
 const h=fixture();h.me.attackAssistantPilot.audience='member';h.me.attackAssistantPilot.modules=['feature.attack-assistant','developer'];assert.equal(h.grant(),false);
});
