'use strict';
// Development-only context-to-extension bridge. No browser subscriptions or authority source.
const {planExtensionContext}=require('./module-extension-context-plan.cjs');
function createContextualExtensionRuntime({manager,coordinator,index,readPlan}={}){
 if(!manager||typeof manager.snapshot!=='function'||typeof manager.subscribe!=='function'||
 !coordinator||typeof coordinator.reconcile!=='function'||typeof coordinator.invalidate!=='function'||typeof coordinator.close!=='function'||
 !index||typeof index.get!=='function'||typeof readPlan!=='function')throw Error('Invalid contextual extension runtime');
 let state='idle',generation=0,pending=null,running=null,unsubscribe=null;
 let report=Object.freeze({status:'IDLE',generation:0});
 async function drain(){
  try{
   while(pending){
    const job=pending;pending=null;
    let result,invalid=false;
    if(job.close){
     try{result=await coordinator.close();}catch{result={status:'CLEANUP_FAILED'};}
    }else{
     let plan;
     try{
      const snapshot=manager.snapshot(),{rules,hosts}=readPlan(snapshot);
      plan=planExtensionContext({index,snapshot,rules,hosts});
     }catch{plan=[];invalid=true;}
     if(job.generation!==generation)continue;
     try{result=await coordinator.reconcile(plan);}catch{result={status:'TRANSITION_FAILED'};}
     if(job.generation!==generation)continue;
     if(['INVALID_PLAN','TRANSITION_FAILED','BUSY'].includes(result.status)){
      coordinator.invalidate();
      try{
       const cleared=await coordinator.reconcile([]);
       result={status:['APPLIED','STALE'].includes(cleared.status)?'PLAN_FAILED':'CLEANUP_FAILED'};
      }catch{result={status:'CLEANUP_FAILED'};}
     }
    }
    if(job.generation!==generation)continue;
    report=Object.freeze({generation:job.generation,status:invalid&&['APPLIED','STALE'].includes(result.status)?'PLAN_FAILED':result.status});
   }
   return report;
  }finally{running=null;}
 }
 function queue(close=false){
  pending={generation:++generation,close};
  if(!running)running=Promise.resolve().then(drain);
  // Conservative: every explicit refresh/navigation invalidates previous scopes immediately.
  coordinator.invalidate();
  return running;
 }
 function start(){
  if(state!=='idle')throw Error('Contextual extension runtime already started or closed');
  state='active';unsubscribe=manager.subscribe(()=>{if(state==='active')void queue();});
  return queue();
 }
 function refresh(){
  if(state!=='active')throw Error('Contextual extension runtime inactive');
  return queue();
 }
 function close(){
  if(state==='closed')return running||(report.status==='CLOSED'?Promise.resolve(report):queue(true));
  state='closed';if(unsubscribe){unsubscribe();unsubscribe=null;}return queue(true);
 }
 return Object.freeze({start,refresh,close,snapshot:()=>report});
}
module.exports={createContextualExtensionRuntime};
