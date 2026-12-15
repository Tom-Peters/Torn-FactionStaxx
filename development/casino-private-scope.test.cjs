'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createCasinoPrivateScope}=require('./casino-private-scope.cjs');
function fixture(){
 let time=1000,elapsed=0,id=11,token='a'.repeat(64),epoch=1,foreground=true,enabled=true,permission=true,grant=null,reply=null;
 const calls=[];
 const readState=()=>({identity:{id,member:true},verified:{id,permissions:permission?['personal']:[]},session:{id,token,expires:100000},connectionConsent:true,foreground,casinoEnabled:enabled,privacyTransportEnabled:true,connectionEpoch:epoch,admissionEpoch:epoch,settingsConsentEpoch:epoch,consentEpoch:epoch,casinoGrant:grant,settingsConsent:true,settingsAdmitted:true});
 const request=async(route,method,auth,body)=>{
  calls.push({route,method,auth,body});
  if(reply)return reply(route);
  if(route==='casino-settings-consent')return {version:1,owner:id,generation:1,revision:1,enabled:true};
  if(route==='casino-preferences')return {version:1,owner:id,generation:1,revision:1,preferences:null};
  if(route==='casino-settings-withdrawal')return {version:1,withdrawn:true};
  throw Error('unexpected');
 };
 const scope=createCasinoPrivateScope({readState,request,readRegistry:()=>({get:()=>({id:'feature.casino',version:'0.1.0'})}),mountDashboard:()=>{throw Error('unexpected mount');},mountSettings:()=>{throw Error('unexpected mount');},now:()=>time,elapsedNow:()=>elapsed});
 return {scope,calls,changeAccount:()=>{id=22;token='b'.repeat(64);epoch++;},background:()=>{foreground=false;},disable:()=>{enabled=false;},revoke:()=>{permission=false;},advance:()=>{time+=30001;elapsed+=30001;},grant:()=>{grant={owner:id,allowed:true,expiresAt:99999};},reply:fn=>{reply=fn;}};
}
test('requires fresh owner admission for settings and never derives history grant',async()=>{
 const {scope,calls,advance}=fixture();
 assert.equal((await scope.loadPreferences()).status,'UNAVAILABLE');assert.equal(calls.length,0);
 assert.equal((await scope.loadConsent()).status,'READY');
 assert.equal((await scope.loadPreferences()).status,'READY');
 assert.equal(scope.model().navigation.available,false);
 advance();assert.equal((await scope.loadPreferences()).status,'UNAVAILABLE');
 assert.equal(calls.length,2);
});
test('withdrawal blocks immediately and remains closed even after failed server acknowledgement',async()=>{
 const f=fixture(),{scope,calls}=f;await scope.loadConsent();
 f.reply(()=>{assert.equal(scope.model().privacy.blocked,true);return {version:1,withdrawn:false};});
 assert.equal((await scope.withdraw()).status,'FAILED');
 assert.equal((await scope.loadPreferences()).status,'UNAVAILABLE');
 assert.equal((await scope.loadConsent()).status,'UNAVAILABLE');
 assert.equal(calls.length,2);assert.equal(calls[1].route,'casino-settings-withdrawal');
});
test('account switch fences late response and cannot send withdrawal for replacement owner',async()=>{
 const f=fixture();let resolve;f.reply(()=>new Promise(r=>{resolve=r;}));
 const pending=f.scope.loadConsent();f.changeAccount();
 assert.equal(f.scope.model().privacy.blocked,true);
 resolve({version:1,owner:11,generation:1,revision:1,enabled:true});
 assert.equal((await pending).status,'STALE');
 assert.equal((await f.scope.withdraw()).status,'UNAVAILABLE');assert.equal(f.calls.length,1);
});
test('explicit invalidation never reopens even for same identity',async()=>{
 const {scope,calls}=fixture();assert.equal(scope.invalidate(),true);
 assert.equal((await scope.loadConsent()).status,'UNAVAILABLE');
 assert.equal((await scope.withdraw()).status,'UNAVAILABLE');assert.equal(calls.length,0);
});
test('disabled Casino or revoked personal permission still permits explicit privacy-only withdrawal',async()=>{
 for(const change of ['disable','revoke']){
  const f=fixture();f[change]();assert.equal((await f.scope.loadConsent()).status,'UNAVAILABLE');
  assert.equal((await f.scope.withdraw()).status,'WITHDRAWN');assert.equal(f.calls.length,1);
 }
});
test('backgrounded scope cannot use privacy transport or reopen',async()=>{
 const f=fixture();f.background();assert.equal((await f.scope.withdraw()).status,'UNAVAILABLE');
 assert.equal(f.scope.model().privacy.blocked,true);assert.equal(f.calls.length,0);
});
