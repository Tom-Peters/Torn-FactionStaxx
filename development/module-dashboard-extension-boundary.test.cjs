'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createExtensionIndex}=require('./module-extension-index.cjs');
const {createDashboardExtensionBoundary}=require('./module-dashboard-extension-boundary.cjs');
function node(tag){
 return {tag,children:[],parentNode:null,hidden:false,setAttribute(k,v){this[k]=v;},
 appendChild(child){child.remove();this.children.push(child);child.parentNode=this;return child;},
 remove(){if(this.parentNode){const parent=this.parentNode;parent.children=parent.children.filter(x=>x!==this);this.parentNode=null;}}};
}
function fixture(handler){
 let epoch=1,open=true,allowed=true;const id='widget.fixture',parent=node('main'),legacy=node('div');parent.appendChild(legacy);
 const index=createExtensionIndex({registry:{list:()=>[{id:'feature.fixture',extensions:[id],capabilities:['personal.read']}]},
 contributions:[{id,moduleId:'feature.fixture',surface:'widget',capability:'personal.read'}],authorize:()=>allowed});
 const boundary=createDashboardExtensionBoundary({index,readEpoch:()=>epoch,isCurrent:p=>open&&p===parent,createElement:node,handlers:new Map([[id,handler]])});
 return {id,parent,legacy,boundary,rules:[{id,surface:'widget',contexts:['dashboard'],enabled:true,available:true}],deny:()=>{allowed=false;},leave:()=>{open=false;epoch++;}};
}
test('dashboard widgets use exclusive hosts and cleanup never removes unrelated dashboard content',async()=>{
 let mounts=0,stops=0;const f=fixture((host,scope)=>{mounts++;assert.equal(host.className,'fs-dashboard-extension-widget');scope.own(()=>stops++);});
 assert.equal((await f.boundary.render(f.parent,f.rules)).status,'MOUNTED');
 assert.equal(f.parent.children.length,2);assert.equal(f.parent.children[1].children.length,1);
 assert.equal((await f.boundary.render(f.parent,f.rules)).status,'MOUNTED');assert.deepEqual([mounts,stops],[2,1]);
 assert.equal((await f.boundary.clear()).status,'CLEARED');assert.deepEqual(f.parent.children,[f.legacy]);assert.equal(stops,2);
});
test('denied or disabled widgets never attach empty sections',async()=>{
 const f=fixture(()=>{throw Error('unexpected');});
 assert.equal((await f.boundary.render(f.parent,[{...f.rules[0],enabled:false}])).status,'EMPTY');
 f.deny();assert.equal((await f.boundary.render(f.parent,f.rules)).status,'EMPTY');assert.deepEqual(f.parent.children,[f.legacy]);
});
test('navigation and invalidation suppress pending callbacks and prevent stale attachment',async()=>{
 let ready,finish,guard,signal,hits=0,stops=0;const started=new Promise(r=>{ready=r;});
 const f=fixture((host,scope)=>{guard=scope.guard(()=>hits++);signal=scope.signal;scope.own(()=>stops++);ready();return new Promise(r=>{finish=r;});});
 const pending=f.boundary.render(f.parent,f.rules);await started;guard();assert.equal(hits,1);
 f.leave();f.boundary.invalidate();guard();assert.equal(hits,1);assert.equal(signal.aborted,true);
 assert.equal((await f.boundary.clear()).status,'BUSY');finish();
 assert.equal((await pending).status,'STALE');assert.deepEqual(f.parent.children,[f.legacy]);assert.equal(stops,1);
});
test('failed teardown hides old content and blocks redraw until cleanup succeeds',async()=>{
 let fail=true,mounts=0;const f=fixture((host,scope)=>{mounts++;scope.own(()=>{if(fail)throw Error('private');});});
 await f.boundary.render(f.parent,f.rules);const root=f.parent.children[1];
 assert.equal((await f.boundary.render(f.parent,f.rules)).status,'CLEANUP_FAILED');assert.equal(root.hidden,true);assert.equal(mounts,1);
 fail=false;assert.equal((await f.boundary.clear()).status,'CLEARED');assert.deepEqual(f.parent.children,[f.legacy]);
 assert.equal((await f.boundary.render(f.parent,f.rules)).status,'MOUNTED');await f.boundary.clear();
});
test('invalid or non-widget rules fail closed without touching legacy content',async()=>{
 const f=fixture(()=>{throw Error('unexpected');});
 assert.equal((await f.boundary.render(f.parent,[{...f.rules[0],surface:'header'}])).status,'INVALID_PLAN');
 assert.equal((await f.boundary.render(f.parent,[f.rules[0],f.rules[0]])).status,'INVALID_PLAN');
 assert.deepEqual(f.parent.children,[f.legacy]);
});
