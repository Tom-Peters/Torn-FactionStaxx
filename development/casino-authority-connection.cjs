'use strict';
// Development-only composition with the shared Torn context manager.
// The injected authority must emit synchronously on every security transition.
// No production subscriptions, timers, requests or implicit opening.
const {createCasinoScopeLifecycle}=require('./casino-scope-lifecycle.cjs');
const {createCasinoPrivateScope}=require('./casino-private-scope.cjs');
function createCasinoAuthorityConnection({authority,context,request,readRegistry,mountDashboard,mountSettings,now=Date.now,elapsedNow=()=>performance.now()}={}){
 if(![authority?.readState,authority?.subscribe,context?.snapshot,context?.subscribe,request,readRegistry,mountDashboard,mountSettings,now,elapsedNow].every(x=>typeof x==='function'))
  throw Error('Invalid Casino authority connection');
 function readState(){
  const s=authority.readState(),c=context.snapshot();
  return {...s,foreground:s?.foreground===true&&c?.foreground===true&&Number.isSafeInteger(c.revision)&&c.revision>=0};
 }
 function subscribe(notify){
  const stops=[];let enabled=true;
  const changed=()=>{if(enabled)notify();};
  const stop=()=>{
   enabled=false;let failure=false;
   for(let i=stops.length-1;i>=0;i--){
    try{stops[i]();stops.splice(i,1);}catch{failure=true;}
   }
   if(failure)throw Error('Casino authority cleanup failed');
  };
  try{
   for(const source of [authority,context]){
    const unsubscribe=source.subscribe(changed);
    if(typeof unsubscribe!=='function')throw Error('Invalid authority unsubscribe');
    stops.push(unsubscribe);
   }
  }catch{
   try{stop();}catch{}
   throw Error('Casino authority subscription failed');
  }
  return stop;
 }
 return createCasinoScopeLifecycle({subscribe,createScope:()=>{
  const s=readState();
  if(s.foreground!==true||s.casinoEnabled!==true||!Array.isArray(s.verified?.permissions)||!s.verified.permissions.includes('personal'))return null;
  return createCasinoPrivateScope({readState,request,readRegistry,mountDashboard,mountSettings,now,elapsedNow});
 }});
}
module.exports={createCasinoAuthorityConnection};
