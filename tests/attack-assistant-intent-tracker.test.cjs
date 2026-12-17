'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createIntentTracker}=require('../development/attack-assistant/intent-tracker.cjs');
function fixtures(factory,check){
 const now=100000;
 function setup(){
  let s={actorId:1,deviceScope:'device-a',pageToken:'p1',warId:5,activeWar:true,permitted:true,consent:true,now},r=null,i=0;
  const a=factory({readScope:()=>s,readRecord:(actor,device)=>r?.actorId===actor&&r?.deviceScope===device?r:null,writeRecord:({expected,next})=>{if(expected!==r)return false;r=next;return true},newId:()=>`intent-${++i}`});
  const request={actorId:1,targetId:20,source:'chain-save',mode:'chain-save',warId:5,pageToken:'p1'};
  const prepare=()=>a.prepare(request),dispatch=()=>{const k=prepare();a.markDispatched(k);return k;};
  const proof=(k,extra={})=>({verified:true,source:'explicit-combat-id-link',actorId:1,targetId:20,intentId:k,warId:5,attackId:80,startedAt:now,...extra});
  const history=(extra={})=>({state:'complete',records:[{attackId:80,actorId:1,targetId:20,outgoing:true,endedAt:now,outcome:'win',...extra}],conflicts:[]});
  return {a,prepare,dispatch,proof,history,request,set:x=>s={...s,...x},get r(){return r}};
 }
 const cases=[
 ['prepare persists scoped intent',()=>{const x=setup();return x.prepare()==='intent-1'&&x.r.state==='prepared'}],
 ['page open not a fight',()=>{const x=setup();x.dispatch();return x.a.settle(x.history()).state==='dispatched'}],
 ['prepared without navigation not bound',()=>{const x=setup(),k=x.prepare();return x.a.observe(x.proof(k)).state==='prepared'}],
 ['failed navigation cancelled',()=>{const x=setup(),k=x.prepare();return x.a.cancel(k)&&x.a.settle(x.history()).state==='cancelled'}],
 ['no overwrite outstanding intent',()=>{const x=setup();x.dispatch();return x.prepare()===null}],
 ['no consent no record',()=>{const x=setup();x.set({consent:false});return x.prepare()===null}],
 ['wrong page blocked',()=>{const x=setup();x.set({pageToken:'p2'});return x.prepare()===null}],
 ['wrong war blocked',()=>{const x=setup();x.set({warId:6});return x.prepare()===null}],
 ['native link exact match',()=>{const x=setup(),k=x.dispatch();x.set({pageToken:'p2'});return x.a.observe(x.proof(k)).state==='bound'}],
 ['opponent URL not proof',()=>{const x=setup(),k=x.dispatch();return x.a.observe(x.proof(k,{source:'attack-url'})).state==='dispatched'}],
 ['wrong target blocked',()=>{const x=setup(),k=x.dispatch();return x.a.observe(x.proof(k,{targetId:21})).state==='dispatched'}],
 ['wrong actor blocked',()=>{const x=setup(),k=x.dispatch();return x.a.observe(x.proof(k,{actorId:2})).state==='dispatched'}],
 ['wrong intent blocked',()=>{const x=setup(),k=x.dispatch();return x.a.observe(x.proof(k,{intentId:'other'})).state==='dispatched'}],
 ['wrong war proof blocked',()=>{const x=setup(),k=x.dispatch();return x.a.observe(x.proof(k,{warId:6})).state==='dispatched'}],
 ['earlier combat not linked',()=>{const x=setup(),k=x.dispatch();return x.a.observe(x.proof(k,{startedAt:now-1})).state==='dispatched'}],
 ['bound attack cannot change',()=>{const x=setup(),k=x.dispatch();x.a.observe(x.proof(k));x.a.observe(x.proof(k,{attackId:81}));return x.r.attackId===80}],
 ['exact completed win receipt',()=>{const x=setup(),k=x.dispatch();x.a.observe(x.proof(k));const r=x.a.settle(x.history());return r.receipt.attackId===80&&r.receipt.mode==='chain-save'&&r.outcome==='win'}],
 ['loss receipt not win',()=>{const x=setup(),k=x.dispatch();x.a.observe(x.proof(k));return x.a.settle(x.history({outcome:'loss'})).outcome==='loss'}],
 ['interrupted not loss',()=>{const x=setup(),k=x.dispatch();x.a.observe(x.proof(k));return x.a.settle(x.history({outcome:'interrupted'})).outcome==='interrupted'}],
 ['incoming fight ignored',()=>{const x=setup(),k=x.dispatch();x.a.observe(x.proof(k));return x.a.settle(x.history({outgoing:false})).state==='bound'}],
 ['duplicate combat evidence not settled',()=>{const x=setup(),k=x.dispatch();x.a.observe(x.proof(k));const h=x.history();h.records.push(h.records[0]);return x.a.settle(h).state==='bound'}],
 ['receipt emitted only once',()=>{const x=setup(),k=x.dispatch();x.a.observe(x.proof(k));x.a.settle(x.history());return !x.a.settle(x.history()).receipt}],
 ['expired unlinked no loss',()=>{const x=setup();x.dispatch();x.set({now:now+600001});return x.a.settle(x.history()).state==='unconfirmed'}],
 ['different account cannot read record',()=>{const x=setup();x.dispatch();x.set({actorId:2});return x.a.settle(x.history()).state==='unavailable'}],
 ['different device cannot read record',()=>{const x=setup();x.dispatch();x.set({deviceScope:'device-b'});return x.a.settle(x.history()).state==='unavailable'}],
 ['permission revoked hides pending intent',()=>{const x=setup();x.dispatch();x.set({permitted:false});return x.a.settle(x.history()).state==='unavailable'}]
 ];for(const [n,f] of cases)check(n,f);
}
fixtures(createIntentTracker,(n,f)=>test(n,()=>assert.equal(f(),true)));
