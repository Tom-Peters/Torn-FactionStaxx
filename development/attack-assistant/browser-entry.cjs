'use strict';
// Browser composition root. Construction alone does not register or activate.
const {createAttackShellBinding}=require('./shell-binding.cjs');
const {createAttackRegistryEntry}=require('./registry-entry.cjs');
const {createAttackShellSignals,createAttackShellRegistration}=require('./shell-registration.cjs');
const {createNativeHandoff}=require('./native-handoff.cjs');
const {projectRuntimeInput}=require('./runtime-input.cjs');
const {createAttackLifecycleAdapter}=require('./lifecycle-adapter.cjs');
const {createUnifiedAttackAssistant}=require('./module.cjs');
const {createVerificationBridge}=require('./verification-bridge.cjs');
const {adaptExistingFS}=require('./fs-adapter.cjs');
const {measureProtectedBar}=require('./protected-layout.cjs');
const {createAttackRuntimeServices}=require('./runtime-services.cjs');
const {createAttackPreferencePolicy}=require('./preferences.cjs');
const {createNativeProducerAdapters,createOwnLocationSampler}=require('./native-producers.cjs');
const {createNativeEvidenceInput}=require('./native-evidence-buffer.cjs');
const {createAttackSettingsShell,createAttackSettingsPreview}=require('./settings-shell.cjs');
const {createFFEvidenceBridge}=require('./ff-evidence-bridge.cjs');
const {createReceiptConsentClient,createReceiptOffer}=require('./receipt-client.cjs');
const {createIntentJournal,createReceiptDelivery}=require('./intent-journal.cjs');
const {createReceiptSettingsShell}=require('./receipt-settings.cjs');
const {createWarPolicyBridge}=require('./war-policy-bridge.cjs');
const {createOutsideDiscovery,agreedKickoff}=require('./discovery.cjs');
const {createPersonalResults,rankSavedOpponents,createSavedOpponents,createCoreOutsideClient,createCoreOutsideFinder,createCoreOutsideOpenBoundary}=require('./outside-core-client.cjs');
const {createNativeAttackActions}=require('./native-actions.cjs');
const {routeTarget,observeCombatPage,createCombatPageSampler}=require('./combat-page.cjs');
const {createWarQueue}=require('./war-queue.cjs');
const parts=Object.freeze({createAttackShellSignals,createAttackShellRegistration,createNativeHandoff,projectNativeObservations:projectRuntimeInput,createAttackLifecycleAdapter,createUnifiedAttackAssistant,createVerificationBridge,adaptExistingFS,measureProtectedBar});
function createAttackBrowserCandidate({manager,isAdmitted,isHostAvailable,runtime,document,readInput,readStatusHost,helpers,services,readFFState=()=>null,offerNativeFF,verifyFFOwner,verifyQueueViewer,warIO,queueCache,readTrail,writeTrail,offerOutsideRead,prepareRanking,readPersonalLog,readOutsidePolicy,useCoreOutside=false,nativeActions,nativeCombatPage,offerOwnLocation}={}){
 const preferencePolicy=createAttackPreferencePolicy();
 let outside=null,core=null,finder=null,nativeActionOwner=null;
 function outsideContext(requestedMode){
  try{
   const a=isAdmitted()===true?runtime.current():null,r=runtime.snapshot();
   if(!a||a.foreground!==true||isHostAvailable(a)!==true||!r?.preferenceRecord||r.actorId!==a.actorId||r.epoch!==a.epoch||r.pageToken!==a.pageToken)return null;
   const pref=preferencePolicy.runtime(preferencePolicy.record(r.preferenceRecord,a.actorId).values);
   const raw=evidence.read(a),native=raw?projectRuntimeInput(raw,helpers):null;
   if(!native?.location||native.location.name!=='Torn'||native.location.travelling!==false||native.location.availability!=='ready')return null;
   // Outside targets are collected only for an explicitly selected outside mode,
   // or the chain-save queue during an allowed active war.
   const adapted=adaptExistingFS({...native,now:a.now,session:{authenticated:true,expires:raw.session.expires}},helpers),war=adapted.war,chain=adapted.chain;
   const save=pref.chainSave?.enabled===true&&war?.active===true&&war.order==='attack'&&chain?.active===true&&chain.endsAt>a.now&&r.leadership?.verified===true&&r.leadership.warId===war.id&&Number.isSafeInteger(r.leadership.at)&&r.leadership.at>0&&r.leadership.at<=a.now&&a.now-r.leadership.at<=native.limits.orderMs&&(r.leadership.mode==='always'||r.leadership.mode==='below'&&chain.endsAt-a.now<=r.leadership.maxSeconds*1000);
   const mode=useCoreOutside===true?(war?.active===true?(save&&r.leadership.mode==='always'?'chain-save':null):war?.active===false?pref.preferredMode:null):save?'chain':pref.preferredMode;
   if(!['chain','mug','chain-save'].includes(mode)||pref.enabled!==true||pref.showTopBar!==true||requestedMode&&requestedMode!==mode)return null;
   return {...a,revision:r.preferenceRecord.revision,enabled:true,preferences:pref,mode,warId:war?.active===true?war.id:null,locationAt:native.location.at,location:native.location.name,travelling:false};
  }catch{return null;}
 }
 const evidence=createNativeEvidenceInput({runtime,isAdmitted,readInput});
 let warQueue=null,prewarDue=0,prewarBusy=false;
 function warContext(preload=false){
  const s=isAdmitted()===true?runtime.current():null;
  if(!s?.foreground||!isHostAvailable(s)||document.visibilityState!=='visible'||document.hasFocus?.()!==true||
     !Number.isSafeInteger(s.authorizationAt)||s.now<s.authorizationAt||s.now-s.authorizationAt>=60000)return null;
  const r=runtime.snapshot(),raw=readInput(s),w=raw?.verified?.war;
  if(!r?.preferenceRecord||r.actorId!==s.actorId||s.epoch!==r.epoch||s.pageToken!==r.pageToken||
     !w||raw.session?.token!==s.auth||raw.scope?.consent!==true||raw.scope?.permitted!==true||
     !Number.isSafeInteger(w.startAt)||w.startAt<=0)return null;
  const kickoff=agreedKickoff(raw.verified,s.now);
  if(kickoff){
   if(s.warId!==null||!warIO?.preview||w.opponentId===raw.sourceScope?.factionId||
      !Number.isFinite(raw.limits?.scheduleMs)||s.now-w.observed>=raw.limits.scheduleMs)return null;
  }else if(!s.warId||w.mode!=='war'||w.warId!==s.warId||w.startAt>s.now)return null;
  const record=preferencePolicy.record(r.preferenceRecord,s.actorId),preferences=preferencePolicy.runtime(record.values);
  if(!preferences.enabled||!preferences.showTopBar||kickoff&&!preload&&preferences.preferredMode!=='war')return null;
  // This projection belongs only to the local queue. Runtime war authority stays null.
  if(kickoff)return {...s,preferences,maxFF:record.values['modes.war.maxFF'],revision:record.revision,
   preview:true,kickoff,warId:w.warId,opponentId:w.opponentId,warAt:w.observed};
  return {...s,preferences,maxFF:record.values['modes.war.maxFF'],revision:record.revision,opponentId:w.opponentId,
   order:raw.adviceReference?.override?.order||raw.adviceReference?.order};
 }
 // Cache only the public projection for this admitted match. Never
 // carry a preview into the live queue or advance its observation time.
 const memory=warIO?.memory||{};
 function sameMatch(a,b){
  return a?.preview&&b?.preview&&['actorId','auth','connectionEpoch','consentEpoch','pageToken','warId','opponentId','kickoff'].every(k=>a[k]===b[k]);
 }
 function prepared(s){
  const saved=memory.roster;
  if(!sameMatch(s,saved?.scope))return null;
  const b=saved.board;
  return b.at<=s.now&&s.now-b.at<60000&&b.observed<=s.now&&s.now-b.observed<90000?b:null;
 }
 async function readPreview(s,live,passive=false,refresh=false){
  if(refresh)memory.roster=null;
  const hit=prepared(s);
  if(hit)return hit;
  const board=await warIO.preview(s,live,passive,refresh);
  if(!live()||!board||board.actorId!==s.actorId||board.warId!==s.warId||board.opponentId!==s.opponentId||
     !Array.isArray(board.rows)||board.rows.length>250)return null;
  const {actorId,auth,connectionEpoch,consentEpoch,pageToken,warId,opponentId,kickoff}=s;
  memory.roster={scope:{preview:true,actorId,auth,connectionEpoch,consentEpoch,pageToken,warId,opponentId,kickoff},board};
  return board;
 }
 // The current foreground queue gets first use of FF. During preparation
 // the other modes can preload War on the existing pulse, without a claim.
 async function warmWar(state){
  if(!warIO||!state?.foreground||state.warId||prewarBusy||state.now<prewarDue)return;
  const s=warContext(true);
  if(!s?.preview||s.preferences.preferredMode==='war'||!prepareRanking(s.actorId))return;
  const f=readFFState();
  if(!f?.enabled||!f.consent||!f.cacheScope)return;
  const live=()=>{
   const a=warContext(true),ff=readFFState();
   return !!sameMatch(s,a)&&s.revision===a.revision&&a.preferences.preferredMode!=='war'&&
    ff?.enabled===true&&ff.consent===true&&ff.cacheScope===f.cacheScope&&ff.combatEpoch===f.combatEpoch;
  };
  prewarBusy=true;
  prewarDue=s.now+60000;
  try{
   const board=await readPreview(s,live,true);
   if(!live()||!board?.rows.length)return;
   const latest=readFFState();
   if(latest.busy||latest.cooldownUntil>s.now)return;
   // Give an initial Chain/Mug ranking time to include these IDs in its
   // own batch. Never delay an outside queue waiting for this roster.
   if(s.now-s.authorizationAt<5000){prewarDue=s.authorizationAt+5000;return;}
   const ids=board.rows.map(t=>t.id).slice(0,205);
   if(await verifyQueueViewer(live,()=>{})&&live())
    await offerNativeFF({actorId:s.actorId,ids,key:f.key,cacheScope:f.cacheScope,combatEpoch:f.combatEpoch,live});
  }finally{prewarBusy=false;}
 }
 function locationContext(){
  const s=isAdmitted()===true?runtime.current():null,r=runtime.snapshot();
  if(s?.warId){
   const mode=warQueue?.mode(),active=warContext();
   if(!active||!['chain','mug'].includes(mode))return null;
   return {...active,mode,enabled:true,phase:'war',schedule:s.warId};
  }
  if(!s||s.foreground!==true||s.warId!==null||isHostAvailable(s)!==true||r?.actorId!==s.actorId||r.epoch!==s.epoch||r.pageToken!==s.pageToken||!r.preferenceRecord)return null;
  const pref=preferencePolicy.runtime(preferencePolicy.record(r.preferenceRecord,s.actorId).values),raw=readInput(s),phase=raw?.verified?.war;
  const scheduled=agreedKickoff(raw?.verified,s.now);
  const age=scheduled?(raw.limits?.scheduleMs??raw.limits?.orderMs):raw?.limits?.orderMs;
  if(raw?.actorId!==s.actorId||raw.epoch!==s.epoch||raw.pageToken!==s.pageToken||raw.identity?.id!==s.actorId||raw.verified?.id!==s.actorId||raw.session?.id!==s.actorId||raw.session?.token!==s.auth||raw.session.expires<=s.now||raw.scope?.actorId!==s.actorId||raw.scope.at!==s.authorizationAt||raw.scope?.permitted!==true||raw.scope?.consent!==true||!raw.verified?.permissions?.includes('personal')||(!scheduled&&phase?.mode!=='peace')||!Number.isSafeInteger(phase.observed)||phase.observed<=0||phase.observed>s.now||!Number.isFinite(age)||s.now-phase.observed>=age||!Number.isSafeInteger(s.authorizationAt)||s.authorizationAt<=0||s.authorizationAt>s.now||!Number.isFinite(raw.limits?.authorizationMs)||s.now-s.authorizationAt>=raw.limits.authorizationMs||!['chain','mug'].includes(pref.preferredMode))return null;
  return {...s,revision:r.preferenceRecord.revision,mode:pref.preferredMode,preferences:pref,phase:phase.mode,schedule:scheduled?phase.warId:null,enabled:pref.enabled===true&&pref.showTopBar===true};
 }
 const results=warIO&&readPersonalLog?createPersonalResults({io:warIO,readPersonalLog,
  current:()=>{
   if(document.visibilityState!=='visible'||document.hasFocus?.()!==true)return null;
   const s=warContext()||locationContext();
   return s&&readInput(s)?.verified?.permissions?.includes('personal')?s:null;
  },refresh:()=>entry.onNativeRefresh()}):null;
 let usingPool=()=>false;
 const ownLocation=typeof offerOwnLocation==='function'?createOwnLocationSampler({current:locationContext,capture:evidence.capture,record:evidence.record,offer:offerOwnLocation}):null;
 function manualLookup(mode){
  if(!ownLocation||!['chain','mug'].includes(mode))return false;
  try{const s=locationContext();return !!s?.enabled&&!!s.schedule&&s.mode===mode;}catch{return false;}
 }
 const combatPage=nativeCombatPage&&typeof nativeCombatPage.href==='function'&&typeof nativeCombatPage.readStyle==='function'?createCombatPageSampler({onFinished:results?.finished,current:()=>isAdmitted()===true?runtime.current():null,capture:evidence.capture,record:evidence.record,readPage:actorId=>observeCombatPage({document,href:nativeCombatPage.href(),readStyle:nativeCombatPage.readStyle,actorId})}):null;
 if(useCoreOutside===true&&typeof offerOutsideRead==='function'&&typeof runtime.request==='function'){
  core=createCoreOutsideClient({readContext:outsideContext,request:runtime.request,readPersonalFF:s=>{try{const v=ff.snapshot(readFFState()?.rows),r=runtime.current();return v?.actorId===s.actorId&&v.keyOwnerId===s.actorId&&v.verified===true&&r?.epoch===s.epoch&&r.pageToken===s.pageToken&&r.auth===s.auth?v:null;}catch{return null;}}});
  finder=createCoreOutsideFinder({readContext:outsideContext,offerSearch:offerOutsideRead,client:core});
 }else if(useCoreOutside!==true&&typeof offerOutsideRead==='function'&&typeof readOutsidePolicy==='function')outside=createOutsideDiscovery({readContext:outsideContext,request:offerOutsideRead});
 const ffCurrent=()=>{if(isAdmitted()!==true)return null;const s=runtime.current(),f=readFFState();return s&&f?{...s,key:f.key,cacheScope:f.cacheScope,combatEpoch:f.combatEpoch,consent:f.consent,enabled:f.enabled}:null;};
 const ff=createFFEvidenceBridge({current:ffCurrent});
 function captureFF(key){const s=ffCurrent();return s&&s.key===key?ff.capture():null;}
 function read(s){
  combatPage?.sample();
  const latest=runtime.current();if(!latest||latest.actorId!==s.actorId||latest.epoch!==s.epoch||latest.pageToken!==s.pageToken||latest.auth!==s.auth||latest.warId!==s.warId||latest.foreground!==true||latest.now<s.now)return null;
  s=latest;const raw=evidence.read(s);if(!raw)return null;
  let verifiedFF=null;try{verifiedFF=ff.snapshot(readFFState()?.rows);}catch{}
  let outsideEvidence;try{if(core)outsideEvidence=core.snapshot();else if(outside)outsideEvidence={profiles:outside.snapshot(),policy:readOutsidePolicy(s)};}catch{}
  return {...raw,navigationOnly:combatPage?.navigationAvailable()===true,...(nativeActionOwner?{skips:nativeActionOwner.readSkips()}:{}),outsideEvidence,coreOutside:!!core,sourceScope:raw.sourceScope?{...raw.sourceScope,ffGeneration:verifiedFF?.ownerGeneration}:raw.sourceScope,opponentEvidence:{...raw.opponentEvidence,ff:verifiedFF}};
 }
 // Use the existing FF batch governor; provider metadata never contains credentials.
 const matches=(a,b)=>!!a&&!!b&&['actorId','epoch','pageToken','auth','key','cacheScope','combatEpoch','ownerGeneration'].every(k=>a[k]===b[k]);
 function ffProvider(){
  try{
   const s=ffCurrent(),f=readFFState(),proof=ff.ownerProof();
   if(!s||s.foreground!==true||!proof||proof.actorId!==s.actorId||proof.epoch!==s.epoch||proof.at>s.now||s.now-proof.at>=60000||f?.key!==s.key||f.cacheScope!==s.cacheScope||f.combatEpoch!==s.combatEpoch||f.enabled!==true||f.consent!==true||typeof f.busy!=='boolean'||!Number.isFinite(f.cooldownUntil))return null;
   return {...s,ownerGeneration:proof.ownerGeneration,busy:f.busy,cooldownUntil:f.cooldownUntil};
  }catch{return null;}
 }
 function readVerificationProviders(){
  const s=isAdmitted()===true?runtime.current():null;if(!s||s.foreground!==true)return null;
  const f=typeof offerNativeFF==='function'?ffProvider():null;
  return {actorId:s.actorId,epoch:s.epoch,pageToken:s.pageToken,maxStatus:0,maxFF:20,ffEnabled:!!f,providers:{status:{available:false},ff:f?{available:true,actorId:s.actorId,ownerVerified:true,busy:f.busy,cooldownUntil:f.cooldownUntil,retryMs:60000}:{available:false}}};
 }
 async function offerFF({actorId,epoch,ids,priority}={}){
  const a=ffProvider();
  if(!a||actorId!==a.actorId||epoch!==a.epoch||priority!=='normal'||!Array.isArray(ids)||!ids.length||ids.length>20||new Set(ids).size!==ids.length||ids.some(id=>!Number.isSafeInteger(id)||id<=0||id===actorId)||typeof offerNativeFF!=='function')return {status:'unavailable'};
  if(a.busy||a.cooldownUntil>a.now)return {status:'deferred',retryAfterMs:Math.max(60000,a.cooldownUntil-a.now)};
  const live=()=>matches(a,ffProvider());
  try{
   if(!live())return {status:'unavailable'};
   await offerNativeFF({actorId,ids:ids.slice(),key:a.key,cacheScope:a.cacheScope,combatEpoch:a.combatEpoch,live});
   const b=ffProvider();if(!matches(a,b))return {status:'unavailable'};
   const evidence=ff.snapshot(readFFState()?.rows);if(!evidence||!live())return {status:'unknown'};
   const ready=ids.every(id=>{const r=evidence.rows.get(id);return r&&b.now-r.at<86400000&&(!r.updatedAt||b.now-r.updatedAt<2419200000);});
   return {status:ready?'completed':'unknown'};
  }catch{return {status:'unknown'};}
 }
 if(nativeActions)nativeActionOwner=createNativeAttackActions({runtime,isAdmitted,isHostAvailable,readNative:s=>{
  // The native confirmation can pause the header pulse. Observe the
  // visible sidebar again without advancing any cached energy timestamp.
  if(typeof nativeActions.readEnergy==='function'){
   const ticket=evidence.capture(),value=ticket&&nativeActions.readEnergy();
   if(value){
    evidence.record('energy',ticket,{at:Date.now(),source:'native-energy',value});
    if(!Number.isSafeInteger(value.current)||value.current<0)return null;
   }
  }
  const raw=read(s);return raw?projectRuntimeInput(raw,helpers):null;
 },helpers,openAttackPage:nativeActions.openAttackPage,openCombatSettings:nativeActions.openCombatSettings,recheckPhase:nativeActions.recheckPhase,confirmNavigation:nativeActions.confirmNavigation});
 const shellServices=nativeActionOwner?{...services,...nativeActionOwner,trustedActions:true}:services;
 let providerServices=typeof offerNativeFF==='function'?{...shellServices,readProviders:readVerificationProviders,offerFF,offerStatus:async()=>({status:'unavailable'})}:shellServices;
 if(core&&finder&&typeof shellServices?.verifyOpen==='function'&&typeof shellServices?.navigate==='function'){
  // A preview or reservation can outlast the original 15-second
  // observation. Recheck only the exact ID explicitly chosen on this page.
  function verifySelection(a,reserve){
   if(!reserve||!a.navigationOnly)return shellServices.verifyOpen(a,reserve);
   const before=locationContext(),owner=ffProvider();
   const valid=()=>{
    const s=locationContext();
    return !a.signal?.aborted&&!!before&&!!s&&s.enabled&&s.mode===a.mode&&s.actorId===a.actorId&&
     s.now>=before.now&&s.now-before.now<60000&&matches(owner,ffProvider())&&
     ['epoch','auth','pageToken','revision','phase','schedule'].every(k=>s[k]===before[k]);
   };
   if(!valid())return {allowed:false,reason:'expired'};
   let checkedTarget=false;
   const renew=async()=>{
    if(!valid())return 'expired';
    let reason='expired';
    const notice=label=>{reason=label==='API budget'?'budget':label==='Core 429'?'busy':label==='Core 409'?'conflict':'expired';};
    const s=outsideContext(a.mode);
    if(!s||s.now-s.locationAt>=12000){
     if(!ownLocation)return 'expired';
     await ownLocation.tick(a.mode,notice);
     if(!valid()||!outsideContext(a.mode))return reason;
    }
    const row=core.snapshot()?.profiles.rows[a.mode]?.find(r=>r.id===a.targetId);
    if(!row||locationContext()?.now-row.statusAt>=15000){
     if(checkedTarget||!valid())return 'expired';
     checkedTarget=true;
     if(!await finder.find(a.signal,notice,a.targetId))return reason;
    }
    return valid()?null:'expired';
   };
   return shellServices.verifyOpen(a,()=>valid()&&reserve(renew),renew);
  }
  const boundary=createCoreOutsideOpenBoundary({client:core,readContext:outsideContext,verifyOpen:verifySelection,navigate:shellServices.navigate,reserveBeforeProof:!!nativeActionOwner});
  async function rankPersonal(rows,start,live,notice,quick=false,pool=false,extend=null){
   if(!live()||typeof prepareRanking!=='function'||!prepareRanking(start.actorId)){
    notice('Check your FFScouter settings');return null;
   }
   const before=ffCurrent();
   if(!before||before.actorId!==start.actorId||before.auth!==start.auth||before.epoch!==start.epoch||before.pageToken!==start.pageToken||!live()){
    notice('Check your FFScouter settings');return null;
   }
   const bound=()=>matches(before,ffCurrent());
   const queued=quick&&pool&&typeof verifyQueueViewer==='function';
   const at=queued?await verifyQueueViewer(()=>live()&&bound(),notice):null;
   if(queued&&!at)return null;
   if(!queued&&!ffProvider()&&(typeof verifyFFOwner!=='function'||!await verifyFFOwner(()=>live()&&bound(),notice)))return null;
   const state=readFFState();
   const owner=queued?{...before,busy:state?.busy,cooldownUntil:state?.cooldownUntil}:ffProvider();
   if(!owner||!bound()||!live())return null;
   const valid=()=>{
    if(!queued)return matches(owner,ffProvider());
    const f=ffCurrent();
    return matches(before,f)&&f.consent&&f.enabled&&f.foreground&&at<=f.now&&f.now-at<300000;
   };
   const current=()=>live()&&valid();
   // A tight range can reject an entire first page. Combine at most two
   // more list pages in this same FF offer. A usable cached fit wins now.
   const evidenceFor=data=>queued?{actorId:before.actorId,keyOwnerId:before.actorId,epoch:before.epoch,
    ownerVerified:true,verified:true,ownerGeneration:before.cacheScope,cacheGeneration:before.cacheScope,at,rows:data}:ff.snapshot(data);
   if(queued&&extend&&current()){
    const preview=list=>rankSavedOpponents(list,{...start,now:ffCurrent()?.now},evidenceFor(readFFState()?.rows),null,null,300000);
    const prior=preview(rows)?.rows,p=start.preferences.modes[start.mode];
    if(prior?.length&&!prior.some(r=>r.tier===0)&&(p.minFF>1||p.maxFF<2||prior.every(r=>r.outside))){
     rows=await extend(current,list=>preview(list)?.rows.some(r=>r.tier===0));
     if(!current()||!rows?.length)return null;
    }
   }
   const ids=rows.map(r=>r.id);
   // Foreground ranking uses the existing FF batch and cooldown. No
   // background job has access to either credential or personal estimate.
   if(!owner.busy&&owner.cooldownUntil<=owner.now&&typeof offerNativeFF==='function'&&ids.length<=100)
   {
    const match=queued?warContext(true):null,extra=prepared(match);
    const batch=extra?[...new Set([...ids,...extra.rows.map(t=>t.id)])].slice(0,205):ids;
    await offerNativeFF({actorId:owner.actorId,ids:batch,key:owner.key,cacheScope:owner.cacheScope,combatEpoch:owner.combatEpoch,
     live:extra?()=>current()&&sameMatch(match,warContext(true)):current});
   }
   if(!current())return null;
   // Attack Next needs current personal FF, not a history download.
   // Only the explicit full ranking requests optional fight and mug logs.
   let attacks=null,mugs=null;
   if(!quick&&typeof readPersonalLog==='function'){
    try{
     attacks=await readPersonalLog('attacks',start.actorId,current);
     if(attacks&&current())results?.accept(attacks);
     if(start.mode==='mug'&&current())mugs=await readPersonalLog('mugs',start.actorId,current);
    }catch{}
   }
   if(!current())return null;
   const data=readFFState()?.rows,s=locationContext();
   const evidence=evidenceFor(data);
   if(!s||!current())return null;
   const result=rankSavedOpponents(rows,s,evidence,attacks,mugs,queued?300000:60000);
   return result?{...result,live:valid,latestFF:()=>readFFState()?.rows}:null;
  }
  if(warIO&&nativeCombatPage&&verifyQueueViewer){
   const page=()=>{
    const href=nativeCombatPage.href(),o=observeCombatPage({document,href,readStyle:nativeCombatPage.readStyle,actorId:runtime.current()?.actorId});
    return {...o,target:routeTarget(href)};
   };
   warQueue=createWarQueue({results,current:warContext,io:{...warIO,memory,preview:readPreview},readSkips:()=>nativeActionOwner?.readSkips()??[],request:runtime.request,readFF:readFFState,
    prepare:prepareRanking,verify:verifyQueueViewer,offer:offerNativeFF,page,
    openPage:target=>nativeActions.openAttackPage('/loader.php?sid=attack&user2ID='+target)===true,
    refresh:()=>entry.onNativeRefresh()});
  }
  const savedOpponents=createSavedOpponents({results,readContext:locationContext,request:runtime.request,rankPersonal,queueCache,readTrail,writeTrail,sortIO:warIO,
   currentTarget:()=>routeTarget(nativeCombatPage?.href()),
   openPage:(target,actorId)=>{
    const observed=observeCombatPage({document,href:nativeCombatPage.href(),readStyle:nativeCombatPage.readStyle,actorId});
    if(!observed.ordinary&&!['idle','finished'].includes(observed.state))return false;
    return nativeActions.openAttackPage('/loader.php?sid=attack&user2ID='+target)===true;
   }});
  usingPool=mode=>{
   const s=locationContext();
   return !!s&&(!mode||s.mode===mode)&&(savedOpponents.total(s.actorId,s.mode)>0||
    !mode&&savedOpponents.reading()&&!!ffCurrent());
  };
  // Automatic previews are limited to the focused command bar. A passive list read
  // alone cannot claim a target, prepare a navigation proof or open a tab.
  function canPrepare(actor,mode){
   const s=locationContext(),f=ffCurrent();
   if(!s?.enabled||s.actorId!==actor||s.mode!==mode||!f?.consent||!f.enabled||
      document.visibilityState!=='visible'||document.hasFocus?.()!==true||
      savedOpponents.total(actor,mode)===null)return false;
   return true;
  }
  // Retained previews must disappear on a key change. Expose only the
  // opaque generation, never the credential or cache scope.
  const viewer=()=>ffProvider()?.ownerGeneration;
  // The list can arrive just after a pulse, including on renewed access.
  // Re-evaluate the visible bar on completion instead of waiting a second.
  function warm(actor,mode,visible){
   const task=savedOpponents.warm(actor,mode,visible);
   return task?.then(()=>{
    if(visible()&&canPrepare(actor,mode))entry.onNativeRefresh();
   });
  }
  providerServices={...providerServices,...boundary,savedOpponents:{...savedOpponents,results,myStats:warIO?.myStats,budget:warIO?.budget,nativeChain:warIO?.nativeChain,warQueue,warm,canPrepare,viewer,sameViewer:v=>!!v&&v===viewer()},
   canFindOutside:mode=>usingPool(mode)||!!outsideContext(mode)||manualLookup(mode),
   findOutside:async({actorId,mode,signal,notice=()=>{},savedId,automatic=false,skips:omitted,excludeId,omit,onPick,locationOnly=false})=>{
    if(signal?.aborted)return false;
    const checkKey=typeof verifyFFOwner==='function'&&['chain','mug'].includes(mode);
    const before=checkKey?ffCurrent():null;
    if(checkKey&&!before){notice('FFS off');return false;}
    if(checkKey&&usingPool(mode)){
     const live=()=>!signal?.aborted&&canPrepare(actorId,mode);
     const found=await savedOpponents.best(actorId,mode,live,notice,omitted);
     if(found===null||!live())return false;
     const first=savedOpponents.queue(actorId,mode,omitted,excludeId,savedId)[0];
     if(!first||savedId!==undefined&&first.id!==savedId){notice('No saved match');return false;}
     return true;
    }
    // A preview may request our own current location. It cannot authorise a
    // target, start a fight, or bypass any of the normal find/claim checks.
    const location=outsideContext(mode);
    if(locationOnly){
     if(!automatic||!ownLocation||!savedOpponents.contains(actorId,mode,savedId))return false;
     return await ownLocation.tick(mode,notice,false,true)&&!!outsideContext(mode);
    }
    if(!location&&(manualLookup(mode)||automatic&&ownLocation&&savedId!==undefined&&canPrepare(actorId,mode))){
     notice('Check location');
     await ownLocation.tick(mode,notice,checkKey&&!ffProvider(),automatic);
    }
    const start=outsideContext(mode);
    if(signal?.aborted||!start)return false;
    if(checkKey){
     // The first availability read can initialise the combat cache.
     // Bind its generation after that initialisation, preserving the original
     // player, session, page and selected key across the entire gesture.
     const bound=ffCurrent();
     if(!bound||!['actorId','epoch','pageToken','auth','key','cacheScope'].every(k=>before[k]===bound[k]))return false;
     const live=()=>{
      const current=outsideContext(mode);
      return !signal?.aborted&&!!current&&current.revision===start.revision&&matches(bound,ffCurrent());
     };
     if(!live())return false;
     // With the default key the location response already supplied proof.
     // Check a separate key before spending a search.
     if(!ffProvider()){
      notice('FFS unverified');
      if(!await verifyFFOwner(live,notice,automatic))return false;
     }
     if(!live()||!ffProvider()||!ff.snapshot(readFFState()?.rows)){
      notice('FFS unverified');return false;
     }
    }
    if(savedId===undefined&&checkKey&&savedOpponents.available(actorId,mode)){
     const account=ffProvider();
     const current=()=>{
      const c=outsideContext(mode);
      return !signal?.aborted&&c?.actorId===actorId&&c.revision===start.revision&&c.auth===start.auth&&
       c.pageToken===start.pageToken&&c.epoch===start.epoch&&matches(account,ffProvider());
     };
     notice('Check saved list');
     const skips=nativeActionOwner?.readSkips()??[];
     for(const targetId of [excludeId,omit])if(targetId)skips.push({actorId,mode,targetId,until:start.now+60000});
     const pick=await savedOpponents.best(actorId,mode,current,notice,skips);
     if(!current()||pick===null)return false;
     if(pick){savedId=pick;onPick?.(pick);}
     else if(automatic&&savedOpponents.total(actorId,mode)!==0){notice('No saved match');return false;}
    }
    if(savedId!==undefined&&!savedOpponents.contains(actorId,mode,savedId)){notice('Reopen list');return false;}
    return finder.find(signal,notice,savedId,automatic);
   }};
 }
 const binding=createAttackShellBinding({runtime,document,readInput:read,readStatusHost,helpers,services:providerServices,parts});
 const entry=createAttackRegistryEntry({binding,manager,runtime,isAdmitted,isHostAvailable});
 return Object.freeze({...entry,async onShellTick(){const result=await entry.onShellTick();if(result&&results)void results.tick().catch(()=>{});if(result&&warQueue){void warQueue.tick().catch(()=>{});void warmWar(runtime.current()).catch(()=>{});}
 if(result&&ownLocation&&!runtime.current()?.warId&&!usingPool()&&await ownLocation.tick())entry.onNativeRefresh();if(result&&outside&&await outside.tick())entry.onNativeRefresh();return result;},readVerificationProviders,offerFF,readNativeProjection(){try{const s=runtime.current();if(isAdmitted()!==true||!s?.foreground)return null;const raw=read(s),out=raw?projectRuntimeInput(raw,helpers):null,after=runtime.current();return out&&isAdmitted()===true&&after?.actorId===s.actorId&&after.epoch===s.epoch&&after.pageToken===s.pageToken&&after.auth===s.auth?out:null;}catch{return null;}},readCombatPageStatus:()=>combatPage?.status()??null,captureNativeEvidence:evidence.capture,recordNativeEvidence(kind,ticket,input){
  const accepted=evidence.record(kind,ticket,input);
  if(accepted&&kind==='history'&&results){
   try{results.accept({actorId:runtime.current()?.actorId,at:input.at,records:input.body?.attacks},true);}catch{}
  }
  return accepted;
 },captureFFOwner:captureFF,confirmFFOwner:ff.confirmOwner,retireNativeEvidence(){evidence.close();ff.close();outside?.close();core?.close();finder?.close();nativeActionOwner?.close();combatPage?.close();ownLocation?.close();}});
}
function createRuntime(dependencies){return createAttackRuntimeServices({...dependencies,policy:createAttackPreferencePolicy({memberDefaults:true})});}
module.exports={createAttackBrowserCandidate,createRuntime,createNativeProducerAdapters,projectRuntimeInput,createNativeEvidenceInput,createAttackSettingsShell,createAttackSettingsPreview,createReceiptConsentClient,createReceiptOffer,createIntentJournal,createReceiptDelivery,createReceiptSettingsShell,createWarPolicyBridge};
