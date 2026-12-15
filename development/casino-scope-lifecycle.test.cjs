'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createCasinoScopeLifecycle}=require('./casino-scope-lifecycle.cjs');
function fixture(){
 let listener,fail=false,reply,opening=false,unsubscribed=0;
 const calls=[];
 const lifecycle=createCasinoScopeLifecycle({subscribe:fn=>{listener=fn;return ()=>{unsubscribed++;listener=null;};},
 createScope:()=>{
  calls.push('create');if(opening)listener();
  return {loadConsent:()=>reply?reply():{status:'READY'},enableConsent:()=>({status:'SAVED'}),
   loadPreferences:()=>({status:'READY'}),savePreferences:()=>({status:'SAVED'}),
   navigate:()=>({status:'MOUNTED'}),model:()=>({private:true}),withdraw:()=>({status:'WITHDRAWN'}),
   invalidate:()=>{calls.push('invalidate');return !fail;},dispose:()=>{calls.push('dispose');return !fail;}};
 }});
 return {lifecycle,calls,transition:()=>listener?.(),fail:()=>{fail=true;},recover:()=>{fail=false;},reply:fn=>{reply=fn;},
 duringOpen:()=>{opening=true;},unsubscribed:()=>unsubscribed};
}
test('authority events synchronously retire and never automatically reopen',()=>{
 const f=fixture(),l=f.lifecycle;
 assert.equal(l.loadConsent().status,'UNAVAILABLE');assert.deepEqual(f.calls,[]);
 assert.equal(l.open().status,'OPENED');assert.equal(l.open().status,'UNCHANGED');
 f.transition();assert.deepEqual(f.calls,['create','invalidate','dispose']);
 assert.equal(l.navigate().status,'UNAVAILABLE');assert.equal(l.open().status,'OPENED');
});
test('pending work from a retired scope is never returned to a replacement',async()=>{
 const f=fixture(),l=f.lifecycle;let resolve;f.reply(()=>new Promise(r=>{resolve=r;}));
 l.open();const pending=l.loadConsent();f.transition();l.open();resolve({status:'READY',record:{private:true}});
 assert.deepEqual(await pending,{status:'STALE'});
});
test('cleanup failure prevents replacement and explicit open retries cleanup',()=>{
 const f=fixture(),l=f.lifecycle;l.open();f.fail();f.transition();
 assert.equal(l.snapshot().cleanupPending,true);assert.equal(l.open().status,'CLEANUP_FAILED');assert.equal(f.calls.filter(v=>v==='create').length,1);
 f.recover();assert.equal(l.open().status,'OPENED');assert.equal(l.snapshot().cleanupPending,false);
});
test('authority change during factory construction discards new scope',()=>{
 const f=fixture(),l=f.lifecycle;f.duringOpen();
 assert.equal(l.open().status,'STALE');assert.equal(l.snapshot().open,false);assert.deepEqual(f.calls,['create','invalidate','dispose']);
});
test('close unsubscribes, fences pending work and never reopens',async()=>{
 const f=fixture(),l=f.lifecycle;let resolve;f.reply(()=>new Promise(r=>{resolve=r;}));l.open();
 const pending=l.loadConsent();assert.equal(l.close().status,'CLOSED');resolve({status:'READY'});assert.equal((await pending).status,'STALE');
 assert.equal(f.unsubscribed(),1);assert.equal(l.open().status,'UNAVAILABLE');
});
