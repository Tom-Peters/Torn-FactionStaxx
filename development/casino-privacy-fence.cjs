'use strict';
// Development-only local privacy fence. One instance per admitted client scope.
// Withdrawal is irreversible for this instance; a later explicit owner admission
// must construct a fresh scope. No requests, timers, persistence or live callers.
function createCasinoPrivacyFence({readState,admission,preferences,navigation}={}){
 if(typeof readState!=='function'||![admission,preferences,navigation].every(x=>typeof x?.dispose==='function'))
  throw Error('Invalid Casino privacy fence dependencies');
 let blocked=false,cleaned=false,closing=false;
 function state(){
  const s=readState();
  if(!blocked)return s;
  return {...s,casinoEnabled:false,settingsAdmitted:false,settingsConsent:false,casinoGrant:null};
 }
 function blockPrivateAccess(){
  blocked=true;
  if(cleaned)return true;
  if(closing)return false;
  closing=true;
  let ok=true;
  try{
   for(const handle of [admission,preferences,navigation]){
    try{
     const result=handle.dispose();
     // Disposers must be synchronous. Navigation has a structured result;
     // admission and preferences have void contracts.
     if(handle===navigation?result?.status!=='CLOSED':result!==undefined)ok=false;
    }catch{ok=false;}
   }
   cleaned=ok;
   return ok;
  }finally{closing=false;}
 }
 return Object.freeze({readState:state,blockPrivateAccess,model:()=>Object.freeze({blocked,cleaned})});
}
module.exports={createCasinoPrivacyFence};
