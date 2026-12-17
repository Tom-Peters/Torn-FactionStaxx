'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {createTrainingPilotRefresh}=require('./training-pilot-refresh.cjs');
function fixture(){
 let time=1000,seq=0,authority=null,visible=true,reply=()=>Promise.resolve(),state={identity:{id:123,member:true},verified:{id:123,permissions:['personal','status_bar']},session:{id:123,token:'a'.repeat(64),expires:1000000},connectionEpoch:1,connectionConsent:true,preferenceConsent:false};
 const requests=[],timers=new Map();
 const api=createTrainingPilotRefresh({readState:()=>state,isAdmitted:()=>authority,request:(...args)=>{requests.push(args);return reply();},now:()=>time,setTimer:(fn,delay)=>{timers.set(++seq,{fn,at:time+delay});return seq;},clearTimer:id=>timers.delete(id),foreground:()=>visible});
 const grant=()=>{authority=state.identity.id;api.granted(time);};
 const tick=ms=>{time+=ms;for(const [id,t] of [...timers])if(t.at<=time){timers.delete(id);t.fn();}};
 return {api,state,requests,timers,grant,tick,hide:v=>{visible=!v;api.changed();},deny:()=>{authority=null;api.lost();},setReply:v=>{reply=v;},hint:()=>state.verified.modulePreferencePilotHint=1};
}
const settle=()=>new Promise(r=>setImmediate(r));
test('default-off and unverified/cached hints schedule nothing',async()=>{
 const f=fixture();await f.api.verified(f.state.verified);
 assert.equal(f.api.available(),false);assert.deepEqual(f.requests,[]);
 f.hint();await f.api.verified({...f.state.verified});
 assert.deepEqual(f.requests,[]);
 f.state.connectionConsent=false;await f.api.verified(f.state.verified);
 assert.deepEqual(f.requests,[]);assert.equal(f.timers.size,0);
});
test('one hinted bootstrap dispatch, no grant from hint, no unconsented renewals',async()=>{
 const f=fixture();f.hint();await f.api.verified(f.state.verified);await f.api.verified(f.state.verified);
 assert.deepEqual(f.requests,[['me','GET','a'.repeat(64)]]);assert.equal(f.api.available(),true);assert.equal(f.timers.size,0);
 f.grant();f.tick(90000);assert.equal(f.requests.length,1);assert.equal(f.timers.size,0);
});
test('one bounded renewal every 45 seconds only with live consent; normal fresh grant postpones timer',async()=>{
 const f=fixture();f.hint();await f.api.verified(f.state.verified);f.grant();
 f.state.preferenceConsent=true;f.api.changed();f.api.changed();assert.equal(f.timers.size,1);
 f.tick(30000);f.grant();f.tick(14999);assert.equal(f.requests.length,1);
 f.tick(30001);assert.equal(f.requests.length,2);
 await settle();f.state.preferenceConsent=false;f.api.changed();assert.equal(f.timers.size,0);
 f.tick(100000);assert.equal(f.requests.length,2);
});
test('hidden tab stops renewal and does not replay after authority loss',async()=>{
 const f=fixture();f.hint();await f.api.verified(f.state.verified);f.grant();f.state.preferenceConsent=true;f.api.changed();
 f.hide(true);assert.equal(f.timers.size,0);f.tick(45000);assert.equal(f.requests.length,1);
 f.deny();f.hide(false);assert.equal(f.timers.size,0);assert.equal(f.requests.length,1);
});
test('pending renewal coalesces, denial stops, manual retry throttled, account transition rejects old state',async()=>{
 const f=fixture();f.hint();await f.api.verified(f.state.verified);f.grant();f.state.preferenceConsent=true;f.api.changed();
 let finish;f.setReply(()=>new Promise(r=>{finish=r;}));f.tick(45000);
 assert.equal(f.requests.length,2);assert.equal(f.timers.size,0);
 f.api.changed();assert.equal(f.timers.size,0);f.deny();finish();await settle();
 assert.equal(f.timers.size,0);await f.api.retry();assert.equal(f.requests.length,2);
 f.tick(45000);f.setReply(()=>Promise.resolve());await f.api.retry();assert.equal(f.requests.length,3);
 f.state.connectionEpoch++;f.api.changed();assert.equal(f.api.available(),false);assert.equal(f.timers.size,0);await f.api.retry();assert.equal(f.requests.length,3);
});
test('a superseded in-flight bootstrap cannot arm any timer after transition',async()=>{
 const f=fixture();f.hint();let finish;f.setReply(()=>new Promise(r=>{finish=r;}));const p=f.api.verified(f.state.verified);
 f.api.transition();f.state.connectionEpoch++;finish();assert.equal(await p,false);assert.equal(f.timers.size,0);assert.equal(f.api.available(),false);
});

test('a completed request without a new real admission cannot schedule the next renewal',async()=>{
 const f=fixture();f.hint();await f.api.verified(f.state.verified);f.grant();f.state.preferenceConsent=true;f.api.changed();
 f.tick(45000);await settle();assert.equal(f.requests.length,2);assert.equal(f.timers.size,0);
 f.tick(45000);assert.equal(f.requests.length,2);
});
