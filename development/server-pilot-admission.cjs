'use strict';
// Proposed fresh authenticated /me contract; not wired to the installed script.
// Call invalidate() synchronously on every identity/session/permission/consent/
// connection transition, including a loss and recovery between observations.
const MODULE='training.gym-summary';
const validId=id=>Number.isSafeInteger(id)&&id>0&&id<=9999999999;
function createPilotAdmission({readState,now=Date.now,elapsedNow=()=>performance.now(),maxAge=60000,retainDuringRefresh=false}){
 if(typeof readState!=='function'||typeof now!=='function'||typeof elapsedNow!=='function'||!Number.isSafeInteger(maxAge)||maxAge<=0||maxAge>60000)throw Error('Invalid pilot admission dependencies');
 let evidence=null,pending=null,lastClock=null;
 function invalidate(){evidence=null;pending=null;lastClock=null;}
 function scope(wall){
  const s=readState(),id=s?.identity?.id,session=s?.session,verified=s?.verified;
  if(!validId(id)||s.identity.member!==true||verified?.id!==id||session?.id!==id||typeof session.token!=='string'||!/^[a-f0-9]{64}$/.test(session.token)||!Number.isFinite(session.expires)||session.expires<=wall||s.connectionConsent!==true||!Number.isSafeInteger(s.connectionEpoch)||s.connectionEpoch<0||!Array.isArray(verified.permissions)||!['personal','status_bar'].every(p=>verified.permissions.includes(p)))return null;
  return {id,token:session.token,epoch:s.connectionEpoch,expires:session.expires};
 }
 const same=(a,b)=>!!a&&!!b&&a.id===b.id&&a.token===b.token&&a.epoch===b.epoch;
 function observe(){
  try{
   const wall=now(),elapsed=elapsedNow();
   if(!Number.isFinite(wall)||wall<0||!Number.isFinite(elapsed)||elapsed<0||
      (lastClock&&(wall<lastClock.wall||elapsed<lastClock.elapsed))){invalidate();return null;}
   const owner=scope(wall);
   if(!owner){invalidate();return null;}
   for(const record of [pending,evidence]){
    if(record&&(!same(record.owner,owner)||wall-record.wall>=maxAge||
       elapsed-record.elapsed>=maxAge||wall>=record.owner.expires)){
     invalidate();return null;
    }
   }
   lastClock={wall,elapsed};
   return {owner,wall,elapsed};
  }catch{invalidate();return null;}
 }
 // At most one opaque request ticket is retained; obsolete requests cannot
 // resurrect authority. Both elapsed and wall-clock expiry are enforced.
 function begin(){
  // Renewal never extends evidence before a successful current response.
  // If either deadline or authority has already been lost, observe clears
  // both records; a subsequent fresh dispatch is required.
  if(retainDuringRefresh!==true)invalidate();
  const current=observe();
  if(!current)return null;
  const ticket=Object.freeze({});
  pending={...current,ticket};
  return ticket;
 }
 function accept(ticket,me){
  const current=observe();
  if(!current||!pending||pending.ticket!==ticket)return false;
  const request=pending,previous=evidence;pending=null;evidence=null;
  const grant=me?.modulePreferencePilot;
  if(me?.id!==current.owner.id||!Array.isArray(me.permissions)||!['personal','status_bar'].every(p=>me.permissions.includes(p))||
   grant?.version!==1||grant.enabled!==true||!Array.isArray(grant.modules)||grant.modules.length!==1||grant.modules[0]!==MODULE)return false;
  evidence={wall:request.wall,elapsed:request.elapsed,owner:{...current.owner,expires:Math.min(request.owner.expires,current.owner.expires,previous?.owner.expires??Infinity)}};
  return true;
 }
 function approvedPlayer(){
  const current=observe();
  return current&&evidence?current.owner.id:null;
 }
 function remainingMs(){
  const current=observe();
  if(!current||!evidence)return 0;
  return Math.max(0,Math.min(maxAge-(current.wall-evidence.wall),maxAge-(current.elapsed-evidence.elapsed),evidence.owner.expires-current.wall,current.owner.expires-current.wall));
 }
 return Object.freeze({begin,accept,approvedPlayer,remainingMs,invalidate});
}
module.exports={createPilotAdmission};
