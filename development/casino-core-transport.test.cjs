'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createCasinoCoreTransport}=require('./casino-core-transport.cjs');
const token='a'.repeat(64);
function fixture(){
 let state={identity:{id:11,member:true},verified:{id:11,permissions:['personal']},session:{id:11,token,expires:2000},
 foreground:true,connectionConsent:true,casinoEnabled:true,privacyTransportEnabled:true,connectionEpoch:1,admissionEpoch:1,settingsConsentEpoch:1};
 let reply=()=>({version:1});const calls=[];
 const transport=createCasinoCoreTransport({readState:()=>state,now:()=>1000,request:async(...args)=>{calls.push(args);return reply();}});
 return {transport,calls,change:patch=>{state={...state,...patch};},reply:fn=>{reply=fn;}};
}
test('only three explicit CoreStaxx routes with owner session and exact request envelopes',async()=>{
 const f=fixture(),t=f.transport;
 await t.request('casino-settings-consent','GET',token,null);
 await t.request('casino-settings-consent','PUT',token,{version:1,expectedGeneration:0,expectedRevision:0,enabled:true});
 await t.request('casino-settings-withdrawal','PUT',token,{version:1,enabled:false});
 assert.equal(f.calls.length,3);
 for(const [route,method,body,status] of [['casino-history','GET',null,404],['casino-preferences?owner=11','GET',null,404],['casino-preferences','POST',null,405],['casino-settings-withdrawal','GET',null,405],['casino-settings-withdrawal','PUT',{version:1,enabled:false,owner:11},400],['casino-settings-consent','PUT',{version:1,expectedGeneration:1,expectedRevision:1,enabled:false},400]])
  await assert.rejects(t.request(route,method,token,body),{status});
 assert.equal(f.calls.length,3);
});
test('withdrawal remains available without presentation permission, but only with valid owner session',async()=>{
 const f=fixture();f.change({casinoEnabled:false,verified:{id:11,permissions:[]}});
 await assert.rejects(f.transport.request('casino-preferences','GET',token,null),{status:403});
 await f.transport.request('casino-settings-withdrawal','PUT',token,{version:1,enabled:false});
 await assert.rejects(f.transport.request('casino-settings-withdrawal','PUT','b'.repeat(64),{version:1,enabled:false}),{status:403});
 assert.equal(f.calls.length,1);
});
test('stale response fenced on explicit invalidation and identity transition',async()=>{
 for(const change of [f=>f.transport.invalidate(),f=>f.change({connectionEpoch:2}),f=>f.change({foreground:false})]){
  const f=fixture();let resolve;f.reply(()=>new Promise(r=>{resolve=r;}));
  const pending=f.transport.request('casino-preferences','GET',token,null);change(f);resolve({owner:11,private:true});
  await assert.rejects(pending,{status:403});assert.equal(f.calls.length,1);
 }
});
test('preserves bounded status without leaking backend error details or retrying',async()=>{
 const f=fixture();f.reply(()=>{throw Object.assign(Error('private backend detail'),{status:409});});
 await assert.rejects(f.transport.request('casino-preferences','GET',token,null),{status:409,message:'Casino transport unavailable'});
 assert.equal(f.calls.length,1);f.transport.dispose();await assert.rejects(f.transport.request('casino-preferences','GET',token,null),{status:403});
});

const {createCasinoPrivateScope}=require('./casino-private-scope.cjs');
const {createCasinoWithdrawal}=require('./casino-privacy-withdrawal.cjs');
test('composed private scope uses only the approved owner settings routes',async()=>{
 const state={identity:{id:11,member:true},verified:{id:11,permissions:['personal']},session:{id:11,token,expires:2000},
 foreground:true,connectionConsent:true,casinoEnabled:true,privacyTransportEnabled:true,connectionEpoch:1,admissionEpoch:1,settingsConsentEpoch:1,consentEpoch:1};
 const readState=()=>state,now=()=>1000,elapsedNow=()=>0,calls=[];
 let consent={version:1,owner:11,generation:0,revision:0,enabled:false};
 let preferences={version:1,owner:11,generation:0,revision:0,preferences:null};
 const transport=createCasinoCoreTransport({readState,now,request:async(route,method,auth,body)=>{
  assert.equal(auth,token);calls.push([route,method]);
  if(route==='casino-settings-consent'){
   if(method==='PUT'){assert.equal(body.expectedRevision,consent.revision);consent={...consent,generation:1,revision:1,enabled:true};}
   return {...consent};
  }
  if(route==='casino-preferences'){
   assert.equal(consent.enabled,true);
   if(method==='PUT'){assert.equal(body.expectedRevision,preferences.revision);preferences={...preferences,generation:1,revision:1,preferences:body.preferences};}
   return structuredClone(preferences);
  }
  assert.equal(route,'casino-settings-withdrawal');assert.equal(scope.model().privacy.blocked,true);
  consent={...consent,enabled:false,revision:2};preferences={...preferences,preferences:null,revision:2};
  return {version:1,withdrawn:true};
 }});
 const scope=createCasinoPrivateScope({readState,now,elapsedNow,request:transport.request,readRegistry:()=>null,mountDashboard(){throw Error('unexpected');},mountSettings(){throw Error('unexpected');}});
 assert.equal((await scope.loadPreferences()).status,'UNAVAILABLE');assert.equal(calls.length,0);
 const first=await scope.loadConsent();assert.equal(first.status,'READY');assert.equal(first.record.enabled,false);
 assert.equal((await scope.enableConsent(first.record)).status,'SAVED');
 const empty=await scope.loadPreferences();assert.equal(empty.status,'READY');
 const prefs={mode:'basic',theme:'inherit',games:{slots:false},reportRange:'30d',inactivitySeconds:1800};
 const saved=await scope.savePreferences(empty.record,prefs);assert.equal(saved.status,'SAVED');assert.deepEqual(saved.record.preferences,prefs);
 assert.equal((await scope.withdraw()).status,'WITHDRAWN');assert.equal((await scope.loadPreferences()).status,'UNAVAILABLE');
 assert.deepEqual(calls,[['casino-settings-consent','GET'],['casino-settings-consent','PUT'],['casino-preferences','GET'],['casino-preferences','GET'],['casino-preferences','PUT'],['casino-settings-withdrawal','PUT']]);
 scope.dispose();transport.dispose();
});
test('standalone withdrawal works without a personal scope and never exposes settings',async()=>{
 const f=fixture();f.change({casinoEnabled:false,verified:{id:11,permissions:[]}});
 let blocked=0;f.reply(()=>{assert.equal(blocked,1);return {version:1,withdrawn:true};});
 const state={identity:{id:11,member:true},verified:{id:11,permissions:[]},session:{id:11,token,expires:2000},foreground:true,connectionConsent:true,privacyTransportEnabled:true,connectionEpoch:1};
 const withdrawal=createCasinoWithdrawal({readState:()=>state,request:f.transport.request,now:()=>1000,elapsedNow:()=>0,blockPrivateAccess:()=>{blocked++;return true;}});
 assert.deepEqual(await withdrawal.withdraw(),{status:'WITHDRAWN'});assert.equal(f.calls.length,1);
 assert.equal(f.calls[0][0],'casino-settings-withdrawal');withdrawal.dispose();f.transport.dispose();
});
