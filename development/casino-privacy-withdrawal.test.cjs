'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createCasinoWithdrawal}=require('./casino-privacy-withdrawal.cjs');
function fixture(){
 const state={privacyTransportEnabled:true,casinoEnabled:false,foreground:true,connectionConsent:true,identity:{id:123,member:true},verified:{id:123,permissions:[]},session:{id:123,token:'a'.repeat(64),expires:100000},connectionEpoch:1};
 const calls=[];let block=true,handler=async()=>({version:1,withdrawn:true}),wall=1000;
 const api=createCasinoWithdrawal({readState:()=>state,now:()=>wall,elapsedNow:()=>wall,blockPrivateAccess:()=>{calls.push('blocked');return block;},request:async(...args)=>{calls.push(args);return handler();}});
 return {state,calls,api,handle:fn=>handler=fn,block:v=>block=v,tick:n=>wall+=n};
}
test('privacy withdrawal explicitly blocks local access before exact authenticated request, even with Casino disabled',async()=>{
 const f=fixture();assert.deepEqual(f.calls,[]);assert.deepEqual(await f.api.withdraw(),{status:'WITHDRAWN'});
 assert.deepEqual(f.calls,['blocked',['casino-settings-withdrawal','PUT','a'.repeat(64),{version:1,enabled:false}]]);
});
test('disabled transport, unavailable member or failed local closure never sends a request',async()=>{
 for(const change of [f=>f.state.privacyTransportEnabled=false,f=>f.state.identity.member=false,f=>f.state.session.expires=1000,f=>f.block(false)]){
  const f=fixture();change(f);assert.notEqual((await f.api.withdraw()).status,'WITHDRAWN');assert.ok(f.calls.every(x=>x==='blocked'));
 }
});
test('delayed withdrawal acknowledgements cannot survive account change, timeout or disposal',async()=>{
 for(const transition of [f=>f.state.connectionEpoch++,f=>f.tick(30000),f=>f.api.invalidate(),f=>f.api.dispose()]){
  const f=fixture();let release;f.handle(()=>new Promise(r=>{release=r;}));const pending=f.api.withdraw();
  assert.equal((await f.api.withdraw()).status,'BUSY');transition(f);release({version:1,withdrawn:true});
  assert.equal((await pending).status,'STALE');
 }
});
test('no automatic retry or restoration after failed or malformed acknowledgement',async()=>{
 const f=fixture();f.handle(async()=>{throw Object.assign(Error('private detail'),{status:503});});
 assert.deepEqual(await f.api.withdraw(),{status:'UNAVAILABLE'});assert.equal(f.calls.length,2);
 f.handle(async()=>({version:1,withdrawn:true,owner:123}));assert.equal((await f.api.withdraw()).status,'FAILED');assert.equal(f.calls.length,4);
});
