'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createExtensionIndex}=require('./module-extension-index.cjs');
const {createExtensionInvoker}=require('./module-extension-invoker.cjs');
function fixture(handler){
 let epoch=1,allowed=true;const id='widget.fixture';
 const index=createExtensionIndex({registry:{list:()=>[{id:'feature.fixture',extensions:[id],capabilities:['personal.read']}]},contributions:[{id,moduleId:'feature.fixture',surface:'widget',capability:'personal.read'}],authorize:()=>allowed});
 return {id,invoker:createExtensionInvoker({index,readEpoch:()=>epoch,handlers:new Map([[id,handler]])}),deny:()=>{allowed=false;},advance:()=>{epoch++;}};
}
test('invocation requires fresh admission and never returns handler data',async()=>{
 let hits=0;const f=fixture(scope=>{hits++;scope.own(()=>hits++);return 'private payload';});
 assert.deepEqual(await f.invoker.invoke(f.id),{status:'COMPLETED'});assert.equal(hits,2);
 f.deny();assert.deepEqual(await f.invoker.invoke(f.id),{status:'UNAVAILABLE'});assert.equal(hits,2);
 assert.equal((await f.invoker.invoke('widget.missing')).status,'UNAVAILABLE');
});
test('pending invocation is cancelled on authority generation change, blocks duplicates and suppresses stale callbacks',async()=>{
 let release,guard,signal,hits=0,cleanup=0;
 const f=fixture(scope=>{signal=scope.signal;guard=scope.guard(()=>hits++);scope.own(()=>cleanup++);return new Promise(r=>{release=r;});});
 const pending=f.invoker.invoke(f.id);guard();assert.equal(hits,1);
 assert.equal((await f.invoker.invoke(f.id)).status,'BUSY');
 f.advance();assert.equal(f.invoker.refresh().status,'STALE');assert.equal(signal.aborted,true);
 guard();release();assert.equal((await pending).status,'STALE');assert.equal(hits,1);assert.equal(cleanup,1);
 guard();assert.equal(hits,1);
});
test('permission withdrawal is checked at callback execution even before explicit refresh',async()=>{
 let release,guard,signal,hits=0;
 const f=fixture(scope=>{signal=scope.signal;guard=scope.guard(()=>hits++);return new Promise(r=>{release=r;});});
 const pending=f.invoker.invoke(f.id);f.deny();guard();assert.equal(hits,0);assert.equal(signal.aborted,true);
 release();assert.equal((await pending).status,'STALE');
});
test('cleanup failure blocks all new invocations until explicit successful retry',async()=>{
 let fail=true,starts=0,cleanups=0;
 const f=fixture(scope=>{starts++;scope.own(()=>{cleanups++;if(fail)throw Error('private');});throw Error('private handler error');});
 assert.deepEqual(await f.invoker.invoke(f.id),{status:'CLEANUP_FAILED'});
 assert.equal((await f.invoker.invoke(f.id)).status,'CLEANUP_FAILED');assert.equal(starts,1);
 assert.equal((await f.invoker.retryCleanup()).status,'CLEANUP_FAILED');fail=false;
 assert.equal((await f.invoker.retryCleanup()).status,'CLEANED');assert.equal(cleanups,3);
 assert.deepEqual(await f.invoker.invoke(f.id),{status:'FAILED'});assert.equal(starts,2);
});
test('explicit invalidation fences pending work and invalid epoch evidence denies invocation',async()=>{
 let release,scope;const f=fixture(s=>{scope=s;return new Promise(r=>{release=r;});});
 const pending=f.invoker.invoke(f.id);assert.equal(f.invoker.invalidate().status,'STALE');assert.equal(scope.signal.aborted,true);
 release();assert.equal((await pending).status,'STALE');
 const invoker=createExtensionInvoker({index:{get:()=>{throw Error('private');}},readEpoch:()=>NaN,handlers:new Map([['widget.fixture',()=>{throw Error('unexpected');}]])});
 assert.equal((await invoker.invoke('widget.fixture')).status,'UNAVAILABLE');
});
