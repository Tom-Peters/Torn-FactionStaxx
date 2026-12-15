'use strict';
const {createResourceScope}=require('./module-resource-scope.cjs');
const {createPilotExpiryLifecycle}=require('./pilot-expiry-lifecycle.cjs');
// Composition prototype. Resource scopes belong to one admitted generation.
// Never attach to a replacement until the previous scope has disposed.
function createPilotResourceLifecycle(dependencies){
 let owner=null,retiring=null,cleanupFailed=false,closed=false;
 function drain(){
  if(!owner||!owner.retired)return Promise.resolve(true);
  if(retiring)return retiring;
  const entry=owner;
  cleanupFailed=false;
  retiring=Promise.resolve().then(()=>entry.scope.dispose()).then(result=>{
   if(result.error||result.pendingCleanup!==0){cleanupFailed=true;return false;}
   if(owner===entry)owner=null;
   return true;
  },()=>{cleanupFailed=true;return false;}).finally(()=>{retiring=null;});
  return retiring;
 }
 function retire(){
  if(owner&&!owner.retired){owner.retired=true;owner.scope.close();}
  void drain();
  return true;
 }
 const expiry=createPilotExpiryLifecycle({...dependencies,onRetire:retire});
 function blocked(){return closed||cleanupFailed||!!owner?.retired||!!retiring;}
 function approvedPlayer(){
  const id=expiry.approvedPlayer();
  return blocked()?null:id;
 }
 function beginDispatch(route,method,auth){
  if(blocked())return null;
  return expiry.beginDispatch(route,method,auth);
 }
 function completeDispatch(ticket,response){
  // A fresh response may arrive while teardown is pending. Discard it,
  // rather than retain authority that could activate after cleanup.
  if(blocked()){expiry.failDispatch(ticket);return false;}
  return expiry.completeDispatch(ticket,response)&&approvedPlayer()!==null;
 }
 function acquireScope(){
  const id=approvedPlayer();
  if(id===null)return null;
  if(owner)return owner.id===id?owner.publicScope:null;
  const scope=createResourceScope();
  const entry={id,scope,retired:false,publicScope:null};
  const isCurrent=()=>owner===entry&&!entry.retired&&scope.isCurrent()&&approvedPlayer()===id;
  // Gate every callback, not just the timer. A suspended browser may
  // deliver an event after the deadline but before the expiry callback.
  const guard=fn=>{
   if(typeof fn!=='function')throw Error('Invalid guarded callback');
   return function(...args){if(isCurrent())return Reflect.apply(fn,this,args);};
  };
  entry.publicScope=Object.freeze({signal:scope.signal,isCurrent,guard,own(fn){
   if(!isCurrent())throw Error('Resource scope closed');
   scope.own(fn);
  }});
  owner=entry;
  return entry.publicScope;
 }
 function transition(){expiry.transition();retire();}
 function close(){closed=true;expiry.close();retire();return drain();}
 function retryCleanup(){
  if(!cleanupFailed)return retiring||Promise.resolve(true);
  return drain();
 }
 function status(){
  approvedPlayer();
  return cleanupFailed?'CLEANUP_FAILED':retiring||owner?.retired?'RETIRING':closed?'CLOSED':expiry.status();
 }
 return Object.freeze({beginDispatch,completeDispatch,failDispatch:expiry.failDispatch,approvedPlayer,acquireScope,transition,close,retryCleanup,whenSettled:()=>retiring||Promise.resolve(!cleanupFailed),status});
}
module.exports={createPilotResourceLifecycle};
