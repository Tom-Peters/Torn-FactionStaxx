'use strict';
// Development-only verified-session ownership for the browser integration engine.
// Reuses the preference pilot's authority contract; never calls its transport.
const {createPreferencePilotScope}=require('./module-preference-pilot-scope.cjs');
function createVerifiedIntegrationSession({readState,now=Date.now,createBoundary}){
 if(typeof createBoundary!=='function')throw Error('Invalid integration factory');
 const authority=createPreferencePilotScope({readState,now,request:()=>{throw Error('Unexpected preference transport');}});
 const capture=()=>{try{return authority.currentScope();}catch{return null;}};
 const same=(a,b)=>!!a&&!!b&&a.userId===b.userId&&a.epoch===b.epoch&&a.auth===b.auth;
 let owner=null,closed=false,running=null,pending=false;
 let report=Object.freeze({status:'IDLE'});
 const publish=status=>report=Object.freeze({status});
 function retire(entry){
  if(entry.retiring)return entry.retiring;
  // Signal cancellation immediately, even if start/refresh is still pending.
  entry.retired=true;
  try{entry.retiring=Promise.resolve(entry.boundary.close()).catch(()=>({status:'CLEANUP_FAILED'}));}
  catch{entry.retiring=Promise.resolve({status:'CLEANUP_FAILED'});}
  return entry.retiring;
 }
 async function release(entry){
  const result=await retire(entry);
  if(result?.status!=='CLOSED'){entry.retiring=null;return false;}
  if(owner===entry)owner=null;
  return true;
 }
 async function drain(){
  try{
   while(pending){
    pending=false;
    let scope=closed?null:capture();
    if(owner&&(owner.retired||!same(owner.scope,scope))){
     if(!await release(owner)){publish('CLEANUP_FAILED');continue;}
     scope=closed?null:capture();
    }
    if(!scope){publish(closed?'CLOSED':'UNAVAILABLE');continue;}
    let result;
    if(!owner){
     const entry={scope,boundary:null,retired:false,retiring:null};
     const admitted=()=>!closed&&owner===entry&&!entry.retired&&same(entry.scope,capture());
     try{
      entry.boundary=createBoundary({admitted});
      owner=entry;
      result=await entry.boundary.start();
     }catch{result={status:'START_FAILED'};}
    }else{
     try{result=await owner.boundary.refresh();}catch{result={status:'TRANSITION_FAILED'};}
    }
    if(owner&&(closed||owner.retired||!same(owner.scope,capture())||result?.status!=='APPLIED')){
     if(!await release(owner)){publish('CLEANUP_FAILED');continue;}
     if(closed)publish('CLOSED');
     else if(!capture())publish('UNAVAILABLE');
     else publish(result?.status==='APPLIED'?'STALE':'ACTIVATION_FAILED');
    }else publish(owner?'APPLIED':'ACTIVATION_FAILED');
   }
   return report;
  }finally{running=null;}
 }
 function schedule(){
  pending=true;
  const scope=closed?null:capture();
  if(owner&&!same(owner.scope,scope))void retire(owner);
  if(!running)running=Promise.resolve().then(drain);
  return running;
 }
 function refresh(){if(closed)throw Error('Integration session closed');return schedule();}
 function close(){closed=true;return schedule();}
 return Object.freeze({refresh,close,snapshot:()=>report});
}
module.exports={createVerifiedIntegrationSession};
