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
