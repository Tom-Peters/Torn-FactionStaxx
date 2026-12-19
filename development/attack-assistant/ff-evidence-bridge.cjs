'use strict';
// Read-only handoff for the existing FFScouter cache and Torn identity proof.
// No key storage, provider requests, timers, or inferred key ownership.
function createFFEvidenceBridge({current,maxOwnerAgeMs=300000}={}){
 if(typeof current!=='function'||!Number.isSafeInteger(maxOwnerAgeMs)||maxOwnerAgeMs<=0)throw TypeError('FF evidence dependencies required');
 const id=v=>Number.isSafeInteger(v)&&v>0;
 let active=null,proof=null,generation=0,closed=false,tickets=new WeakMap(),issued=0,settled=0;
 function clear(){active=null;proof=null;tickets=new WeakMap();issued=0;settled=0;}
 function same(a,b){return !!a&&!!b&&a.actorId===b.actorId&&a.epoch===b.epoch&&a.auth===b.auth&&a.key===b.key&&a.cacheScope===b.cacheScope&&a.combatEpoch===b.combatEpoch;}
 function scope(){
  if(closed)return null;
  let s;try{s=current();}catch{clear();return null;}
  if(!id(s?.actorId)||s.foreground!==true||s.consent!==true||s.enabled!==true||typeof s.epoch!=='string'||!s.epoch||typeof s.auth!=='string'||!s.auth||typeof s.key!=='string'||!s.key||typeof s.cacheScope!=='string'||!s.cacheScope||!Number.isSafeInteger(s.combatEpoch)||!Number.isSafeInteger(s.now)||s.now<=0){clear();return null;}
  if(!same(active,s)){clear();active={...s};generation++;}
  return s;
 }
 function capture(){
  const s=scope();if(!s)return null;
  const ticket=Object.freeze({});tickets.set(ticket,{...s,sequence:++issued});return ticket;
 }
 function confirmOwner(ticket,{playerId,at,source}={}){
  const s=scope(),before=tickets.get(ticket);if(!s||!same(s,before))return false;
  tickets.delete(ticket);
  // Only the latest settled dispatch may establish or revoke ownership.
  if(before.sequence<=settled)return false;
  settled=before.sequence;
  if(source!=='torn-basic'||playerId!==s.actorId||!Number.isSafeInteger(at)||at<before.now||at>s.now||s.now-at>=maxOwnerAgeMs){proof=null;return false;}
  proof={at,generation:'ff-'+generation};return true;
 }
 function ownerProof(){const s=scope();return s&&proof&&proof.at<=s.now&&s.now-proof.at<maxOwnerAgeMs?{actorId:s.actorId,epoch:s.epoch,at:proof.at,ownerGeneration:proof.generation}:null;}
 function snapshot(rows){
  const s=scope();if(!s||!proof||s.now-proof.at>=maxOwnerAgeMs||proof.at>s.now||!(rows instanceof Map))return null;
  const clean=new Map();
  for(const [target,r] of rows){
   if(clean.size>=1500)break;
   if(!id(target)||target===s.actorId||!Number.isFinite(r?.ff)||r.ff<1||!Number.isSafeInteger(r.at)||r.at<=0||r.at>s.now||r.updatedAt!=null&&(!Number.isSafeInteger(r.updatedAt)||r.updatedAt<=0||r.updatedAt>s.now))continue;
   clean.set(target,{ff:r.ff,at:r.at,updatedAt:r.updatedAt??undefined});
  }
  return {verified:true,actorId:s.actorId,epoch:s.epoch,keyOwnerId:s.actorId,ownerVerified:true,at:proof.at,ownerGeneration:proof.generation,cacheGeneration:proof.generation,rows:clean};
 }
 // Caller must pass the exact currently loaded cache, not a display merge.
 return Object.freeze({capture,confirmOwner,ownerProof,snapshot,transition:clear,close(){closed=true;clear();}});
}
module.exports={createFFEvidenceBridge};
