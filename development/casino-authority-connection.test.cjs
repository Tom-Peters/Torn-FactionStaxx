'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createTornContextManager}=require('./torn-context-manager.cjs');
const {createCasinoAuthorityConnection}=require('./casino-authority-connection.cjs');
function fixture(){
 const context=createTornContextManager(),calls=[],listeners=new Set();
 let id=11,epoch=1,allowed=true,reply=null;
 const authority={readState:()=>({identity:{id,member:true},verified:{id,permissions:allowed?['personal']:[]},session:{id,token:'a'.repeat(64),expires:100000},
  foreground:true,connectionConsent:true,casinoEnabled:true,privacyTransportEnabled:true,connectionEpoch:epoch,admissionEpoch:epoch,settingsConsentEpoch:epoch,consentEpoch:epoch}),
  subscribe(fn){listeners.add(fn);return ()=>listeners.delete(fn);}};
 const notify=()=>{for(const fn of [...listeners])fn();};
 const connection=createCasinoAuthorityConnection({authority,context,request:async(route,method,auth,body)=>{
  calls.push(route);return reply?reply():{version:1,owner:id,generation:1,revision:1,enabled:true};
 },readRegistry:()=>({get:()=>({id:'feature.casino',version:'0.1.0'})}),mountDashboard:()=>{throw Error('unexpected');},mountSettings:()=>{throw Error('unexpected');},now:()=>1000,elapsedNow:()=>0});
 return {connection,context,calls,listeners,changeOwner:()=>{id=22;epoch++;notify();},revoke:()=>{allowed=false;notify();},reply:fn=>{reply=fn;}};
}
test('shared context must be foreground and navigation retires scope synchronously',async()=>{
 const f=fixture(),c=f.connection;assert.equal(c.open().status,'UNAVAILABLE');assert.deepEqual(f.calls,[]);
 f.context.update('https://www.torn.com/casino.php',true);assert.equal(c.snapshot().open,false);
 assert.equal(c.open().status,'OPENED');assert.equal((await c.loadConsent()).status,'READY');
 f.context.update('https://www.torn.com/gym.php',true);assert.equal(c.snapshot().open,false);
 assert.equal(c.loadConsent().status,'UNAVAILABLE');assert.equal(f.calls.length,1);
});
test('same route does not retire; foreground loss does and does not reopen',()=>{
 const f=fixture(),c=f.connection;f.context.update('https://www.torn.com/casino.php',true);c.open();
 f.context.update('https://www.torn.com/casino.php',true);assert.equal(c.snapshot().open,true);
 f.context.update('https://www.torn.com/casino.php',false);assert.equal(c.snapshot().open,false);
 f.context.update('https://www.torn.com/casino.php',true);assert.equal(c.snapshot().open,false);
});
test('authority change fences pending owner response across explicit replacement',async()=>{
 const f=fixture(),c=f.connection;f.context.update('https://www.torn.com/casino.php',true);c.open();
 let resolve;f.reply(()=>new Promise(r=>{resolve=r;}));const pending=c.loadConsent();
 f.changeOwner();assert.equal(c.snapshot().open,false);assert.equal(c.open().status,'OPENED');
 resolve({version:1,owner:11,generation:1,revision:1,enabled:true});assert.deepEqual(await pending,{status:'STALE'});
});
test('permission revocation prevents private scope reopening; close removes both subscriptions',()=>{
 const f=fixture(),c=f.connection;f.context.update('https://www.torn.com/casino.php',true);c.open();f.revoke();
 assert.equal(c.snapshot().open,false);assert.equal(c.open().status,'UNAVAILABLE');assert.equal(c.close().status,'CLOSED');assert.equal(f.listeners.size,0);
 f.context.update('https://www.torn.com/gym.php',true);assert.equal(c.open().status,'UNAVAILABLE');
});
test('failed second subscription releases the first without constructing a scope',()=>{
 let stopped=0;
 assert.throws(()=>createCasinoAuthorityConnection({authority:{readState:()=>({}),subscribe:()=>()=>{stopped++;}},
 context:{snapshot:()=>({}),subscribe:()=>{throw Error('private');}},request(){},readRegistry(){},mountDashboard(){},mountSettings(){}}),/Casino authority subscription failed/);
 assert.equal(stopped,1);
});
