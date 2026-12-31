'use strict';
// Own one admitted Attack Assistant generation. Reuse the shared activation
// coordinator and shell pulse; no timer, observer or automatic network read.
const {createActivationExecutor}=require('../module-activation-executor.cjs');
const {createContextActivationCoordinator}=require('../context-activation-coordinator.cjs');
function createAttackRuntimeOwner({transport,factories,manager,request,clock=Date.now,candidate,readFaction=()=>null,onStatus=()=>{}}={}){
 if([transport?.acquireScope,transport?.guardedState,transport?.transition,factories?.createRuntime,factories?.createAttackBrowserCandidate,manager?.snapshot,manager?.subscribe,request,clock,readFaction,onStatus].some(f=>typeof f!=='function'))throw TypeError('Attack owner dependencies required');
 let entry=null,closed=false,busy=null;
 const report=status=>{try{onStatus(status);}catch{}};
 function ensure(){
  if(closed)return null;
  if(entry)return entry.scope.isCurrent()?entry:null;
  const scope=transport.acquireScope();if(!scope)return null;
  let e=null;
  try{
   const base=factories.createRuntime({readState:()=>{
    const state=transport.guardedState();
    return candidate?.readVerifiedPhase&&state?.verified?.war?.mode==='war'?
     {...state,verified:candidate.readVerifiedPhase(state.verified)}:state;
   },request,clock});
   // In the installed owner the Settings bridge is the sole policy source.
   // The legacy isolated loader remains testable but cannot feed this owner.
   const runtime={...base,load:kind=>kind==='policy'?Promise.resolve(false):base.load(kind),snapshot(){
    const raw=base.snapshot();if(!raw)return raw;
    const policy=e?.bridge?.state();
    return {...raw,leadership:policy?.projection??null,diagnostics:policy&&raw.diagnostics?{...raw.diagnostics,sources:{...raw.diagnostics.sources,policy:policy.diagnostic}}:raw.diagnostics};
   }};
   scope.own(()=>base.dispose());
   scope.own(()=>e?.bridge?.dispose());
   const registration=factories.createAttackBrowserCandidate({...candidate,manager,runtime,isAdmitted:()=>scope.isCurrent()});
   if(typeof registration.retireNativeEvidence==='function')scope.own(()=>registration.retireNativeEvidence());
   const executor=createActivationExecutor([registration.adapter]);
   const coordinator=createContextActivationCoordinator({manager:registration.contextManager,executor,readPlan:registration.readPlan});
   e={scope,runtime,registration,coordinator,started:false,tickets:new WeakMap(),bridge:null,policyHost:null,policyVisible:null};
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
 async function load(kind,verifiedRecord){
  const e=ensure();if(!e||!['preferences','seeds','contribution'].includes(kind))return false;
  if(await e.runtime.load(kind)!==true||!e.scope.isCurrent())return false;
  if(kind==='preferences'&&typeof verifiedRecord==='function')verifiedRecord(e.runtime.snapshot()?.preferenceRecord);
  return true;
 }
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
     const page=e.registration.readCombatPageStatus?.();if(['not-focused','outside-attack-page','native-root-unavailable','ambiguous-controls','fight-or-finish-pending','current-page-preflight','native-terminal-confirmed','native-state-unconfirmed'].includes(page))native.combatPage=page;
    }
   }catch{}
   if(entry!==e||!e.scope.isCurrent())return null;
   return {actorId:raw.actorId,epoch:raw.epoch,at:Number.isSafeInteger(d.at)&&d.at>0?d.at:null,sources,native};
  }catch{return null;}
 }
 function acceptPreferences(record,at,provisional=false){
  const e=ensure();if(!e||!e.scope.isCurrent())return false;
  try{return e.runtime.acceptPreferences(record,at,provisional)===true&&e.scope.isCurrent();}catch{return false;}
 }
 function readNativeProjection(){
  const e=entry;if(!e?.scope.isCurrent())return null;
  try{const r=e.registration.readNativeProjection?.();return e.scope.isCurrent()?r??null:null;}catch{return null;}
 }
 function dropWarPolicySettings(){const e=entry;if(e){e.policyVisible=null;e.bridge?.drop();}}
 function refreshWarPolicySettings({document,host,readVisible}={}){
  if(typeof readVisible!=='function'||!host||!readVisible()){dropWarPolicySettings();return false;}
  const e=ensure();if(!e||!e.scope.isCurrent()||typeof factories.createWarPolicyBridge!=='function')return false;
  try{
   if(e.bridge&&e.policyHost!==host){e.bridge.dispose();e.bridge=null;}
   e.policyHost=host;e.policyVisible=readVisible;
   if(!e.bridge)e.bridge=factories.createWarPolicyBridge({runtime:e.runtime,readAuthority:()=>e.scope.isCurrent()?{...transport.guardedState(),factionId:readFaction()}:null,readVisible:()=>entry===e&&e.scope.isCurrent()&&e.policyVisible?.()===true,document,host});
   return e.bridge.refresh()===true&&e.scope.isCurrent();
  }catch{e.bridge?.dispose();e.bridge=null;e.policyVisible=null;return false;}
 }
 function transition(){dropWarPolicySettings();transport.transition();}
 function close(){closed=true;return transport.close();}
 return Object.freeze({tick,nativeRefresh,captureNativeEvidence,recordNativeEvidence,captureFFOwner,confirmFFOwner,load,acceptPreferences,readNativeProjection,diagnosticSnapshot,refreshWarPolicySettings,dropWarPolicySettings,transition,close});
}
module.exports={createAttackRuntimeOwner};
