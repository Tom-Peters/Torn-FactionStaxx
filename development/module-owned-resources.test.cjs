'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {createResourceScope}=require('./module-resource-scope.cjs');
const {createOwnedResources}=require('./module-owned-resources.cjs');
const {createLifecycleManager}=require('./module-lifecycle-fixture.cjs');
function fakePlatform(){
 const events=[],callbacks=[],target={
  addEventListener(type,fn,capture){events.push('listen:'+type+':'+capture);callbacks.push(fn);this.listener=fn;},
  removeEventListener(type,fn,capture){assert.equal(fn,this.listener);events.push('unlisten:'+type+':'+capture);}
 };
 const platform={
  setTimeout(fn){callbacks.push(fn);events.push('timeout');return 0;},
  clearTimeout(id){assert.equal(id,0);events.push('clear timeout');},
  setInterval(fn){callbacks.push(fn);events.push('interval');return 1;},
  clearInterval(id){assert.equal(id,1);events.push('clear interval');},
  MutationObserver:class{
   constructor(fn){callbacks.push(fn);events.push('observer');}
   observe(node,options){assert.equal(node,target);events.push('observe');if(options.fail)throw Error('fixture failure');}
   disconnect(){events.push('disconnect');}
  }
 };
 return {events,callbacks,target,platform};
}
test('owned adapters detach native resources in reverse order and suppress queued callbacks',async()=>{
 const {events,callbacks,target,platform}=fakePlatform(),scope=createResourceScope(),owned=createOwnedResources(scope,platform);
 let hits=0;const fn=()=>hits++;
 owned.timeout(fn,10);owned.interval(fn,20);owned.listen(target,'change',fn,true);owned.observe(target,{childList:true},fn);
 callbacks.forEach(cb=>cb());assert.equal(hits,4);
 assert.equal((await scope.dispose()).pendingCleanup,0);callbacks.forEach(cb=>cb());assert.equal(hits,4);
 assert.deepEqual(events,['timeout','interval','listen:change:true','observer','observe','disconnect','unlisten:change:true','clear interval','clear timeout']);
 await scope.dispose();assert.equal(events.length,9);
});
test('closed scopes and invalid arguments prevent native resource acquisition',async()=>{
 const {events,target,platform}=fakePlatform(),scope=createResourceScope(),owned=createOwnedResources(scope,platform);
 assert.throws(()=>owned.interval(()=>{},NaN),/Invalid timer/);
 assert.throws(()=>owned.listen(target,'change',()=>{},{}),/Invalid listener/);
 await scope.dispose();
 for(const call of [()=>owned.timeout(()=>{},1),()=>owned.interval(()=>{},1),()=>owned.listen(target,'change',()=>{}),()=>owned.observe(target,{},()=>{})])assert.throws(call,/closed/);
 assert.deepEqual(events,[]);
});
test('partially configured observer remains owned after acquisition failure',async()=>{
 const {events,target,platform}=fakePlatform(),scope=createResourceScope(),owned=createOwnedResources(scope,platform);
 assert.throws(()=>owned.observe(target,{fail:true},()=>{}),/fixture failure/);
 await scope.dispose();assert.deepEqual(events,['observer','observe','disconnect']);
});
test('lifecycle adapter disposes timers on deactivate and gets a new scope on reactivation',async()=>{
 const {events,callbacks,platform}=fakePlatform();let hits=0;
 const manager=createLifecycleManager([{id:'fixture',required:[],initialize(){},activate(scope){createOwnedResources(scope,platform).interval(()=>hits++,10);}}]);
 await manager.initialize('fixture');await manager.activate('fixture');callbacks[0]();await manager.deactivate('fixture');callbacks[0]();
 await manager.activate('fixture');callbacks[0]();callbacks[1]();assert.equal(hits,2);await manager.dispose('fixture');
 assert.deepEqual(events,['interval','clear interval','interval','clear interval']);
});

test('owned listener preserves native EventTarget receiver and detaches on disposal',async()=>{
 const scope=createResourceScope(),target=new EventTarget(),owned=createOwnedResources(scope,{});
 let received,receiver,count=0;
 owned.listen(target,'change',function(event){received=event;receiver=this;count++;});
 const event=new Event('change');target.dispatchEvent(event);
 assert.equal(received,event);assert.equal(receiver,target);assert.equal(count,1);
 await scope.dispose();target.dispatchEvent(new Event('change'));assert.equal(count,1);
});
