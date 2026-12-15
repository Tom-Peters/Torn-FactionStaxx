'use strict';
const {createPilotAdmission}=require('./server-pilot-admission.cjs');
// Transport-facing bridge. Only an actual authenticated /me dispatch may
// begin a ticket; cache hits, joined promises and restored snapshots must
// never enter this path. No request, timer, storage or DOM ownership here.
function createPilotAdmissionLifecycle({readState,now,elapsedNow,maxAge,retainDuringRefresh}){
 const admission=createPilotAdmission({readState,now,elapsedNow,maxAge,retainDuringRefresh});
 let current=null;
 function transition(){
  current=null;
  admission.invalidate();
 }
 function beginDispatch(route,method,auth){
  if(route!=='me'||method!=='GET')return null;
  try{
   const s=readState();
   if(typeof auth!=='string'||auth!==s?.session?.token){return null;}
   const ticket=admission.begin();
   current=ticket;
   return ticket;
  }catch{transition();return null;}
 }
 function completeDispatch(ticket,response){
  if(!ticket||ticket!==current)return false;
  current=null;
  try{return admission.accept(ticket,response);}
  catch{transition();return false;}
 }
 function failDispatch(ticket){
  if(!ticket||ticket!==current)return false;
  transition();
  return true;
 }
 // Observe existing verified-state mutations without accepting their payloads.
 // Explicit transition() remains mandatory for every authority change,
 // including a loss/recovery that occurs between calls to approvedPlayer().
 function approvedPlayer(){return admission.approvedPlayer();}
 return Object.freeze({beginDispatch,completeDispatch,failDispatch,transition,approvedPlayer,remainingMs:admission.remainingMs});
}
module.exports={createPilotAdmissionLifecycle};
