'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createCasinoPreferenceTransport,readCasinoPreferenceRecord}=require('./casino-private-client-transport.cjs');
const prefs={mode:'basic',theme:'inherit',games:{slots:false},reportRange:'30d',inactivitySeconds:1800};
const record=(over={})=>({version:1,owner:123,generation:1,revision:1,preferences:prefs,...over});
const fixture=()=>{
 let time=1000,state={casinoEnabled:true,settingsAdmitted:true,settingsConsent:true,connectionConsent:true,
  identity:{id:123,member:true},verified:{id:123,permissions:['personal']},session:{id:123,token:'a'.repeat(64),expires:2000},
  connectionEpoch:1,settingsConsentEpoch:1,admissionEpoch:1},remote=record(),handler=null;
 const calls=[];
 const transport=createCasinoPreferenceTransport({readState:()=>state,now:()=>time,request:async(route,method,auth,body)=>{
  calls.push({route,method,auth,body});
  if(handler)return handler(method,body);
  if(method==='PUT')remote=record({generation:remote.generation||1,revision:remote.revision+1,preferences:body.preferences});
  return structuredClone(remote);
 }});
 return {transport,calls,state,setTime:v=>time=v,setRemote:v=>remote=v,handle:fn=>handler=fn};
};
test('strict nested response, sparse preferences and no owner override',()=>{
 assert.deepEqual(readCasinoPreferenceRecord(record(),123),record());
 assert.deepEqual(readCasinoPreferenceRecord(record({generation:0,revision:0,preferences:null}),123).preferences,null);
 for(const bad of [record({owner:456}),record({token:'secret'}),record({generation:0}),record({revision:0}),record({preferences:{...prefs,consent:true}}),record({preferences:{...prefs,games:{slots:null}}})])
  assert.throws(()=>readCasinoPreferenceRecord(bad,123));
});
test('no requests before explicit admission, consent and live session',async()=>{
 for(const flag of ['casinoEnabled','settingsAdmitted','settingsConsent','connectionConsent']){
  const f=fixture();f.state[flag]=false;assert.equal((await f.transport.load()).status,'UNAVAILABLE');assert.equal(f.calls.length,0);
 }
 const f=fixture();f.setTime(2000);assert.equal((await f.transport.load()).status,'UNAVAILABLE');assert.equal(f.calls.length,0);
});
test('save uses only own fresh revision, preserves sparse values, and rejects invalid edits before transport',async()=>{
 const f=fixture();const first=await f.transport.load();assert.equal(first.status,'READY');
 assert.equal((await f.transport.save(record({owner:456}),prefs)).status,'FAILED');assert.equal(f.calls.length,1);
 assert.equal((await f.transport.save(first.record,{...prefs,consent:true})).status,'FAILED');assert.equal(f.calls.length,1);
 const saved=await f.transport.save(first.record,{...prefs,theme:'dark'});
 assert.equal(saved.status,'SAVED');assert.equal(saved.record.revision,2);
 assert.deepEqual(f.calls.map(c=>c.method),['GET','GET','PUT']);
 assert.deepEqual(f.calls[2].body,{version:1,expectedGeneration:1,expectedRevision:1,preferences:{...prefs,theme:'dark'}});
 assert.ok(f.calls.every(c=>c.route==='casino-preferences'));
 assert.equal((await f.transport.save(first.record,prefs)).status,'CONFLICT');
 assert.equal(f.calls.filter(c=>c.method==='PUT').length,1);
});
test('first save, no-op, stale or wrong-owner server response and 409 without retry',async()=>{
 const f=fixture();const empty=record({generation:0,revision:0,preferences:null});f.setRemote(empty);
 const saved=await f.transport.save(empty,prefs);assert.equal(saved.status,'SAVED');assert.equal(saved.record.generation,1);
 assert.equal((await f.transport.save(saved.record,prefs)).status,'UNCHANGED');
 f.handle(async(method)=>{if(method==='PUT')throw Object.assign(Error('private provider detail'),{status:409});return record();});
 const conflict=await f.transport.save(saved.record,{...prefs,theme:'light'});assert.equal(conflict.status,'CONFLICT');
 assert.deepEqual(f.calls.slice(-3).map(c=>c.method),['GET','PUT','GET']);
 f.handle(async()=>record({owner:456}));assert.deepEqual(await f.transport.load(),{status:'FAILED',record:null});
});
test('account epoch change, expiry, disposal and concurrent calls discard delayed responses',async()=>{
 for(const invalidate of [f=>f.state.connectionEpoch++,f=>f.state.admissionEpoch++,f=>f.state.settingsConsentEpoch++,f=>f.setTime(2000),f=>f.transport.dispose()]){
  const f=fixture();let release;f.handle(()=>new Promise(r=>{release=r;}));
  const pending=f.transport.load();assert.equal((await f.transport.load()).status,'BUSY');
  invalidate(f);release(record());assert.deepEqual(await pending,{status:'STALE',record:null});
 }
});
test('account change after PUT starts never returns a stale private response',async()=>{
 const f=fixture();let release,started;const ready=new Promise(r=>{started=r;});
 f.handle(async(method)=>{if(method==='GET')return record();started();return new Promise(r=>{release=r;});});
 const saving=f.transport.save(record(),{...prefs,theme:'dark'});await ready;
 f.state.settingsConsent=false;release(record({revision:2,preferences:{...prefs,theme:'dark'}}));
 assert.deepEqual(await saving,{status:'STALE',record:null});
});
