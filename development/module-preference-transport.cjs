'use strict';
// Fixture-only adapter for the existing v3(route,method,auth,body) transport.
// No live requests, timers, persistence, consent migration or runtime activation.
const {readPreferenceRecord,preparePreferenceWrite}=require('./account-preference-sync.cjs');
function createPreferenceTransport({request,currentScope}){
 if(typeof request!=='function'||typeof currentScope!=='function')throw Error('Invalid preference transport');
 let busy=false;
 function capture(){
  const scope=currentScope();
  if(!scope||scope.enabled!==true||scope.consent!==true||typeof scope.userId!=='string'||!/^[1-9][0-9]{0,9}$/.test(scope.userId)||typeof scope.auth!=='string'||!scope.auth||!Number.isSafeInteger(scope.epoch))return null;
  return {userId:scope.userId,auth:scope.auth,epoch:scope.epoch};
 }
 function live(scope){
  const now=capture();return !!now&&now.userId===scope.userId&&now.auth===scope.auth&&now.epoch===scope.epoch;
 }
 const status=(status,record=null,conflicts=[])=>Object.freeze({status,record,conflicts:Object.freeze([...conflicts])});
 async function run(operation){
  if(busy)return status('BUSY');
  const scope=capture();if(!scope)return status('UNAVAILABLE');
  busy=true;
  try{return await operation(scope);}catch(e){
   if(!live(scope))return status('STALE');
   return status(e?.status===401||e?.status===403?'ACCESS_REQUIRED':e?.status===404||e?.status===503?'UNAVAILABLE':'FAILED');
  }finally{busy=false;}
 }
 async function get(scope){
  if(!live(scope))return null;
  const data=await request('module-preferences','GET',scope.auth,null);
  return live(scope)?readPreferenceRecord(data,scope.userId):null;
 }
 function load(){return run(async scope=>{const record=await get(scope);return record?status('READY',record):status('STALE');});}
 function save(base,edits,allowedIds){
  return run(async scope=>{
   // Validate the local record against the active account before any network work.
   const original=readPreferenceRecord(base,scope.userId);
   const latest=await get(scope);if(!latest)return status('STALE');
   const plan=preparePreferenceWrite(original,latest,edits,scope.userId,allowedIds);
   if(plan.status!=='READY')return status(plan.status,latest,plan.conflicts);
   if(!live(scope))return status('STALE');
   try{
    const data=await request('module-preferences','PUT',scope.auth,plan.write);
    if(!live(scope))return status('STALE');
    const record=readPreferenceRecord(data,scope.userId);
    if(record.revision<=latest.revision||Object.entries(plan.write.patch).some(([id,value])=>record.values[id]!==value))return status('FAILED');
    return status('SAVED',record);
   }catch(e){
    if(!live(scope))return status('STALE');
    if(e?.status!==409)throw e;
    // Existing v3 transport does not return the 409 response body. Re-read once,
    // without silently retrying a write or applying a stale response.
    const record=await get(scope);return record?status('CONFLICT',record):status('STALE');
   }
  });
 }
 return Object.freeze({load,save});
}
module.exports={createPreferenceTransport};
