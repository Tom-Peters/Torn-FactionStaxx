'use strict';
// Development-only coordinator. Each extension gets an exclusive host and resource scope.
// Caller supplies a trusted desired plan and monotonic authority generation.
const {createExtensionMount}=require('./module-extension-mount.cjs');
function createExtensionCoordinator({index,readEpoch,handlers}={}){
 if(!index||typeof index.get!=='function'||typeof readEpoch!=='function'||!(handlers instanceof Map))throw Error('Invalid coordinator dependencies');
 const registered=new Map(handlers),records=new Map();
 for(const [id,handler] of registered)if(typeof id!=='string'||typeof handler!=='function')throw Error('Invalid coordinator handler');
 let busy=false,closed=false,revision=0;
 const report=status=>Object.freeze({status});
 function epoch(){try{const n=readEpoch();return Number.isSafeInteger(n)&&n>=0?n:null;}catch{return null;}}
 function invalidate(){revision++;for(const r of records.values())r.mount.invalidate();}
 async function retire(id,r){
  try{if((await r.mount.close()).status!=='CLOSED')return false;}
  catch{return false;}
  records.delete(id);return true;
 }
 async function retireAll(){
  let ok=true;
  for(const [id,r] of [...records].reverse())if(!await retire(id,r))ok=false;
  return ok;
 }
 function normalize(rows){
  if(!Array.isArray(rows))return null;
  const desired=new Map(),hosts=new Set();
  for(const r of rows){
   if(!r||typeof r!=='object'||Reflect.ownKeys(r).length!==2||!Object.hasOwn(r,'id')||!Object.hasOwn(r,'host')||
      typeof r.id!=='string'||!registered.has(r.id)||!r.host||typeof r.host!=='object'||desired.has(r.id)||hosts.has(r.host))return null;
   desired.set(r.id,r.host);hosts.add(r.host);
  }
  return desired;
 }
 async function reconcile(rows){
  if(busy)return report('BUSY');
  if(closed)return report('CLOSED');
  const desired=normalize(rows);
  if(!desired)return report('INVALID_PLAN');
  busy=true;
  const generation=revision,startEpoch=epoch();
  const current=()=>!closed&&generation===revision&&startEpoch!==null&&epoch()===startEpoch;
  async function stale(){invalidate();return report(await retireAll()?'STALE':'CLEANUP_FAILED');}
  try{
   if(!current())return await stale();
   let cleanupOk=true;
   // Remove obsolete/relocated mounts before acquiring any new host.
   for(const [id,r] of [...records].reverse()){
    if(!current())return await stale();
    if(desired.get(id)!==r.host){if(!await retire(id,r))cleanupOk=false;}
    else{
     const result=await r.mount.refresh();
     if(result.status==='IDLE'){if(!await retire(id,r))cleanupOk=false;}
     else if(result.status!=='CURRENT')cleanupOk=false;
    }
   }
   if(!current())return await stale();
   if(!cleanupOk)return report('CLEANUP_FAILED');
   let unavailable=false,failed=false;
   for(const [id,host] of desired){
    if(!current())return await stale();
    let r=records.get(id);
    if(!r){r={host,mount:createExtensionMount({index,readEpoch,handlers:registered})};records.set(id,r);}
    const result=await r.mount.transition(id,host);
    if(!current())return await stale();
    if(result.status==='CLEANUP_FAILED')return report('CLEANUP_FAILED');
    if(result.status==='STALE')return await stale();
    if(result.status!=='MOUNTED'&&result.status!=='UNCHANGED'){
     if(!await retire(id,r))return report('CLEANUP_FAILED');
     if(result.status==='UNAVAILABLE')unavailable=true;else failed=true;
    }
   }
   if(!current())return await stale();
   return report(failed?'FAILED':unavailable?'PARTIAL':'APPLIED');
  }finally{busy=false;}
 }
 async function close(){
  closed=true;invalidate();
  if(busy)return report('BUSY');
  busy=true;
  try{return report(await retireAll()?'CLOSED':'CLEANUP_FAILED');}
  finally{busy=false;}
 }
 return Object.freeze({reconcile,invalidate,close});
}
module.exports={createExtensionCoordinator};
