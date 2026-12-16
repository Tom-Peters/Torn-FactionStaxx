'use strict';
// Owner-private history consent. The server response proves only the history
// consent record, never settings, financial coverage or permission to play.
// Explicit requests only, no provider calls, navigation or installed activation.
const exact=(v,keys)=>v!==null&&typeof v==='object'&&[Object.prototype,null].includes(Object.getPrototypeOf(v))&&Reflect.ownKeys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const count=n=>Number.isSafeInteger(n)&&n>=0;
const validId=n=>count(n)&&n>0&&n<=9999999999;
function readCasinoHistoryConsent(value,owner){
 if(!validId(owner)||!exact(value,['version','owner','generation','enabled'])||value.version!==1||value.owner!==owner||
  !count(value.generation)||typeof value.enabled!=='boolean'||(value.enabled&&value.generation===0))throw Error('Invalid history consent response');
 return Object.freeze({version:1,owner,generation:value.generation,enabled:value.enabled});
}
function createCasinoHistoryAdmission({enabled=false,privacyEnabled=false,readState,request,blockHistoryAccess,now=Date.now,elapsedNow=()=>performance.now(),maxAge=30000}={}){
 if(![readState,request,blockHistoryAccess,now,elapsedNow].every(f=>typeof f==='function')||!count(maxAge)||maxAge<1000||maxAge>60000)
  throw Error('Invalid history admission dependencies');
 let closed=false,epoch=0,pending=null,withdrawPending=null,evidence=null;
 const result=(status,record=null)=>Object.freeze({status,record});
 function capture(privacy){
  if(closed)return null;
  try{
   const s=readState(),id=s?.identity?.id,t=s?.session,w=now(),e=elapsedNow();
   if(!validId(id)||s.identity.member!==true||s.verified?.id!==id||s.foreground!==true||s.connectionConsent!==true||
    t?.id!==id||typeof t.token!=='string'||!/^[a-f0-9]{64}$/.test(t.token)||!count(t.expires)||!count(w)||t.expires<=w||
    !Number.isFinite(e)||e<0||!count(s.connectionEpoch))return null;
   if(privacy){
    if(privacyEnabled!==true||s.privacyTransportEnabled!==true)return null;
   }else if(enabled!==true||s.casinoEnabled!==true||!Array.isArray(s.verified.permissions)||!s.verified.permissions.includes('personal')||
    ![s.admissionEpoch,s.consentEpoch].every(count))return null;
   return {id,auth:t.token,expires:t.expires,w,e,key:JSON.stringify([id,t.token,t.expires,s.connectionEpoch,privacy?null:[s.admissionEpoch,s.consentEpoch]])};
  }catch{return null;}
 }
 function retire(){
  evidence=null;epoch++;
  try{return blockHistoryAccess()===true;}catch{return false;}
 }
 const fresh=(t,s)=>s&&s.key===t.key&&s.w>=t.w&&s.e>=t.e&&s.w-t.w<maxAge&&s.e-t.e<maxAge&&s.w<t.expires;
 function model(){
  const s=capture(false);
  // An observed invalid foreground/session/clock state must permanently fence
  // an in-flight request even when evidence was already cleared at dispatch.
  if((evidence&&!fresh(evidence,s))||(pending&&pending.epoch===epoch&&!fresh(pending,s))||
    (withdrawPending&&withdrawPending.epoch===epoch&&!fresh(withdrawPending,capture(true))))retire();
  if(!evidence)return Object.freeze({available:false,historyConsent:null,historyGeneration:null,casinoGrant:null,record:null,remainingMs:0});
  const r=evidence.record,expiresAt=Math.min(evidence.expires,evidence.w+maxAge);
  const remainingMs=Math.max(0,Math.floor(Math.min(expiresAt-s.w,maxAge-(s.e-evidence.e))));
  const grant=r.enabled?Object.freeze({owner:r.owner,allowed:true,expiresAt}):null;
  return Object.freeze({available:true,historyConsent:r.enabled,historyGeneration:r.generation,casinoGrant:grant,record:r,remainingMs});
 }
 async function readOrOptIn(base,write){
  if(pending||withdrawPending){model();return result('BUSY');}
  const first=capture(false);if(!first){if(evidence)retire();return result('UNAVAILABLE');}
  if(write){
   const current=model();let r;
   try{r=readCasinoHistoryConsent(base,first.id);}catch{return result('INVALID_QUERY');}
   if(!current.available||r.generation!==current.record.generation||r.enabled!==current.record.enabled)return result('CONFLICT');
   if(r.enabled)return result('UNCHANGED',r);
   if(r.generation>=Number.MAX_SAFE_INTEGER)return result('CONFLICT');
   base=r; // canonical immutable input; never re-read caller properties
  }
  if(!retire())return result('FAILED');
  const state=capture(false);if(!state||state.key!==first.key)return result('STALE');
  const ticket={...state,epoch};pending=ticket;
  const live=()=>pending===ticket&&epoch===ticket.epoch&&!withdrawPending&&fresh(ticket,capture(false));
  try{
   const raw=await request('casino-history-consent',write?'PUT':'GET',ticket.auth,write?{version:1,expectedGeneration:base.generation,enabled:true}:null);
   if(!live())return result('STALE');
   const record=readCasinoHistoryConsent(raw,ticket.id);
   if(write&&(!record.enabled||record.generation!==base.generation+1))return result('INVALID_RESPONSE');
   evidence={...ticket,record};
   return result(write?'SAVED':'READY',record);
  }catch(e){
   if(!live())return result('STALE');
   return result(e?.status===409?'CONFLICT':[401,403].includes(e?.status)?'ACCESS_REQUIRED':[404,503].includes(e?.status)?'UNAVAILABLE':'FAILED');
  }finally{if(pending===ticket)pending=null;}
 }
 async function withdraw(){
  if(withdrawPending){model();return result('BUSY');}
  // Immediately retire even if the privacy transport is unavailable. A
  // withdrawal may overlap an older opt-in: server generation CAS plus
  // unconditional withdrawal fences that older request in either order.
  const first=capture(true);
  if(!retire())return result('FAILED');
  if(!first)return result('UNAVAILABLE');
  const state=capture(true);if(!state||state.key!==first.key)return result('STALE');
  const ticket={...state,epoch};withdrawPending=ticket;
  const live=()=>withdrawPending===ticket&&ticket.epoch===epoch&&fresh(ticket,capture(true));
  try{
   const response=await request('casino-history-withdrawal','PUT',ticket.auth,{version:1,enabled:false});
   if(!live())return result('STALE');
   if(!exact(response,['version','withdrawn'])||response.version!==1||response.withdrawn!==true)return result('INVALID_RESPONSE');
   return result('WITHDRAWN');
  }catch(e){
   if(!live())return result('STALE');
   return result([401,403].includes(e?.status)?'ACCESS_REQUIRED':[404,503].includes(e?.status)?'UNAVAILABLE':'FAILED');
  }finally{if(withdrawPending===ticket)withdrawPending=null;}
 }
 return Object.freeze({load:()=>readOrOptIn(null,false),optIn:record=>readOrOptIn(record,true),model,withdraw,
  invalidate:retire,dispose(){closed=true;return retire();}});
}
module.exports={createCasinoHistoryAdmission,readCasinoHistoryConsent};
