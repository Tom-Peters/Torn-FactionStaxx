'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=name=>fs.readFileSync(path.resolve(__dirname,'../src/features/combat',name+'.js'),'utf8');
function fixture(){
 const calls=[],ctx={URL,identity:{id:123},fsCombatEpoch:1,validApiKey:key=>typeof key==='string'&&key.length===16,
  localStorage:{getItem:()=>null,setItem(){throw Error('Unexpected storage write');}},
  send:()=>new Promise((resolve,reject)=>calls.push({resolve,reject}))};
 const request=vm.runInNewContext(read('ffscouter-device-cache')+'\n'+read('ffscouter-transport')+'\nfsFFTransport=send;fsFFRequest',ctx);
 return {calls,ctx,check:(key='a'.repeat(16))=>request('check-key?key='+key)};
}
test('registration coalesces only matching credentials, account and combat epoch',async()=>{
 const {calls,ctx,check}=fixture();
 const original=check(),same=check(),otherKey=check('b'.repeat(16));
 assert.equal(calls.length,2);
 calls[0].resolve({registered:true});calls[1].resolve({registered:false});
 const a=await original,b=await same;a.registered=false;
 assert.equal(b.registered,true);assert.equal((await otherKey).registered,false);
 assert.equal((await check()).registered,true);
 ctx.identity={id:456};const otherOwner=check();
 assert.equal(calls.length,3);calls[2].resolve({registered:true});await otherOwner;
 ctx.fsCombatEpoch++;const newEpoch=check();assert.equal(calls.length,4);
 calls[3].resolve({registered:false});assert.equal((await newEpoch).registered,false);
});
test('a pending registration from an old epoch cannot complete or replace a newer answer',async()=>{
 const {calls,ctx,check}=fixture();
 const old=check();ctx.fsCombatEpoch++;const current=check();
 assert.equal(calls.length,2);
 calls[1].resolve({registered:false});assert.equal((await current).registered,false);
 calls[0].resolve({registered:true});await assert.rejects(old,/context changed/i);
 assert.equal((await check()).registered,false);assert.equal(calls.length,2);
});
test('failed registration clears pending work and allows a retry',async()=>{
 const {calls,check}=fixture();
 const first=check();calls[0].reject(Error('unavailable'));await assert.rejects(first,/unavailable/);
 const retry=check();assert.equal(calls.length,2);
 calls[1].resolve({registered:true});assert.equal((await retry).registered,true);
});
test('an account switch rejects both the original caller and a waiting consumer',async()=>{
 const {calls,ctx,check}=fixture();
 const a=check(),b=check();
 assert.equal(calls.length,1);
 ctx.identity={id:321};calls[0].resolve({registered:true});
 await Promise.all([assert.rejects(a,/context changed/i),assert.rejects(b,/context changed/i)]);
});
test('provider cooldown survives a change of combat epoch',async()=>{
 const {calls,ctx,check}=fixture();
 const pending=check();calls[0].reject(Object.assign(Error('rate'),{status:429,retryAfter:60}));
 await assert.rejects(pending,{status:429});ctx.fsCombatEpoch++;
 await assert.rejects(check(),{status:429});assert.equal(calls.length,1);
});
