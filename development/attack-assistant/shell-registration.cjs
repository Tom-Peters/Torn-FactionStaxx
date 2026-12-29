'use strict';
// Candidate composition: externally supplied shell signals, no installer activation.
function createAttackShellSignals(){
 const listeners=new Set(),ticks=new Set();let closed=false,busy=false;
 function subscribe(set,fn){if(closed||typeof fn!=='function')throw Error('Signal unavailable');set.add(fn);return ()=>set.delete(fn);}
 function publish(){if(closed)return;for(const f of [...listeners])if(listeners.has(f))try{f();}catch{}}
 async function pulse(){
  if(closed)return false;publish();if(busy)return false;
  busy=true;try{for(const f of [...ticks]){if(closed)break;if(ticks.has(f))try{await f();}catch{}}return !closed;}finally{busy=false;}
 }
 return {subscribe:f=>subscribe(listeners,f),subscribeTick:f=>subscribe(ticks,f),publish,pulse,dispose(){closed=true;listeners.clear();ticks.clear();}};
}
function createAttackShellRegistration({document,runtime,signals,readHost,readObservations,helpers,readGeometry,readProviders,offerStatus,offerFF,installStyles,verifyOpen,navigate,saveSkips,saveMode,openSettings,intentTracker,onStatus,canFindOutside,findOutside,savedOpponents,trustedActions=false,parts}={}){
 const {createAttackLifecycleAdapter,createUnifiedAttackAssistant,createVerificationBridge,adaptExistingFS,measureProtectedBar}=parts||{};
 if(!document||typeof runtime?.current!=='function'||typeof runtime?.snapshot!=='function'||typeof signals?.subscribe!=='function'||typeof signals?.subscribeTick!=='function'||[readHost,readObservations,readGeometry,readProviders,offerStatus,offerFF,installStyles,verifyOpen,navigate,saveSkips,saveMode,openSettings,createAttackLifecycleAdapter,createUnifiedAttackAssistant,createVerificationBridge,adaptExistingFS,measureProtectedBar].some(f=>typeof f!=='function'))throw TypeError('Attack shell dependencies required');
 const id=v=>Number.isSafeInteger(v)&&v>0;
 const fresh=(now,at,age)=>Number.isFinite(now)&&Number.isFinite(at)&&Number.isFinite(age)&&age>0&&at>0&&at<=now&&now-at<=age;
 const key=(s,c)=>!!s&&s.actorId===c.actorId&&s.epoch===c.epoch&&s.pageToken===c.pageToken;
 function readShell(){
  const s=runtime.current(),r=runtime.snapshot(),h=readHost();
  if(!s||!r||!key(s,r)||!id(s.actorId)||!h||h.actorId!==s.actorId||h.epoch!==s.epoch||h.pageToken!==s.pageToken||h.verified!==true||h.resuming===true||s.foreground!==true)return null;
  const enabled=r.preferenceRecord?.actorId===s.actorId&&r.preferenceRecord.values?.enabled===true;
  return {...h,actorId:s.actorId,epoch:s.epoch,pageToken:s.pageToken,enabled,permitted:true,consent:true,foreground:true};
 }
 function input(context,slot,isCurrent){
  if(!isCurrent())return null;
  const before=runtime.current(),h=readShell(),o=readObservations(),s=runtime.current(),r=runtime.snapshot();
  if(!key(before,context)||!key(s,context)||before.auth!==s.auth||s.now<before.now||!key(r,context)||!key(h,context)||!key(o,context)||o.identity?.id!==s.actorId||o.verified?.id!==s.actorId||o.scope?.actorId!==s.actorId||o.scope?.pageToken!==s.pageToken||o.session?.id!==s.actorId||o.session?.token!==s.auth||!fresh(s.now,o.scope?.at,o.limits?.authorizationMs))return null;
  // Never infer combat state, country, owner, energy freshness or eligibility
  // from page URLs, DOM repaint time, cached recommendations or old fight logs.
  const verifiedLocation=o.location?.verified===true&&o.location.actorId===s.actorId&&fresh(s.now,o.location.at,o.limits?.locationMs);
  const raw=adaptExistingFS({...o,now:s.now,session:{authenticated:true,expires:o.session.expires},location:verifiedLocation?o.location:null},helpers);
  if(raw?.state!=='available'||raw.actor?.id!==s.actorId)return null;
  const command=h.commandStrip===true?{commandStrip:true,commandHost:h.commandHost,barHost:h.barHost}:{};
  const g=readGeometry({bar:h.bar,slot,main:h.barMain,...command});
  const measurement=measureProtectedBar({...g,bar:h.bar,slot,main:h.barMain,...command});
  const warId=raw.war?.active===true?raw.war.id:null;
  return {...raw,coreOutside:o.coreOutside===true,...(o.navigationOnly===true&&!o.combat?{navigationOnly:true}:{}),now:s.now,limits:o.limits,preferenceRecord:r.preferenceRecord,leadership:r.leadership?.warId===warId?r.leadership:null,historicalSeeds:o.coreOutside!==true&&r.historicalSeeds?.warId===warId?r.historicalSeeds:null,historicalCurrent:o.coreOutside!==true&&o.historicalCurrent?.actorId===s.actorId&&o.historicalCurrent.warId===warId?o.historicalCurrent:null,attackEvidence:o.attackEvidence?.actorId===s.actorId?o.attackEvidence:null,measurement,skips:Array.isArray(o.skips)?o.skips.filter(v=>v?.actorId===s.actorId):[]};
 }
 let mount=null;
 return createAttackLifecycleAdapter({document,readShell,subscribe:signals.subscribe,subscribeTick:signals.subscribeTick,installStyles,required:['core.registry'],createModule({context,slot,isCurrent,commandStrip}){
  const read=()=>input(context,slot,isCurrent);
  const module=createUnifiedAttackAssistant({document,readServices:read,verifyOpen,navigate,saveSkips,saveMode,openSettings,intentTracker,onStatus,commandStrip,canFindOutside,findOutside,savedOpponents,trustedActions});
  mount={context,module,read,isCurrent};return module;
 },createBridge({context,isCurrent,onRefresh}){
  const p=mount;if(!p||!key(p.context,context))throw Error('Missing module mount');
  const read=()=>{
   if(!isCurrent())return null;
   const raw=p.read(),s=runtime.current(),v=readProviders();
   if(!raw||!key(s,context)||!key(v,context))return null;
   return {actorId:context.actorId,epoch:context.epoch,now:s.now,permitted:true,consent:true,enabled:true,foreground:s.foreground,authorizationAt:raw.actor.authorizationAt,authorizationMs:raw.limits.authorizationMs,demandMs:3000,maxStatus:v.maxStatus,maxFF:v.maxFF,ffEnabled:v.ffEnabled,providers:v.providers};
  };
  // Diagnostics can cross a millisecond boundary during a render. Date
  // this demand at the start of the same check, never after its cutoff.
  return createVerificationBridge({read,readDemand:sampleAt=>{if(!isCurrent())return null;const s=runtime.current(),d=p.module.diagnostics();return key(s,context)&&d&&sampleAt<=s.now&&s.now-sampleAt<3000?{actorId:context.actorId,epoch:context.epoch,at:sampleAt,statusDemand:d.statusDemand,ffDemand:d.ffDemand}:null;},offerStatus,offerFF,onRefresh,onStatus});
 }});
}
module.exports={createAttackShellSignals,createAttackShellRegistration};
