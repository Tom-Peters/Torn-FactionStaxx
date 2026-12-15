'use strict';
// Candidate global status-bar context for the existing coordinator.
// No extra observer, scheduler, permission grant or production registration.
const ID='feature.attack-assistant',CONTEXT='status-bar';
function createAttackRegistryEntry({binding,manager,runtime,isAdmitted,isHostAvailable}={}){
 if(binding?.id!==ID||[binding.initialize,binding.activate,binding.onShellTick,binding.onNativeRefresh,manager?.snapshot,manager?.subscribe,runtime?.current,runtime?.snapshot,isAdmitted,isHostAvailable].some(f=>typeof f!=='function'))throw TypeError('Attack registration dependencies required');
 function eligibility(){
  try{
   if(isAdmitted()!==true)return {permitted:false,enabled:false,available:false};
   const a=runtime.current(),r=runtime.snapshot();
   if(!a||a.foreground!==true||!r||!Number.isSafeInteger(a.actorId)||a.actorId<=0||a.actorId!==r.actorId||a.epoch!==r.epoch||a.pageToken!==r.pageToken)return {permitted:false,enabled:false,available:false};
   const enabled=r.preferenceRecord?.actorId===a.actorId&&r.preferenceRecord.values?.enabled===true;
   return {permitted:true,enabled,available:enabled&&isHostAvailable(a)===true};
  }catch{return {permitted:false,enabled:false,available:false};}
 }
 const allowed=()=>{const e=eligibility();return e.permitted&&e.enabled&&e.available;};
 // The source-only core.registry catalog is not an executable lifecycle
 // adapter. Its contract is supplied by the caller, not a dummy service.
 const adapter=Object.freeze({id:ID,required:Object.freeze([]),initialize:scope=>binding.initialize(scope),activate(scope){if(!allowed())throw Error('Attack admission lost');return binding.activate(scope);}});
 // The shared page classifier intentionally returns [] on ordinary Torn
 // pages. Add the global context only with a verified available shell.
 const contextManager=Object.freeze({
  snapshot(){const s=manager.snapshot();if(!s||!Array.isArray(s.contexts)||typeof s.foreground!=='boolean')throw Error('Invalid shared context');
   const contexts=s.contexts.filter(c=>c!==CONTEXT);
   if(s.foreground&&allowed())contexts.push(CONTEXT);
   return Object.freeze({...s,contexts:Object.freeze(contexts)});},
  subscribe:fn=>manager.subscribe(fn)
 });
 function readPlan(){return Object.freeze({mounts:Object.freeze([Object.freeze({id:ID,contexts:Object.freeze([CONTEXT]),requires:Object.freeze([]),...eligibility()})]),services:Object.freeze([])});}
 return Object.freeze({adapter,contextManager,readPlan,onShellTick:()=>allowed()?binding.onShellTick():Promise.resolve(false),onNativeRefresh:()=>binding.onNativeRefresh()});
}
module.exports={createAttackRegistryEntry};
