'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createExtensionIndex}=require('./module-extension-index.cjs');
const {createExtensionCoordinator}=require('./module-extension-coordinator.cjs');
function fixture(first,second){
 let epoch=1;const a='widget.alpha',b='widget.beta',allowed=new Set([a,b]);
 const index=createExtensionIndex({registry:{list:()=>[{id:'feature.fixture',extensions:[a,b],capabilities:['personal.read']}]},
  contributions:[a,b].map(id=>({id,moduleId:'feature.fixture',surface:'widget',capability:'personal.read'})),authorize:r=>allowed.has(r.id)});
 return {a,b,coordinator:createExtensionCoordinator({index,readEpoch:()=>epoch,handlers:new Map([[a,first],[b,second]])}),deny:id=>allowed.delete(id),advance:()=>{epoch++;}};
}
const row=(id,host)=>({id,host});
test('multiple mounts coexist, deduplicate and retain the unaffected host',async()=>{
 const events=[],aHost={},bHost={},next={};
 const hook=id=>(host,s)=>{events.push('start '+id);s.own(()=>events.push('stop '+id));};
 const f=fixture(hook('a'),hook('b')),c=f.coordinator;
 assert.equal((await c.reconcile([row(f.a,aHost),row(f.b,bHost)])).status,'APPLIED');
 assert.equal((await c.reconcile([row(f.a,aHost),row(f.b,bHost)])).status,'APPLIED');
 assert.equal((await c.reconcile([row(f.a,next),row(f.b,bHost)])).status,'APPLIED');
 assert.deepEqual(events,['start a','start b','stop a','start a']);
 assert.equal((await c.close()).status,'CLOSED');assert.deepEqual(events.slice(-2),['stop a','stop b']);
});
test('duplicate IDs or hosts fail without disrupting an existing mount',async()=>{
 let hits=0,cleanup=0;const f=fixture((h,s)=>{hits++;s.own(()=>cleanup++);},()=>hits++);
 const h={},c=f.coordinator;await c.reconcile([row(f.a,h)]);
 assert.equal((await c.reconcile([row(f.a,h),row(f.b,h)])).status,'INVALID_PLAN');
 assert.equal((await c.reconcile([row(f.a,h),row(f.a,{})])).status,'INVALID_PLAN');
 assert.equal(hits,1);assert.equal(cleanup,0);await c.close();
});
test('permission revocation removes only the revoked contribution',async()=>{
 let aStops=0,bStops=0,aHits=0,bHits=0;
 const f=fixture((h,s)=>{aHits++;s.own(()=>aStops++);},(h,s)=>{bHits++;s.own(()=>bStops++);});
 const plan=[row(f.a,{}),row(f.b,{})],c=f.coordinator;
 await c.reconcile(plan);f.deny(f.a);
 assert.equal((await c.reconcile(plan)).status,'PARTIAL');
 assert.deepEqual([aHits,bHits,aStops,bStops],[1,1,1,0]);await c.close();
});
test('failed cleanup blocks new acquisition and can be retried',async()=>{
 let fail=true,starts=0,attempts=0;
 const f=fixture((h,s)=>s.own(()=>{attempts++;if(fail)throw Error('private');}),()=>starts++);
 const c=f.coordinator;await c.reconcile([row(f.a,{})]);const plan=[row(f.b,{})];
 assert.equal((await c.reconcile(plan)).status,'CLEANUP_FAILED');assert.equal(starts,0);
 fail=false;assert.equal((await c.reconcile(plan)).status,'APPLIED');assert.equal(attempts,2);assert.equal(starts,1);await c.close();
});
test('authority transition during pending mount aborts old work and never starts the next extension',async()=>{
 let start,finish,signal,stops=0,bStarts=0;const ready=new Promise(r=>{start=r;});
 const f=fixture((h,s)=>{signal=s.signal;s.own(()=>stops++);start();return new Promise(r=>{finish=r;});},()=>bStarts++);
 const c=f.coordinator,plan=[row(f.a,{}),row(f.b,{})],pending=c.reconcile(plan);await ready;
 assert.equal((await c.reconcile(plan)).status,'BUSY');
 f.advance();c.invalidate();assert.equal(signal.aborted,true);finish();
 assert.equal((await pending).status,'STALE');assert.equal(stops,1);assert.equal(bStarts,0);await c.close();
});
test('failed extension mount is isolated and healthy contributions can still mount',async()=>{
 let stops=0,starts=0;
 const f=fixture((h,s)=>{s.own(()=>stops++);throw Error('private');},()=>starts++);
 assert.equal((await f.coordinator.reconcile([row(f.a,{}),row(f.b,{})])).status,'FAILED');
 assert.equal(stops,1);assert.equal(starts,1);await f.coordinator.close();
});
