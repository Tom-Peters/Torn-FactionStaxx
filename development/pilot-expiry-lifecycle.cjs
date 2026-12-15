'use strict';
const {createPilotAdmissionLifecycle}=require('./pilot-admission-lifecycle.cjs');
// Owns one local expiry timer, never a request or repeating poll.
// onRetire synchronously signals cancellation; a caller's existing session
// owner must serialize asynchronous teardown and report its own failures.
function createPilotExpiryLifecycle({setTimer,clearTimer,onRetire,...dependencies}){
 if(typeof setTimer!=='function'||typeof clearTimer!=='function'||typeof onRetire!=='function')throw Error('Invalid pilot expiry dependencies');
 const bridge=createPilotAdmissionLifecycle(dependencies);
 let active=null,cleanupFailed=false,closed=false;
 function clear(record){
  if(record?.handle!==null&&record?.handle!==undefined){
   try{clearTimer(record.handle);}catch{/* obsolete callbacks are identity guarded */}
  }
 }
 function notify(reason){
  // Mark blocked before calling user code, including reentrant admission.
  cleanupFailed=true;
  try{
   const result=onRetire(reason);
   // Cancellation must be synchronous. Async cleanup belongs to the
   // verified integration session; reject an incorrectly supplied promise.
   if(result&&typeof result.then==='function'){Promise.resolve(result).catch(()=>{});return false;}
   if(result===false)return false;
   cleanupFailed=false;return true;
  }catch{return false;}
 }
 function retire(reason,reset=true){
  const old=active;active=null;
  if(reset)bridge.transition();
  clear(old);
  if(old)notify(reason);
 }
 function approvedPlayer(){
  if(closed||cleanupFailed)return null;
  const id=bridge.approvedPlayer();
  if(active&&id!==active.id){retire('AUTHORITY_LOST');return null;}
  return active?id:null;
 }
 function beginDispatch(route,method,auth){
  if(closed||cleanupFailed)return null;
  const ticket=bridge.beginDispatch(route,method,auth);
  if(active&&bridge.approvedPlayer()!==active.id)retire('RECHECK',false);
  if(closed||cleanupFailed){bridge.transition();return null;}
  return ticket;
 }
 function completeDispatch(ticket,response){
  if(closed||cleanupFailed)return false;
  if(!bridge.completeDispatch(ticket,response)){
   if(active&&bridge.approvedPlayer()!==active.id)retire('AUTHORITY_LOST');
   return false;
  }
  const id=bridge.approvedPlayer(),remaining=bridge.remainingMs();
  if(id===null||!Number.isFinite(remaining)||remaining<=0){retire('AUTHORITY_LOST');return false;}
  const previous=active,record={id,handle:null};active=record;
  clear(previous);
  try{
   const handle=setTimer(()=>{
    if(active===record)retire('EXPIRED');
   },Math.ceil(remaining));
   // Guard synchronous or superseded callbacks and invalid scheduler handles.
   if(active!==record){clear({handle});return false;}
   if(handle===null||handle===undefined){retire('TIMER_FAILED');return false;}
   record.handle=handle;
   return approvedPlayer()===id;
  }catch{if(active===record)retire('TIMER_FAILED');return false;}
 }
 function failDispatch(ticket){
  if(!bridge.failDispatch(ticket))return false;
  if(active)retire('REQUEST_FAILED');
  return true;
 }
 function transition(){retire('TRANSITION');}
 function retryCleanup(){
  if(!cleanupFailed)return true;
  return notify('CLEANUP_RETRY');
 }
 function close(){closed=true;retire('CLOSED');}
 function status(){return cleanupFailed?'CLEANUP_FAILED':closed?'CLOSED':approvedPlayer()!==null?'ADMITTED':cleanupFailed?'CLEANUP_FAILED':'UNAVAILABLE';}
 return Object.freeze({beginDispatch,completeDispatch,failDispatch,transition,approvedPlayer,retryCleanup,close,status});
}
module.exports={createPilotExpiryLifecycle};
