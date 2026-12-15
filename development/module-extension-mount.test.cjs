'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createExtensionIndex}=require('./module-extension-index.cjs');
const {createExtensionMount}=require('./module-extension-mount.cjs');
function fixture(handler){
 let epoch=1,allowed=true;const id='widget.fixture';
 const index=createExtensionIndex({registry:{list:()=>[{id:'feature.fixture',extensions:[id],capabilities:['personal.read']}]},contributions:[{id,moduleId:'feature.fixture',surface:'widget',capability:'personal.read'}],authorize:()=>allowed});
 return {id,mount:createExtensionMount({index,readEpoch:()=>epoch,handlers:new Map([[id,handler]])}),deny:()=>{allowed=false;},advance:()=>{epoch++;}};
}
test('persistent mount owns resources, deduplicates same host and cleans before replacement',async()=>{
 const events=[],a={},b={};const f=fixture((host,scope)=>{events.push(host===a?'mount a':'mount b');scope.own(()=>events.push(host===a?'remove a':'remove b'));});
 assert.equal((await f.mount.transition(f.id,a)).status,'MOUNTED');
 assert.equal((await f.mount.transition(f.id,a)).status,'UNCHANGED');
 assert.equal((await f.mount.refresh()).status,'CURRENT');
 assert.equal((await f.mount.transition(f.id,b)).status,'MOUNTED');
 assert.equal((await f.mount.close()).status,'CLOSED');assert.equal((await f.mount.close()).status,'CLOSED');
 assert.deepEqual(events,['mount a','remove a','mount b','remove b']);
 assert.equal((await f.mount.transition(f.id,a)).status,'CLOSED');
});
test('revoked permission suppresses persistent callbacks and refresh unmounts',async()=>{
 let hits=0,guard,signal,cleanup=0;
 const f=fixture((host,scope)=>{guard=scope.guard(()=>hits++);signal=scope.signal;scope.own(()=>cleanup++);});
 await f.mount.transition(f.id,{});guard();assert.equal(hits,1);
 f.deny();guard();assert.equal(hits,1);assert.equal(signal.aborted,true);
 assert.equal((await f.mount.refresh()).status,'IDLE');assert.equal(cleanup,1);
 assert.equal((await f.mount.transition(f.id,{})).status,'UNAVAILABLE');
});
test('epoch change during asynchronous mount cancels and disposes before another mount',async()=>{
 let started,release,signal,cleanup=0;
 const ready=new Promise(r=>{started=r;});
 const f=fixture((host,scope)=>{signal=scope.signal;scope.own(()=>cleanup++);started();return new Promise(r=>{release=r;});});
 const pending=f.mount.transition(f.id,{});await ready;
 assert.equal((await f.mount.transition(f.id,{})).status,'BUSY');
 f.advance();assert.equal((await f.mount.refresh()).status,'BUSY');assert.equal(signal.aborted,true);
 release();assert.equal((await pending).status,'STALE');assert.equal(cleanup,1);
});
test('failed cleanup prevents replacement and can be retried without orphan resources',async()=>{
 let fail=true,starts=0,cleanups=0;
 const f=fixture((host,scope)=>{starts++;scope.own(()=>{cleanups++;if(fail)throw Error('private');});});
 await f.mount.transition(f.id,{});
 assert.equal((await f.mount.transition(f.id,{})).status,'CLEANUP_FAILED');assert.equal(starts,1);
 assert.equal((await f.mount.refresh()).status,'CLEANUP_FAILED');fail=false;
 assert.equal((await f.mount.refresh()).status,'IDLE');assert.equal(cleanups,3);
 assert.equal((await f.mount.transition(f.id,{})).status,'MOUNTED');assert.equal(starts,2);
 await f.mount.close();
});
test('explicit close during pending mount aborts and ultimately disposes',async()=>{
 let started,release,signal,cleanup=0;const ready=new Promise(r=>{started=r;});
 const f=fixture((host,scope)=>{signal=scope.signal;scope.own(()=>cleanup++);started();return new Promise(r=>{release=r;});});
 const pending=f.mount.transition(f.id,{});await ready;
 assert.equal((await f.mount.close()).status,'BUSY');assert.equal(signal.aborted,true);
 release();assert.equal((await pending).status,'STALE');assert.equal(cleanup,1);
 assert.equal((await f.mount.close()).status,'CLOSED');
});
test('partial mount failure releases owned resources and redacts error',async()=>{
 let cleanup=0;const f=fixture((host,scope)=>{scope.own(()=>cleanup++);throw Error('private');});
 assert.deepEqual(await f.mount.transition(f.id,{}),{status:'FAILED'});assert.equal(cleanup,1);
});
