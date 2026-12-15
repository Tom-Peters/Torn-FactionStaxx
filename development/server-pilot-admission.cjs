'use strict';
// Proposed contract for fresh authenticated /me evidence. Not yet emitted by
// CoreStaxx and not wired into the installed script. Never persist this evidence.
const MODULE='training.gym-summary';
const validId=id=>Number.isSafeInteger(id)&&id>0&&id<=9999999999;
function createPilotAdmission({readState,now=Date.now,maxAge=60000}){
 if(typeof readState!=='function'||typeof now!=='function'||!Number.isSafeInteger(maxAge)||maxAge<=0||maxAge>60000)throw Error('Invalid pilot admission dependencies');
 let evidence=null;
 function scope(){
  try{
   const s=readState(),id=s?.identity?.id,session=s?.session,verified=s?.verified,t=now();
   if(!validId(id)||s.identity.member!==true||verified?.id!==id||session?.id!==id||typeof session.token!=='string'||!/^[a-f0-9]{64}$/.test(session.token)||!Number.isFinite(session.expires)||session.expires<=t||s.connectionConsent!==true||!Number.isSafeInteger(s.connectionEpoch)||s.connectionEpoch<0||!Array.isArray(verified.permissions)||!['personal','status_bar'].every(p=>verified.permissions.includes(p)))return null;
   return {id,token:session.token,epoch:s.connectionEpoch,expires:session.expires};
  }catch{return null;}
 }
 const same=(a,b)=>!!a&&!!b&&a.id===b.id&&a.token===b.token&&a.epoch===b.epoch;
 // Called immediately before a non-cached authenticated /me request.
 // The opaque ticket stays in this closure; it exposes no credentials.
 const tickets=new WeakMap();
 let generation=0;
 function begin(){
  evidence=null;
  const owner=scope(),g=++generation;
  if(!owner)return null;
  const ticket=Object.freeze({});
  tickets.set(ticket,{owner,g,at:now()});
  return ticket;
 }
 function accept(ticket,me){
  const pending=ticket&&tickets.get(ticket);
  if(!pending)return false;
  tickets.delete(ticket);
  if(pending.g!==generation)return false;
  evidence=null;
  const current=scope(),t=now(),grant=me?.modulePreferencePilot;
  if(!same(pending.owner,current)||!Number.isFinite(t)||t<pending.at||t-pending.at>=maxAge||me?.id!==current.id||
   !Array.isArray(me.permissions)||!['personal','status_bar'].every(p=>me.permissions.includes(p))||
   grant?.version!==1||grant.enabled!==true||!Array.isArray(grant.modules)||grant.modules.length!==1||grant.modules[0]!==MODULE)return false;
  evidence={owner:current,until:Math.min(pending.at+maxAge,current.expires)};
  return true;
 }
 function approvedPlayer(){
  const current=scope(),t=now();
  if(!evidence||!same(evidence.owner,current)||!Number.isFinite(t)||t>=evidence.until){evidence=null;return null;}
  return current.id;
 }
 function invalidate(){evidence=null;generation++;}
 return Object.freeze({begin,accept,approvedPlayer,invalidate});
}
module.exports={createPilotAdmission};
