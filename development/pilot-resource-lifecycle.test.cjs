'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createPilotResourceLifecycle}=require('./pilot-resource-lifecycle.cjs');
const {createOwnedResources}=require('./module-owned-resources.cjs');
function fixture(retainDuringRefresh=false){
 let wall=1000,elapsed=1000,seq=0;
 const timers=new Map(),token='a'.repeat(64),events=[];
 const state={identity:{id:123,member:true},verified:{id:123,permissions:['personal','status_bar']},session:{id:123,token,expires:200000},connectionConsent:true,connectionEpoch:1};
 const grant={id:123,permissions:['personal','status_bar'],modulePreferencePilot:{version:1,enabled:true,modules:['training.gym-summary']}};
 const api=createPilotResourceLifecycle({readState:()=>state,now:()=>wall,elapsedNow:()=>elapsed,retainDuringRefresh,
 setTimer:(fn,delay)=>{timers.set(++seq,{fn,delay});return seq;},clearTimer:id=>timers.delete(id)});
 const start=()=>api.beginDispatch('me','GET',token),admit=()=>api.completeDispatch(start(),grant);
 return {state,grant,api,timers,events,start,admit,tick:n=>{wall+=n;elapsed+=n;}};
}
test('expiry aborts immediately and releases existing owned timers, listeners, mount and subscription',async()=>{
 const f=fixture();assert.equal(f.admit(),true);const scope=f.api.acquireScope(),target=new EventTarget(),native=new Map();
 const resources=createOwnedResources(scope,{setInterval:fn=>{native.set(1,fn);return 1;},clearInterval:id=>native.delete(id)});
 let clicks=0,subscribed=true,mounted=true;
 resources.listen(target,'click',()=>clicks++);
 resources.interval(()=>clicks++,1000);
 scope.own(()=>{mounted=false;});scope.own(()=>{subscribed=false;});
 target.dispatchEvent(new Event('click'));assert.equal(clicks,1);
 const [timer]=f.timers.values();f.tick(60000);timer.fn();
 assert.equal(scope.signal.aborted,true);assert.equal(scope.isCurrent(),false);
 target.dispatchEvent(new Event('click'));assert.equal(clicks,1);
 assert.equal(f.api.acquireScope(),null);assert.equal(await f.api.whenSettled(),true);
 assert.equal(native.size,0);assert.equal(mounted,false);assert.equal(subscribed,false);assert.equal(f.api.status(),'UNAVAILABLE');
});
test('late guarded UI and asynchronous completions cannot act even before throttled timer fires',async()=>{
 const f=fixture();assert.equal(f.admit(),true);const scope=f.api.acquireScope();
 let effects=0;const finish=scope.guard(()=>effects++);
 f.tick(60000);finish();assert.equal(effects,0);assert.equal(scope.signal.aborted,true);
 assert.equal(await f.api.whenSettled(),true);
});
test('replacement grant discarded during asynchronous teardown; new dispatch required after cleanup',async()=>{
 const f=fixture();assert.equal(f.admit(),true);const old=f.api.acquireScope();
 let release;old.own(()=>new Promise(resolve=>{release=resolve;}));
 const ticket=f.start();assert.ok(ticket);assert.equal(old.signal.aborted,true);
 assert.equal(f.api.completeDispatch(ticket,f.grant),false);assert.equal(f.start(),null);
 await Promise.resolve();release();assert.equal(await f.api.whenSettled(),true);
 assert.equal(f.admit(),true);const fresh=f.api.acquireScope();assert.notEqual(fresh,old);
 assert.equal(old.isCurrent(),false);assert.equal(fresh.isCurrent(),true);await f.api.close();
});
test('failed resource cleanup blocks reactivation until explicit retry succeeds',async()=>{
 const f=fixture();assert.equal(f.admit(),true);const scope=f.api.acquireScope();
 let fail=true,attempts=0;scope.own(()=>{attempts++;if(fail)throw Error('private failure');});
 f.api.transition();assert.equal(await f.api.whenSettled(),false);assert.equal(f.api.status(),'CLEANUP_FAILED');
 assert.equal(f.start(),null);assert.equal(f.api.acquireScope(),null);
 fail=false;assert.equal(await f.api.retryCleanup(),true);assert.equal(attempts,2);
 assert.equal(f.admit(),true);assert.ok(f.api.acquireScope());await f.api.close();
});
test('repeated transition and close do not duplicate cleanup or permit a replacement',async()=>{
 const f=fixture();assert.equal(f.admit(),true);const scope=f.api.acquireScope();let count=0;
 scope.own(()=>count++);f.api.transition();f.api.transition();await f.api.close();await f.api.close();
 assert.equal(count,1);assert.equal(f.api.status(),'CLOSED');assert.equal(f.admit(),false);
});

