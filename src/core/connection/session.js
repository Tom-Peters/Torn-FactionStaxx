async function keyProof(){
 try{
  if(!/^[A-Za-z0-9]{16}$/.test(PDA_KEY)||!window.crypto?.subtle)return null;
  const bytes=await window.crypto.subtle.digest('SHA-256',new TextEncoder().encode('FactionStaxx resume v1:'+PDA_KEY));
  return Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('');
 }catch{return null}
}
function saveResume(d){
 if(!identityKeyProof||!session?.token||d?.id!==identity?.id)return;
 writeSession(resumeCache,{id:d.id,proof:identityKeyProof,at:Date.now(),lastSync:lastSessionAttempt,bar:d.permissions.includes('status_bar'),personal:d.permissions.includes('personal'),phase:d.war?.phase||'unknown',startAt:Number.isFinite(d.war?.startAt)?d.war.startAt:null,warId:d.war?.warId,opponentId:d.war?.opponentId,activeWar:d.permissions.includes('war')&&warMode(d.war)==='war'});
}
function scheduleSessionSync(){
 if(sessionSyncTimer)return;
 const player=identity?.id,deadline=Date.now()+60000;
 sessionSyncTimer=setTimeout(function run(){
  sessionSyncTimer=null;
  if(identity?.id!==player||!consentFor(player)||!session?.token)return;
  if(document.hidden||connecting||(!panel.hidden&&Date.now()<deadline)){sessionSyncTimer=setTimeout(run,5000);return}
  void connect(true);
 },2000);
}
// A read-only access response cannot confirm that a previous sync scored.
// Retain only this warning, never the previous permissions or personal data.
function fsAccessAfterRead(previous,next){
 if(previous?.gymStandingsPending!==true||next?.gymStandingsPending!==undefined||
    next?.competitionsEnabled!==true||previous.id!==next.id||
    accessSignature(previous)!==accessSignature(next)||!gymConsentFor(next.id))return next;
 return {...next,gymStandingsPending:true};
}
// The service can throttle new sessions independently of Torn reads.
const fsSessionWaitSlot='factionstaxx-session-wait-v1';
let fsSessionWaitAt=0;
function fsSessionWaitUntil(){
 const now=Date.now(),saved=readSession(fsSessionWaitSlot);
 const valid=t=>Number.isFinite(t)&&t>now&&t<=now+300000?t:0;
 return Math.max(valid(saved),valid(fsSessionWaitAt));
}
async function connect(force=false){
 if(!identity?.member||!consentFor(identity.id)||connecting)return;
 fsModulePilotTransportTransition();
 const openingRoute=verified&&session?.token&&fsUiValid()?fsUiRoute:null;
 const openingView=openingRoute&&fsUiRouteAllowed(openingRoute)?fsUiSnapshot():null;
 const handoff=typeof fsBeginWorkspaceRefresh==='function'?fsBeginWorkspaceRefresh():null;
 let confirmed=false;
 const attempt=++connectionEpoch,memberId=identity.id,oldSessionToken=session?.token;
 const live=()=>attempt===connectionEpoch&&identity?.id===memberId&&consentFor(memberId);
 connecting=true;drawIdentity();identityNote.textContent='Verifying access with faction server\u2026';
 try{
  let d,syncedGym=false;const old=readSession(sessionCache);
  if(old?.id===identity.id&&old.expires>Date.now()&&/^[a-f0-9]{64}$/.test(old.token)){
   session=old;try{d=await v3('me');if(old.token===oldSessionToken)d=fsAccessAfterRead(verified,d)}catch(e){if(e.status!==401)throw e;fsModulePilotTransportTransition();session=null;}
   if(!live())return;
   const overdue=d?.collectionEnabled&&d.permissions?.includes('stats_sync')&&(!Number.isFinite(d.syncHealth?.at)||Date.now()-d.syncHealth.at>=15*60000);
   const liveResourceDue=d?.collectionEnabled&&d.permissions?.includes('personal')&&d.permissions?.includes('stats_sync')&&(resourceConsentFor(memberId)||activityConsentFor(memberId))&&Date.now()-lastSessionAttempt>=5*60000;
   const gymDue=d?.collectionEnabled&&d.permissions?.includes('personal')&&d.permissions?.includes('stats_sync')&&gymConsentFor(memberId)&&d.competitionsEnabled===true&&(!Number.isFinite(d.gymSyncHealth?.at)||Date.now()-d.gymSyncHealth.at>=5*60000)&&Date.now()-lastSessionAttempt>=5*60000;
   if(!fsTornCooldownUntil()&&!fsSessionWaitUntil()){
    if(gymWithdrawalPending(memberId)||(force&&Date.now()-lastSessionAttempt>=120000)||old.expires<=Date.now()+300000)d=null;
    else if((overdue||liveResourceDue||gymDue)&&Date.now()-lastSessionAttempt>=120000)scheduleSessionSync();
   }
  }
  if(!d&&fsSessionWaitUntil())throw Object.assign(Error('Session retry pending'),{cooldownActive:true});
  if(!d){fsTornGuard();lastSessionAttempt=Date.now();syncedGym=gymConsentFor(memberId);d=await v3('session','PUT',PDA_KEY,{policy:SESSION_POLICY,acknowledged:true,adoptionNotice:true,gymLogConsent:gymConsentFor(memberId),resourceConsent:resourceConsentFor(memberId),stackingEnergyConsent:stackingEnergyConsentFor(memberId),stackingDrugConsent:stackingDrugConsentFor(memberId),activityConsent:activityConsentFor(memberId)});if(!live())return;if(d.id!==identity.id||!/^[a-f0-9]{64}$/.test(d.token||'')||!Number.isFinite(d.expires))throw Error('Invalid faction session');fsModulePilotTransportTransition();const renewed={id:d.id,token:d.token,expires:d.expires};
   if(session===old&&typeof fsAttackRenewChoices==='function')fsAttackRenewChoices(old,renewed,d);
   session=renewed;writeSession(sessionCache,session);if(!gymConsentFor(memberId))setGymWithdrawalPending(memberId,false);}
  if(!live())return;
  if(d.id!==identity.id||!Array.isArray(d.permissions))throw Error('Invalid faction access');
  const previous=verified,previousToken=oldSessionToken;const phaseChanged=warMode(previous?.war)!==warMode(d.war)||previous?.war?.warId!==d.war?.warId;
  const sameAccess=previous&&accessSignature(previous)===accessSignature(d);
  if(!sameAccess||previousToken!==session.token||syncedGym)clearPageCache(Boolean(previous)&&(!sameAccess||previousToken!==session.token));
  // Startup already hydrates display snapshots. No war rows are needed
  // for a first verified PDA bar during confirmed training or peace.
  const coldBar=typeof hasPdaKey!=='undefined'&&hasPdaKey===true&&!previous&&panel.hidden&&
   d.permissions.includes('status_bar')&&d.war?.warId===null&&['training','peace'].includes(d.war.phase)&&warMode(d.war)==='normal';
  if(!coldBar)await fsCacheStorage.init();
  if(!live())return;
  if(!sameAccess||previousToken!==session.token)fsModulePilotTransportTransition();
  verified=d;if(typeof fsAttackReconcileSavedChoices==='function')fsAttackReconcileSavedChoices();setReliabilityWarning('');if(d.war?.warId)lastWarDataAt=Date.now();saveResume(d);fsRestoreNavSnapshot(d);updateBriefingNotice();
  // Hydrate cached native war rows as soon as access is verified, not on the next periodic tick.
  fsWarDisplayState();fsQueueLiveTacticalRefresh();void fsPollNativeMember();
  // Renewals rotate bearer tokens. Carry only navigation state across a
  // verified same-account, same-access and same-war renewal. Re-fetch data.
  const resume=sameAccess&&!phaseChanged&&previousToken&&fsUiRoute&&fsUiValid()&&fsUiRouteAllowed(fsUiRoute);
  const prior=resume?(openingView&&fsUiRoute===openingRoute?{...openingView,scroll:panel.scrollTop}:fsUiSnapshot()):null;
  const stack=resume?fsUiStack.filter(fsUiRouteAllowed):[];

  // The rank has its own five-minute poll. Drop the old sample before repaint.
  if(d.permissions.includes('status_bar')&&(!sameAccess||syncedGym)){
   barCompetition=null;barCompetitionAt=0;
  }
  const refreshGym=syncedGym&&d.competitionsEnabled===true&&['@home','circle_home','personal','objectives','competitions'].includes(prior?.key);
  const restored=handoff&&fsFinishWorkspaceRefresh(handoff,sameAccess&&!phaseChanged&&previousToken===session.token);
  if(restored){syncProfile();}
  else if(!sameAccess||previousToken!==session.token||phaseChanged||refreshGym||(!fsUiRoute&&!activeFeature&&!warViewNodes)){
   if(resume){fsUiSyncOwner();fsUiStack=stack;}
   clearProfile();renderFeatureAccess(prior);syncProfile();
  }else if(resume){
   // A successful /me read can reuse the session while advancing the epoch.
   // Retire old callbacks and keep only the current permitted navigation
   // without repainting the workspace or starting another feature request.
   const currentRoute=fsUiRoute;
   fsUiSyncOwner();fsUiRoute=currentRoute;fsUiStack=stack;
  }
  identityNote.textContent='Server verified \u00b7 '+(Array.isArray(d.groups)?d.groups.join(', '):'Member')+(d.collectionEnabled?' \u00b7 Stat sync enabled':' \u00b7 Stat sync disabled');
  if(d.war?.warId&&d.permissions.includes('war')){war.value=String(d.war.warId);try{sessionStorage.setItem('factionstaxx-war',war.value)}catch{}}
  clearOrders('Faction connection verified.');
  const phase=d.war?.phase||'unknown';
  if(!d.permissions.includes('war')){current.textContent='Faction connection verified';note.textContent='War tools are not enabled for your role.';status.textContent='Connected';metrics.hidden=true;}
  else if(d.war?.warId){metrics.hidden=false;current.textContent=phase==='preparation'?'Preparing for ranked war':'Ranked war recognised';note.textContent='Checking your personal orders';void load();}
  else{metrics.hidden=true;current.textContent=phaseName(phase);note.textContent=phase==='training'?'Focus on gym training, refills and personal development.':phase==='recovery'?'Recover energy and cooldowns before resuming training.':phase==='preparation'?'Prepare for ranked war; follow leadership orders.':phase==='unknown'?'Current war status unavailable; awaiting verified faction scan.':'No current ranked war assignments to display.';status.textContent='Connected automatically';}
  if(d.permissions.includes('status_bar'))updateBar(d.war?.warId?'Checking orders':'Connected');
  if(!d.war?.warId)void refreshRecommendation(d,attempt);
  if(!d.permissions.includes('status_bar'))hideBar();
  void refreshDevelopmentAlerts();
  confirmed=true;

 }catch(e){if(live()){
 if(e.sessionRetryMs===300000){
  fsSessionWaitAt=Date.now()+e.sessionRetryMs;
  writeSession(fsSessionWaitSlot,fsSessionWaitAt);
 }
 if((temporaryWorkerError(e)||e.cooldownActive)&&verified?.id===memberId&&session?.expires>Date.now()){setReliabilityWarning('Faction server temporarily unavailable');identityNote.textContent='Existing verified session remains active; reconnecting automatically.';}
 else{invalidateConnection();
  const wait=fsSessionWaitUntil();
  if(wait)identityRetryAt=Math.max(identityRetryAt,wait);
  identityNote.textContent=(e.status?'Worker HTTP '+e.status+': ':'')+(e.message||'Faction connection unavailable.');}
}}
 finally{
  connecting=false;
  if(handoff)fsEndWorkspaceRefresh(handoff);
  drawIdentity();
 }
 if(live()&&typeof fsAttackResumeNavigationAccess==='function')fsAttackResumeNavigationAccess();
 return confirmed&&live();
}
async function disconnect(){
 fsModulePilotTransportTransition();
 const id=identity?.id;if(id)try{localStorage.removeItem('factionstaxx-consent-'+id)}catch{}
 const auth=session?.token;
 invalidateConnection();identityNote.textContent='Automatic faction connection disabled. Local recognition remains available.';drawIdentity();
 try{if(auth){try{await v3('resources','PUT',auth,{})}catch{}try{await v3('activity','PUT',auth,{})}catch{}await v3('logout','PUT',auth)}}catch{}
}
