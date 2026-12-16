'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createCasinoHistoryAdmission,readCasinoHistoryConsent}=require('./casino-history-admission.cjs');
const owner=1234,token='a'.repeat(64),clock=1800000000000;
const record=(generation,enabled,id=owner)=>({version:1,owner:id,generation,enabled});
function fixture(deps={}){
 let state={casinoEnabled:true,privacyTransportEnabled:true,foreground:true,connectionConsent:true,identity:{id:owner,member:true},verified:{id:owner,permissions:['personal']},session:{id:owner,token,expires:clock+60000},connectionEpoch:1,admissionEpoch:1,consentEpoch:1};
 let w=clock,e=0,retired=0,next=record(0,false);const calls=[];
 const f={state,calls,retired:()=>retired,advance:(wall,elapsed=wall)=>{w+=wall;e+=elapsed;},setState:v=>{state=v;},respond:v=>{next=v;}};
 f.admission=createCasinoHistoryAdmission({enabled:true,privacyEnabled:true,readState:()=>state,request:async(...args)=>{calls.push(args);return next;},blockHistoryAccess:()=>{retired++;return true;},now:()=>w,elapsedNow:()=>e,...deps});
 return f;
}
test('history admission is disabled by default, explicit and independent of settings',async()=>{
 const off=fixture({enabled:undefined,privacyEnabled:undefined});
 assert.equal((await off.admission.load()).status,'UNAVAILABLE');assert.equal((await off.admission.withdraw()).status,'UNAVAILABLE');assert.equal(off.calls.length,0);
 const f=fixture();f.state.settingsConsent=true;
 assert.equal(f.admission.model().available,false);
 assert.deepEqual(await f.admission.load(),{status:'READY',record:record(0,false)});
 assert.deepEqual(f.calls,[['casino-history-consent','GET',token,null]]);
 assert.equal(f.admission.model().casinoGrant,null);
 f.respond(record(1,true));
 assert.deepEqual(await f.admission.optIn(record(0,false)),{status:'SAVED',record:record(1,true)});
 assert.deepEqual(f.calls[1],['casino-history-consent','PUT',token,{version:1,expectedGeneration:0,enabled:true}]);
 assert.deepEqual(f.admission.model().casinoGrant,{owner,allowed:true,expiresAt:clock+30000});
 assert.equal((await f.admission.optIn(record(1,true))).status,'UNCHANGED');
 assert.equal(f.calls.length,2);assert.ok(!JSON.stringify(f.admission.model()).includes(token));
});
test('strict owner and generation projection rejects malformed, stale or settings records',async()=>{
 for(const bad of [record(0,true),record(1,true,owner+1),{...record(1,true),revision:4},{...record(1,true),token}]){
  assert.throws(()=>readCasinoHistoryConsent(bad,owner));
  const f=fixture();f.respond(bad);assert.equal((await f.admission.load()).status,'FAILED');assert.equal(f.admission.model().available,false);
 }
 const f=fixture();await f.admission.load();assert.equal((await f.admission.optIn(record(2,false))).status,'CONFLICT');
 f.respond(record(2,true));assert.equal((await f.admission.optIn(record(0,false))).status,'INVALID_RESPONSE');
 assert.equal(f.admission.model().casinoGrant,null);
});
test('history grant expires on either clock, account/permission change, or invalidation',async()=>{
 for(const change of [f=>f.advance(30000,1),f=>f.advance(1,30000),f=>f.advance(-1,0),f=>f.state.verified.permissions=[],f=>f.state.connectionEpoch++,f=>f.admission.invalidate(),f=>f.admission.dispose()]){
  const f=fixture();f.respond(record(1,true));await f.admission.load();assert.equal(f.admission.model().historyConsent,true);
  change(f);assert.equal(f.admission.model().available,false);assert.equal(f.admission.model().casinoGrant,null);assert.ok(f.retired()>=2);
 }
});
test('withdrawal is independent of active history and immediately supersedes pending opt-in',async()=>{
 let resolveOptIn;const calls=[];
 const f=fixture({request:async(route,method,auth,body)=>{
  calls.push([route,method,auth,body]);if(route==='casino-history-withdrawal')return {version:1,withdrawn:true};
  if(method==='GET')return record(0,false);
  return new Promise(r=>{resolveOptIn=r;});
 }});
 await f.admission.load();
 const old=f.admission.optIn(record(0,false));
 assert.equal((await f.admission.load()).status,'BUSY');
 f.state.casinoEnabled=false;f.state.verified.permissions=[];
 assert.deepEqual(await f.admission.withdraw(),{status:'WITHDRAWN',record:null});
 assert.deepEqual(calls[2],['casino-history-withdrawal','PUT',token,{version:1,enabled:false}]);
 resolveOptIn(record(1,true));assert.equal((await old).status,'STALE');
 assert.equal(f.admission.model().casinoGrant,null);
});
test('withdrawal failure or stale response never restores access or retries',async()=>{
 for(const deps of [{request:async()=>{throw Object.assign(Error(token),{status:503});}},{request:async()=>({version:1,withdrawn:true,owner})},{blockHistoryAccess:()=>false}]){
  const f=fixture(deps);const output=await f.admission.withdraw();assert.ok(['UNAVAILABLE','INVALID_RESPONSE','FAILED'].includes(output.status));
  assert.equal(f.admission.model().available,false);assert.ok(!JSON.stringify(output).includes(token));
 }
 let resolve;const f=fixture({request:()=>new Promise(r=>{resolve=r;})});
 const op=f.admission.withdraw();f.state.connectionEpoch++;resolve({version:1,withdrawn:true});
 assert.equal((await op).status,'STALE');
});
test('late reads and malformed caller changes cannot publish a replacement owner grant',async()=>{
 let finish;const f=fixture({request:()=>new Promise(r=>{finish=r;})});
 const op=f.admission.load();f.state.identity={id:owner+1,member:true};finish(record(1,true));
 assert.equal((await op).status,'STALE');assert.equal(f.admission.model().casinoGrant,null);
 const blocked=fixture({blockHistoryAccess:()=>false});assert.equal((await blocked.admission.load()).status,'FAILED');assert.equal(blocked.calls.length,0);
});
test('observed transient lack of foreground or privacy transport permanently fences pending acknowledgements',async()=>{
 let resolve;const f=fixture({request:()=>new Promise(r=>{resolve=r;})});
 let op=f.admission.load();f.state.foreground=false;assert.equal(f.admission.model().available,false);
 f.state.foreground=true;resolve(record(1,true));assert.equal((await op).status,'STALE');
 assert.equal(f.admission.model().casinoGrant,null);
 op=f.admission.withdraw();f.state.privacyTransportEnabled=false;f.admission.model();
 f.state.privacyTransportEnabled=true;resolve({version:1,withdrawn:true});assert.equal((await op).status,'STALE');
});
