// Generated Attack Assistant owner; no automatic activation.
function fsCreateAttackRuntimeOwner(dependencies){
'use strict';
// Own one admitted Attack Assistant generation. Reuse the shared activation
// coordinator and shell pulse; no timer, observer or automatic network read.
const {createActivationExecutor,createContextActivationCoordinator}=fsCreateSharedModuleFactories();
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
 return createAttackRuntimeOwner({...dependencies,candidate:{readFFState:fsAttackReadFFState,...dependencies?.candidate}});
}
let fsAttackRuntimeInstance=null;
const fsAttackPhaseSamples=new WeakMap();
function fsAttackPhaseForScope(v){
 const owner=fsAttackTransportOwner(),scope=owner?.acquireScope();
 const sample=scope&&fsAttackPhaseSamples.get(scope);
 if(!sample||sample.verified!==v||!scope.isCurrent())return v;
 const projected={...v,war:{...v.war,...(sample.phase?{mode:'normal',phase:sample.phase}:{}),observed:sample.observed}};
 if(sample.schedule&&projected.war.startAt>Date.now()){
  projected.phaseHint=warMode(projected.war);
  // Only an agreed, still-future schedule may enable a manual outside lookup.
  if(Number.isSafeInteger(projected.war.opponentId)&&projected.war.opponentId>0&&
     ['preparing','stacking'].includes(projected.phaseHint)){
   projected.war.mode=projected.phaseHint;
   projected.outsideSchedule=true;
   if(Number.isSafeInteger(sample.observed)&&sample.observed>0&&Date.now()-sample.observed>=fsAttackNativeLimits.scheduleMs)
    projected.phaseHint=fsAttackPhaseRetryEpoch===connectionEpoch?'waiting':'stale';
  }
 }else if(typeof fsAttackPhaseHint==='function')projected.phaseHint=fsAttackPhaseHint(v,projected);
 return projected;
}
const fsAttackNativeLimits=Object.freeze({authorizationMs:60000,energyMs:10000,locationMs:15000,chainMs:15000,ffMs:86400000,ffSourceMs:2419200000,fightMs:5000,historyMs:300000,orderMs:90000,scheduleMs:360000,statusMs:15000,relationshipMs:15000,reservationMs:60000,discoveryMs:90000,maxDemand:20,maxStatusDemand:3,upcomingMs:60000});
// Translate the verified non-war phase for Attack only. Preserve observation time and reject ambiguous schedules.
function fsAttackVerifiedPhase(v){const w=v?.war;return w?.mode==='normal'&&['training','peace'].includes(w.phase)&&w.warId===null&&w.opponentId===null&&w.startAt==null&&w.stackAt==null?{...v,war:{...w,mode:'peace'}}:v;}
function fsAttackReadNativeInput(s){try{const t=fsAttackTransportOwner()?.guardedState();if(!s?.foreground||!t?.pilotEnabled||t.pilotPlayerId!==s.actorId||t.identity?.id!==s.actorId||t.session?.token!==s.auth||t.pageToken!==s.pageToken||t.authorizationAt!==s.authorizationAt||!Number.isSafeInteger(s.authorizationAt)||s.authorizationAt<=0||!Number.isSafeInteger(faction)||faction<=0)return null;return {now:s.now,actorId:s.actorId,epoch:s.epoch,pageToken:s.pageToken,identity:t.identity,verified:fsAttackVerifiedPhase(fsAttackPhaseForScope(t.verified)),session:t.session,scope:{actorId:s.actorId,epoch:s.epoch,pageToken:s.pageToken,permitted:true,consent:true,at:s.authorizationAt},sourceScope:{actorId:s.actorId,epoch:s.epoch,pageToken:s.pageToken,factionId:faction},limits:fsAttackNativeLimits,adviceReference:typeof currentWarAdvice==='function'?currentWarAdvice(s.now):null,decisionReference:typeof fsLocalWarDecision==='object'?fsLocalWarDecision:null,sources:{},opponentEvidence:{},combatEvidence:{},skips:[]};}catch{return null;}}
// A passive host reader for the admitted generation; it does not grant activation.
function fsAttackReadStatusHost(s){try{const input=fsAttackReadNativeInput(s);if(!input||barResuming||!statusBarAllowed()||!barEnabled()||barHost.hidden||!barHost.isConnected||identity?.id!==s.actorId||session?.token!==s.auth)return null;return {actorId:s.actorId,epoch:s.epoch,pageToken:s.pageToken,verified:true,resuming:false,barHost,bar,barMain,commandStrip:true,commandHost:fsAttackCommandHost};}catch{return null;}}
function fsAttackReadCommandGeometry(){return {readStyle:n=>getComputedStyle(n),viewportWidth:document.documentElement.clientWidth};}
// The shared shell already owns the scoped command-strip stylesheet.
function fsAttackUseCommandStyles(){if(!style?.isConnected)throw Error('Command styles unavailable');return ()=>{};}
function fsAttackOpenNativePage(path){try{if(!/^\/loader\.php\?sid=attack&user2ID=[1-9]\d{0,9}$/.test(path)||!['https://www.torn.com','https://torn.com'].includes(location.origin))return false;location.assign(path);return true;}catch{return false;}}
function fsAttackOpenCombatSettings(tab){try{if(document.hidden||barResuming||!statusBarAllowed()||!session?.token||!['personal','status_bar','war'].every(k=>verified?.permissions?.includes(k)))return false;const id=identity.id,auth=session.token;open(true);if(identity?.id!==id||session?.token!==auth||!fsUiAllowed('@settings'))return false;void fsUiGo({key:'@settings',tab:tab==='ffscouter'?'ffscouter':'attack'}).catch(()=>{});return true;}catch{return false;}}
function fsAttackRuntimeOwner(){try{const transport=fsAttackTransportOwner();if(transport?.approvedPlayer()==null)return null;if(!fsAttackRuntimeInstance){const manager={snapshot:()=>({revision:0,contexts:[],foreground:transport.guardedState().foreground===true}),subscribe:()=>()=>{}};fsAttackRuntimeInstance=fsCreateAttackRuntimeOwner({transport,factories:fsCreateAttackAssistantFactories(),manager,request:v3Request,readFaction:()=>faction,candidate:{document,readVerifiedPhase:fsAttackPhaseForScope,readInput:fsAttackReadNativeInput,readStatusHost:fsAttackReadStatusHost,isHostAvailable:s=>fsAttackReadStatusHost(s)!==null,helpers:{place:fsNativePlace,baseDecision:fsWarBaseDecision,personalQueue:(...args)=>fsPersonalQueue(...args)},warIO:{memory:{},myStats:fsAttackMyStats,budget:typeof fsCommandBudget==='function'?fsCommandBudget:null,departure:typeof fsWarDeparture==='function'?fsWarDeparture:null,preview:fsAttackPreviewRoster,pendingResult:fsAttackPendingResult,vibrate:pattern=>{if(document.visibilityState==='visible'&&document.hasFocus()&&typeof navigator.vibrate==='function')navigator.vibrate(pattern);},nativeChain:now=>{const c=fsChainSnapshot(now);return c?.source==='native'?c:null;},read:(k,tab)=>JSON.parse((tab?sessionStorage:localStorage).getItem(k)),write:(k,v,tab)=>(tab?sessionStorage:localStorage).setItem(k,JSON.stringify(v)),ticket:()=>Array.from(window.crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('')},services:{readGeometry:fsAttackReadCommandGeometry,installStyles:fsAttackUseCommandStyles},nativeActions:{recheckPhase:s=>fsAttackRecheckPhase(s),openAttackPage:fsAttackOpenNativePage,openCombatSettings:fsAttackOpenCombatSettings,readEnergy:()=>fsReadNativeEnergy(document),confirmNavigation:target=>window.confirm('Combat status is unknown here. Open the attack page for #'+target+'? You still start the fight manually.')},nativeCombatPage:{href:()=>location.href,readStyle:n=>getComputedStyle(n)},readFFState:fsAttackReadFFState,offerNativeFF:fsAttackOfferNativeFF,verifyFFOwner:fsAttackVerifyFFOwner,verifyQueueViewer:fsAttackQueueViewer,queueCache:fsAttackQueueCache,readTrail:()=>JSON.parse(sessionStorage.getItem('fs-aa-trail-v1')),writeTrail:h=>sessionStorage.setItem('fs-aa-trail-v1',JSON.stringify(h)),offerOutsideRead:fsAttackOfferOutsideRead,prepareRanking:fsAttackPrepareRanking,readPersonalLog:fsAttackReadPersonalLog,offerOwnLocation:fsAttackOfferOwnLocation,useCoreOutside:true}});}return fsAttackRuntimeInstance;}catch{return null;}}
function fsAttackDropWarPolicySettings(){try{fsAttackRuntimeInstance?.dropWarPolicySettings();}catch{}}
function fsAttackRefreshWarPolicySettings(host,readVisible){try{return fsAttackRuntimeOwner()?.refreshWarPolicySettings({document,host,readVisible})===true;}catch{return false;}}
function fsAttackAcceptRuntimePreference(record,at,scope){try{const a=fsAttackAdmittedSettings();if(!a||scope?.actorId!==a.actorId||scope.auth!==a.auth||scope.epoch!==JSON.stringify([a.connectionEpoch,a.consentEpoch,a.admissionEpoch]))return false;return fsAttackRuntimeOwner()?.acceptPreferences(record,at)===true;}catch{return false;}}
async function fsAttackRuntimeShellTick(){try{const owner=fsAttackRuntimeOwner();return owner?await owner.tick()===true:false;}catch{return false;}}
function fsAttackRuntimeNativeRefresh(){try{const owner=fsAttackRuntimeOwner();return owner?owner.nativeRefresh()===true:false;}catch{return false;}}
function fsAttackCaptureNativeEvidence(){try{return fsAttackRuntimeOwner()?.captureNativeEvidence()??null;}catch{return null;}}
function fsAttackRecordNativeEvidence(kind,ticket,input){try{return fsAttackRuntimeOwner()?.recordNativeEvidence(kind,ticket,input)===true;}catch{return false;}}
function fsAttackRecordOfficialChain(ticket,body,parsed,now){if(!ticket||!Number.isSafeInteger(now)||now<=0)return false;const raw=body?.timestamp;if(!Number.isSafeInteger(raw)||raw<=0)return false;const at=raw<1e12?raw*1000:raw;if(!Number.isSafeInteger(at)||at>now)return false;return fsAttackRecordNativeEvidence('chain',ticket,{at,value:parsed});}
function fsAttackRecordPersonalHistory(ticket,body,requestedAt,now){if(!ticket||!Array.isArray(body?.attacks)||!Number.isSafeInteger(requestedAt)||requestedAt<=0||!Number.isSafeInteger(now)||requestedAt>now)return false;let at=requestedAt;if(Object.hasOwn(body,'timestamp')){const raw=body.timestamp;if(!Number.isSafeInteger(raw)||raw<=0)return false;const observed=raw<1e12?raw*1000:raw;if(!Number.isSafeInteger(observed)||observed>now)return false;at=Math.min(at,observed);}return fsAttackRecordNativeEvidence('history',ticket,{at,body});}
// Owner-key bars evidence is captured only on an original dispatch.
function fsAttackCaptureTornBars(url,key){try{if(url!=='https://api.torn.com/v2/user/bars'||key!==PDA_KEY||!identityKeyProof||!identity?.member||verified?.id!==identity.id)return null;const ticket=fsAttackCaptureNativeEvidence();return ticket?{ticket,epoch:connectionEpoch,owner:identity.id,proof:identityKeyProof}:null;}catch{return null;}}
function fsAttackRecordTornBars(c,body,requestedAt,key){try{if(!c||key!==PDA_KEY||c.epoch!==connectionEpoch||c.owner!==identity?.id||c.owner!==verified?.id||!identityKeyProof||c.proof!==identityKeyProof||!Number.isSafeInteger(requestedAt)||requestedAt<=0||Date.now()-requestedAt>=10000||requestedAt>Date.now())return false;let at=requestedAt;if(Object.hasOwn(body||{},'timestamp')){const raw=body.timestamp;if(!Number.isSafeInteger(raw)||raw<=0)return false;const observed=raw<1e12?raw*1000:raw;if(!Number.isSafeInteger(observed)||observed>Date.now())return false;at=Math.min(at,observed);}return fsAttackRecordNativeEvidence('energy',c.ticket,{at,source:'torn-bars',value:body?.bars?.energy});}catch{return false;}}
// Send only fixed error categories to the UI. No provider messages or identifiers.
function fsAttackReadFailure(e){
 const budget=e?.cooldownActive===false,limited=e?.cooldownActive===true||e?.status===429||[5,14].includes(e?.apiCode);
 return {status:budget||limited?429:503,dispatched:e?.dispatched!==false,reason:budget?'API budget':limited?'Torn limit':Number.isSafeInteger(e?.apiCode)?'Torn '+e.apiCode:null,retryAfterMs:Math.max(1000,Number(e?.retryDelayMs)||60000)};
}
// Owner-only availability read through the shared governor, no API key export.
async function fsAttackOfferOwnLocation(path,live,manual=false,verifyOwner=false,automatic=false){
 if(typeof path!=='string'||!/^\/v2\/user\/basic\?timestamp=[1-9]\d{9,10}$/.test(path)||typeof live!=='function'||live()!==true||!PDA_KEY||!identityKeyProof)return {status:403};
 const key=PDA_KEY,actor=identity?.id,auth=session?.token,proof=identityKeyProof,epoch=connectionEpoch;
 const current=()=>live()===true&&PDA_KEY===key&&identityKeyProof===proof&&connectionEpoch===epoch&&identity?.id===actor&&verified?.id===actor&&session?.token===auth&&fsAttackTransportOwner()?.approvedPlayer()===actor;
 if(!current())return {status:403};
 if(fsFFOwner!==actor)fsSyncCombat(false);
 if(fsCombatPref('ff')&&fsCombatPref('ff-consent'))fsFFDeviceLoad();
 // A Find tap already requires an original owner basic read. Use its
 // status only for the same player. Background samples keep the PDA key.
 const state=manual&&verifyOwner?fsAttackReadFFState():null;
 const separate=!!state&&state.key!==key;
 const guard=()=>{
  if(!current())return false;
  if(!manual||!verifyOwner)return true;
  const f=fsAttackReadFFState();
  return !!state&&!!f&&state.key===f.key&&state.cacheScope===f.cacheScope&&state.combatEpoch===f.combatEpoch;
 };
 const denied={status:403,reason:'FFS unverified'};
 try{
  if(!guard())return denied;
  let at=null;
  const body=await fsReadTornUrl('https://api.torn.com'+path,separate?state.key:key,true,v=>{at=v;},guard,separate?(automatic?'ff-preview':'ff-owner'):automatic?'outside-preview':manual?'manual-outside':'');
  if(!guard()||!Number.isSafeInteger(at)||at<=0)return separate?denied:{status:403};
  const player=(body?.profile??body?.basic)?.id;
  if(separate&&player!==actor)return Number.isSafeInteger(player)?{status:403,reason:'Wrong FFS key'}:denied;
  return {status:200,original:true,at,body};
 }catch(e){
  if(separate&&!guard())return denied;
  const failure=fsAttackReadFailure(e);
  if(separate&&failure.status!==429&&Number.isSafeInteger(e?.apiCode))failure.reason='FFS key error';
  return failure;
 }
}
// Pilot-only outside search transport. Profiles are supplied by CoreStaxx.
async function fsAttackOfferOutsideRead(path,live,automatic=false){
 try{
  if(typeof path!=='string'||typeof live!=='function'||live()!==true||typeof PDA_KEY!=='string'||!PDA_KEY||!identityKeyProof)return {status:403};
  const url=new URL(path,'https://api.torn.com'),key=PDA_KEY,actor=identity?.id,auth=session?.token,proof=identityKeyProof,epoch=connectionEpoch;
  const search=url.pathname==='/v2/user/search'&&url.searchParams.get('filters')==='notInFaction'&&url.searchParams.get('sortby')==='last_action'&&['ASC','DESC'].includes(url.searchParams.get('sort'))&&[...url.searchParams.keys()].every(k=>['filters','sortby','sort','cursor'].includes(k));
  if(url.origin!=='https://api.torn.com'||url.username||url.password||url.hash||!search||new Set(url.searchParams.keys()).size!==[...url.searchParams.keys()].length)return {status:400};
  const guard=()=>live()===true&&PDA_KEY===key&&identityKeyProof===proof&&connectionEpoch===epoch&&identity?.id===actor&&verified?.id===actor&&session?.token===auth&&fsAttackTransportOwner()?.approvedPlayer()===actor;
  if(!guard())return {status:403};
  let at=null;const body=await fsReadTornUrl(url.href,key,true,v=>{at=v;},guard,automatic?'outside-preview':'manual-outside');
  if(!guard()||!Number.isSafeInteger(at)||at<=0)return {status:403};
  return {status:200,original:true,at,body};
 }catch(e){return fsAttackReadFailure(e);}
}
function fsAttackOfferNativeFF({actorId,ids,key,cacheScope,combatEpoch,live}){const guard=()=>{try{const f=fsAttackReadFFState();return live()===true&&identity?.id===actorId&&f?.key===key&&f.cacheScope===cacheScope&&f.combatEpoch===combatEpoch;}catch{return false;}};return guard()?fsFetchCombatFF(ids,guard):Promise.resolve();}
function fsAttackShouldCheckFFOwner(key){try{return fsAttackAdmittedSettings()?.actorId===identity?.id&&fsAttackReadFFState()?.key===key;}catch{return false;}}
function fsAttackReadFFState(){try{if(!fsCombatAllowed()||!fsCombatPref('ff')||!fsCombatPref('ff-consent'))return null;const key=fsFFKey(),cacheScope=fsFFRequestScope(key);if(!cacheScope)return null;return {key,cacheScope,combatEpoch:fsCombatEpoch,consent:true,enabled:true,busy:fsFFBusy,cooldownUntil:Math.max(0,fsFFNext,fsFFReadCooldown(cacheScope)),rows:fsFFDeviceScope===cacheScope?fsFFCache:null};}catch{return null;}}
// A saved list can open before the first combat tick. Set the account
// before capturing FF ownership, just as a manual location check does.
function fsAttackPrepareRanking(actor){
 if(identity?.id!==actor||verified?.id!==actor||fsAttackTransportOwner()?.approvedPlayer()!==actor||!fsCombatAllowed())return false;
 if(fsFFOwner!==actor)fsSyncCombat(false);
 if(fsFFOwner!==actor||!fsCombatPref('ff')||!fsCombatPref('ff-consent'))return false;
 fsFFDeviceLoad();
 return fsAttackReadFFState()?.rows instanceof Map;
}
// Reuse the visible War roster when possible. On other pages use the same
// budgeted Torn members route, scoped to the independently confirmed fixture.
async function fsAttackPreviewRoster(s,live,passive=false,refresh=false){
 const allowed=()=>live()&&!document.hidden&&validApiKey(PDA_KEY)&&identity?.id===s.actorId&&verified?.war?.warId===s.warId&&
  verified.war.opponentId===s.opponentId&&verified.war.startAt===s.kickoff&&s.opponentId!==faction;
 if(!allowed())return null;
 // Only the scheduled opponent's public projection travels across pages.
 // Restore after fresh admission. Never cache an attack decision or lease.
 const slot='fs-aa-matched-v1',key=PDA_KEY;
 const tag=b=>fsAttackTabTag(key,[slot,faction,s.actorId,s.auth,s.revision,s.warId,s.opponentId,s.kickoff,b]);
 const prior=!refresh&&fsPrewarRosterValue('roster',s.now,45000);
 if(refresh)try{sessionStorage.removeItem(slot);}catch{}
 if(!refresh&&!prior&&typeof fsAttackHeaderRoute==='function'&&fsAttackHeaderRoute()){
  try{
   const raw=sessionStorage.getItem(slot);
   const saved=raw&&raw.length<100000?JSON.parse(raw):null,b=saved?.board;
   if(b&&b.at<=s.now&&s.now-b.at<45000&&b.observed<=s.now&&s.now-b.observed<45000&&
      saved.proof===await tag(b)&&allowed()&&key===PDA_KEY&&Date.now()<s.kickoff)return b;
  }catch{}
  if(!allowed()||key!==PDA_KEY)return null;
 }
 // Passive preparation may only use background capacity. The shared
 // reader still coalesces a simultaneous request for this same roster.
 const body=prior?null:passive?await fsReadTornUrl('https://api.torn.com/v2/faction/'+s.opponentId+'/members',PDA_KEY,false,null,allowed,'war-preload'):
  await fsReadWarRoster(s.opponentId,allowed,refresh);
 if(!allowed())return null;
 const roster=prior||fsParseOfficialRoster(body,true);
 if(!roster||roster.size>250||roster.has(s.actorId))return null;
 const at=Date.now(),observed=prior?prior.values().next().value.observedAt:fsLiveObservedAt(body,s.now);
 const rows=[];
 for(const [id,p] of roster){
  if(p.status!=='ready'&&!(p.status==='hospital'&&p.until>at))continue;
  const status=p.lastStatus.toLowerCase();
  rows.push({id,name:p.name||'#'+id,
   online:status==='online',idle:status==='idle',activityKnown:['online','idle','offline'].includes(status),
   until:p.status==='hospital'?p.until:0,hits:0,wins:0,losses:0});
 }
 const board={version:1,actorId:s.actorId,warId:s.warId,opponentId:s.opponentId,at,observed,rows,total:roster.size};
 if(rows.length)void tag(board).then(proof=>{
  if(allowed()&&PDA_KEY===key&&Date.now()<s.kickoff)sessionStorage.setItem(slot,JSON.stringify({board,proof}));
 }).catch(()=>{});
 return board;
}
// Read private history after explicit requests or a confirmed fight finish. No raw
// logs, amounts or personal FF estimates are sent to CoreStaxx.
async function fsAttackReadPersonalLog(kind,actor,live,automatic=false){
 const key=PDA_KEY,proof=identityKeyProof,epoch=connectionEpoch,auth=session?.token;
 const guard=()=>live()===true&&!document.hidden&&!!proof&&identityKeyProof===proof&&key===PDA_KEY&&
  connectionEpoch===epoch&&identity?.id===actor&&verified?.id===actor&&session?.token===auth&&fsAttackTransportOwner()?.approvedPlayer()===actor;
 const path=kind==='attacks'?'attacksfull?sort=DESC&limit=100':kind==='mugs'?'log?log=8155&limit=100':null;
 if(!path||!guard())return null;
 try{
  let at=null;
  const body=await fsReadTornUrl('https://api.torn.com/v2/user/'+path,key,true,v=>{at=v;},guard,automatic?'outside-preview':'');
  if(!guard()||!Number.isSafeInteger(at)||at<=0||body?.error)return null;
  return {actorId:actor,at,records:kind==='attacks'?body?.attacks:body?.log};
 }catch(e){
  if(automatic&&e?.dispatched===false&&e.cooldownActive===false&&Number.isFinite(e.retryDelayMs)&&e.retryDelayMs>0&&e.retryDelayMs<=60000)
   return {retryDelayMs:Math.ceil(e.retryDelayMs)};
  return null;
 }
}
// A fast manual navigation may interrupt a completed fight's history read.
// Resume the pending check once in this same verified tab. This flag never
// authorises access, supplies a result or contains the session credential.
async function fsAttackPendingResult(action,s,item){
 try{
  const slot='fs-aa-finish-v1',actor=s.actorId,key=PDA_KEY,auth=s.auth;
  const live=()=>!!key&&!!auth&&key===PDA_KEY&&identity?.id===actor&&verified?.id===actor&&session?.token===auth;
  const tag=v=>fsAttackTabTag(key,[slot,faction,actor,auth,s.warId,v.at,v.target]);
  if(!live())return null;
  if(action==='save'){
   const v={at:item.at,target:item.target};
   const proof=await tag(v);
   if(live())sessionStorage.setItem(slot,JSON.stringify({...v,proof}));
   return null;
  }
  const raw=sessionStorage.getItem(slot);
  if(!raw||raw.length>512)return null;
  const v=JSON.parse(raw);
  if(action==='clear'&&(v.at!==item.at||v.target!==item.target))return null;
  if(action==='clear'){sessionStorage.removeItem(slot);return null;}
  if(!Number.isSafeInteger(v.at)||v.at>s.now||s.now-v.at>=75000||!Number.isSafeInteger(v.target)||v.target<=0||v.target===actor||
     v.proof!==await tag(v)||!live()||sessionStorage.getItem(slot)!==raw)return null;
  sessionStorage.removeItem(slot);
  return {target:v.target,at:v.at};
 }catch{return null;}
}
// Use only the verified viewer's current stat snapshot. No additional reads.
function fsAttackMyStats(actor,now){
 try{
  if(actor!==identity?.id||actor!==verified?.id||session?.id!==actor||!verified.permissions.includes('personal'))return null;
  const stats=fsGymStatsFor(actor,now)?.values;
  if(stats){
   const total=stats.strength+stats.defense+stats.speed+stats.dexterity;
   if(Number.isSafeInteger(total)&&total>0)return total;
  }
  const s=verified.stats;
  return Number.isSafeInteger(s?.total)&&s.total>0&&s.at<=now&&now-s.at<900000?s.total:null;
 }catch{return null;}
}
async function fsAttackTabTag(key,data){
  const bytes=v=>new TextEncoder().encode(v);
  const secret=await window.crypto.subtle.importKey('raw',bytes(key),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  const message=bytes(JSON.stringify(data));
  return Array.from(new Uint8Array(await window.crypto.subtle.sign('HMAC',secret,message)),v=>v.toString(16).padStart(2,'0')).join('');
 }
// The signed first page retains its original expiry across navigation.
async function fsAttackQueueCache(s,live,value){
 try{
  const slot='fs-aa-pool-v1',key=fsAttackReadFFState()?.key;
  const current=()=>!!key&&live()&&s.actorId===identity?.id&&s.auth===session?.token&&key===fsAttackReadFFState()?.key;
  if(!current())return;
  const tag=data=>fsAttackTabTag(key,[slot,faction,s.actorId,s.auth,s.mode,s.revision,s.phase,s.schedule,data]);
  if(value){
   const proof=await tag(value);
   if(current())sessionStorage.setItem(slot,JSON.stringify({value,proof}));
  }else{
   const raw=sessionStorage.getItem(slot);
   if(!raw||raw.length>8192)return;
   const v=JSON.parse(raw);
   if(v?.value?.at<=s.now&&s.now-v.value.at<60000&&v.proof===await tag(v.value)&&current())return v.value;
   sessionStorage.removeItem(slot);
  }
 }catch{}
}
// Reuse the original owner check only for saved-list ranking in this
// verified tab. Never restore a live evidence ticket, claim or permission.
async function fsAttackQueueViewer(live,notice,warViewer=false){
 const actor=identity?.id,auth=session?.token,key=fsAttackReadFFState()?.key;
 const current=()=>!!actor&&!!auth&&!!key&&live()&&identity?.id===actor&&verified?.id===actor&&
  session?.token===auth&&fsAttackReadFFState()?.key===key;
 if(!current())return false;
 if(key===PDA_KEY&&identityKeyProof&&Number.isSafeInteger(identityCheckedAt)&&identityCheckedAt<=Date.now()&&Date.now()-identityCheckedAt<240000)return identityCheckedAt;
 const slot='fs-aa-viewer-v1';
 const tag=at=>fsAttackTabTag(key,[slot,faction,actor,auth,at]);
 try{
  const v=JSON.parse(sessionStorage.getItem(slot));
  if(v?.actor===actor&&Number.isSafeInteger(v.at)&&v.at>0&&v.at<=Date.now()&&Date.now()-v.at<240000&&
     v.tag===await tag(v.at)&&current())return v.at;
  sessionStorage.removeItem(slot);
 }catch{}
 const at=await fsAttackVerifyFFOwner(current,notice,true,warViewer);
 if(!at||!current())return false;
 try{
  const proof={actor,at,tag:await tag(at)};
  if(current())sessionStorage.setItem(slot,JSON.stringify(proof));
 }catch{}
 return current()?at:false;
}
// The selected FF key can differ from the PDA location key. Only an
// original Torn basic read under that exact key may establish ownership.
async function fsAttackVerifyFFOwner(live,notice,automatic=false,warViewer=false){
 const state=fsAttackReadFFState(),actor=identity?.id,auth=session?.token,epoch=connectionEpoch;
 const guard=()=>{
  const f=fsAttackReadFFState();
  return !!state&&!!f&&live()&&identity?.id===actor&&verified?.id===actor&&session?.token===auth&&connectionEpoch===epoch&&
   state.key===f.key&&state.cacheScope===f.cacheScope&&state.combatEpoch===f.combatEpoch;
 };
 if(!guard())return false;
 try{
  fsFFDeviceLoad();
  let at=null;
  const body=await fsReadTornUrl('https://api.torn.com/v2/user/basic?timestamp='+Math.floor(Date.now()/1000),state.key,true,v=>{at=v;},guard,warViewer?'ff-war-viewer':automatic?'ff-preview':'ff-owner');
  if(!guard())return false;
  const player=(body?.profile||body?.basic)?.id;
  if(!Number.isSafeInteger(at)||!Number.isSafeInteger(player)){notice('FFS unverified');return false;}
  if(player!==actor){notice('Wrong FFS key');return false;}
  return at;
 }catch(e){
  if(guard()){
   const failure=fsAttackReadFailure(e);
   if(failure.status===429)notice(failure.reason,Date.now()+failure.retryAfterMs);
   else notice(Number.isSafeInteger(e?.apiCode)?'FFS key error':'FFS unavailable');
  }
  return false;
 }
}
function fsAttackCaptureFFOwner(key){try{return fsAttackRuntimeOwner()?.captureFFOwner(key)??null;}catch{return null;}}
function fsAttackConfirmFFOwner(ticket,body,at){try{return !!ticket&&fsAttackRuntimeOwner()?.confirmFFOwner(ticket,{playerId:(body?.profile||body?.basic)?.id,at,source:'torn-basic'})===true;}catch{return false;}}
