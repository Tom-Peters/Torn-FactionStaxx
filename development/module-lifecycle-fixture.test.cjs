'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {createLifecycleManager}=require('./module-lifecycle-fixture.cjs');
async function verifyLifecycle(factory,assert){
 const noop=()=>{}, events=[];
 const make=(id,required=[],initialize=noop,activate=noop)=>({id,required,initialize,activate});
 assert.throws(()=>factory([make("a",["missing"])]),/Missing/);
 assert.throws(()=>factory([make("a",["b"]),make("b",["a"])]),/cycle/);
 assert.throws(()=>factory([make("a"),make("a")]),/Invalid adapter ID/);
 let scope;
 const m=factory([make("core",[],s=>s.own(()=>events.push("core:init")),s=>s.own(()=>events.push("core:active"))),make("feature",["core"],s=>{scope=s;s.own(()=>events.push("feature:init"));},s=>{s.own(()=>events.push("first"));s.own(()=>events.push("second"));})]);
 await assert.rejects(()=>m.initialize("feature"),/inactive/);
 await m.initialize("core");await m.activate("core");await m.initialize("feature");await m.initialize("feature");await m.activate("feature");await m.activate("feature");
 assert.throws(()=>scope.own(noop),/ownership/);
 await assert.rejects(()=>m.deactivate("core"),/Dependent/);
 assert.equal((await m.deactivate("feature")).state,"ready");
 assert.equal(events.join(","),"second,first");
 await m.dispose("feature");await m.dispose("feature");await m.dispose("core");
 assert.equal(events.join(","),"second,first,feature:init,core:active,core:init");
 let attempt=0,cleaned=0;
 const broken=factory([make("bad",[],s=>{s.own(()=>{cleaned++;});if(!attempt++)throw Error("secret payload");}),make("good")]);
 assert.equal((await broken.initialize("bad")).error,"INITIALIZE_FAILED");assert.equal(cleaned,1);assert.equal((await broken.initialize("good")).state,"ready");assert.equal((await broken.initialize("bad")).state,"ready");
 let fail=true;const retry=factory([make("a",[],s=>s.own(()=>{if(fail)throw Error("private");}),s=>{s.own(()=>{cleaned++;});throw Error("private");})]);
 await retry.initialize("a");const bad=await retry.activate("a");assert.equal(bad.error,"CLEANUP_FAILED");assert.equal(bad.pendingCleanup,1);await assert.rejects(()=>retry.initialize("a"),/cleanup required/);fail=false;assert.equal((await retry.dispose("a")).state,"disposed");assert.equal(retry.snapshot("a").pendingCleanup,0);
 let release;const pending=factory([make("a",[],()=>new Promise(resolve=>{release=resolve;})),make("b")]);const first=pending.initialize("a");await assert.rejects(()=>pending.initialize("b"),/already running/);release();await first;assert.equal((await pending.initialize("b")).state,"ready");
 assert.equal(Object.isFrozen(pending.snapshot("a")),true);
}
test('isolated module lifecycle: dependencies, cleanup, failures and concurrency',()=>verifyLifecycle(createLifecycleManager,assert));