test('bounded renewal retains the exact resource scope and replaces one expiry timer on verified success',async()=>{
 const f=fixture(true);assert.equal(f.admit(),true);const scope=f.api.acquireScope(),[old]=f.timers.values();
 let releases=0;scope.own(()=>releases++);
 f.tick(20000);const ticket=f.start();assert.ok(ticket);assert.equal(scope.isCurrent(),true);
 assert.equal(f.api.acquireScope(),scope);assert.equal(f.timers.size,1);
 f.tick(5000);assert.equal(f.api.completeDispatch(ticket,f.grant),true);
 assert.equal(f.api.acquireScope(),scope);assert.equal(f.timers.size,1);
 assert.equal([...f.timers.values()][0].delay,55000);
 old.fn();assert.equal(scope.isCurrent(),true);assert.equal(releases,0);
 await f.api.close();assert.equal(releases,1);
});
test('failed or explicitly denied current renewal retires resources immediately',async()=>{
 for(const deny of ['network','missing','wrong-scope']){
  const f=fixture(true);assert.equal(f.admit(),true);const scope=f.api.acquireScope();f.tick(1000);const pending=f.start();
  assert.equal(scope.isCurrent(),true);
  if(deny==='network')assert.equal(f.api.failDispatch(pending),true);
  else assert.equal(f.api.completeDispatch(pending,{...f.grant,modulePreferencePilot:deny==='missing'?null:{version:1,enabled:true,modules:['training.growth']}}),false);
  assert.equal(scope.signal.aborted,true);assert.equal(f.timers.size,0);assert.equal(f.api.acquireScope(),null);
  assert.equal(await f.api.whenSettled(),true);
  assert.equal(f.api.completeDispatch(pending,f.grant),false);
 }
});
test('renewal cannot outlive the original deadline, session or explicit transition',async()=>{
 for(const expire of ['elapsed','session','transition']){
  const f=fixture(true);if(expire==='session')f.state.session.expires=3000;
  assert.equal(f.admit(),true);const scope=f.api.acquireScope();
  f.tick(1000);const pending=f.start();assert.ok(pending);
  if(expire==='elapsed')f.tick(59000);
  else if(expire==='session'){f.state.session.expires=200000;f.tick(1000);}
  else f.api.transition();
  assert.equal(f.api.completeDispatch(pending,f.grant),false);
  assert.equal(scope.signal.aborted,true);assert.equal(f.timers.size,0);
  assert.equal(await f.api.whenSettled(),true);
 }
});
test('superseded success or failure cannot replace or revoke a newer in-flight renewal',async()=>{
 const f=fixture(true);assert.equal(f.admit(),true);const scope=f.api.acquireScope();
 f.tick(1000);const older=f.start();f.tick(1000);const latest=f.start();
 assert.equal(f.api.completeDispatch(older,{...f.grant,modulePreferencePilot:null}),false);
 assert.equal(f.api.failDispatch(older),false);assert.equal(scope.isCurrent(),true);
 assert.equal(f.api.completeDispatch(latest,f.grant),true);assert.equal(f.api.acquireScope(),scope);
 assert.equal(f.timers.size,1);await f.api.close();
});
