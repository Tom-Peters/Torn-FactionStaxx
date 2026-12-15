'use strict';
// Development-only lifecycle bridge. The eventual authority publisher must
// synchronously notify on every owner, session, permission, consent, visibility
// and context transition. No live event subscriptions or automatic reopening.
function createCasinoScopeLifecycle({subscribe,createScope}={}){
 if(typeof subscribe!=='function'||typeof createScope!=='function')throw Error('Invalid Casino lifecycle dependencies');
 let active=null,retired=null,closed=false,transitioning=false,generation=0,unsubscribe;
 const status=s=>Object.freeze({status:s});
 const methods=['loadConsent','enableConsent','loadPreferences','savePreferences','navigate','model','withdraw'];
 function retire(){
  generation++;
  if(active){retired=active;active=null;}
  if(!retired)return true;
  if(transitioning)return false;
  transitioning=true;
  try{
   if(retired.invalidate()!==true||retired.dispose()!==true)return false;
   retired=null;return true;
  }catch{return false;}finally{transitioning=false;}
 }
 unsubscribe=subscribe(()=>{retire();});
 if(typeof unsubscribe!=='function')throw Error('Invalid Casino lifecycle subscription');
 function open(){
  if(closed||transitioning)return status('UNAVAILABLE');
  if(active)return status('UNCHANGED');
  if(!retire())return status('CLEANUP_FAILED');
  const ticket=generation;let candidate;
  transitioning=true;
  try{
   candidate=createScope();
   if(!candidate||![...methods,'invalidate','dispose'].every(k=>typeof candidate[k]==='function'))throw Error('Invalid Casino scope');
   if(ticket===generation&&!closed){active=candidate;return status('OPENED');}
  }catch{}finally{transitioning=false;}
  if(candidate){retired=candidate;return status(retire()?'STALE':'CLEANUP_FAILED');}
  return status('UNAVAILABLE');
 }
 function invoke(name,args){
  const scope=active,ticket=generation;
  if(closed||!scope||transitioning)return status('UNAVAILABLE');
  const live=()=>!closed&&scope===active&&generation===ticket;
  try{
   const result=scope[name](...args);
   if(result&&typeof result.then==='function')return Promise.resolve(result).then(v=>live()?v:status('STALE'),()=>status(live()?'FAILED':'STALE'));
   return live()?result:status('STALE');
  }catch{return status(live()?'FAILED':'STALE');}
 }
 function close(){
  closed=true;
  let ok=true;
  if(unsubscribe){try{unsubscribe();unsubscribe=null;}catch{ok=false;}}
  return status(retire()&&ok?'CLOSED':'CLEANUP_FAILED');
 }
 return Object.freeze({open,close,invalidate:()=>status(retire()?'CLOSED':'CLEANUP_FAILED'),
  snapshot:()=>Object.freeze({open:!!active,cleanupPending:!!retired,closed}),
  ...Object.fromEntries(methods.map(name=>[name,(...args)=>invoke(name,args)]))});
}
module.exports={createCasinoScopeLifecycle};
