'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {readCasinoConsentRecord,createCasinoOwnerAdmission}=require('./casino-owner-admission-handshake.cjs');
const record=(over={})=>({version:1,owner:123,generation:0,revision:0,enabled:false,...over});
function fixture(){
 let wall=1000,elapsed=1000,remote=record(),handler=null;
 const state={casinoEnabled:true,foreground:true,connectionConsent:true,identity:{id:123,member:true},verified:{id:123,permissions:['personal']},
 session:{id:123,token:'a'.repeat(64),expires:200000},connectionEpoch:1,admissionEpoch:1,settingsConsentEpoch:1};
 const calls=[],api=createCasinoOwnerAdmission({readState:()=>state,now:()=>wall,elapsedNow:()=>elapsed,request:async(route,method,auth,body)=>{
  calls.push({route,method,auth,body});if(handler)return handler(method,body);
  if(method==='PUT')remote=record({generation:remote.generation||1,revision:remote.revision+1,enabled:body.enabled});
  return structuredClone(remote);
 }});
 return {api,state,calls,handle:fn=>handler=fn,tick:(w,e=w)=>{wall+=w;elapsed+=e;}};
}
test('strict owner consent record validation',()=>{
 assert.deepEqual(readCasinoConsentRecord(record(),123),record());
 for(const bad of [record({owner:456}),record({enabled:true}),record({revision:1}),record({generation:1,enabled:true}),record({historyConsent:true}),record({token:'secret'})])assert.throws(()=>readCasinoConsentRecord(bad,123));
});
test('no implicit connection, read does not grant storage consent, explicit changes use revision CAS',async()=>{
 const f=fixture();assert.equal(f.api.model().available,false);assert.equal(f.calls.length,0);
 const first=await f.api.load();assert.equal(first.status,'READY');assert.equal(f.api.model().settingsAdmitted,false);
 const saved=await f.api.change(first.record,true);assert.equal(saved.status,'SAVED');assert.equal(f.api.model().settingsAdmitted,true);
 assert.deepEqual(f.calls.map(c=>[c.route,c.method,c.body]),[['casino-settings-consent','GET',null],['casino-settings-consent','PUT',{version:1,expectedGeneration:0,expectedRevision:0,enabled:true}]]);
 assert.equal((await f.api.change(first.record,false)).status,'CONFLICT');
 assert.equal(f.calls.length,2);
 const withdrawn=await f.api.change(saved.record,false);assert.equal(withdrawn.status,'SAVED');assert.equal(f.api.model().settingsAdmitted,false);
 assert.equal(f.api.model().record.revision,2);assert.equal(f.calls.length,3);
});
test('admission expires from request start using wall and monotonic clocks',async()=>{
 for(const advance of [[30000,0],[0,30000],[-1,1],[1,-1]]){
  const f=fixture();await f.api.load();f.tick(...advance);assert.equal(f.api.model().available,false);
 }
 const f=fixture();let release;f.handle(()=>new Promise(r=>{release=r;}));const p=f.api.load();f.tick(30000);release(record());assert.equal((await p).status,'STALE');
});
test('stale accounts, revoked permissions, expired session and disposal discard in-flight responses',async()=>{
 for(const transition of [f=>f.state.connectionEpoch++,f=>f.state.settingsConsentEpoch++,f=>f.state.foreground=false,f=>f.state.verified.permissions=[],f=>f.state.session.expires=1000,f=>f.api.invalidate(),f=>f.api.dispose()]){
  const f=fixture();let release;f.handle(()=>new Promise(r=>{release=r;}));const p=f.api.load();transition(f);release(record());assert.equal((await p).status,'STALE');assert.equal(f.api.model().available,false);
 }
});
test('withdrawal immediately closes local access; conflict never retries or restores it',async()=>{
 const f=fixture();const first=await f.api.load(),saved=await f.api.change(first.record,true);let reject;
 f.handle(()=>new Promise((_,r)=>{reject=r;}));const p=f.api.change(saved.record,false);
 assert.equal(f.api.model().settingsAdmitted,false);assert.equal((await f.api.load()).status,'BUSY');
 reject(Object.assign(Error('private detail'),{status:409}));assert.deepEqual(await p,{status:'CONFLICT',record:null});assert.equal(f.calls.length,3);
 assert.equal(f.api.model().available,false);
});
test('invalid responses, denied service and absent local admission fail closed',async()=>{
 const f=fixture();f.handle(async()=>record({owner:456}));assert.equal((await f.api.load()).status,'FAILED');
 f.handle(async()=>{throw Object.assign(Error('internal detail'),{status:503});});assert.deepEqual(await f.api.load(),{status:'UNAVAILABLE',record:null});
 f.state.casinoEnabled=false;assert.equal((await f.api.load()).status,'UNAVAILABLE');assert.equal(f.calls.length,2);
});
