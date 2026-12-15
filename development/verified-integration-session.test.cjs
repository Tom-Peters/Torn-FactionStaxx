'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createVerifiedIntegrationSession}=require('./verified-integration-session.cjs');
const {createBrowserActivationBoundary}=require('./browser-activation-boundary.cjs');
function fixture({hook,cleanup}={}){
 const window=new EventTarget(),document=new EventTarget(),timers=new Map(),events=[];
 let timer=0,created=0,now=1000;
 window.location={href:'https://www.torn.com/gym.php'};
 window.setInterval=fn=>{timers.set(++timer,fn);return timer;};
 window.clearInterval=id=>timers.delete(id);
 document.hidden=false;document.hasFocus=()=>true;
 const state={pilotEnabled:false,pilotPlayerId:123,identity:{id:123,member:true},verified:{id:123,permissions:['personal','status_bar']},session:{id:123,token:'a'.repeat(64),expires:2000},connectionConsent:true,preferenceConsent:true,connectionEpoch:1,consentEpoch:1};
 const session=createVerifiedIntegrationSession({readState:()=>state,now:()=>now,createBoundary:({admitted})=>{
  const id=++created;
  return createBrowserActivationBoundary({platform:{window,document},admitted,
   adapters:[{id:'gym',required:[],initialize(){events.push('init '+id);},activate(scope){events.push('start '+id);scope.own(()=>{cleanup?.(id);events.push('stop '+id);});return hook?.(scope,id);}}],
   readPlan:()=>({mounts:[{id:'gym',contexts:['gym'],requires:[],permitted:true,available:true,enabled:true}],services:[]})});
 }});
 return {state,session,timers,events,count:()=>created,time:value=>{now=value;}};
}
test('disabled pilot and unverified or unconsented sessions never create a browser boundary',async()=>{
 const f=fixture(),s=f.session;
 assert.equal((await s.refresh()).status,'UNAVAILABLE');
 f.state.pilotEnabled=true;f.state.preferenceConsent=false;
 assert.equal((await s.refresh()).status,'UNAVAILABLE');
 f.state.preferenceConsent=true;f.state.verified.permissions=['personal'];
 assert.equal((await s.refresh()).status,'UNAVAILABLE');
 f.state.verified.permissions=['personal','status_bar'];f.state.connectionConsent=false;
 assert.equal((await s.refresh()).status,'UNAVAILABLE');
 assert.equal(f.count(),0);assert.equal(f.timers.size,0);assert.deepEqual(f.events,[]);
});
test('same verified session retains a single observer; token and consent generation changes replace it safely',async()=>{
 const f=fixture(),s=f.session;f.state.pilotEnabled=true;
 assert.equal((await s.refresh()).status,'APPLIED');assert.equal(f.timers.size,1);
 await s.refresh();assert.equal(f.count(),1);
 f.state.session={...f.state.session,token:'b'.repeat(64)};
 assert.equal((await s.refresh()).status,'APPLIED');
 assert.equal(f.timers.size,1);assert.deepEqual(f.events,['init 1','start 1','stop 1','init 2','start 2']);
 f.state.consentEpoch++;await s.refresh();assert.equal(f.count(),3);assert.equal(f.timers.size,1);
 assert.equal((await s.close()).status,'CLOSED');assert.equal(f.timers.size,0);
 assert.throws(()=>s.refresh(),/closed/);
});
test('revocation during asynchronous activation cancels before replacement and leaves no observer',async()=>{
 let signal,finish;
 const f=fixture({hook:scope=>{signal=scope.signal;return new Promise(resolve=>{finish=resolve;});}}),s=f.session;
 f.state.pilotEnabled=true;const start=s.refresh();while(!finish)await Promise.resolve();
 f.state.preferenceConsent=false;f.state.consentEpoch++;
 const revoked=s.refresh();await Promise.resolve();assert.equal(signal.aborted,true);
 finish();assert.equal((await start).status,'UNAVAILABLE');assert.equal((await revoked).status,'UNAVAILABLE');
 assert.equal(f.timers.size,0);assert.deepEqual(f.events,['init 1','start 1','stop 1']);
});
test('expiry and mismatched account IDs retire the previous module and cannot grant access',async()=>{
 const f=fixture(),s=f.session;f.state.pilotEnabled=true;await s.refresh();
 f.time(2000);assert.equal((await s.refresh()).status,'UNAVAILABLE');assert.equal(f.timers.size,0);
 f.time(1000);f.state.identity={id:456,member:true};assert.equal((await s.refresh()).status,'UNAVAILABLE');assert.equal(f.count(),1);
});
test('failed teardown blocks replacement until explicit successful cleanup retry',async()=>{
 let fail=true;
 const f=fixture({cleanup:id=>{if(id===1&&fail)throw Error('private detail');}}),s=f.session;f.state.pilotEnabled=true;await s.refresh();
 f.state.connectionEpoch++;
 assert.equal((await s.refresh()).status,'CLEANUP_FAILED');assert.equal(f.count(),1);assert.equal(f.timers.size,0);
 fail=false;assert.equal((await s.refresh()).status,'APPLIED');assert.equal(f.count(),2);assert.equal(f.timers.size,1);
 assert.equal((await s.close()).status,'CLOSED');
});
