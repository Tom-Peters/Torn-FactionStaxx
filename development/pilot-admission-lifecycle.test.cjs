'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createPilotAdmissionLifecycle}=require('./pilot-admission-lifecycle.cjs');
function fixture(){
 let wall=1000,elapsed=1000;
 const token='a'.repeat(64);
 const state={identity:{id:123,member:true},verified:{id:123,permissions:['personal','status_bar']},session:{id:123,token,expires:200000},connectionConsent:true,connectionEpoch:1};
 const grant={id:123,permissions:['personal','status_bar'],modulePreferencePilot:{version:1,enabled:true,modules:['training.gym-summary']}};
 const bridge=createPilotAdmissionLifecycle({readState:()=>state,now:()=>wall,elapsedNow:()=>elapsed});
 return {state,grant,bridge,token,tick:n=>{wall+=n;elapsed+=n;},start:()=>bridge.beginDispatch('me','GET',token)};
}
test('only exact authenticated GET me dispatch obtains a ticket; non-me and cached responses cannot admit',()=>{
 const f=fixture(),b=f.bridge;
 for(const [route,method,auth] of [['me','GET','b'.repeat(64)],['me','PUT',f.token],['me?cached=1','GET',f.token],['session','PUT',f.token],['orders','GET',f.token]]){
  assert.equal(b.beginDispatch(route,method,auth),null);
 }
 assert.equal(b.completeDispatch(null,f.grant),false);
 assert.equal(b.completeDispatch({},f.grant),false);
 assert.equal(b.approvedPlayer(),null);
 assert.equal(b.completeDispatch(f.start(),f.grant),true);
 assert.equal(b.approvedPlayer(),123);
});
test('a failed current transport request invalidates; an older failure cannot revoke a newer grant',()=>{
 const f=fixture(),b=f.bridge,older=f.start(),newer=f.start();
 assert.equal(b.failDispatch(older),false);
 assert.equal(b.completeDispatch(newer,f.grant),true);
 assert.equal(b.failDispatch(older),false);
 assert.equal(b.approvedPlayer(),123);
 const pending=f.start();
 assert.equal(b.approvedPlayer(),null);
 assert.equal(b.failDispatch(pending),true);
 assert.equal(b.completeDispatch(pending,f.grant),false);
 assert.equal(b.approvedPlayer(),null);
});
test('authority transitions invalidate pending work and admitted grants even if state returns unchanged',()=>{
 const f=fixture(),b=f.bridge;
 for(const change of [
  s=>{s.connectionConsent=false;s.connectionConsent=true;},
  s=>{s.verified.permissions=[];s.verified.permissions=['personal','status_bar'];},
  s=>{s.connectionEpoch++;},s=>{s.session={...s.session,token:f.token};}
 ]){
  const pending=f.start();b.transition();change(f.state);
  assert.equal(b.completeDispatch(pending,f.grant),false);
  assert.equal(b.completeDispatch(f.start(),f.grant),true);
  b.transition();change(f.state);assert.equal(b.approvedPlayer(),null);
 }
});
test('cold recognition or restored session without verified permissions cannot admit on first response',()=>{
 const f=fixture(),b=f.bridge;f.state.verified=null;
 const ticket=f.start();assert.equal(ticket,null);
 f.state.verified={id:123,permissions:['personal','status_bar']};
 assert.equal(b.completeDispatch(ticket,f.grant),false);assert.equal(b.approvedPlayer(),null);
 assert.equal(b.completeDispatch(f.start(),f.grant),true);
});
test('old response cannot admit after session change; expiry and permission loss remain fail closed',()=>{
 const f=fixture(),b=f.bridge,ticket=f.start();
 f.state.session.token='b'.repeat(64);assert.equal(b.completeDispatch(ticket,f.grant),false);
 f.state.session.token=f.token;assert.equal(b.completeDispatch(f.start(),f.grant),true);
 f.tick(60000);assert.equal(b.approvedPlayer(),null);
 assert.equal(b.completeDispatch(f.start(),f.grant),true);
 f.state.verified.permissions=['personal'];assert.equal(b.approvedPlayer(),null);
});
test('malformed current response or throwing accessors cannot retain pilot authority',()=>{
 const f=fixture(),b=f.bridge;
 assert.equal(b.completeDispatch(f.start(),f.grant),true);
 const bad={get id(){throw Error('private detail');}};
 assert.equal(b.completeDispatch(f.start(),bad),false);assert.equal(b.approvedPlayer(),null);
 assert.equal(b.completeDispatch(f.start(),{...f.grant,modulePreferencePilot:null}),false);
 assert.equal(b.approvedPlayer(),null);
});
