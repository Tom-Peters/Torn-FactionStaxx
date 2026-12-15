'use strict';
// Isolated integration-engine composition. No live browser hooks or feature mounts.
const {planContextualMounts}=require('./contextual-mount-policy.cjs');
const {planSharedServices}=require('./shared-service-policy.cjs');
function createContextActivationCoordinator({manager,executor,readPlan}){
 if(!manager||typeof manager.snapshot!=='function'||typeof manager.subscribe!=='function'||
    !executor||typeof executor.reconcile!=='function'||typeof executor.invalidate!=='function'||typeof readPlan!=='function')throw Error('Invalid integration coordinator');
 let state='idle',unsubscribe=null,generation=0,pending=null,running=null;
 let report=Object.freeze({status:'IDLE',generation:0});
 function desired(){
  try{
   const snapshot=manager.snapshot(),{mounts,services}=readPlan(snapshot);
   const decisions=planContextualMounts(mounts,snapshot);
   const requested=new Set(decisions.filter(row=>row.selected).map(row=>row.id));
   const shared=planSharedServices(services,mounts.map(m=>({id:m.id,requires:m.requires,permitted:m.permitted,available:m.available,enabled:m.enabled,requested:requested.has(m.id)})));
   const ids=[...shared.required,...shared.consumers.filter(row=>row.selected).map(row=>row.id)];
   if(new Set(ids).size!==ids.length)throw Error('Overlapping module IDs');
   return {ids,error:null};
  }catch{return {ids:[],error:'PLAN_FAILED'};}
 }
 async function drain(){
  try{
   while(pending){
    const job=pending;pending=null;
    let result;
    try{result=await executor.reconcile(job.ids,()=>generation===job.generation);}
    catch{result={status:'TRANSITION_FAILED'};}
    // Never publish a superseded result; finish cleanup before the next plan.
    if(job.generation!==generation)continue;
    report=Object.freeze({generation:job.generation,status:result.status==='APPLIED'?(job.error||'APPLIED'):result.status});
   }
   return report;
  }finally{running=null;}
 }
 function queue(plan){
  pending={...plan,generation:++generation};
  if(running){executor.invalidate();return running;}
  running=Promise.resolve().then(drain);
  return running;
 }
 function refresh(){
  if(state!=='active')throw Error('Coordinator is not active');
  return queue(desired());
 }
 function start(){
  if(state!=='idle')throw Error('Coordinator already started or closed');
  state='active';
  unsubscribe=manager.subscribe(()=>{if(state==='active')void refresh();});
  return refresh();
 }
 function close(){
  if(state==='closed')return running||(report.status==='APPLIED'?Promise.resolve(report):queue({ids:[],error:null}));
  state='closed';unsubscribe?.();unsubscribe=null;
  return queue({ids:[],error:null});
 }
 return Object.freeze({start,refresh,close,snapshot:()=>report});
}
module.exports={createContextActivationCoordinator};
