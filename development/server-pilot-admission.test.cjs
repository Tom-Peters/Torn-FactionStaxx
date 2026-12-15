'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createPilotAdmission}=require('./server-pilot-admission.cjs');
function fixture(){
 let t=1000,e=1000;
 const state={identity:{id:123,member:true},verified:{id:123,permissions:['personal','status_bar']},session:{id:123,token:'a'.repeat(64),expires:200000},connectionConsent:true,connectionEpoch:1};
 const api=createPilotAdmission({readState:()=>state,now:()=>t,elapsedNow:()=>e});
 const grant={id:123,permissions:['personal','status_bar'],modulePreferencePilot:{version:1,enabled:true,modules:['training.gym-summary']}};
 return {state,api,grant,at:v=>{t=v;e=v;},wall:v=>{t=v;},elapsed:v=>{e=v;}};
}
test('fresh server pilot admission fails closed on missing or malformed grants',()=>{
 const f=fixture();assert.equal(f.api.approvedPlayer(),null);
 for(const grant of [null,{}, {version:1,enabled:false,modules:['training.gym-summary']},{version:2,enabled:true,modules:['training.gym-summary']},{version:1,enabled:true,modules:['training.gym-summary','training.growth']},{version:1,enabled:true,modules:[]}]){
  assert.equal(f.api.accept(f.api.begin(),{...f.grant,modulePreferencePilot:grant}),false);assert.equal(f.api.approvedPlayer(),null);
 }
 assert.equal(f.api.accept(f.api.begin(),f.grant),true);assert.equal(f.api.approvedPlayer(),123);
});
test('server pilot evidence is single-use, session-bound and superseded by newer checks',()=>{
 const f=fixture(),old=f.api.begin(),current=f.api.begin();
 assert.equal(f.api.accept(old,f.grant),false);assert.equal(f.api.accept(current,f.grant),true);
 assert.equal(f.api.accept(current,f.grant),false);assert.equal(f.api.approvedPlayer(),123);
 const stale=f.api.begin();f.state.session.token='b'.repeat(64);
 assert.equal(f.api.accept(stale,f.grant),false);assert.equal(f.api.approvedPlayer(),null);
 const fresh=f.api.begin();f.state.connectionEpoch++;
 assert.equal(f.api.accept(fresh,f.grant),false);assert.equal(f.api.approvedPlayer(),null);
});
test('server pilot admission expires and revokes on permission, membership or consent loss',()=>{
 const f=fixture();assert.equal(f.api.accept(f.api.begin(),f.grant),true);
 f.at(61000);assert.equal(f.api.approvedPlayer(),null);
 assert.equal(f.api.accept(f.api.begin(),f.grant),true);
 f.state.verified.permissions=['personal'];assert.equal(f.api.approvedPlayer(),null);assert.equal(f.api.begin(),null);
 f.state.verified.permissions=['personal','status_bar'];assert.equal(f.api.accept(f.api.begin(),f.grant),true);
 f.state.connectionConsent=false;assert.equal(f.api.approvedPlayer(),null);
 f.state.connectionConsent=true;assert.equal(f.api.accept(f.api.begin(),f.grant),true);
 f.state.identity.member=false;assert.equal(f.api.approvedPlayer(),null);
});
test('pilot request completion cannot resurrect invalidated or expired evidence',()=>{
 const f=fixture(),pending=f.api.begin();f.api.invalidate();assert.equal(f.api.accept(pending,f.grant),false);
 const late=f.api.begin();f.at(61000);assert.equal(f.api.accept(late,f.grant),false);
 const other=f.api.begin();assert.equal(f.api.accept(other,{...f.grant,id:456}),false);
 assert.equal(f.api.approvedPlayer(),null);
});

test('backwards wall clock invalidates accepted authority and pending tickets',()=>{
 const f=fixture();assert.equal(f.api.accept(f.api.begin(),f.grant),true);
 f.wall(2000);assert.equal(f.api.approvedPlayer(),123);
 f.wall(1500);assert.equal(f.api.approvedPlayer(),null);
 f.wall(2000);assert.equal(f.api.approvedPlayer(),null);
 const ticket=f.api.begin();f.wall(1000);assert.equal(f.api.accept(ticket,f.grant),false);
});
test('elapsed expiry works without advancing wall time and session expiry cannot be extended',()=>{
 const f=fixture();assert.equal(f.api.accept(f.api.begin(),f.grant),true);
 f.elapsed(61000);assert.equal(f.api.approvedPlayer(),null);
 f.state.session.expires=2000;assert.equal(f.api.accept(f.api.begin(),f.grant),true);
 f.state.session.expires=300000;f.wall(2000);assert.equal(f.api.approvedPlayer(),null);
});
test('invalid or backwards clocks invalidate evidence and outstanding requests',()=>{
 for(const v of [NaN,Infinity,-1]){
  const f=fixture(),ticket=f.api.begin();f.wall(v);assert.equal(f.api.accept(ticket,f.grant),false);
  f.wall(1000);assert.equal(f.api.accept(f.api.begin(),f.grant),true);
  f.elapsed(v);assert.equal(f.api.approvedPlayer(),null);f.elapsed(1000);assert.equal(f.api.approvedPlayer(),null);
 }
 const f=fixture();assert.equal(f.api.accept(f.api.begin(),f.grant),true);
 f.elapsed(2000);assert.equal(f.api.approvedPlayer(),123);
 f.elapsed(1500);assert.equal(f.api.approvedPlayer(),null);
});
test('observed authority loss invalidates pending requests even before a grant exists',()=>{
 for(const [lose,restore] of [
  [s=>{s.connectionConsent=false;},s=>{s.connectionConsent=true;}],
  [s=>{s.verified.permissions=['personal'];},s=>{s.verified.permissions=['personal','status_bar'];}],
  [s=>{s.connectionEpoch++;},s=>{s.connectionEpoch--;}],
  [s=>{s.session.token='b'.repeat(64);},s=>{s.session.token='a'.repeat(64);}]
 ]){
  const f=fixture(),ticket=f.api.begin();lose(f.state);assert.equal(f.api.approvedPlayer(),null);
  restore(f.state);assert.equal(f.api.accept(ticket,f.grant),false);
  assert.equal(f.api.accept(f.api.begin(),f.grant),true);
  lose(f.state);assert.equal(f.api.approvedPlayer(),null);
  restore(f.state);assert.equal(f.api.approvedPlayer(),null);
 }
});
test('explicit transition invalidation prevents unobserved loss and recovery from reusing a grant',()=>{
 const f=fixture(),ticket=f.api.begin();f.api.invalidate();assert.equal(f.api.accept(ticket,f.grant),false);
 assert.equal(f.api.accept(f.api.begin(),f.grant),true);f.api.invalidate();assert.equal(f.api.approvedPlayer(),null);
});
