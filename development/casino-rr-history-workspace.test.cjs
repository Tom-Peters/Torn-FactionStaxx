'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createRrHistoryWorkspace}=require('./casino-rr-history-workspace.cjs');
class Node{
 constructor(){this.children=[];this.dataset={};}
 appendChild(n){n.parent=this;this.children.push(n);return n;}
 setAttribute(){}
 remove(){if(this.parent){this.parent.children=this.parent.children.filter(n=>n!==this);this.parent=null;}}
}
const q={from:1,to:1000,groupBy:'day',inactivitySeconds:1800};
const record=()=>({version:1,owner:11,generation:2,query:{...q},report:{scope:'rr-settled-outcomes-v1',financialCoverageVerified:false,
 coverage:{from:1,to:1000,coveredSeconds:0,totalSeconds:1000,state:'missing',gaps:[{from:1,to:1000}]},
 calendar:[{period:'1970-01-01',from:1,to:1000,coverage:'missing',coveredSeconds:0,totalSeconds:1000,observed:0,wins:0,losses:0,count:null}],sessions:[]}});
function fixture(){
 const state={casinoEnabled:true,foreground:true,connectionConsent:true,historyConsent:true,historyGeneration:2,identity:{id:11,member:true},
 verified:{id:11,permissions:['personal']},session:{id:11,token:'a'.repeat(64),expires:2000000},casinoGrant:{owner:11,allowed:true,expiresAt:1900000},
 connectionEpoch:1,admissionEpoch:1,consentEpoch:1};
 const listeners=new Set(),timers=new Map(),calls=[],host=new Node();let seq=0,reply=record;
 const authority={readState:()=>state,subscribe(fn){listeners.add(fn);return ()=>listeners.delete(fn);}};
 const workspace=createRrHistoryWorkspace({authority,request:async(...args)=>{calls.push(args);return reply();},now:()=>1000000,elapsedNow:()=>0,
 make:(tag,text,parent)=>{const n=new Node();if(parent)parent.appendChild(n);return n;},toolbar(){},metricCard(){},setWorkspaceState(){},
 scheduleExpiry(fn,ms){assert.equal(ms,900000);const key=++seq;timers.set(key,fn);return key;},cancelExpiry:key=>timers.delete(key)});
 return {state,listeners,timers,calls,host,workspace,reply:fn=>{reply=fn;},notify:()=>{for(const fn of [...listeners])fn();}};
}
test('explicit historical load uses one exact GET and renders only validated owner report',async()=>{
 const f=fixture(),w=f.workspace.open(f.host);assert.equal(w.status,'OPEN');assert.equal(f.calls.length,0);
 assert.deepEqual(await w.load(q),{status:'MOUNTED'});assert.equal(f.host.children.length,1);
 assert.deepEqual(f.calls,[['casino-rr-history?from=1&to=1000&groupBy=day&inactivitySeconds=1800','GET','a'.repeat(64),null]]);
 assert.equal(f.workspace.close().status,'CLOSED');assert.equal(f.host.children.length,0);assert.equal(f.listeners.size,0);assert.equal(f.timers.size,0);
});
test('authority event during request prevents late mount and requires explicit reopen',async()=>{
 const f=fixture(),w=f.workspace.open(f.host);let resolve;f.reply(()=>new Promise(r=>{resolve=r;}));
 const p=w.load(q);assert.equal((await w.load(q)).status,'BUSY');
 f.state.connectionEpoch++;f.notify();resolve(record());assert.equal((await p).status,'STALE');assert.equal(f.host.children.length,0);
 assert.equal((await w.load(q)).status,'STALE');assert.equal(f.calls.length,1);
 f.workspace.close();
});
test('mounted view is removed on grant expiry callback or authority revocation',async()=>{
 for(const expire of [f=>[...f.timers.values()][0](),f=>{f.state.historyConsent=false;f.notify();}]){
  const f=fixture(),w=f.workspace.open(f.host);await w.load(q);expire(f);
  assert.equal(f.host.children.length,0);assert.equal(f.listeners.size,0);assert.equal(f.timers.size,0);assert.equal((await w.load(q)).status,'STALE');
 }
});
test('settings permission alone, malformed query and mismatched owner never render',async()=>{
 const f=fixture();f.state.historyConsent=false;f.state.settingsConsent=true;
 assert.equal(f.workspace.open(f.host).status,'UNAVAILABLE');f.state.historyConsent=true;
 const w=f.workspace.open(f.host);assert.equal((await w.load({...q,owner:22})).status,'INVALID_QUERY');assert.equal(f.calls.length,0);
 f.reply(()=>({...record(),owner:22}));assert.equal((await w.load(q)).status,'FAILED');assert.equal(f.host.children.length,0);f.workspace.close();
});
