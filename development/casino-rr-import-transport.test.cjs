'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createRrImportTransport}=require('./casino-rr-import-transport.cjs');
const clock=1800000000000,key='SyntheticKey1234',token='a'.repeat(64),owner=1234;
const input={version:1,confirmed:true,from:clock/1000-5,to:clock/1000};
const outcome={status:'OBSERVED',pages:1,inserted:2,duplicates:0,providerEndObserved:true,outcomeCoverageVerified:false,financialCoverageVerified:false};
const response=(extra={})=>({status:200,ok:true,data:{version:1,owner,generation:2,result:{...outcome},...extra}});
function fixture(overrides={}){
 let state={casinoEnabled:true,foreground:true,connectionConsent:true,historyConsent:true,identity:{id:owner,member:true},verified:{id:owner,permissions:['personal']},session:{id:owner,token,expires:clock+60000},casinoGrant:{owner,allowed:true,expiresAt:clock+60000},historyGeneration:2,connectionEpoch:1,admissionEpoch:1,consentEpoch:1};
 let credential=key,reads=0;const calls=[];
 const f={state,reads:()=>reads,calls,rotate:v=>{credential=v;},setState:v=>{state=v;}};
 f.transport=createRrImportTransport({enabled:true,readState:()=>state,readKey:()=>{reads++;return credential;},send:async(...args)=>{calls.push(args);return response();},now:()=>clock,elapsedNow:()=>0,...overrides});
 return f;
}
test('manual import is disabled by default, requires independent history consent and validates range before credential access',async()=>{
 for(const f of [fixture({enabled:undefined}),fixture({readState:()=>null})]){
  assert.equal((await f.transport.importRange(input)).status,'UNAVAILABLE');assert.equal(f.reads(),0);assert.equal(f.calls.length,0);
 }
 const f=fixture();
 for(const q of [{...input,confirmed:false},{...input,owner},{...input,to:input.to+1},{...input,from:input.to-32*86400}]){
  assert.equal((await f.transport.importRange(q)).status,'INVALID_QUERY');
 }
 f.state.historyConsent=false;assert.equal((await f.transport.importRange(input)).status,'UNAVAILABLE');
 assert.equal(f.reads(),0);assert.equal(f.calls.length,0);
});
test('explicit import sends a fixed private route and header-only credential, returns only normalized counts',async()=>{
 const f=fixture(),value=await f.transport.importRange(input);
 assert.deepEqual(f.calls,[['casino-rr-import','PUT',{Authorization:'Bearer '+token,'X-CoreStaxx-Casino-Key':'ApiKey '+key,Accept:'application/json','Content-Type':'application/json'},JSON.stringify(input)]]);
 assert.equal(value.status,'OBSERVED');assert.equal(value.record.inserted,2);assert.equal(value.record.financialCoverageVerified,false);
 assert.ok(!JSON.stringify(value).includes(key));assert.ok(!JSON.stringify(value).includes(token));
});
test('wrong owner, generation, credential leak, or asserted coverage fails closed',async()=>{
 for(const bad of [response({owner:owner+1}),response({generation:3}),response({result:{...outcome,key}}),response({result:{...outcome,outcomeCoverageVerified:true}})]){
  const f=fixture({send:async()=>bad});assert.equal((await f.transport.importRange(input)).status,'INVALID_RESPONSE');
 }
 const f=fixture();f.rotate('invalid');assert.equal((await f.transport.importRange(input)).status,'ACCESS_REQUIRED');assert.equal(f.calls.length,0);
});
test('revocation, credential rotation, invalidation or disposal suppresses inflight result, busy remains until settlement',async()=>{
 for(const revoke of [f=>{f.state.historyConsent=false;},f=>f.rotate('AnotherKey123456'),f=>f.transport.invalidate(),f=>f.transport.dispose()]){
  let resolve;const f=fixture({send:()=>new Promise(r=>{resolve=r;})});
  const pending=f.transport.importRange(input);assert.equal((await f.transport.importRange(input)).status,'BUSY');revoke(f);
  assert.equal((await f.transport.importRange(input)).status,'BUSY');resolve(response());assert.equal((await pending).status,'STALE');
 }
});
test('rate limiting or raw transport errors never cause automatic resubmission or echo secrets',async()=>{
 let calls=0;const f=fixture({send:async()=>{calls++;return {status:429,ok:false,data:{key}};}});
 assert.deepEqual(await f.transport.importRange(input),{status:'RATE_LIMITED',record:null});assert.equal(calls,1);
 const other=fixture({send:async()=>{throw Error(key);}});assert.deepEqual(await other.transport.importRange(input),{status:'FAILED',record:null});
});
