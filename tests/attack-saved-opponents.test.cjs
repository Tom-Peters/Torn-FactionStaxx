'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {createSavedOpponents}=require('../development/attack-assistant/outside-core-client.cjs');
function fixture(){
 const s={actorId:9,mode:'chain',epoch:'1',auth:'b'.repeat(64),pageToken:'page',revision:2,enabled:true,foreground:true,now:1700000000000};
 const calls=[],painted=[];
 let visible=true,hook=null;
 const item={id:13,level:25,observedAt:s.now-1800000,lastActionAt:s.now-30*86400000,owner:9876};
 const list=createSavedOpponents({readContext:()=>({...s,authorizationAt:s.now}),request:async(route,method,auth,body,live)=>{
  assert.equal(live(),true);calls.push(body);
  const raw={actorId:s.actorId,mode:s.mode,at:s.now,candidates:[item]};
  if(hook)await hook(raw);return raw;
 }});
 return {s,calls,painted,list,poll:()=>list.poll(s.actorId,s.mode,()=>visible,r=>painted.push(r)),hide(){visible=false;},hook(fn){hook=fn;}};
}
test('list never imports profile fields as proof, joins no requests and respects the minute budget',async()=>{
 const f=fixture();
 await Promise.all([f.poll(),f.poll()]);
 assert.deepEqual(f.calls,[{version:1,action:'list',mode:'chain'}]);
 assert.deepEqual(f.painted,[[{id:13,level:25,minutes:30,days:30}]]);
 assert.equal(f.list.contains(9,'chain',13),true);
 f.s.now+=4999;await f.poll();assert.equal(f.calls.length,1);
 f.s.now++;await f.poll();assert.equal(f.calls[1].action,'recheck');
 f.s.now+=59999;await f.poll();assert.equal(f.calls.length,2);
 f.hide();f.s.now+=60000;await f.poll();assert.equal(f.calls.length,2);
 f.s.mode='mug';assert.equal(f.list.contains(9,'mug',13),false);
});
test('a changed page, mode, access, phase or visibility cannot publish a delayed list',async()=>{
 for(const change of [{pageToken:'new'},{revision:3},{enabled:false},{mode:'mug'},{schedule:111},{foreground:false},{actorId:8},null]){
  const f=fixture();f.hook(()=>change?Object.assign(f.s,change):f.hide());await f.poll();
  assert.deepEqual(f.painted,[]);assert.equal(f.list.contains(9,'chain',13),false);
 }
});
test('stale, malformed, wrong-mode and wrong-account lists fail closed',async()=>{
 for(const bad of [{actorId:8},{mode:'mug'},{at:100},{candidates:[{id:13}]}]){
  const f=fixture();f.hook(raw=>Object.assign(raw,bad));await f.poll();assert.deepEqual(f.painted,[null]);assert.equal(f.list.contains(9,'chain',13),false);
 }
});
