'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createPreferencePilotScope,PILOT_ID}=require('./module-preference-pilot-scope.cjs');
function fixture(){
 const token='a'.repeat(64),calls=[];
 let s={pilotEnabled:true,pilotPlayerId:123,identity:{id:123,member:true},verified:{id:123,permissions:['personal','status_bar']},session:{id:123,token,expires:2000},connectionConsent:true,preferenceConsent:true,connectionEpoch:1,consentEpoch:1},time=1000;
 const bridge=createPreferencePilotScope({readState:()=>s,now:()=>time,request:async(...args)=>{calls.push(args);return {ok:true};}});
 return {token,calls,bridge,change:patch=>{s={...s,...patch};},state:()=>s,time:t=>{time=t;}};
}
test('pilot requires explicitly enabled matching verified account, session and both consents',()=>{
 const f=fixture();assert.equal(f.bridge.currentScope().userId,'123');assert.equal(f.bridge.currentAuthority()[PILOT_ID].permitted,true);
 assert.deepEqual(f.calls,[]);
 for(const patch of [{pilotEnabled:false},{pilotPlayerId:456},{identity:{id:123,member:false}},{verified:{id:456,permissions:['personal','status_bar']}},{session:{...f.state().session,id:456}},{connectionConsent:false},{preferenceConsent:false},{verified:{id:123,permissions:['personal']}}]){
  const before=f.state();f.change(patch);assert.equal(f.bridge.currentScope(),null);assert.equal(f.bridge.currentAuthority()[PILOT_ID].permitted,false);f.change(before);
 }
 f.time(2000);assert.equal(f.bridge.currentScope(),null);
});
test('generation changes invalidate previously captured scope even with same token',()=>{
 const f=fixture(),first=f.bridge.currentScope();
 f.change({consentEpoch:2});const second=f.bridge.currentScope();assert.ok(second.epoch>first.epoch);
 f.change({connectionEpoch:2});assert.ok(f.bridge.currentScope().epoch>second.epoch);
});
test('only fresh uncached preference route GET/PUT dispatches through injected transport',async()=>{
 const f=fixture(),b=f.bridge;
 await b.request('module-preferences','GET',f.token,null);
 await b.request('module-preferences','PUT',f.token,{version:1,expectedRevision:0,patch:{[PILOT_ID]:true}});
 await assert.rejects(()=>b.request('me','GET',f.token,null));
 await assert.rejects(()=>b.request('module-preferences','GET','b'.repeat(64),null));
 f.change({preferenceConsent:false});await assert.rejects(()=>b.request('module-preferences','GET',f.token,null));
 assert.equal(f.calls.length,2);assert.equal(f.calls[0][0],'module-preferences');
});
test('late response after consent or generation change is rejected',async()=>{
 const f=fixture();let release;
 const b=createPreferencePilotScope({readState:f.state,now:()=>1000,request:()=>new Promise(resolve=>{release=resolve;})});
 const pending=b.request('module-preferences','GET',f.token,null);
 f.change({consentEpoch:2});release({userId:'123'});await assert.rejects(pending,e=>e.status===403);
});
