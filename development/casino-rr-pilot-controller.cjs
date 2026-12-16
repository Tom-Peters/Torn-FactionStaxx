'use strict';
// Composes the validated RR history components under a single verified
// foreground owner session. Explicit operations only: no background requests,
// game controls, storage, raw report return or implicit post-import refresh.
const {createCasinoHistoryAdmission}=require('./casino-history-admission.cjs');
const {createRrImportTransport}=require('./casino-rr-import-transport.cjs');
const {createRrHistoryWorkspace}=require('./casino-rr-history-workspace.cjs');
function createRrPilotController({enabled=false,privacyEnabled=false,authority,request,send,readKey,make,toolbar,metricCard,setWorkspaceState,
 now=Date.now,elapsedNow=()=>performance.now(),scheduleExpiry,cancelExpiry}={}){
 if(![authority?.readState,authority?.subscribe,request,send,readKey,make,toolbar,metricCard,setWorkspaceState,now,elapsedNow,scheduleExpiry,cancelExpiry].every(f=>typeof f==='function'))
  throw Error('Invalid RR pilot dependencies');
 const integer=n=>Number.isSafeInteger(n)&&n>=0;
 const result=(status,record=null)=>Object.freeze({status,record});
 let active=null,closed=false,importPending=null;
 function readBase(){
  try{
   const s=authority.readState(),id=s?.identity?.id,t=s?.session,w=now(),e=elapsedNow();
   if(closed||!integer(id)||id===0||id>9999999999||s.identity.member!==true||s.verified?.id!==id||
    s.foreground!==true||s.connectionConsent!==true||t?.id!==id||typeof t.token!=='string'||!/^[a-f0-9]{64}$/.test(t.token)||
    ![t.expires,s.connectionEpoch,s.admissionEpoch,s.consentEpoch,w].every(integer)||t.expires<=w||!Number.isFinite(e)||e<0)return null;
   const personal=Array.isArray(s.verified.permissions)&&s.verified.permissions.includes('personal');
   const normal=enabled===true&&s.casinoEnabled===true&&personal,privacy=privacyEnabled===true&&s.privacyTransportEnabled===true;
   if(!normal&&!privacy)return null;
   const key=JSON.stringify([id,t.token,t.expires,s.connectionEpoch,s.admissionEpoch,s.consentEpoch,normal,privacy]);
   // Do not propagate caller-supplied historyConsent, generation or grant.
   const state={casinoEnabled:normal,privacyTransportEnabled:privacy,foreground:true,connectionConsent:true,
    identity:{id,member:true},verified:{id,permissions:personal?['personal']:[]},session:{id,token:t.token,expires:t.expires},
    connectionEpoch:s.connectionEpoch,admissionEpoch:s.admissionEpoch,consentEpoch:s.consentEpoch};
   return {key,state,w,e};
  }catch{return null;}
 }
 function retirePrivate(s){
  s.privateRevision++;s.importer?.invalidate();
  if(!s.workspace)return true;
  try{if(s.workspace.close().status!=='CLOSED')return false;s.workspace=null;return true;}catch{return false;}
 }
 function retire(s){
  if(!s)return true;
  s.closed=true;s.importer?.dispose();
  let clean=retirePrivate(s);
  try{if(s.admission&&!s.admission.dispose())clean=false;}catch{clean=false;}
  if(s.stop){try{s.stop();s.stop=null;}catch{clean=false;}}
  if(clean&&active===s)active=null;
  return clean;
 }
 function open(host,onImportIdle=()=>{}){
  if(typeof onImportIdle!=='function')return result('UNAVAILABLE');
  if(closed||(enabled!==true&&privacyEnabled!==true)||!retire(active)||!host||typeof host.appendChild!=='function')return result('UNAVAILABLE');
  const initial=readBase();if(!initial)return result('UNAVAILABLE');
  const s={closed:false,key:initial.key,lastW:initial.w,lastE:initial.e,stop:null,workspace:null,importer:null,admission:null,privateRevision:0,busy:false,withdrawBusy:false,onImportIdle};
  active=s;
  function base(){
   if(active!==s||s.closed)return null;
   const b=readBase();
   if(!b||b.key!==s.key||b.w<s.lastW||b.e<s.lastE){retire(s);return null;}
   s.lastW=b.w;s.lastE=b.e;return b.state;
  }
  function privateState(){
   const b=base();if(!b||!s.admission)return {};
   const a=s.admission.model();
   if(s.closed)return {};
   return {...b,historyConsent:a.historyConsent===true,historyGeneration:a.historyGeneration,casinoGrant:a.casinoGrant};
  }
  try{
   s.admission=createCasinoHistoryAdmission({enabled,privacyEnabled,readState:()=>base()||{},request,blockHistoryAccess:()=>retirePrivate(s),now,elapsedNow});
   s.importer=createRrImportTransport({enabled,readState:privateState,readKey,send,now,elapsedNow});
   const stop=authority.subscribe(()=>retire(s));
   if(typeof stop!=='function')throw Error('Invalid authority subscription');
   s.stop=stop;
   if(!base()){retire(s);return result('STALE');}
   function model(){
    const b=base();
    if(!b)return Object.freeze({status:'STALE',consent:null,remainingMs:0,busy:false,canCheck:false,canOptIn:false,canRead:false,canImport:false,canWithdraw:false});
    const a=s.admission.model(),busy=s.busy||s.withdrawBusy,ready=!s.closed&&a.available&&a.historyConsent===true&&!!a.casinoGrant;
    return Object.freeze({status:s.closed?'STALE':'OPEN',consent:a.available?a.historyConsent:null,remainingMs:a.remainingMs,busy,
     canCheck:!s.closed&&b.casinoEnabled&&!busy,canOptIn:!s.closed&&b.casinoEnabled&&!busy&&a.available&&a.historyConsent===false,
     canRead:ready&&!busy,canImport:ready&&!busy&&!importPending,canWithdraw:!s.closed&&b.privacyTransportEnabled&&!s.withdrawBusy});
   }
   async function run(action,privateRead=false){
    if(!base())return result('STALE');
    if(s.busy||s.withdrawBusy)return result('BUSY');
    s.busy=true;const revision=s.privateRevision;
    try{
     const x=await action();
     if(!base()||(privateRead&&revision!==s.privateRevision))return result('STALE');
     return result(x.status,x.status==='OBSERVED'?x.record:null);
    }catch{return result('FAILED');}finally{s.busy=false;}
   }
   async function loadReport(query){
    return run(async()=>{
     if(!privateState().casinoGrant)return result('ACCESS_REQUIRED');
     if(s.workspace&&s.workspace.close().status!=='CLOSED')return result('CLEANUP_REQUIRED');
     s.workspace=createRrHistoryWorkspace({authority:{readState:privateState,subscribe:fn=>authority.subscribe(fn)},request,make,toolbar,metricCard,setWorkspaceState,now,elapsedNow,scheduleExpiry,cancelExpiry});
     const w=s.workspace.open(host);if(w.status!=='OPEN')return w;
     return w.load(query);
    },true);
   }
   async function importRange(input){
    if(importPending)return result('BUSY');
    return run(async()=>{
     // Keep the global lock even if the former owner scope is retired before
     // the transport settles. The backend also enforces its durable lease.
     const ticket={};importPending=ticket;
     try{return await s.importer.importRange(input);}
     finally{
      if(importPending===ticket){
       importPending=null;
       // Only notify the current replacement; never publish the retired
       // operation's result or restore its authority. Same-view completion
       // is already rendered by its own click handler after busy clears.
       const replacement=active;
       if(replacement&&replacement!==s&&!replacement.closed){
        try{replacement.onImportIdle();}catch{retire(replacement);}
       }
      }
     }
    },true);
   }
   async function withdraw(){
    if(!base())return result('STALE');
    if(s.withdrawBusy)return result('BUSY');
    s.withdrawBusy=true;
    try{
     const x=await s.admission.withdraw();
     return base()?result(x.status):result('STALE');
    }catch{return result('FAILED');}finally{s.withdrawBusy=false;}
   }
   return Object.freeze({status:'OPEN',model,checkConsent:()=>run(()=>s.admission.load()),optIn:()=>run(()=>{
    const a=s.admission.model();
    return a.available?s.admission.optIn(a.record):result('ACCESS_REQUIRED');
   }),loadReport,importRange,withdraw,dispose:()=>retire(s)});
  }catch{retire(s);return result('UNAVAILABLE');}
 }
 return Object.freeze({open,close:()=>result(retire(active)?'CLOSED':'CLEANUP_REQUIRED'),dispose(){closed=true;return result(retire(active)?'CLOSED':'CLEANUP_REQUIRED');}});
}
module.exports={createRrPilotController};
