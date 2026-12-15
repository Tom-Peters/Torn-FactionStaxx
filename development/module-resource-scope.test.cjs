'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {createResourceScope}=require('./module-resource-scope.cjs');
test('scope closes admission and cancels before cleanup; old callbacks cannot affect a new scope',async()=>{
 const scope=createResourceScope(),events=[];
 scope.signal.addEventListener('abort',()=>events.push('abort'));
 scope.own(()=>events.push('oldest'));
 scope.own(()=>{assert.equal(scope.signal.aborted,true);events.push('newest');});
 const old=scope.guard(value=>events.push(value));
 old('live');scope.close();scope.close();old('late');
 assert.throws(()=>scope.own(()=>{}),/closed/);
 assert.throws(()=>scope.guard(()=>{}),/closed/);
 const fresh=createResourceScope();fresh.guard(()=>events.push('fresh'))();
 old('stale');assert.equal(scope.isCurrent(),false);assert.equal(fresh.isCurrent(),true);
 assert.deepEqual(await scope.dispose(),{closed:true,pendingCleanup:0,error:null});
 await scope.dispose();assert.deepEqual(events,['live','abort','fresh','newest','oldest']);
});
test('failed disposal preserves prerequisites and closes callbacks; retry is ordered',async()=>{
 const scope=createResourceScope(),events=[];let fail=true;
 scope.own(()=>events.push('prerequisite'));
 scope.own(()=>{events.push('retryable');if(fail)throw Error('private payload');});
 scope.own(()=>events.push('last'));
 const result=await scope.dispose();
 assert.deepEqual(result,{closed:true,pendingCleanup:2,error:'CLEANUP_FAILED'});
 assert.deepEqual(events,['last','retryable']);assert.equal(scope.signal.aborted,true);
 fail=false;await scope.dispose();assert.deepEqual(events,['last','retryable','retryable','prerequisite']);
});
test('late request completion is ignored even when transport does not cooperate with abort',async()=>{
 const scope=createResourceScope();let complete;const applied=[];
 const request=new Promise(resolve=>{complete=resolve;});
 const continuation=request.then(scope.guard(value=>applied.push(value)));
 await scope.dispose();complete('old response');await continuation;
 assert.deepEqual(applied,[]);
});
test('concurrent teardown cannot double-run an in-flight cleanup',async()=>{
 const scope=createResourceScope();let finish,calls=0;
 scope.own(()=>{calls++;return new Promise(resolve=>{finish=resolve;});});
 const pending=scope.dispose();await assert.rejects(()=>scope.dispose(),/already running/);
 assert.equal(calls,1);finish();await pending;await scope.dispose();assert.equal(calls,1);
});

test('guard preserves callback receiver, arguments and return value while open',async()=>{
 const scope=createResourceScope(),receiver={value:2};
 const guarded=scope.guard(function(a,b){assert.equal(this,receiver);return this.value+a+b;});
 assert.equal(guarded.call(receiver,3,4),9);
 await scope.dispose();assert.equal(guarded.call(receiver,3,4),undefined);
});
