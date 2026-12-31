 const fsCombatSettings=make('section',null,identityBox,'fs-settings-section');fsCombatSettings.hidden=true; // Fail closed until combat access is verified.
make('h3','Combat enhancements',fsCombatSettings);
const fsCombatSettingsControls=make('div',null,fsCombatSettings,'fs-ds-switch-group');
function fsCombatSettingChanged(key,control){try{fsSetCombatToggle(key);}finally{control.checked=fsCombatAllowed()&&fsCombatPref(key);}}
const fsSettingsNative=fsDsSwitch(fsCombatSettingsControls,{label:'War list',hint:'Enhanced enemy information',onChange:(_checked,control)=>fsCombatSettingChanged('native',control)});
const fsSettingsFF=fsDsSwitch(fsCombatSettingsControls,{label:'FFScouter',hint:'Show estimated fight scores',onChange:(_checked,control)=>fsCombatSettingChanged('ff',control)});
const fsCombatStatus=make('p','FFScouter is optional and uses your own registered Torn API key.',fsCombatSettings,'sx-caption');
const fsFFKeyInput=fsDsField(fsCombatSettings,'Optional separate FFScouter registered key',{type:'password',placeholder:'Default: your current Torn API key'});fsFFKeyInput.autocomplete='off';fsFFKeyInput.spellcheck=false;
const fsFFHelp=fsDsDisclosure(fsCombatSettings,'FFScouter key and privacy information');
const fsFFPolicy=make('p','Use your own FFScouter-registered key. Faction Premium applies to eligible members through their own keys. If private userscript storage is unavailable, a separate key is held until you reload. ',fsFFHelp,'sx-caption');
fsFFExternalLink(fsFFPolicy,'FFScouter data policy','/privacy');
const fsFFKeyActions=make('div',null,fsCombatSettings,'sx-tabs');
fsDsButton(fsFFKeyActions,'Save FFScouter key',()=>fsSaveFFKey(false),'primary');
fsDsButton(fsFFKeyActions,'Use Torn key',()=>fsSaveFFKey(true));
fsDsButton(fsFFKeyActions,'Check FFScouter',()=>void fsCheckFFConnection());

