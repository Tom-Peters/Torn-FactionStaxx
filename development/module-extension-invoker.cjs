'use strict';
// One-shot development fixture, not a live mount or permission authority.
// readEpoch must be a trusted monotonic account/session/permission generation.
// The eventual integration must call refresh/invalidate on authority changes.
const {createResourceScope}=require('./module-resource-scope.cjs');
function createExtensionInvoker({index,readEpoch,handlers}={}){
 if(!index||typeof index.get!=='function'||typeof readEpoch!=='function'||!(handlers instanceof Map))throw Error('Invalid invocation dependencies');
 const registered=new Map(handlers);
 for(const [id,handler] of registered)if(typeof id!=='string'||typeof handler!=='function')throw Error('Invalid invocation handler');
 const report=status=>Object.freeze({status});
 let active=null,blocked=null,cleaning=false;
 function capture(id){
  try{
   const epoch=readEpoch();
   if(!Number.isSafeInteger(epoch)||epoch<0)return null;
   const row=index.get(id);
   return row&&row.id===id&&readEpoch()===epoch?{epoch,row}:null;
  }catch{return null;}
 }
 function current(job){
  if(active!==job||!job.scope.isCurrent())return false;
  const now=capture(job.id);
  if(now&&now.epoch===job.epoch&&now.row===job.row)return true;
  job.scope.close();return false;
 }
 function refresh(){return report(!active?'IDLE':current(active)?'CURRENT':'STALE');}
 function invalidate(){if(active){active.scope.close();return report('STALE');}return report('IDLE');}
 async function retryCleanup(){
  if(active||cleaning)return report('BUSY');
  if(!blocked)return report('IDLE');
  cleaning=true;
  try{const result=await blocked.dispose();if(result.error)return report('CLEANUP_FAILED');blocked=null;return report('CLEANED');}
  catch{return report('CLEANUP_FAILED');}
  finally{cleaning=false;}
 }
 async function invoke(id){
  if(active||cleaning)return report('BUSY');
  if(blocked)return report('CLEANUP_FAILED');
  const evidence=capture(id),handler=registered.get(id);
  if(!evidence||!handler)return report('UNAVAILABLE');
  const scope=createResourceScope(),job={id,...evidence,scope};
  active=job;
  let status='FAILED',admitting=true;
  const owned=Object.freeze({
   signal:scope.signal,isCurrent:()=>current(job),
   own(fn){if(!admitting||!current(job))throw Error('Invocation scope unavailable');scope.own(fn);},
   guard(fn){
    if(!admitting||!current(job)||typeof fn!=='function')throw Error('Invalid invocation guard');
    return function(...args){if(current(job))return Reflect.apply(fn,this,args);};
   }
  });
  try{
   if(!current(job))status='STALE';
   else{await handler(owned);status=current(job)?'COMPLETED':'STALE';}
  }catch{status=current(job)?'FAILED':'STALE';}
  finally{
   admitting=false;
   try{const cleaned=await scope.dispose();if(cleaned.error){blocked=scope;status='CLEANUP_FAILED';}}
   catch{blocked=scope;status='CLEANUP_FAILED';}
   active=null;
  }
  return report(status);
 }
 return Object.freeze({invoke,refresh,invalidate,retryCleanup});
}
module.exports={createExtensionInvoker};
