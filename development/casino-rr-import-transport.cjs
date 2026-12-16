'use strict';
// Source-only, manual, owner-private historical import. No scheduled work,
// persistence, retries, provider calls from the client, or live registration.
const exact=(v,keys)=>v!==null&&typeof v==='object'&&[Object.prototype,null].includes(Object.getPrototypeOf(v))&&Reflect.ownKeys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const count=n=>Number.isSafeInteger(n)&&n>=0;
const time=n=>count(n)&&n>0&&n<=253402300799;
const result=(status,record=null)=>Object.freeze({status,record});
const route='casino-rr-import';
function createRrImportTransport({enabled=false,readState,readKey,send,now=Date.now,elapsedNow=()=>performance.now()}={}){
 if(![readState,readKey,send,now,elapsedNow].every(f=>typeof f==='function'))throw Error('Invalid RR import dependencies');
 let closed=false,pending=null,epoch=0;
 function capture(){
  try{
   const s=readState(),id=s?.identity?.id,t=s?.session,g=s?.casinoGrant,w=now(),e=elapsedNow();
   if(enabled!==true||closed||s.casinoEnabled!==true||s.foreground!==true||s.connectionConsent!==true||s.historyConsent!==true||
    !count(id)||id===0||id>9999999999||s.identity.member!==true||s.verified?.id!==id||!Array.isArray(s.verified.permissions)||!s.verified.permissions.includes('personal')||
    t?.id!==id||typeof t.token!=='string'||!/^[a-f0-9]{64}$/.test(t.token)||!count(t.expires)||t.expires<=w||
    g?.owner!==id||g.allowed!==true||!count(g.expiresAt)||g.expiresAt<=w||!count(s.historyGeneration)||s.historyGeneration===0||
    ![s.connectionEpoch,s.admissionEpoch,s.consentEpoch,w].every(count)||!Number.isFinite(e)||e<0)return null;
   return {id,auth:t.token,generation:s.historyGeneration,w,e,fence:JSON.stringify([id,t.token,t.expires,g.expiresAt,s.historyGeneration,s.connectionEpoch,s.admissionEpoch,s.consentEpoch])};
  }catch{return null;}
 }
 function keyNow(){try{const k=readKey();return typeof k==='string'&&/^[A-Za-z0-9]{16}$/.test(k)?k:null;}catch{return null;}}
 function live(t){const s=capture();return pending===t&&t.epoch===epoch&&s&&s.fence===t.fence&&s.w>=t.w&&s.e>=t.e&&s.w-t.w<120000&&s.e-t.e<120000;}
 async function importRange(input){
  if(pending)return result('BUSY');
  const t=capture();if(!t)return result('UNAVAILABLE');
  if(!exact(input,['version','confirmed','from','to'])||input.version!==1||input.confirmed!==true||!time(input.from)||!time(input.to)||
   input.from>input.to||input.to>Math.floor(t.w/1000)||input.to-input.from+1>31*86400)return result('INVALID_QUERY');
  t.epoch=epoch;pending=t;let key=null;
  try{
   key=keyNow();if(!key)return result('ACCESS_REQUIRED');
   if(!live(t)||keyNow()!==key)return result('STALE');
   // The native bridge supports PUT and can fall back to POST. The private
   // Worker candidate accepts both. Never embed the key in the route/body.
   const body=JSON.stringify({version:1,confirmed:true,from:input.from,to:input.to});
   const response=await send(route,'PUT',{Authorization:'Bearer '+t.auth,'X-CoreStaxx-Casino-Key':'ApiKey '+key,Accept:'application/json','Content-Type':'application/json'},body);
   if(!live(t)||keyNow()!==key)return result('STALE');
   if(response?.status===429)return result('RATE_LIMITED');
   if([401,403].includes(response?.status))return result('ACCESS_REQUIRED');
   if(response?.status!==200||response.ok!==true)return result('UNAVAILABLE');
   const v=response.data,r=v?.result;
   if(!exact(v,['version','owner','generation','result'])||v.version!==1||v.owner!==t.id||v.generation!==t.generation||
    !exact(r,['status','pages','inserted','duplicates','providerEndObserved','outcomeCoverageVerified','financialCoverageVerified'])||
    r.status!=='OBSERVED'||!count(r.pages)||r.pages<1||r.pages>9||!count(r.inserted)||!count(r.duplicates)||r.inserted+r.duplicates>900||
    r.providerEndObserved!==true||r.outcomeCoverageVerified!==false||r.financialCoverageVerified!==false)return result('INVALID_RESPONSE');
   return result('OBSERVED',Object.freeze({pages:r.pages,inserted:r.inserted,duplicates:r.duplicates,providerEndObserved:true,outcomeCoverageVerified:false,financialCoverageVerified:false}));
  }catch{return result(live(t)&&key!==null&&keyNow()===key?'FAILED':'STALE');}
  finally{key=null;if(pending===t)pending=null;}
 }
 // Invalidation rejects the response but holds the local in-flight lock until
 // settlement: no second request can start while the former one is unresolved.
 return Object.freeze({importRange,invalidate(){epoch++;},dispose(){closed=true;epoch++;}});
}
module.exports={createRrImportTransport};