const fsAttackSettings=make('section',null,identityBox,'fs-settings-section');
const fsAttackSettingsStatus=make('p','Verified faction combat access is required to view your preferences.',fsAttackSettings,'sx-caption');
var fsAttackReceiptView=null;
var fsAttackCombatView=null,fsAttackDefaultsView=null,fsAttackSettingsAdmission=null,fsAttackSettingsAdmissionEpoch=0;
// A session hint is discovery-only. It never mounts the opt-in controls or
// grants runtime access. Read /me once for this visible, verified owner/view.
var fsAttackDiscovery=null;
function fsAttackGrantMatches(g,id){
 return g?.version===1&&g.enabled===true&&['developer','member'].includes(g.audience)&&g.playerId===id&&Array.isArray(g.modules)&&g.modules.length===1&&g.modules[0]==='feature.attack-assistant';
}
// Remember the two explicit switches only. A local choice cannot substitute
// for the session, the member grant, or fresh runtime admission.
function fsAttackDeviceKey(id){return 'factionstaxx-attack-choices-v1:'+id;}
function fsAttackDeviceChoices(id){
 try{
  const raw=localStorage.getItem(fsAttackDeviceKey(id));
  if(raw===null)return null;
  const bits=raw.slice(-2);
  if(raw!==id+':'+bits||!/^[01]{2}$/.test(bits))return {featureConsent:false,attackDeveloperOptIn:false};
  return {featureConsent:bits[0]==='1',attackDeveloperOptIn:bits[1]==='1'};
 }catch{return null;}
}
function fsAttackForgetDevice(id){
 try{localStorage.removeItem(fsAttackDeviceKey(id));}catch{}
}
function fsAttackRememberDevice(id,c){
 if(!Number.isSafeInteger(id)||id<=0)return;
 try{localStorage.setItem(fsAttackDeviceKey(id),id+':'+Number(c.featureConsent===true)+Number(c.attackDeveloperOptIn===true));}
 catch{fsAttackForgetDevice(id);}
}
function fsAttackClearSavedChoices(){
 if(typeof fsForgetWarPrefs==='function')fsForgetWarPrefs();
 const saved=readSession(sessionCache);if(saved?.attackChoices){delete saved.attackChoices;writeSession(sessionCache,saved);}
}
function fsAttackRenewChoices(old,next,d){
 const saved=readSession(sessionCache),choice=saved?.attackChoices;
 if(!choice||!old||old.id!==next.id||saved.id!==old.id||saved.token!==old.token||saved.expires!==old.expires||
    !(old.expires>Date.now())||!(next.expires>Date.now())||!Array.isArray(d.permissions)||
    choice.permissions!==JSON.stringify([...new Set(d.permissions)].sort())||
    (!fsAttackGrantMatches(d.attackAssistantPilot,next.id)&&!fsAttackPendingGrant(d)))return;
 next.attackChoices={permissions:choice.permissions,featureConsent:choice.featureConsent===true,attackDeveloperOptIn:choice.attackDeveloperOptIn===true};
}
function fsAttackPendingGrant(v){return v?.attackAssistantPilot===undefined&&v?.attackAssistantPilotHint===1;}
function fsAttackReconcileSavedChoices(){
 fsAttackResumeChecked=false;
 fsAttackAccountOwner?.restore();
 const saved=readSession(sessionCache),id=identity?.id,p=verified?.permissions;
 if(fsAttackOffline||!Number.isSafeInteger(id)||id<=0||identity.member!==true||verified?.id!==id||!consentFor(id)||
    saved?.id!==id||session?.id!==id||saved.token!==session.token||saved.expires!==session.expires||
    !(saved.expires>Date.now())||!Array.isArray(p)||!['personal','status_bar','war'].every(k=>p.includes(k))||
    (!fsAttackPendingGrant(verified)&&!fsAttackGrantMatches(verified.attackAssistantPilot,id))){
  fsAttackClearSavedChoices();return;
 }
 const permissions=JSON.stringify([...new Set(p)].sort());
 if(saved.attackChoices&&saved.attackChoices.permissions!==permissions){fsAttackClearSavedChoices();return;}
 const device=fsAttackDeviceChoices(id);
 if(device){
  saved.attackChoices={permissions,...device};writeSession(sessionCache,saved);
 }else if(saved.attackChoices&&fsAttackGrantMatches(verified.attackAssistantPilot,id)){
  // Migrate an explicit same-session choice only after an exact member check.
  fsAttackRememberDevice(id,saved.attackChoices);
 }
}
function fsAttackReadSavedChoices(s,scope){
 const saved=readSession(sessionCache),c=saved?.attackChoices;
 if(!c||fsAttackPendingGrant(s.verified))return null;
 const matched=saved.id===scope.id&&saved.token===scope.token&&saved.expires===scope.expires&&c.permissions===scope.permissions&&fsAttackGrantMatches(s.verified?.attackAssistantPilot,scope.id);
 if(!matched){fsAttackClearSavedChoices();return null;}
 return {featureConsent:c.featureConsent===true,attackDeveloperOptIn:c.attackDeveloperOptIn===true};
}
function fsAttackSaveChoices(s,scope,choices){
 const saved=readSession(sessionCache);
 if(saved?.id!==scope.id||saved.token!==scope.token||saved.expires!==scope.expires||!fsAttackGrantMatches(s.verified?.attackAssistantPilot,scope.id))return;
 saved.attackChoices={permissions:scope.permissions,featureConsent:choices.featureConsent===true,attackDeveloperOptIn:choices.attackDeveloperOptIn===true};
 writeSession(sessionCache,saved);
 if(typeof fsForgetWarPrefs==='function')fsForgetWarPrefs();
 fsAttackRememberDevice(scope.id,saved.attackChoices);
}
// Use the existing guarded member read for the admitted scope only. The
// dashboard may still carry an older sample. Never advance the provider clock.
function fsAttackConfirmPhase(me,id){
 const owner=fsAttackTransportOwner();
 if(me?.id!==id||!fsAttackGrantMatches(me.attackAssistantPilot,id)||owner?.approvedPlayer()!==id)return false;
 const scope=owner.acquireScope();
 if(!scope?.isCurrent())return false;
 const prior=fsAttackVerifiedPhase(verified)?.war,next=fsAttackVerifiedPhase(me)?.war;
 // A missing initial observation can recover from a fresh verified read.
 // A known match or schedule cannot be converted to peace by this path.
 const unknown=prior?.mode==='unknown'&&prior.phase==='unknown'&&prior.warId===null&&
  prior.opponentId===null&&prior.startAt==null&&prior.stackAt==null&&prior.observed==null;
 // A scheduled match is display context only. Require the current member
 // check to agree on its identity, opponent and kickoff. Never promote a
 // schedule to an active war or manufacture an observation timestamp.
 if(prior?.mode==='war'){
  if(next?.mode!=='war'||!validId(next.warId)||prior.warId!==next.warId||prior.opponentId!==next.opponentId||
     next.startAt!==prior.startAt||accessSignature(me)!==accessSignature(verified)||
     !Number.isSafeInteger(next.observed)||next.observed>Date.now()||Date.now()-next.observed>=600000)return false;
  fsAttackPhaseSamples.set(scope,{verified,observed:next.observed});
 }else if(prior?.phase==='preparation'&&validId(prior.warId)){
  const now=Date.now();
  const same=accessSignature(me)===accessSignature(verified)&&next?.phase==='preparation'&&
   next.warId===prior.warId&&next.opponentId===prior.opponentId&&
   next.startAt===prior.startAt&&Number.isSafeInteger(next.startAt)&&next.startAt>now&&
   [prior,next].every(w=>['preparing','stacking','normal','preparation'].includes(w.mode));
  const observed=same&&Number.isSafeInteger(next.observed)&&next.observed>0&&next.observed<=now?next.observed:null;
  fsAttackPhaseSamples.set(scope,{verified,observed,schedule:same});
 }else if(prior?.mode==='peace'||unknown){
  const observed=next?.observed;
  const valid=accessSignature(me)===accessSignature(verified)&&next?.mode==='peace'&&
   next.warId===null&&next.opponentId===null&&next.startAt==null&&next.stackAt==null&&
   Number.isSafeInteger(observed)&&observed>0&&observed<=Date.now();
  fsAttackPhaseSamples.set(scope,{verified,observed:valid?observed:null,phase:valid&&unknown?next.phase:null});
 }
 return true;
}
// A trusted re-selection can renew stale peace evidence once per view.
// Avoid maintenance polling, preference writes and target lookups.
var fsAttackPhaseRetryEpoch=null;
function fsAttackPhaseHint(v,projected){
 const w=fsAttackVerifiedPhase(projected)?.war;
 if(v!==verified||w?.mode!=='peace'||w.warId!==null||w.opponentId!==null||
    w.startAt!=null||w.stackAt!=null||!Number.isSafeInteger(w.observed)||w.observed<=0||
    Date.now()-w.observed<fsAttackNativeLimits.orderMs)return null;
 return fsAttackPhaseRetryEpoch===connectionEpoch?'waiting':'stale';
}
function fsAttackRecheckPhase(s){
 if(fsAttackOffline||document.hidden||connecting||recognizing||fsAttackAdvertisedSettings()||
    !statusBarAllowed()||fsTornCooldownUntil()||fsSessionWaitUntil()||
    s.actorId!==identity?.id||s.auth!==session?.token||!fsAttackResumeChecked)return;
 const owner=fsAttackTransportOwner(),scope=owner?.acquireScope();
 if(!scope?.isCurrent()||fsAttackPhaseRetryEpoch===connectionEpoch)return;
 if(fsAttackPhaseSamples.get(scope)?.verified!==verified||fsAttackPhaseForScope(verified).phaseHint!=='stale')return;
 fsAttackPhaseRetryEpoch=connectionEpoch;
 // Dispose the old admission before the guarded member read can complete.
 owner.transition();
 fsAttackResumeChecked=false;
 void fsAttackResumeNavigationAccess();
}
var fsAttackResumeChecked=false,fsAttackResumePending=null,fsAttackResumeGeneration=0,fsAttackOffline=false;
function fsAttackSuspendNavigationAccess(){
 fsArrivalName=null;fsAttackPhaseRetryEpoch=null;fsAttackResumeChecked=false;fsAttackResumePending=null;fsAttackResumeGeneration++;
}
// Same-tab scheduled War only. This signed record never supplies admission,
// the match, a board or a lease. The normal preference GET still runs.
var fsWarPrefsEpoch=0;
function fsForgetWarPrefs(){
 fsWarPrefsEpoch++;
 fsArrivalName=null;fsDeparture=null;
 try{sessionStorage.removeItem('fs-aa-arrival-v1');}catch{}
 try{sessionStorage.removeItem('fs-aa-prewar-prefs-v1');}catch{}
}
async function fsLoadNavigationPrefs(runtime,current){
 const slot='fs-aa-prewar-prefs-v1',start=Date.now(),epoch=fsWarPrefsEpoch;
 const valid=()=>current()&&!fsAttackAdvertisedSettings()&&runtime===fsAttackRuntimeOwner();
 const v=fsAttackPhaseForScope(verified),w=v?.war,actor=identity.id,key=PDA_KEY;
 const eligible=v?.outsideSchedule===true&&w.startAt>start&&w.observed>0&&w.observed<=start&&
  start-w.observed<fsAttackNativeLimits.scheduleMs&&validApiKey(key)&&validId(w.warId)&&validId(w.opponentId);
 const tag=(at,record)=>fsAttackTabTag(key,[slot,faction,actor,session.token,session.expires,
  accessSignature(verified),w.warId,w.opponentId,w.startAt,at,record]);
 const live=()=>valid()&&key===PDA_KEY&&epoch===fsWarPrefsEpoch&&w.startAt>Date.now();
 const usable=r=>r?.actorId===actor&&r.values?.preferredMode==='war'&&r.values.enabled===true&&
  r.values.showTopBar!==false&&!r.values['outsideTargets.blacklist'];
 let restored=false;
 if(eligible&&fsAttackHeaderRoute())try{
  const raw=sessionStorage.getItem(slot);
  const saved=raw&&raw.length<6000?JSON.parse(raw):null;
  if(usable(saved?.record)&&Number.isSafeInteger(saved.at)&&saved.at<=start&&start-saved.at<30000&&
     saved.tag===await tag(saved.at,saved.record)&&live())
   restored=runtime.acceptPreferences(saved.record,saved.at,true);
 }catch{}
 if(!valid())return;
 let record;
 const pending=runtime.load('preferences',r=>{record=r;});
 if(restored)await runtime.tick();
 const loaded=await pending;
 if(!valid())return;
 if(eligible&&live()){
  if(!loaded||!usable(record))fsForgetWarPrefs();
  else void tag(start,record).then(proof=>{
   if(live())sessionStorage.setItem(slot,JSON.stringify({at:start,record,tag:proof}));
  }).catch(()=>{});
 }
 if(loaded||restored)await runtime.tick();
}
// Pre-sign a short display hint while the ranked list is visible. No lease,
// capability, key or FF data is persisted. A tap never waits for signing.
var fsArrivalName=null,fsDeparture=null;
function fsWarDeparture(s,first,second){
 try{
  if(!first||!identityKeyProof||!fsAttackGrantMatches(verified?.attackAssistantPilot,s.actorId))return;
  const w=verified.war,at=Date.now(),slot='fs-aa-arrival-v1';
  const data={dest:first.id,name:second?.name||'',access:accessSignature(verified),
   audience:verified.attackAssistantPilot.audience,war:w.warId,opponent:w.opponentId,start:w.startAt,phase:w.phase};
  const raw=JSON.stringify(data),key=PDA_KEY,auth=session.token;
  if(fsDeparture?.raw===raw&&at>=fsDeparture.at&&at-fsDeparture.at<10000)return;
  const pending=fsDeparture={raw,at};
  void fsAttackTabTag(key,[slot,faction,s.actorId,auth,session.expires,at,data]).then(tag=>{
   if(fsDeparture===pending&&!document.hidden&&session?.token===auth&&key===PDA_KEY&&
      fsAttackTransportOwner()?.approvedPlayer()===s.actorId)
    sessionStorage.setItem(slot,JSON.stringify({at,data,tag}));
  }).catch(()=>{});
 }catch{}
}
// One uncached GET can verify both the shell and a returning War member.
// The signed prior context can only start a private dispatch ticket. Nothing
// is admitted until the real response and the restored account both agree.
async function fsAttackArrival(old,attempt){
 try{
  const route=fsAttackHeaderRoute(),slot='fs-aa-arrival-v1',id=old.id,key=PDA_KEY;
  if(!route||!identityKeyProof||!Number.isFinite(identityCheckedAt)||identityCheckedAt>Date.now()||
     Date.now()-identityCheckedAt>=300000||fsAttackTransportOwner()||!validApiKey(key))return null;
  const params=new URLSearchParams(location.search),raw=sessionStorage.getItem(slot);
  if(!raw||raw.length>2048||params.getAll('user2ID').length!==1)return null;
  const {at,data,tag}=JSON.parse(raw),epoch=fsWarPrefsEpoch,generation=fsAttackResumeGeneration;
  const choices=old.attackChoices,permissions=JSON.parse(choices.permissions);
  const enabled=c=>c?.featureConsent===true&&c.attackDeveloperOptIn===true;
  const current=()=>!document.hidden&&!fsAttackOffline&&attempt===connectionEpoch&&session===old&&identity?.id===id&&
   identity.member===true&&consentFor(id)&&enabled(fsAttackDeviceChoices(id))&&fsAttackHeaderRoute()===route&&
   epoch===fsWarPrefsEpoch&&PDA_KEY===key&&Date.now()>=at&&Date.now()-at<30000&&old.expires>Date.now()&&
   (data.phase==='war'||data.phase==='preparation'&&data.start>Date.now());
  if(!enabled(choices)||!Number.isSafeInteger(at)||!validId(data.dest)||String(data.dest)!==params.get('user2ID')||
     !validId(data.war)||!validId(data.opponent)||!current()||
     tag!==await fsAttackTabTag(key,[slot,faction,id,old.token,old.expires,at,data])||!current()||
     JSON.stringify(JSON.parse(data.access)[2])!==choices.permissions)return null;
  let ticket,me,initial=null;
  const gate=fsCreateAttackTransportLifecycle({readState:()=>initial||fsAttackReadAdmissionState(),
   setTimer:(fn,ms)=>setTimeout(fn,ms),clearTimer:h=>clearTimeout(h),onChange:fsAttackQueueSettingsRefresh});
  if(data.name&&!/^#\d+$/.test(data.name)){
   fsArrivalName={name:data.name,route,at,war:data.war,opponent:data.opponent,start:data.start};
   if(barResuming)fsShowArrival();
  }
  return {
   async read(){
    me=await v3Request('me','GET',old.token,null,()=>{
     if(current()&&generation===fsAttackResumeGeneration){
      initial={identity,session:old,connectionEpoch:attempt,connectionConsent:consentFor(id),
       verified:{id,permissions},featureConsent:choices.featureConsent,attackDeveloperOptIn:choices.attackDeveloperOptIn,consentEpoch:0};
      try{ticket=gate.beginDispatch('me','GET',old.token);}finally{initial=null;}
     }
     return true;
    });
    return me;
   },
   confirm(){
    const w=me?.war;
    if(!ticket||!current()||generation+1!==fsAttackResumeGeneration||me!==verified||fsAttackTransportOwner()||
       accessSignature(me)!==data.access||me.attackAssistantPilot?.audience!==data.audience||
       w?.phase!==data.phase||w.warId!==data.war||w.opponentId!==data.opponent||w.startAt!==data.start||
       !gate.completeDispatch(ticket,me)){fsArrivalName=null;return null;}
    fsAttackTransportInstance=gate;
    ticket=null;
    return me;
   }
  };
 }catch{return null;}
}
async function fsAttackResumeNavigationAccess(arrival=null){
 if(fsAttackOffline||fsAttackResumeChecked||document.hidden||!statusBarAllowed()||connecting)return;
 fsAttackResumeChecked=true;
 const saved=readSession(sessionCache);
 if(!saved?.attackChoices)return;
 const before=verified,token=session?.token,attempt=connectionEpoch,generation=++fsAttackResumeGeneration;
 const live=()=>generation===fsAttackResumeGeneration&&!connecting&&!document.hidden&&verified===before&&identity?.id===saved.id&&session?.token===token&&
  saved.token===token&&session.expires===saved.expires&&session.expires>Date.now()&&connectionEpoch===attempt&&consentFor(saved.id);
 if(!live())return;
 if(fsAttackPendingGrant(before)){
  if(saved.attackChoices.featureConsent!==true||saved.attackChoices.attackDeveloperOptIn!==true)return;
  // A renewal hint authorises discovery only, never advice.
  try{
   const me=await v3Request('me','GET',token,null,live);
   if(!live())return;
   if(me?.id!==saved.id||accessSignature(me)!==accessSignature(before)||!fsAttackGrantMatches(me.attackAssistantPilot,saved.id)){
    fsAttackClearSavedChoices();return;
   }
   verified={...before,attackAssistantPilot:me.attackAssistantPilot};
   fsAttackAccountOwner?.transition();
   fsAttackAccountOwner?.restore();
  }catch{return;}
 }
 if(!fsAttackGrantMatches(verified?.attackAssistantPilot,identity.id)){fsAttackClearSavedChoices();return;}
 if(fsAttackAdvertisedSettings()){fsAttackQueueSettingsRefresh();return;}
 const c=fsAttackEnsureAccountOwner()?.snapshot();
 if(!c?.featureConsent||!c.attackDeveloperOptIn)return;
 const id=identity.id,auth=session.token,epoch=connectionEpoch;
 const current=()=>{const b=fsAttackAccountSnapshot();return generation===fsAttackResumeGeneration&&!connecting&&!document.hidden&&identity?.id===id&&session?.token===auth&&connectionEpoch===epoch&&b.actorId===id&&b.featureConsent&&b.attackDeveloperOptIn&&b.consentEpoch===c.consentEpoch;};
 // Never reuse the previous admission, including after a rapid app switch.
 fsAttackResumePending=generation;
 try{
  const owner=fsAttackTransportOwner();
  if(owner&&await owner.whenSettled()!==true||!current())return;
  const me=arrival?.confirm()||await v3Request('me','GET',auth,null,current);
  // Restore only a previously opted-in session. Open Settings owns its own read.
  if(!current()||!fsAttackConfirmPhase(me,id)||fsAttackAdvertisedSettings())return;
  const runtime=fsAttackRuntimeOwner();
  // A completed preference read can mount the queue immediately. Do not
  // wait for the next one-second shell pulse or reuse a previous admission.
  if(runtime)await fsLoadNavigationPrefs(runtime,current);
 }catch{}finally{
  if(fsAttackResumePending===generation){fsAttackResumePending=null;fsArrivalName=null;}
  fsAttackQueueSettingsRefresh();
 }
}
function fsAttackSettingsAuthority(){
 try{
  const s=fsAttackReadAccountAuthority(),id=s.identity?.id,t=s.session;
  if(panel.hidden||identityBox.hidden||identityBox.dataset.fsSettingsCategory!=='attack'||identityWarning||recognizing||!s.connectionConsent||s.identity?.member!==true||!validId(id)||s.verified?.id!==id||t?.id!==id||!/^[a-f0-9]{64}$/.test(t?.token||'')||!(t.expires>Date.now())||!['personal','status_bar','war'].every(k=>s.verified.permissions?.includes(k)))return null;
  return s;
 }catch{return null;}
}
// Explicit, read-only support check. Never logs credentials or grants runtime admission.
function fsAttackSupportScope(){
 try{
  const s=fsAttackReadAccountAuthority(),id=s.identity?.id,t=s.session;
  if(panel.hidden||identityBox.hidden||identityBox.dataset.fsSettingsCategory!=='advanced'||identityWarning||recognizing||s.foreground!==true||!s.connectionConsent||s.identity?.member!==true||!validId(id)||s.verified?.id!==id||t?.id!==id||!/^[a-f0-9]{64}$/.test(t?.token||'')||!(t.expires>Date.now())||!Number.isSafeInteger(s.connectionEpoch)||!Array.isArray(s.verified?.permissions))return null;
  return {id,session:t,verified:s.verified,epoch:s.connectionEpoch,page:s.pageToken,signature:accessSignature(s.verified)};
 }catch{return null;}
}
async function fsAttackCheckSupport(){
 const a=fsAttackSupportScope();
 if(!a)return 'Account access unavailable. Check account, then retry.';
 const current=()=>{const b=fsAttackSupportScope();return !!b&&['id','session','verified','epoch','page','signature'].every(k=>a[k]===b[k]);};
 const required=['personal','status_bar','war'].every(k=>a.verified.permissions.includes(k));
 const original=fsAttackGrantMatches(a.verified.attackAssistantPilot,a.id)?'present':a.verified.attackAssistantPilotHint===1?'hint only':'absent';
 if(!required)return 'Combat permissions missing. Local access: '+original+'.';
 try{
  const me=await v3Request('me','GET',a.session.token,null,current);
  if(!current())return 'Access changed. Reopen diagnostics and retry.';
  if(me?.id!==a.id||accessSignature(me)!==a.signature)return 'Account access changed. Check account, then retry.';
  if(!fsAttackGrantMatches(me.attackAssistantPilot,a.id))return 'Server access: not assigned. Local access: '+original+'.';
  // A fresh exact grant may restore the settings advertisement after renewal.
  // The separate opt-ins and Verify access step are still mandatory.
  verified={...a.verified,attackAssistantPilot:me.attackAssistantPilot};
  return 'Server access: confirmed. Local access: '+original+'. Return to Attack Assistant.';
 }catch{return current()?'Server access: check failed. Local access: '+original+'.':'Access changed. Reopen diagnostics and retry.';}
}
function fsAttackAdvertisedSettings(){
 const s=fsAttackSettingsAuthority(),id=s?.identity.id;
 return s&&fsAttackGrantMatches(s.verified.attackAssistantPilot,id)?{actorId:id,auth:s.session.token,connectionEpoch:s.connectionEpoch}:null;
}
function fsAttackClearDiscovery(){
 const previous=fsAttackDiscovery;fsAttackDiscovery=null;previous?.status?.remove();previous?.retry?.remove();
}
function fsAttackDiscoveryScope(){
 const s=fsAttackSettingsAuthority();
 if(!s||s.foreground!==true||typeof s.pageToken!=='string'||!s.pageToken||fsAttackGrantMatches(s.verified.attackAssistantPilot,s.identity.id)||!Number.isSafeInteger(s.connectionEpoch)||s.connectionEpoch<0)return null;
 return {actorId:s.identity.id,auth:s.session.token,epoch:s.connectionEpoch,expires:s.session.expires,pageToken:s.pageToken,session:s.session,verified:s.verified,signature:accessSignature(s.verified)};
}
function fsAttackSameDiscovery(a,b){
 return !!a&&!!b&&['actorId','auth','epoch','expires','pageToken','session','verified','signature'].every(k=>a[k]===b[k]);
}
function fsAttackRefreshDiscovery(){
 const s=fsAttackDiscoveryScope();
 if(!s){fsAttackClearDiscovery();return;}
 if(fsAttackSameDiscovery(fsAttackDiscovery?.scope,s))return;
 fsAttackClearDiscovery();
 const status=make('p','Attack Assistant settings: check access to continue.',fsAttackSettings,'sx-caption');status.setAttribute('role','status');
 const retry=make('button','Check Attack Assistant access',fsAttackSettings,'sx-primary');retry.type='button';
 const record={scope:s,status,retry,pending:false,lastCheck:0};fsAttackDiscovery=record;
 const current=()=>fsAttackDiscovery===record&&fsAttackSameDiscovery(s,fsAttackDiscoveryScope());
 const unavailable=()=>{if(current())status.textContent='Attack Assistant access could not be verified. Check account or retry here. Reopen Attack Assistant if needed.';};
 const check=async()=>{
  if(!current()||record.pending||record.lastCheck&&Date.now()-record.lastCheck<5000)return;
  record.pending=true;record.lastCheck=Date.now();retry.disabled=true;status.textContent='Checking Attack Assistant availability...';
  try{
   const me=await v3Request('me','GET',s.auth,null,current);
   if(!current())return;
   if(me?.id!==s.actorId||accessSignature(me)!==s.signature||!fsAttackGrantMatches(me.attackAssistantPilot,s.actorId)){unavailable();return;}
   // Only the independently verified advertisement is copied; no other role,
   // settings or runtime state is changed, and consent is still required.
   verified={...s.verified,attackAssistantPilot:me.attackAssistantPilot};
   if(typeof fsAttackAccountOwner!=='undefined'&&fsAttackAccountOwner){
    fsAttackAccountOwner.transition();fsAttackAccountOwner.restore();
   }
   fsAttackClearDiscovery();fsAttackSyncCombatSettings();
  }catch{unavailable();}
  finally{record.pending=false;if(current())retry.disabled=false;}
 };
 retry.onclick=event=>{if(event.isTrusted===true)void check();};
 // Automatic discovery remains limited to the existing exact session hint.
 if(s.verified.attackAssistantPilotHint===1&&s.verified.attackAssistantPilot===undefined)void check();
}
function fsAttackAdmittedSettings(){
 try{
  const a=fsAttackAdvertisedSettings(),owner=fsAttackTransportOwner();
  if(!a||owner?.approvedPlayer()!==a.actorId)return null;
  const s=owner.guardedState();
  if(s.pilotEnabled!==true||s.pilotPlayerId!==a.actorId||s.session?.token!==a.auth||s.connectionEpoch!==a.connectionEpoch)return null;
  const scope=owner.acquireScope();if(!scope?.isCurrent())return null;
  if(scope!==fsAttackSettingsAdmission){if(fsAttackSettingsAdmissionEpoch===Number.MAX_SAFE_INTEGER)return null;fsAttackSettingsAdmission=scope;fsAttackSettingsAdmissionEpoch++;}
  return {...a,featureConsent:s.featureConsent,attackDeveloperOptIn:s.attackDeveloperOptIn,consentEpoch:s.consentEpoch,admissionEpoch:fsAttackSettingsAdmissionEpoch};
 }catch{return null;}
}
async function fsAttackVerifyPilotAccess(){
 const a=fsAttackAdvertisedSettings(),c=fsAttackAccountSnapshot();
 if(!a||!c.available||c.actorId!==a.actorId||!c.featureConsent||!c.attackDeveloperOptIn)return false;
 const current=()=>{const b=fsAttackAdvertisedSettings(),s=fsAttackAccountSnapshot();return !!b&&b.actorId===a.actorId&&b.auth===a.auth&&b.connectionEpoch===a.connectionEpoch&&s.available&&s.actorId===a.actorId&&s.featureConsent&&s.attackDeveloperOptIn&&s.consentEpoch===c.consentEpoch;};
 try{if(!current())return false;const owner=fsAttackTransportOwner();if(owner&&await owner.whenSettled()!==true)return false;if(!current())return false;const me=await v3Request('me','GET',a.auth,null,current);return current()&&fsAttackConfirmPhase(me,a.actorId);}catch{return false;}
}
function fsAttackSettingsDiagnostics(){
 const a=fsAttackAdmittedSettings(),d=fsAttackRuntimeOwner()?.diagnosticSnapshot(),b=fsAttackAdmittedSettings();
 if(!a||!b||d?.actorId!==a.actorId||a.actorId!==b.actorId||a.auth!==b.auth||a.connectionEpoch!==b.connectionEpoch||a.consentEpoch!==b.consentEpoch||a.admissionEpoch!==b.admissionEpoch)return null;
 return {...d,epoch:JSON.stringify([a.connectionEpoch,a.consentEpoch,a.admissionEpoch])};
}
// Privacy-only scope: no pilot advertisement or combat permission required.
function fsAttackReceiptPrivacyScope(){
 try{
  const s=fsAttackReadAccountAuthority(),id=s.identity?.id,t=s.session;
  if(panel.hidden||identityBox.hidden||identityBox.dataset.fsSettingsCategory!=='attack'||identityWarning||recognizing||s.foreground!==true||s.identity?.member!==true||!validId(id)||s.verified?.id!==id||t?.id!==id||!/^[a-f0-9]{64}$/.test(t?.token||'')||!(t.expires>Date.now())||!Number.isSafeInteger(s.connectionEpoch)||s.connectionEpoch<0)return null;
  return {actorId:id,auth:t.token,epoch:String(s.connectionEpoch),deviceScope:'tab',foreground:true,withdrawalPermitted:true,now:Date.now()};
 }catch{return null;}
}
function fsAttackReceiptConsentScope(){
 try{
  const privacy=fsAttackReceiptPrivacyScope(),a=fsAttackAdmittedSettings();
  // Member admission is not receipt-pilot consent; withdrawal stays separate.
  if(fsAttackReadAccountAuthority()?.verified?.attackAssistantPilot?.audience!=='developer')return null;
  if(!privacy||!a||a.actorId!==privacy.actorId||a.auth!==privacy.auth||String(a.connectionEpoch)!==privacy.epoch||a.featureConsent!==true||a.attackDeveloperOptIn!==true)return null;
  return {...privacy,epoch:JSON.stringify([a.connectionEpoch,a.consentEpoch,a.admissionEpoch]),available:true,permitted:true,consent:true,activityConsent:activityConsentFor(a.actorId),maxConsentAgeMs:60000};
 }catch{return null;}
}
function fsAttackSyncReceiptSettings(){
 try{
  if(!fsAttackReceiptPrivacyScope()){fsAttackReceiptView?.dispose();fsAttackReceiptView=null;return;}
  if(!fsAttackReceiptView)fsAttackReceiptView=fsCreateAttackAssistantFactories().createReceiptSettingsShell({host:fsAttackSettings,make,readScope:fsAttackReceiptConsentScope,readWithdrawalScope:fsAttackReceiptPrivacyScope,request:v3Request,storage:{getItem:k=>sessionStorage.getItem(k),setItem:(k,v)=>sessionStorage.setItem(k,v),removeItem:k=>sessionStorage.removeItem(k)}});
  fsAttackReceiptView.refresh();
 }catch{fsAttackReceiptView?.dispose();fsAttackReceiptView=null;}
}
function fsAttackDropCombatSettings(){fsAttackClearDiscovery();fsAttackDropWarPolicySettings();fsAttackDefaultsView?.destroy();fsAttackDefaultsView=null;fsAttackCombatView?.drop();}
function fsAttackWarPolicyVisible(){return !fsAttackSettings.hidden&&fsAttackSettings.isConnected!==false&&!!fsAttackAdmittedSettings();}
function fsAttackSyncWarPolicySettings(){if(!fsAttackWarPolicyVisible()){fsAttackDropWarPolicySettings();return;}fsAttackRefreshWarPolicySettings(fsAttackSettings,fsAttackWarPolicyVisible);}
function fsAttackSyncCombatSettings(){
 fsAttackSettingsStatus.hidden=!!fsAttackSettingsAuthority();
 fsAttackSyncReceiptSettings();
 if(!fsAttackAdvertisedSettings()){fsAttackDropWarPolicySettings();fsAttackCombatView?.dispose();fsAttackCombatView=null;fsAttackRefreshDiscovery();
  if(fsAttackSettingsAuthority()){if(!fsAttackDefaultsView)try{fsAttackDefaultsView=fsCreateAttackAssistantFactories().createAttackSettingsPreview({document,host:fsAttackSettings,make});}catch{}}
  else{fsAttackDefaultsView?.destroy();fsAttackDefaultsView=null;}return;}
 fsAttackClearDiscovery();fsAttackDefaultsView?.destroy();fsAttackDefaultsView=null;
 try{
  if(!fsAttackCombatView)fsAttackCombatView=fsCreateAttackAssistantFactories().createAttackSettingsShell({
   document,host:fsAttackSettings,make,makeSwitch:fsDsSwitch,automatic:true,readAdvertised:fsAttackAdvertisedSettings,readAdmitted:fsAttackAdmittedSettings,
   account:{open:fsAttackOpenAccountSettings,close:fsAttackCloseAccountSettings,snapshot:fsAttackAccountSnapshot,choose:fsAttackSetAccountChoice},
   request:v3Request,verifyAccess:fsAttackVerifyPilotAccess,onVerifiedRecord:fsAttackAcceptRuntimePreference,openCombatSettings:()=>fsSettingsSelect('attack'),readDiagnostics:fsAttackSettingsDiagnostics
  });
  fsAttackCombatView.refresh();
  fsAttackSyncWarPolicySettings();
 }catch{fsAttackDropWarPolicySettings();fsAttackCombatView?.dispose();fsAttackCombatView=null;}
}
