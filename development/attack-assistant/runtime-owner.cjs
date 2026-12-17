'use strict';
// Own one admitted Attack Assistant generation. Reuse the shared activation
// coordinator and shell pulse; no timer, observer or automatic network read.
const {createActivationExecutor}=require('../module-activation-executor.cjs');
const {createContextActivationCoordinator}=require('../context-activation-coordinator.cjs');
function createAttackRuntimeOwner({transport,factories,manager,request,clock=Date.now,candidate,onStatus=()=>{}}={}){
 if([transport?.acquireScope,transport?.guardedState,transport?.transition,factories?.createRuntime,factories?.createAttackBrowserCandidate,manager?.snapshot,manager?.subscribe,request,clock,onStatus].some(f=>typeof f!=='function'))throw TypeError('Attack owner dependencies required');
 let entry=null,closed=false,busy=null;
 const report=status=>{try{onStatus(status);}catch{}};
 function ensure(){
  if(closed)return null;
  if(entry)return entry.scope.isCurrent()?entry:null;
  const scope=transport.acquireScope();if(!scope)return null;
  let e=null;
  try{
   const runtime=factories.createRuntime({readState:transport.guardedState,request,clock});
   scope.own(()=>runtime.dispose());
   const registration=factories.createAttackBrowserCandidate({...candidate,manager,runtime,isAdmitted:()=>scope.isCurrent()});
   if(typeof registration.retireNativeEvidence==='function')scope.own(()=>registration.retireNativeEvidence());
   const executor=createActivationExecutor([registration.adapter]);
   const coordinator=createContextActivationCoordinator({manager:registration.contextManager,executor,readPlan:registration.readPlan});
   e={scope,runtime,registration,coordinator,started:false,tickets:new WeakMap()};
   entry=e;
   // Cleanup first closes the coordinator; no replacement while disposal runs.
   scope.own(()=>{if(entry===e)entry=null;});
   scope.own(async()=>{if(e.started){const r=await coordinator.close();if(r.status!=='APPLIED')throw Error('Attack module cleanup failed');}});
   return e;
  }catch{transport.transition();report('OWNER_UNAVAILABLE');return null;}
 }
 async function tick(){
  const e=ensure();if(!e)return false;
  if(busy)return false;
  const op={};busy=op;
  try{
   if(!e.scope.isCurrent())return false;
   const r=e.started?await e.coordinator.refresh():await (e.started=true,e.coordinator.start());
   if(!e.scope.isCurrent()||entry!==e)return false;
   if(r.status!=='APPLIED'){report(r.status);transport.transition();return false;}
   return await e.registration.onShellTick()===true&&e.scope.isCurrent();
  }catch{transport.transition();report('OWNER_FAILED');return false;}
  finally{if(busy===op)busy=null;}
 }
 function nativeRefresh(){const e=entry;return !!e?.scope.isCurrent()&&e.registration.onNativeRefresh()===true;}
 // Observation hooks never initialise a runtime. One opaque ticket belongs
 // to one admitted generation and one original native read.
 function captureNativeEvidence(){
  const e=entry;if(!e?.scope.isCurrent())return null;
  try{
   const inner=e.registration.captureNativeEvidence?.();
   if(!inner||entry!==e||!e.scope.isCurrent())return null;
   const ticket=Object.freeze({});e.tickets.set(ticket,{native:inner});return ticket;
  }catch{return null;}
 }
 function recordNativeEvidence(kind,ticket,input){
  const e=entry;if(!e?.scope.isCurrent())return false;
  const inner=e.tickets.get(ticket)?.native;if(!inner)return false;
  e.tickets.delete(ticket);
  try{return e.registration.recordNativeEvidence?.(kind,inner,input)===true&&entry===e&&e.scope.isCurrent();}catch{return false;}
 }
 function captureFFOwner(key){
  const e=entry;if(!e?.scope.isCurrent())return null;
  try{const inner=e.registration.captureFFOwner?.(key);if(!inner||entry!==e||!e.scope.isCurrent())return null;const ticket=Object.freeze({});e.tickets.set(ticket,{ff:inner});return ticket;}catch{return null;}
 }
 function confirmFFOwner(ticket,input){
  const e=entry;if(!e?.scope.isCurrent())return false;const inner=e.tickets.get(ticket)?.ff;if(!inner)return false;e.tickets.delete(ticket);
  try{return e.registration.confirmFFOwner?.(inner,input)===true&&entry===e&&e.scope.isCurrent();}catch{return false;}
 }
 // The existing request scheduler or explicit Settings action chooses when
 // to load a record. Shell ticks cannot independently fetch preferences.
 async function load(kind){const e=ensure();if(!e||!['preferences','policy','seeds','contribution'].includes(kind))return false;return await e.runtime.load(kind)===true&&e.scope.isCurrent();}
 // Diagnostics are passive: never create a runtime or refresh a provider.
 function diagnosticSnapshot(){
  const e=entry;
  if(closed||!e?.scope.isCurrent())return null;
  try{
   const raw=e.runtime.snapshot?.(),d=raw?.diagnostics;
   if(!d||!Number.isSafeInteger(raw.actorId)||raw.actorId<=0||typeof raw.epoch!=='string'||!raw.epoch||d.actorId!==raw.actorId||d.epoch!==raw.epoch||entry!==e||!e.scope.isCurrent())return null;
   const sources={};
   const statuses=['ready','loading','not-loaded','stale','access-required','unavailable','failed','not-applicable'];
   for(const key of ['preferences','policy','seeds','contribution']){
    const r=d.sources?.[key];
    if(!statuses.includes(r?.status))continue;
    sources[key]={status:r.status,ageMs:Number.isSafeInteger(r.ageMs)&&r.ageMs>=0?r.ageMs:null,retained:key==='preferences'&&r.retained===true};
   }
   const native={combat:'unknown',warAdvice:'unknown',targetEvidence:'unknown'};
   try{
    const v=e.registration.readNativeProjection?.();
    if(v?.actorId===raw.actorId&&v.epoch===raw.epoch&&entry===e&&e.scope.isCurrent()){
     if(v.combat?.actorId===raw.actorId&&v.combat.verified===true&&['idle','active','finished'].includes(v.combat.state))native.combat=v.combat.state;
     if(v.warAdvice?.actorId===raw.actorId&&v.warAdvice.verified===true)native.warAdvice='verified';
     if(v.observations instanceof Map&&v.observations.size>0)native.targetEvidence='verified';
    }
   }catch{}
   if(entry!==e||!e.scope.isCurrent())return null;
   return {actorId:raw.actorId,epoch:raw.epoch,at:Number.isSafeInteger(d.at)&&d.at>0?d.at:null,sources,native};
  }catch{return null;}
 }
 function acceptPreferences(record,at){
  const e=ensure();if(!e||!e.scope.isCurrent())return false;
  try{return e.runtime.acceptPreferences(record,at)===true&&e.scope.isCurrent();}catch{return false;}
 }
 function readNativeProjection(){
  const e=entry;if(!e?.scope.isCurrent())return null;
  try{const r=e.registration.readNativeProjection?.();return e.scope.isCurrent()?r??null:null;}catch{return null;}
 }
 function transition(){transport.transition();}
 function close(){closed=true;return transport.close();}
 return Object.freeze({tick,nativeRefresh,captureNativeEvidence,recordNativeEvidence,captureFFOwner,confirmFFOwner,load,acceptPreferences,readNativeProjection,diagnosticSnapshot,transition,close});
}
module.exports={createAttackRuntimeOwner};
