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
