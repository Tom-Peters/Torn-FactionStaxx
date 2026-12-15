'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createExtensionIndex}=require('./module-extension-index.cjs');
const {createExtensionCoordinator}=require('./module-extension-coordinator.cjs');
const {createContextualExtensionRuntime}=require('./module-extension-context-runtime.cjs');
function fixture({first,cleanup}={}){
 const events=[],a='widget.training',b='header.war',hosts=new Map([[a,{}],[b,{}]]);
 let epoch=1,allowed=true,enabled=true,invalid=false,snapshot={contexts:['gym'],foreground:true},listener=null;
 const manager={snapshot:()=>snapshot,subscribe:fn=>{listener=fn;return ()=>{listener=null;};}};
 const index=createExtensionIndex({registry:{list:()=>[{id:'feature.fixture',extensions:[a,b],capabilities:['personal.read']}]},
 contributions:[{id:a,surface:'widget'},{id:b,surface:'header'}].map(r=>({...r,moduleId:'feature.fixture',capability:'personal.read'})),authorize:()=>allowed});
 const handler=id=>(host,scope)=>{events.push('start '+id);scope.own(()=>{cleanup?.(id);events.push('stop '+id);});return id===a?first?.(scope):undefined;};
 const coordinator=createExtensionCoordinator({index,readEpoch:()=>epoch,handlers:new Map([[a,handler(a)],[b,handler(b)]])});
 const runtime=createContextualExtensionRuntime({manager,coordinator,index,readPlan:()=>({rules:invalid?null:[
 {id:a,surface:'widget',contexts:['gym'],enabled,available:true},{id:b,surface:'header',contexts:['war'],enabled:true,available:true}],hosts})});
 return {events,a,b,runtime,update:(contexts,foreground=true)=>{snapshot={contexts,foreground};listener?.();},
 deny:()=>{allowed=false;epoch++;},disable:()=>{enabled=false;},invalid:()=>{invalid=true;}};
}
test('context runtime starts only matching extension and clears old mounts on navigation and backgrounding',async()=>{
 const f=fixture(),r=f.runtime;
 assert.equal((await r.start()).status,'APPLIED');assert.deepEqual(f.events,['start '+f.a]);
 f.update(['war']);await r.refresh();assert.deepEqual(f.events,['start '+f.a,'stop '+f.a,'start '+f.b]);
 f.update(['war'],false);await r.refresh();assert.equal(f.events.at(-1),'stop '+f.b);
 assert.equal((await r.close()).status,'CLOSED');
 f.update(['gym']);await Promise.resolve();assert.equal(f.events.at(-1),'stop '+f.b);
});
test('permission and preference changes clear mounts on explicit refresh',async()=>{
 const f=fixture(),r=f.runtime;await r.start();f.disable();await r.refresh();assert.equal(f.events.at(-1),'stop '+f.a);
 f.update(['war']);await r.refresh();assert.equal(f.events.at(-1),'start '+f.b);
 f.deny();await r.refresh();assert.equal(f.events.at(-1),'stop '+f.b);await r.close();
});
test('invalid planning clears mounted resources without leaking details',async()=>{
 const f=fixture(),r=f.runtime;await r.start();f.invalid();
 assert.equal((await r.refresh()).status,'PLAN_FAILED');assert.equal(f.events.at(-1),'stop '+f.a);await r.close();
});
test('newest navigation supersedes a pending mount and fences its callbacks',async()=>{
 let started,release,signal,guard,hits=0;const ready=new Promise(resolve=>{started=resolve;});
 const f=fixture({first:s=>{signal=s.signal;guard=s.guard(()=>hits++);started();return new Promise(resolve=>{release=resolve;});}}),r=f.runtime;
 const initial=r.start();await ready;guard();f.update(['war']);assert.equal(signal.aborted,true);guard();assert.equal(hits,1);
 f.update([],false);const latest=r.refresh();release();
 assert.equal((await initial).status,'APPLIED');assert.equal((await latest).status,'APPLIED');
 assert.deepEqual(f.events,['start '+f.a,'stop '+f.a]);await r.close();
});
test('closing while mount is pending prevents replacement and drains cleanup',async()=>{
 let started,release,signal;const ready=new Promise(resolve=>{started=resolve;});
 const f=fixture({first:s=>{signal=s.signal;started();return new Promise(resolve=>{release=resolve;});}}),r=f.runtime;
 const initial=r.start();await ready;const closing=r.close();assert.equal(signal.aborted,true);
 f.update(['war']);release();await initial;assert.equal((await closing).status,'CLOSED');
 assert.deepEqual(f.events,['start '+f.a,'stop '+f.a]);
});
test('cleanup failure blocks replacement and is recoverable through explicit refresh or close',async()=>{
 let fail=true;const f=fixture({cleanup:()=>{if(fail)throw Error('private');}}),r=f.runtime;
 await r.start();f.update(['war']);assert.equal((await r.refresh()).status,'CLEANUP_FAILED');
 assert.deepEqual(f.events,['start '+f.a]);fail=false;
 assert.equal((await r.refresh()).status,'APPLIED');assert.deepEqual(f.events,['start '+f.a,'stop '+f.a,'start '+f.b]);
 fail=true;assert.equal((await r.close()).status,'CLEANUP_FAILED');fail=false;assert.equal((await r.close()).status,'CLOSED');
});
