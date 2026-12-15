'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createPilotExpiryLifecycle}=require('./pilot-expiry-lifecycle.cjs');
function fixture({retire,timer}={}){
 let wall=1000,elapsed=1000,next=0;
 const timers=new Map(),events=[],token='a'.repeat(64);
 const state={identity:{id:123,member:true},verified:{id:123,permissions:['personal','status_bar']},session:{id:123,token,expires:200000},connectionConsent:true,connectionEpoch:1};
 const grant={id:123,permissions:['personal','status_bar'],modulePreferencePilot:{version:1,enabled:true,modules:['training.gym-summary']}};
 const api=createPilotExpiryLifecycle({readState:()=>state,now:()=>wall,elapsedNow:()=>elapsed,
  setTimer:timer||((fn,delay)=>{timers.set(++next,{fn,delay});return next;}),clearTimer:id=>timers.delete(id),
  onRetire:reason=>{events.push(reason);return retire?.(reason);}
 });
 const start=()=>api.beginDispatch('me','GET',token),admit=()=>api.completeDispatch(start(),grant);
 return {api,state,grant,timers,events,start,admit,tick:n=>{wall+=n;elapsed+=n;},wall:n=>{wall=n;}};
}
test('one local timer expires admitted module without navigation or polling',()=>{
 const f=fixture();assert.equal(f.timers.size,0);const ticket=f.start();assert.equal(f.timers.size,0);
 f.tick(5000);assert.equal(f.api.completeDispatch(ticket,f.grant),true);
 assert.equal(f.timers.size,1);const [timer]=f.timers.values();assert.equal(timer.delay,55000);
 f.tick(55000);timer.fn();assert.equal(f.api.approvedPlayer(),null);assert.equal(f.timers.size,0);
 assert.deepEqual(f.events,['EXPIRED']);timer.fn();assert.deepEqual(f.events,['EXPIRED']);
});
test('session expiry caps timer; stale callbacks cannot revoke newer authority',()=>{
 const f=fixture();f.state.session.expires=4000;assert.equal(f.admit(),true);
 const [old]=f.timers.values();assert.equal(old.delay,3000);
 assert.equal(f.admit(),true);assert.equal(f.timers.size,1);
 assert.deepEqual(f.events,['RECHECK']);old.fn();assert.equal(f.api.approvedPlayer(),123);
 assert.equal(f.timers.size,1);f.api.transition();assert.equal(f.timers.size,0);assert.equal(f.api.approvedPlayer(),null);
 assert.deepEqual(f.events,['RECHECK','TRANSITION']);
});
test('late or throttled timer does not allow actions after clock expiry or permission loss',()=>{
 for(const change of [f=>f.tick(60000),f=>f.wall(500),f=>{f.state.verified.permissions=[];}]){
  const f=fixture();assert.equal(f.admit(),true);const [late]=f.timers.values();change(f);
  assert.equal(f.api.approvedPlayer(),null);assert.equal(f.timers.size,0);late.fn();
  assert.deepEqual(f.events,['AUTHORITY_LOST']);
 }
});
test('failed timer registration fails closed and no pending ticket can restore it',()=>{
 for(const timer of [()=>{throw Error('private timer detail');},()=>null]){
  const f=fixture({timer}),t=f.start();assert.equal(f.api.completeDispatch(t,f.grant),false);
  assert.equal(f.api.approvedPlayer(),null);assert.equal(f.api.completeDispatch(t,f.grant),false);
  assert.deepEqual(f.events,['TIMER_FAILED']);
 }
});
test('failed synchronous cancellation blocks replacement until explicit cleanup retry',()=>{
 let fail=true;const f=fixture({retire:()=>{if(fail)throw Error('private cleanup detail');}});
 assert.equal(f.admit(),true);f.api.transition();assert.equal(f.api.status(),'CLEANUP_FAILED');
 assert.equal(f.start(),null);assert.equal(f.api.retryCleanup(),false);
 fail=false;assert.equal(f.api.retryCleanup(),true);assert.equal(f.admit(),true);
 assert.equal(f.api.approvedPlayer(),123);assert.equal(f.timers.size,1);
});
test('close is terminal and cancels existing authority and timer exactly once',()=>{
 const f=fixture();assert.equal(f.admit(),true);const [old]=f.timers.values();
 f.api.close();f.api.close();old.fn();assert.equal(f.api.status(),'CLOSED');assert.equal(f.start(),null);
 assert.equal(f.timers.size,0);assert.deepEqual(f.events,['CLOSED']);
});
test('non-admission dispatch and stale completion never create or replace timer',()=>{
 const f=fixture();assert.equal(f.admit(),true);assert.equal(f.api.beginDispatch('orders','GET','a'.repeat(64)),null);
 assert.equal(f.api.completeDispatch({},f.grant),false);assert.equal(f.api.approvedPlayer(),123);assert.equal(f.timers.size,1);
 const pending=f.start();assert.equal(f.timers.size,0);assert.equal(f.api.failDispatch(pending),true);assert.equal(f.api.completeDispatch(pending,f.grant),false);
 assert.equal(f.timers.size,0);assert.deepEqual(f.events,['RECHECK']);
});
