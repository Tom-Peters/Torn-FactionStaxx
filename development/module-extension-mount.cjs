'use strict';
// Development-only single persistent extension mount. No live host or authority wiring.
const {createResourceScope}=require('./module-resource-scope.cjs');
function createExtensionMount({index,readEpoch,handlers}={}){
 if(!index||typeof index.get!=='function'||typeof readEpoch!=='function'||!(handlers instanceof Map))throw Error('Invalid mount dependencies');
 const registered=new Map(handlers);
 for(const [id,handler] of registered)if(typeof id!=='string'||typeof handler!=='function')throw Error('Invalid mount handler');
 let active=null,busy=false,closed=false,revision=0;
 const report=status=>Object.freeze({status});
 function capture(id){
  try{
   const epoch=readEpoch(),row=index.get(id);
   return Number.isSafeInteger(epoch)&&epoch>=0&&row&&row.id===id&&readEpoch()===epoch?{epoch,row}:null;
  }catch{return null;}
 }
 function current(job){
  if(closed||active!==job||!job.scope.isCurrent())return false;
  const now=capture(job.id);
  if(now&&now.epoch===job.epoch&&now.row===job.row)return true;
  job.scope.close();return false;
 }
 async function release(){
  if(!active)return true;
  const job=active;
  try{const result=await job.scope.dispose();if(result.error)return false;}
  catch{return false;}
  active=null;return true;
 }
 function invalidate(){
  revision++;
  if(active)active.scope.close();
 }
 async function transition(id,host){
  if(busy)return report('BUSY');
  if(closed)return report('CLOSED');
  busy=true;
  const generation=revision;
  try{
   const requested=capture(id),handler=registered.get(id);
   const valid=requested&&handler&&host!==null&&typeof host==='object';
   if(valid&&active&&active.id===id&&active.host===host&&current(active))return report('UNCHANGED');
   if(!await release())return report('CLEANUP_FAILED');
   if(closed||revision!==generation)return report('STALE');
   if(!valid)return report('UNAVAILABLE');
   const evidence=capture(id);
   if(!evidence||evidence.epoch!==requested.epoch||evidence.row!==requested.row)return report('STALE');
   const scope=createResourceScope(),job={id,host,...evidence,scope};active=job;
   let admitting=true,status='FAILED';
   const owned=Object.freeze({
    signal:scope.signal,isCurrent:()=>current(job),
    own(fn){if(!admitting||!current(job))throw Error('Mount scope unavailable');scope.own(fn);},
    guard(fn){
     if(!admitting||!current(job)||typeof fn!=='function')throw Error('Invalid mount guard');
     return function(...args){if(current(job))return Reflect.apply(fn,this,args);};
    }
   });
   try{
    if(current(job)){await handler(host,owned);status=current(job)?'MOUNTED':'STALE';}
    else status='STALE';
   }catch{status=current(job)?'FAILED':'STALE';}
   finally{admitting=false;}
   if(status!=='MOUNTED'&&!await release())return report('CLEANUP_FAILED');
   return report(status);
  }finally{busy=false;}
 }
 async function refresh(){
  if(active&&current(active))return report(busy?'BUSY':'CURRENT');
  if(busy)return report('BUSY');
  busy=true;
  try{return report(await release()?'IDLE':'CLEANUP_FAILED');}
  finally{busy=false;}
 }
 async function close(){
  closed=true;invalidate();
  if(busy)return report('BUSY');
  busy=true;
  try{return report(await release()?'CLOSED':'CLEANUP_FAILED');}
  finally{busy=false;}
 }
 return Object.freeze({transition,refresh,invalidate,close});
}
module.exports={createExtensionMount};
