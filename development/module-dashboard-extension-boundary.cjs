'use strict';
// Development-only dashboard boundary. Caller must await clear before replacing the dashboard.
// Handlers mount into detached exclusive hosts; they must not depend on connected layout.
const {createExtensionCoordinator}=require('./module-extension-coordinator.cjs');
const {planExtensionContext}=require('./module-extension-context-plan.cjs');
function createDashboardExtensionBoundary({index,readEpoch,isCurrent,createElement,handlers}={}){
 if(!index||typeof index.get!=='function'||typeof readEpoch!=='function'||typeof isCurrent!=='function'||
 typeof createElement!=='function'||!(handlers instanceof Map))throw Error('Invalid dashboard extension dependencies');
 const registered=new Map(handlers);
 let active=null,busy=false,revision=0;
 const report=status=>Object.freeze({status});
 function epoch(){try{const n=readEpoch();return Number.isSafeInteger(n)&&n>=0?n:null;}catch{return null;}}
 function current(job){
  try{return active===job&&job.revision===revision&&job.epoch!==null&&epoch()===job.epoch&&isCurrent(job.parent)===true&&
   (!job.attached||job.root.parentNode===job.parent);}
  catch{return false;}
 }
 function invalidate(){
  revision++;
  if(active){active.coordinator?.invalidate();if(active.root)active.root.hidden=true;}
 }
 async function release(){
  if(!active)return true;
  const job=active;
  try{
   if(job.coordinator&&(await job.coordinator.close()).status!=='CLOSED')return false;
   job.root?.remove();
  }catch{return false;}
  active=null;return true;
 }
 async function clear(){
  invalidate();if(busy)return report('BUSY');
  busy=true;
  try{return report(await release()?'CLEARED':'CLEANUP_FAILED');}
  finally{busy=false;}
 }
 async function render(parent,rules){
  if(busy)return report('BUSY');
  invalidate();busy=true;
  const generation=revision,startEpoch=epoch();
  try{
   if(!await release())return report('CLEANUP_FAILED');
   if(generation!==revision||startEpoch===null||epoch()!==startEpoch)return report('STALE');
   if(!parent||typeof parent.appendChild!=='function'||!Array.isArray(rules))return report('INVALID_PLAN');
   const job={parent,revision:generation,epoch:startEpoch,root:null,coordinator:null,attached:false};
   active=job;
   const finish=async status=>report(await release()?status:'CLEANUP_FAILED');
   if(!current(job))return await finish('UNAVAILABLE');
   try{
    const scopedIndex={get:id=>current(job)?index.get(id):null};
    const hosts=new Map();
    for(const rule of rules){
     if(!rule||rule.surface!=='widget'||!registered.has(rule.id)||hosts.has(rule.id))return await finish('INVALID_PLAN');
     const host=createElement('div');
     host.className='fs-dashboard-extension-widget';
     hosts.set(rule.id,host);
    }
    const plan=planExtensionContext({index:scopedIndex,snapshot:{contexts:['dashboard'],foreground:true},rules,hosts});
    if(!current(job))return await finish('STALE');
    if(!plan.length)return await finish('EMPTY');
    const root=createElement('section');job.root=root;
    root.className='fs-dashboard-extensions';root.setAttribute('aria-label','Module widgets');
    for(const item of plan)root.appendChild(item.host);
    job.coordinator=createExtensionCoordinator({index:scopedIndex,readEpoch,handlers:registered});
    const result=await job.coordinator.reconcile(plan);
    if(!current(job))return await finish('STALE');
    if(result.status==='CLEANUP_FAILED'){root.hidden=true;return report('CLEANUP_FAILED');}
    if(result.status!=='APPLIED')return await finish('UNAVAILABLE');
    parent.appendChild(root);job.attached=true;
    if(!current(job))return await finish('STALE');
    return report('MOUNTED');
   }catch{return await finish('PLAN_FAILED');}
  }finally{busy=false;}
 }
 return Object.freeze({render,clear,invalidate});
}
module.exports={createDashboardExtensionBoundary};
