'use strict';
// Candidate handoff for existing FS shell tick and native tactical refresh.
// This module owns no timer, observer, request, navigation or native producer.
function createNativeHandoff({runtime,signals,readInput,helpers,project}={}){
 if([runtime?.current,signals?.publish,signals?.pulse,readInput,project].some(f=>typeof f!=='function'))throw TypeError('Native handoff dependencies required');
 let closed=false,busy=false;
 const same=(a,b)=>!!a&&!!b&&a.actorId===b.actorId&&a.epoch===b.epoch&&a.pageToken===b.pageToken&&a.auth===b.auth;
 const current=()=>{if(closed)return null;const s=runtime.current();return s?.foreground===true&&Number.isSafeInteger(s.actorId)&&s.actorId>0&&typeof s.epoch==='string'&&s.epoch&&typeof s.pageToken==='string'&&s.pageToken&&typeof s.auth==='string'&&s.auth&&Number.isFinite(s.now)?s:null;};
 function readObservations(){
  const s=current();if(!s)return null;
  try{
   const input=readInput(s);
   if(!input||input.actorId!==s.actorId||input.epoch!==s.epoch||input.pageToken!==s.pageToken||input.session?.token!==s.auth)return null;
   // Only the evaluation clock comes from the current runtime. Evidence
   // timestamps remain the original producer timestamps, including on redraw.
   const evaluated=current();if(!same(s,evaluated)||evaluated.now<s.now)return null;
   const value=project({...input,now:evaluated.now},helpers);
   const after=current();
   return same(evaluated,after)&&value?.actorId===s.actorId&&value.epoch===s.epoch&&value.pageToken===s.pageToken?value:null;
  }catch{return null;}
 }
 function onNativeRefresh(){
  if(closed)return false;
  // Publish even when admission was lost so the existing lifecycle detaches.
  signals.publish();return true;
 }
 async function onShellTick(){
  if(closed)return false;
  if(!current()||busy){signals.publish();return false;}
  busy=true;
  try{return (await signals.pulse())===true&&!closed;}finally{busy=false;}
 }
 return {readObservations,onNativeRefresh,onShellTick,dispose(){closed=true;}};
}
module.exports={createNativeHandoff};
