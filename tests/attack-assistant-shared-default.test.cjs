'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {suiteDefaultDecision,createReceiptConsentClient}=require('../development/attack-assistant/receipt-client.cjs');
function cases(decide,make,check){
 const now=200000000,accepted='staxx-shared-data-v1',disabled={revision:0,enabled:false,enabledAt:null},active={revision:1,enabled:true,enabledAt:now};
 function setup({server=disabled,local=null,policy=accepted,activity=true}={}){
  let s={actorId:1,deviceScope:'tab-a',epoch:'e1',auth:'fixture',now,maxConsentAgeMs:60000,available:true,permitted:true,consent:true,activityConsent:activity,suiteSharingPolicy:policy},r={...server},c=local,calls=[],hook=null;
  const client=make({readScope:()=>s,readChoice:()=>c,writeChoice:(a,d,v)=>{c=v;return true},eraseJournal:()=>true,request:async(route,method,auth,body)=>{calls.push({route,method,body});if(hook)await hook(method);if(method==='PUT'){if(body.expectedRevision!==r.revision)throw Object.assign(Error(),{status:409});r={revision:r.revision+1,enabled:body.enabled,enabledAt:body.enabled?now:null};}return {...r}}});
  return {client,calls,set:v=>s={...s,...v},get local(){return c},remote:v=>r=v,hook:f=>hook=f};
 }
 const tests=[
 ['accepted suite default initializes missing record',async()=>{const x=setup();await x.client.initializeDefault();return x.client.snapshot().shareReceipts&&x.calls.at(-1).body.expectedRevision===0}],
 ['prior policy not treated as acceptance',async()=>{const x=setup({policy:'factionstaxx-2026-11-v2'});await x.client.initializeDefault();return x.calls.length===0&&!x.client.snapshot().shareReceipts}],
 ['existing disabled server record preserved',async()=>{const x=setup({server:{revision:2,enabled:false,enabledAt:null}});await x.client.initializeDefault();return x.calls.length===1&&!x.client.snapshot().shareReceipts}],
 ['local opt-out preserved',async()=>{const x=setup({local:{enabled:false,withdrawalPending:false}});await x.client.initializeDefault();return x.calls.length===0&&!x.client.snapshot().shareReceipts}],
 ['pending withdrawal preserved',async()=>{const x=setup({local:{enabled:false,withdrawalPending:true}});await x.client.initializeDefault();return x.calls.length===0&&!x.client.snapshot().shareReceipts}],
 ['adopt already enabled account without new PUT',async()=>{const x=setup({server:active});await x.client.initializeDefault();return x.client.snapshot().shareReceipts&&x.calls.length===1&&x.local.revision===1}],
 ['activity disabled not initialized',async()=>{const x=setup({activity:false});await x.client.initializeDefault();return x.calls.length===0}],
 ['concurrent withdrawal CAS conflict never retry opt-in',async()=>{const x=setup();x.hook(m=>{if(m==='PUT')x.remote({revision:1,enabled:false,enabledAt:null});});await x.client.initializeDefault();return x.calls.filter(c=>c.method==='PUT').length===1&&!x.client.snapshot().shareReceipts}],
 ['policy withdrawn during GET blocks default',async()=>{const x=setup();x.hook(()=>x.set({suiteSharingPolicy:null}));await x.client.initializeDefault();return x.calls.length===1&&!x.client.snapshot().shareReceipts}],
 ['no automatic initialization on creation',()=>setup().calls.length===0],
 ['invalid record does not grant',()=>decide({acceptedPolicy:accepted,activityConsent:true,localChoice:null,serverRecord:{enabled:true,revision:0}})==='preserve-server']
 ];return (async()=>{for(const [n,f] of tests)await check(n,f)})();
}
test('shared default consent',async t=>{await cases(suiteDefaultDecision,createReceiptConsentClient,async(n,f)=>{await t.test(n,async()=>assert.equal(await f(),true));});});