test('failed teardown retains prerequisites and retries in strict reverse order',async()=>{
 const events=[];let fail=true;
 const manager=createLifecycleManager([
  {id:'core',required:[],initialize(){},activate(s){s.own(()=>events.push('core'));}},
  {id:'feature',required:['core'],initialize(s){s.own(()=>events.push('init'));},activate(s){
   s.own(()=>events.push('older'));
   s.own(()=>{events.push('newest');if(fail)throw Error('private details');});
   s.own(()=>events.push('last'));
  }}
 ]);
 await manager.initialize('core');await manager.activate('core');
 await manager.initialize('feature');await manager.activate('feature');
 const failed=await manager.dispose('feature');
 assert.equal(failed.state,'failed');assert.equal(failed.error,'CLEANUP_FAILED');assert.equal(failed.pendingCleanup,3);
 assert.deepEqual(events,['last','newest']);
 await assert.rejects(()=>manager.dispose('core'),/Dependent/);
 fail=false;assert.equal((await manager.dispose('feature')).state,'disposed');
 assert.deepEqual(events,['last','newest','newest','older','init']);
 await manager.dispose('core');assert.equal(events.at(-1),'core');
});
test('failed activation retains initialization resources until activation cleanup succeeds',async()=>{
 let fail=true;const events=[];
 const manager=createLifecycleManager([{id:'a',required:[],initialize(s){s.own(()=>events.push('init'));},activate(s){s.own(()=>{events.push('active');if(fail)throw Error('private');});throw Error('private');}}]);
 await manager.initialize('a');const failed=await manager.activate('a');
 assert.equal(failed.pendingCleanup,2);assert.equal(failed.error,'CLEANUP_FAILED');assert.deepEqual(events,['active']);
 fail=false;assert.equal((await manager.dispose('a')).state,'disposed');assert.deepEqual(events,['active','active','init']);
});

test('cancelling an in-flight hook closes admission and waits for settlement before retry',async()=>{
 let finish,scope,cleaned=0,attempt=0,applied=0;
 const manager=createLifecycleManager([{id:'a',required:[],initialize(s){
  attempt++;scope=s;s.own(()=>cleaned++);
  if(attempt===1)return new Promise(resolve=>{finish=resolve;}).then(s.guard(()=>applied++));
 },activate(){}}]);
 const pending=manager.initialize('a');
 assert.equal(manager.cancel('a'),true);assert.equal(scope.signal.aborted,true);
 assert.equal(manager.cancel('a'),false);assert.equal(scope.isCurrent(),false);
 assert.throws(()=>scope.own(()=>{}),/ownership/);
 await assert.rejects(()=>manager.initialize('a'),/already running/);
 assert.equal(cleaned,0);finish();assert.equal((await pending).error,'CANCELLED');
 assert.equal(cleaned,1);assert.equal(applied,0);
 assert.equal((await manager.initialize('a')).state,'ready');assert.equal(scope.signal.aborted,false);
});
test('deactivation invalidates only the active scope and reactivation gets a fresh lifetime',async()=>{
 const active=[],events=[];let init;
 const manager=createLifecycleManager([{id:'a',required:[],initialize(s){init=s;s.own(()=>events.push('init cleanup'));},activate(s){active.push(s);s.own(()=>events.push('active cleanup'));}}]);
 await manager.initialize('a');await manager.activate('a');const old=active[0].guard(()=>events.push('old callback'));
 await manager.deactivate('a');old();assert.equal(active[0].signal.aborted,true);assert.equal(init.signal.aborted,false);
 await manager.activate('a');assert.equal(active[1].signal.aborted,false);old();
 await manager.dispose('a');assert.equal(init.signal.aborted,true);assert.equal(active[1].signal.aborted,true);
 assert.deepEqual(events,['active cleanup','active cleanup','init cleanup']);
});
test('cancelled activation preserves initialization until active cleanup succeeds',async()=>{
 let finish,init,active;let fail=true;const events=[];
 const manager=createLifecycleManager([{id:'a',required:[],initialize(s){init=s;s.own(()=>events.push('init cleanup'));},activate(s){active=s;s.own(()=>{events.push('active cleanup');if(fail)throw Error('private');});return new Promise(resolve=>{finish=resolve;});}}]);
 await manager.initialize('a');const pending=manager.activate('a');
 assert.equal(manager.cancel('a'),true);assert.equal(active.signal.aborted,true);finish();
 const failed=await pending;assert.equal(failed.error,'CLEANUP_FAILED');assert.equal(failed.pendingCleanup,2);assert.equal(init.signal.aborted,false);
 fail=false;assert.equal((await manager.dispose('a')).state,'disposed');assert.equal(init.signal.aborted,true);
 assert.deepEqual(events,['active cleanup','active cleanup','init cleanup']);
});
