'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createCasinoRrHistoryClient,readRrReport}=require('./casino-rr-history-client.cjs');
const query={from:1,to:1000,groupBy:'day',inactivitySeconds:1800};
const record=()=>({version:1,owner:11,generation:2,query:{...query},report:{scope:'rr-settled-outcomes-v1',financialCoverageVerified:false,
 coverage:{from:1,to:1000,coveredSeconds:0,totalSeconds:1000,state:'missing',gaps:[{from:1,to:1000}]},
 calendar:[{period:'1970-01-01',from:1,to:1000,coverage:'missing',coveredSeconds:0,totalSeconds:1000,observed:1,wins:1,losses:0,count:null}],
 sessions:[{first:100,last:100,observed:1,wins:1,losses:0,observedSpanSeconds:0,complete:false,kind:'derived-observation-cluster'}]}});
function fixture(){
 const state={casinoEnabled:true,foreground:true,connectionConsent:true,historyConsent:true,historyGeneration:2,
 identity:{id:11,member:true},verified:{id:11,permissions:['personal']},session:{id:11,token:'a'.repeat(64),expires:2000000},
 casinoGrant:{owner:11,allowed:true,expiresAt:1900000},connectionEpoch:1,admissionEpoch:1,consentEpoch:1};
 let response=record,wall=1000000,elapsed=0;const calls=[];
 const client=createCasinoRrHistoryClient({readState:()=>state,request:async(...args)=>{calls.push(args);return response();},now:()=>wall,elapsedNow:()=>elapsed});
 return {state,client,calls,reply:fn=>{response=fn;},advance:()=>{elapsed+=30000;}};
}
test('history client requires independent owner consent and grant, not settings consent',async()=>{
 const f=fixture();f.state.historyConsent=false;f.state.settingsConsent=true;
 assert.equal((await f.client.load(query)).status,'UNAVAILABLE');assert.equal(f.calls.length,0);
 f.state.historyConsent=true;f.state.casinoGrant.allowed=false;
 assert.equal((await f.client.load(query)).status,'UNAVAILABLE');assert.equal(f.calls.length,0);
});
test('canonical historical request and immutable observed-only response',async()=>{
 const f=fixture(),r=await f.client.load(query);assert.equal(r.status,'READY');
 assert.deepEqual(f.calls,[['casino-rr-history?from=1&to=1000&groupBy=day&inactivitySeconds=1800','GET','a'.repeat(64),null]]);
 assert.equal(r.record.report.calendar[0].count,null);assert.equal(r.record.report.financialCoverageVerified,false);
 assert.equal(Object.isFrozen(r.record.report.coverage.gaps[0]),true);
 assert.equal((await f.client.load({...query,owner:22})).status,'INVALID_QUERY');assert.equal(f.calls.length,1);
});
test('report rejects cross-owner, wrong generation, fabricated zero, totals and financial coverage',()=>{
 for(const modify of [v=>{v.owner=22;},v=>{v.generation=3;},v=>{v.report.calendar[0].count=0;},v=>{v.report.financialCoverageVerified=true;},v=>{v.report.coverage.gaps=[];},v=>{v.report.sessions[0].wins=0;},v=>{v.report.calendar=[];}]){
  const v=record();modify(v);assert.throws(()=>readRrReport(v,11,2,query));
 }
});
test('verified zero is distinct from unknown count',()=>{
 const v=record();v.report.coverage={from:1,to:1000,coveredSeconds:1000,totalSeconds:1000,state:'verified',gaps:[]};
 Object.assign(v.report.calendar[0],{coverage:'verified',coveredSeconds:1000,observed:0,wins:0,count:0});v.report.sessions=[];
 assert.equal(readRrReport(v,11,2,query).report.calendar[0].count,0);
});
test('late history responses are discarded on consent, owner scope or elapsed expiry',async()=>{
 for(const invalidate of [f=>{f.state.historyConsent=false;},f=>{f.state.connectionEpoch++;},f=>f.advance(),f=>f.client.dispose()]){
  const f=fixture();let resolve;f.reply(()=>new Promise(r=>{resolve=r;}));const pending=f.client.load(query);
  assert.equal((await f.client.load(query)).status,'BUSY');invalidate(f);resolve(record());assert.equal((await pending).status,'STALE');
 }
});
test('bounded server errors do not retry or leak details',async()=>{
 const f=fixture();f.reply(()=>{throw Object.assign(Error('private detail'),{status:413});});
 assert.deepEqual(await f.client.load(query),{status:'RANGE_TOO_LARGE',record:null});assert.equal(f.calls.length,1);
});
