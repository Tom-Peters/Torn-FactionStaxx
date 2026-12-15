'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createAttackSettingsSession}=require('../development/attack-assistant/settings-entry.cjs');
const {createAttackPreferencePolicy}=require('../development/attack-assistant/preferences.cjs');
async function fixtures(factory,policy,check){
 function setup(){
 const state={available:true,permitted:true,consent:true,actorId:1,epoch:'1',auth:'session'},calls=[];
 let scope=state,remote={actorId:1,version:1,revision:0,values:{}},hook=null;
 const session=factory({policy,readScope:()=>scope,request:async(route,method,auth,body)=>{calls.push({route,method,auth,body});if(hook)await hook(method);if(method==='PUT'){if(body.expectedRevision!==remote.revision)throw Object.assign(Error(),{status:409});remote={...remote,revision:remote.revision+1,values:{...remote.values,...body.patch}};}return remote;}});
 return {session,calls,set:x=>scope={...scope,...x},remote:x=>remote=x,hook:f=>hook=f};
 }
 const edit=(revision,edits)=>({actorId:1,expectedRevision:revision,edits});
 const cases=[
 ['no request on construction',()=>setup().calls.length===0],
 ['explicit load',async()=>{const x=setup();await x.session.load();return x.session.snapshot().record.revision===0}],
 ['typed save uses scoped route and no actor body',async()=>{const x=setup();await x.session.load();await x.session.save(edit(0,{skipMinutes:30}));const w=x.calls.at(-1);return w.route==='attack-preferences'&&w.method==='PUT'&&!Object.hasOwn(w.body,'actorId')&&x.session.snapshot().record.values.skipMinutes===30}],
 ['independent field merge',async()=>{const x=setup();await x.session.load();x.remote({actorId:1,version:1,revision:1,values:{enabled:true}});await x.session.save(edit(0,{skipMinutes:30}));return x.session.snapshot().record.values.enabled===true&&x.session.snapshot().record.revision===2}],
 ['same field conflict no write',async()=>{const x=setup();await x.session.load();x.remote({actorId:1,version:1,revision:1,values:{skipMinutes:45}});await x.session.save(edit(0,{skipMinutes:30}));return x.session.snapshot().status==='CONFLICT'&&!x.calls.some(c=>c.method==='PUT')}],
 ['invalid pair no write',async()=>{const x=setup();await x.session.load();await x.session.save(edit(0,{'chainSave.minFF':2}));return x.session.snapshot().status==='INVALID'&&!x.calls.some(c=>c.method==='PUT')}],
 ['stale revision no write',async()=>{const x=setup();await x.session.load();await x.session.save(edit(9,{enabled:true}));return x.calls.length===1}],
 ['wrong actor edit denied',async()=>{const x=setup();await x.session.load();await x.session.save({...edit(0,{enabled:true}),actorId:2});return x.calls.length===1}],
 ['permission required',async()=>{const x=setup();x.set({permitted:false});await x.session.load();return x.calls.length===0}],
 ['consent required',async()=>{const x=setup();x.set({consent:false});await x.session.load();return x.calls.length===0}],
 ['late load discarded',async()=>{const x=setup();x.hook(()=>x.set({epoch:'2'}));await x.session.load();return x.session.snapshot().record===null}],
 ['duplicate save blocked',async()=>{const x=setup();await x.session.load();let done;x.hook(()=>new Promise(r=>done=r));const first=x.session.save(edit(0,{enabled:true}));const second=await x.session.save(edit(0,{enabled:true}));x.hook(null);done();await first;return second.busy&&x.calls.filter(c=>c.method==='PUT').length===1}],
 ['409 reread without automatic write retry',async()=>{const x=setup();await x.session.load();x.hook(m=>{if(m==='PUT')x.remote({actorId:1,version:1,revision:1,values:{skipMinutes:45}})});await x.session.save(edit(0,{enabled:true}));return x.session.snapshot().status==='CONFLICT'&&x.calls.filter(c=>c.method==='PUT').length===1}],
 ['disposed session does not load',async()=>{const x=setup();x.session.dispose();await x.session.load();return x.calls.length===0}]
 ];for(const [n,f] of cases)await check(n,f);
}
test('typed settings session',async t=>{await fixtures(createAttackSettingsSession,createAttackPreferencePolicy(),async(n,f)=>{await t.test(n,async()=>assert.equal(await f(),true));});});
