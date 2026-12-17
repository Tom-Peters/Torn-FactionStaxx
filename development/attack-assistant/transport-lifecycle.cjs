'use strict';
// Candidate connection to the existing uncached workerHttp dispatch boundary.
// Owns one expiry callback, no repeating timer or provider request.
const {createAttackPilotAdmission}=require('./pilot-admission.cjs');
const {createResourceScope}=require('../module-resource-scope.cjs');
function createAttackTransportLifecycle({setTimer,clearTimer,onChange=()=>{},...dependencies}={}){
 if([setTimer,clearTimer,onChange].some(f=>typeof f!=='function'))throw TypeError('Attack transport dependencies required');
 let owner=null,retiring=null,cleanupFailed=false,closed=false,expiry=null;
 function notify(){try{onChange();}catch{}}
 function clearExpiry(){const old=expiry;expiry=null;if(old?.handle!=null)try{clearTimer(old.handle);}catch{}}
 function drain(){
  if(retiring)return retiring;
  if(!owner?.retired)return Promise.resolve(!cleanupFailed);
  const entry=owner;
  retiring=Promise.resolve().then(()=>entry.scope.dispose()).then(r=>{
   if(r.error||r.pendingCleanup!==0){cleanupFailed=true;return false;}
   if(owner===entry)owner=null;cleanupFailed=false;return true;
  },()=>{cleanupFailed=true;return false;}).finally(()=>{retiring=null;notify();});
  return retiring;
 }
 function retire(){
  clearExpiry();
  if(owner&&!owner.retired){owner.retired=true;owner.scope.close();}
  void drain();notify();return true;
 }
 const gate=createAttackPilotAdmission({...dependencies,onRetire:retire});
 const blocked=()=>closed||cleanupFailed||!!retiring||!!owner?.retired;
 function approvedPlayer(){const id=gate.approvedPlayer();return blocked()?null:id;}
 function guardedState(){const s=gate.guardedState();return blocked()?{...s,pilotEnabled:false,pilotPlayerId:null,featureConsent:false}:s;}
 function acquireScope(){
  const id=approvedPlayer();if(id===null)return null;
  if(owner)return owner.id===id?owner.publicScope:null;
  const scope=createResourceScope(),entry={id,scope,retired:false,publicScope:null};
  const isCurrent=()=>owner===entry&&!entry.retired&&scope.isCurrent()&&approvedPlayer()===id;
  entry.publicScope=Object.freeze({signal:scope.signal,isCurrent,guard(fn){if(typeof fn!=='function')throw Error('Invalid callback');return function(...args){if(isCurrent())return Reflect.apply(fn,this,args);};},own(fn){if(!isCurrent())throw Error('Attack scope retired');scope.own(fn);}});
  owner=entry;return entry.publicScope;
 }
 function beginDispatch(route,method,auth){return blocked()?null:gate.beginDispatch(route,method,auth);}
 function completeDispatch(ticket,body){
  if(!ticket)return false;
  if(blocked()){gate.failDispatch(ticket);return false;}
  if(!gate.completeDispatch(ticket,body))return false;
  const ms=gate.remainingMs();if(ms<=0){gate.transition();return false;}
  clearExpiry();const record={handle:null};expiry=record;
  try{
   const handle=setTimer(()=>{if(expiry===record)gate.transition();},Math.ceil(ms));
   if(expiry!==record){if(handle!=null)clearTimer(handle);return false;}
   if(handle==null){gate.transition();return false;}
   record.handle=handle;notify();return approvedPlayer()!==null;
  }catch{gate.transition();return false;}
 }
 // Use exclusively at the actual workerHttp boundary, after any background
 // queue wait. Cache hits and joined requests never call this function.
 async function dispatch(route,method,auth,send){
  if(typeof send!=='function')throw TypeError('Transport required');
  let ticket=null;try{ticket=beginDispatch(route,method,auth);}catch{}
  try{
   const response=await send();
   if(ticket)try{if(response?.ok===true)completeDispatch(ticket,response.data);else gate.failDispatch(ticket);}catch{gate.transition();}
   return response;
  }catch(error){if(ticket)try{gate.failDispatch(ticket);}catch{}throw error;}
 }
 function transition(){gate.transition();retire();}
 function close(){closed=true;gate.close();retire();return drain();}
 return Object.freeze({dispatch,beginDispatch,completeDispatch,approvedPlayer,guardedState,acquireScope,transition,close,retryCleanup:drain,whenSettled:()=>retiring||Promise.resolve(!cleanupFailed)});
}
module.exports={createAttackTransportLifecycle};
