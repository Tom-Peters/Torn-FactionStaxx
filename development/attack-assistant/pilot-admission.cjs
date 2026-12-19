'use strict';
// Dedicated Attack Assistant member/developer grant, distinct from Training admission.
// No request, timer, local storage or automatic activation.
function createAttackPilotAdmission({readState,now=Date.now,elapsedNow=()=>performance.now(),maxAge=60000,onRetire=()=>{}}={}){
 if([readState,now,elapsedNow,onRetire].some(f=>typeof f!=='function')||!Number.isSafeInteger(maxAge)||maxAge<=0||maxAge>60000)throw TypeError('Invalid attack admission dependencies');
 let evidence=null,pending=null,last=null,closed=false,failed=false;
 const required=['personal','status_bar','war'];
 const permitted=v=>Array.isArray(v)&&v.every(p=>typeof p==='string')&&required.every(p=>v.includes(p));
 const same=(a,b)=>!!a&&!!b&&['id','token','connectionEpoch','consentEpoch','permissions'].every(k=>a[k]===b[k]);
 function retire(reason){
  const old=evidence;evidence=null;pending=null;last=null;
  if(old){failed=true;try{if(onRetire(reason)===true)failed=false;}catch{}}
 }
 function observe(){
  if(closed||failed)return null;
  try{
   const state=readState(),wall=now(),elapsed=elapsedNow(),id=state?.identity?.id,t=state?.session,v=state?.verified;
   if(!Number.isFinite(wall)||wall<0||!Number.isFinite(elapsed)||elapsed<0||last&&(wall<last.wall||elapsed<last.elapsed)||!Number.isSafeInteger(id)||id<=0||state.identity.member!==true||v?.id!==id||t?.id!==id||typeof t.token!=='string'||!/^[a-f0-9]{64}$/.test(t.token)||!Number.isFinite(t.expires)||t.expires<=wall||state.connectionConsent!==true||state.featureConsent!==true||state.attackDeveloperOptIn!==true||!Number.isSafeInteger(state.connectionEpoch)||state.connectionEpoch<0||!Number.isSafeInteger(state.consentEpoch)||state.consentEpoch<0||!permitted(v.permissions)){retire('AUTHORITY_LOST');return null;}
   const owner={id,token:t.token,expires:t.expires,connectionEpoch:state.connectionEpoch,consentEpoch:state.consentEpoch,permissions:[...v.permissions].sort().join(',')};
   for(const r of [pending,evidence])if(r&&(!same(owner,r.owner)||wall>=r.owner.expires||wall-r.wall>=maxAge||elapsed-r.elapsed>=maxAge)){retire('EXPIRED_OR_CHANGED');return null;}
   last={wall,elapsed};return {state,owner,wall,elapsed};
  }catch{retire('AUTHORITY_LOST');return null;}
 }
 function beginDispatch(route,method,auth){
  if(route!=='me'||method!=='GET')return null;
  const before=observe();if(!before||auth!==before.owner.token)return null;
  // Only a real authenticated uncached dispatch may invoke this hook.
  retire('RECHECK');
  const c=observe();if(!c||!same(before.owner,c.owner))return null;
  const ticket=Object.freeze({});pending={...c,ticket};return ticket;
 }
 function completeDispatch(ticket,me){
  const c=observe();if(!c||!pending||pending.ticket!==ticket)return false;
  const request=pending;pending=null;
  const g=me?.attackAssistantPilot;
  if(me?.id!==c.owner.id||!permitted(me.permissions)||[...me.permissions].sort().join(',')!==c.owner.permissions||g?.version!==1||g.enabled!==true||!['developer','member'].includes(g.audience)||g.playerId!==c.owner.id||!Array.isArray(g.modules)||g.modules.length!==1||g.modules[0]!=='feature.attack-assistant')return false;
  evidence={wall:request.wall,elapsed:request.elapsed,owner:{...c.owner,expires:Math.min(c.owner.expires,request.owner.expires)}};
  return true;
 }
 function failDispatch(ticket){if(!pending||pending.ticket!==ticket)return false;retire('REQUEST_FAILED');return true;}
 function approvedPlayer(){const c=observe();return c&&evidence?c.owner.id:null;}
 function guardedState(){
  const c=observe();if(!c)return {pilotEnabled:false,pilotPlayerId:null};
  const id=evidence?c.owner.id:null;
  return {...c.state,pilotEnabled:id!==null,pilotPlayerId:id,featureConsent:id!==null&&c.state.featureConsent===true,authorizationAt:evidence?.wall??null};
 }
 function remainingMs(){const c=observe();return c&&evidence?Math.max(0,Math.min(maxAge-(c.wall-evidence.wall),maxAge-(c.elapsed-evidence.elapsed),evidence.owner.expires-c.wall,c.owner.expires-c.wall)):0;}
 function transition(){retire('TRANSITION');}
 function retryCleanup(){if(!failed)return true;try{if(onRetire('CLEANUP_RETRY')===true)failed=false;}catch{}return !failed;}
 function close(){closed=true;retire('CLOSED');}
 return Object.freeze({beginDispatch,completeDispatch,failDispatch,approvedPlayer,guardedState,remainingMs,transition,retryCleanup,close});
}
module.exports={createAttackPilotAdmission};
