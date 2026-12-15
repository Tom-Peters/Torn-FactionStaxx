'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createPreferenceTransport}=require('./module-preference-transport.cjs');
const record=(revision,values,userId='123')=>({userId,version:1,revision,values});
const valid={userId:'123',auth:'fixture',epoch:1,enabled:true,consent:true};
test('preference transport remains idle without consent or feature enablement',async()=>{
 let calls=0,scope={...valid,consent:false};
 const api=createPreferenceTransport({currentScope:()=>scope,request:async()=>{calls++;}});
 assert.equal((await api.load()).status,'UNAVAILABLE');scope={...valid,enabled:false};
 assert.equal((await api.save(record(0,{}),{},[])).status,'UNAVAILABLE');assert.equal(calls,0);
});
test('writes are revisioned field patches, retaining unrelated stored fields',async()=>{
 const calls=[],latest=record(2,{training:true,future:true});
 const api=createPreferenceTransport({currentScope:()=>valid,request:async(...a)=>{calls.push(a);return a[1]==='GET'?latest:record(3,{training:false,future:true});}});
 const result=await api.save(record(1,{training:true}),{training:false},['training']);
 assert.equal(result.status,'SAVED');assert.equal(result.record.values.future,true);
 assert.deepEqual(calls.map(a=>a.slice(0,3)),[['module-preferences','GET','fixture'],['module-preferences','PUT','fixture']]);
 assert.deepEqual({...calls[1][3].patch},{training:false});assert.equal(calls[1][3].expectedRevision,2);
});
test('conflict response re-reads once and never automatically retries mutation',async()=>{
 const methods=[];let reads=0;
 const api=createPreferenceTransport({currentScope:()=>valid,request:async(route,method)=>{methods.push(method);if(method==='PUT')throw Object.assign(Error('private'),{status:409});return ++reads===1?record(1,{training:true}):record(2,{training:false});}});
 const r=await api.save(record(1,{training:true}),{training:false},['training']);
 assert.equal(r.status,'CONFLICT');assert.equal(r.record.revision,2);assert.deepEqual(methods,['GET','PUT','GET']);
});
test('account switch while awaiting read drops response and blocks writes and overlapping operations',async()=>{
 let scope=valid,release,calls=0;
 const api=createPreferenceTransport({currentScope:()=>scope,request:()=>{calls++;return new Promise(resolve=>{release=resolve;});}});
 const saving=api.save(record(1,{training:true}),{training:false},['training']);
 assert.equal((await api.load()).status,'BUSY');scope={...valid,userId:'456',epoch:2};release(record(1,{training:true}));
 assert.equal((await saving).status,'STALE');assert.equal(calls,1);
 assert.equal((await api.save(record(1,{}),{},[])).status,'FAILED');assert.equal(calls,1);
});
