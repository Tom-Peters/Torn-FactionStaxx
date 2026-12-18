// Pilot admission remains disabled in the rolling release. A later approved
// server-authoritative admission must supply the verified pilot player ID.
function fsModulePilotApprovedPlayer(){return null;}
// Transport preparation only. Never enable independently of the approved
// server grant, consent integration and operational pilot acceptance.
function fsModulePilotTransportEnabled(){return false;}
let fsModulePilotTransportOwner=null,fsModulePilotTransportListeners=false;
// The coordinated owner has its own explicit, memory-only consent epoch.
// Do not infer preference consent from stored values or a server grant.
let fsModulePilotCoordinatedConsent=null,fsModulePilotConsentEpoch=0;
let fsModulePilotCoordinatedView=null,fsModulePilotCoordinatedBinding=null;
function fsModulePilotConsentState(){
 const c=fsModulePilotCoordinatedConsent;
 return {preferenceConsent:!!c&&c.id===identity?.id&&c.auth===session?.token&&c.epoch===connectionEpoch,consentEpoch:fsModulePilotConsentEpoch};
}
function fsModulePilotClearCoordinatedConsent(){
 if(fsModulePilotCoordinatedConsent){fsModulePilotCoordinatedConsent=null;fsModulePilotConsentEpoch++;}
}
function fsModulePilotDropCoordinatedView(detach=true){
 const view=fsModulePilotCoordinatedView;fsModulePilotCoordinatedView=null;
 if(!view)return;
 try{if(detach)fsModulePilotCoordinatedBinding?.detach();}finally{view.root.remove();}
}
function fsModulePilotCoordinatedId(){
 if(!fsModulePilotTransportEnabled())return null;
 const id=fsModulePilotEligiblePlayer();
 return id!==null&&fsModulePilotTransportOwner?.lifecycle.approvedPlayer()===id?id:null;
}
function fsModulePilotCoordinatedChanged(){
 // Called by the resource owner on preference changes and synchronous abort.
 // Do not create a replacement during retirement.
 if(fsModulePilotCoordinatedId()===null){
  fsModulePilotClearCoordinatedConsent();fsModulePilotCoordinatedBinding=null;
  fsModulePilotDropCoordinatedView(false);
 }
 fsNotifySharedGymSummary();paintStatusBar();
}
function fsSyncCoordinatedPilotSettings(){
 const owner=fsModulePilotTransportOwner,id=fsModulePilotCoordinatedId();
 if(id===null||(!fsModulePilotConsentState().preferenceConsent&&fsModulePilotCoordinatedConsent)){
  fsModulePilotClearCoordinatedConsent();fsModulePilotCoordinatedBinding=null;
  fsModulePilotDropCoordinatedView(false);
  return;
 }
 const visible=!identityBox.hidden&&identityBox.dataset.fsSettingsCategory==='appearance';
 if(!visible){fsModulePilotDropCoordinatedView();return;}
 const previous=fsModulePilotCoordinatedView;
 if(previous&&(previous.owner!==owner||previous.id!==id||previous.auth!==session.token||previous.epoch!==connectionEpoch))fsModulePilotDropCoordinatedView();
 let view=fsModulePilotCoordinatedView;
 if(!view){
  const root=make('section',null,fsDisplaySettings,'fs-module-pilot');
  const opt=fsDsSwitch(root,{label:'Sync module preferences',hint:'Optional pilot. Consent is limited to the current verified admission.',checked:fsModulePilotConsentState().preferenceConsent});
  const host=make('div',null,root);
  const status=make('p','',root,'sx-caption');status.setAttribute?.('role','status');
  view={root,opt,host,status,owner,id,auth:session.token,epoch:connectionEpoch};
  fsModulePilotCoordinatedView=view;
  opt.onchange=()=>{
   if(fsModulePilotCoordinatedView!==view||fsModulePilotCoordinatedId()!==view.id||fsModulePilotTransportOwner!==view.owner||session?.token!==view.auth||connectionEpoch!==view.epoch)return;
   if(opt.checked!==true){
    fsModulePilotClearCoordinatedConsent();
    fsModulePilotTransportTransition();
    return;
   }
   if(!fsModulePilotConsentState().preferenceConsent){
    fsModulePilotCoordinatedConsent={id:view.id,auth:view.auth,epoch:view.epoch};
    fsModulePilotConsentEpoch++;
   }
   fsSyncCoordinatedPilotSettings();
  };
 }
 if(!fsModulePilotConsentState().preferenceConsent)return;
 try{
  const binding=owner.integration.attach(view.host);
  if(!binding)throw Error('Module integration unavailable');
  fsModulePilotCoordinatedBinding=binding;
  void binding.refresh().then(result=>{
   if(fsModulePilotCoordinatedView===view&&fsModulePilotCoordinatedBinding===binding)view.status.textContent=['APPLIED','IDLE','UNAVAILABLE'].includes(result.status)?'':'Module integration unavailable ('+result.status+').';
  },()=>{if(fsModulePilotCoordinatedView===view)view.status.textContent='Module integration unavailable.';});
 }catch{
  fsModulePilotClearCoordinatedConsent();fsModulePilotTransportTransition();
 }
}
// Page-lifetime observers are installed only for a future enabled pilot.
// No saved grants or consent replay; storage changes only revoke authority.
function fsModulePilotInstallTransportListeners(){
 if(fsModulePilotTransportListeners)return true;
 const listeners=[];
 const add=(target,type,fn)=>{
  listeners.push([target,type,fn]);
  target.addEventListener(type,fn);
 };
 const revoke=()=>fsModulePilotTransportTransition();
 const check=()=>{
  try{fsModulePilotTransportOwner?.lifecycle.approvedPlayer();if(fsModulePilotCoordinatedView)fsSyncCoordinatedPilotSettings();}catch{revoke();}
 };
 const storage=event=>{
  try{
   if(event.storageArea!==localStorage)return;
   const id=identity?.id;
   // Invalidate on both withdrawal and restoration, even if the current
   // stored value has already changed again before the event is delivered.
   if(event.key===null||(id&&event.key==='factionstaxx-consent-'+id))revoke();
  }catch{revoke();}
 };
 try{
  add(window,'storage',storage);
  add(window,'offline',revoke);
  add(window,'pagehide',revoke);
  add(window,'pageshow',check);
  add(window,'focus',check);
  add(document,'visibilitychange',check);
  fsModulePilotTransportListeners=true;
  return true;
 }catch{
  for(const [target,type,fn] of listeners.reverse())try{target.removeEventListener(type,fn);}catch{}
  revoke();return false;
 }
}
function fsModulePilotTransportTransition(){
 try{fsDeveloperTransition();}catch{}
 // Shared account lifecycle: also retire the dormant Attack Assistant admission on every access transition.
 if(typeof fsAttackTransportTransition==='function')fsAttackTransportTransition();
 if(typeof fsCasinoNativeTransition==='function')fsCasinoNativeTransition();
 fsModulePilotClearCoordinatedConsent();
 if(!fsModulePilotTransportOwner)return;
 try{fsModulePilotTransportOwner.lifecycle.transition();}catch{/* never disrupt existing access */}
 fsModulePilotCoordinatedBinding=null;
 try{fsModulePilotDropCoordinatedView(false);}catch{/* preserve existing access */}
}
function fsModulePilotGymForeground(){return !document.hidden&&document.hasFocus()&&location.pathname==='/gym.php'&&statusBarAllowed()&&['training','peace'].includes(verified?.war?.phase)&&!warWorkspaceActive()&&fsChristmasDisplayMode(Date.now())!=='event'&&!fsOtherActiveEvent(Date.now());}
function fsModulePilotTransportBegin(route,method,auth){
 if(!fsModulePilotTransportEnabled()||route!=='me'||method!=='GET')return null;
 try{
  if(typeof auth!=='string'||auth!==session?.token)return null;
  if(!fsModulePilotInstallTransportListeners())return null;
  if(!fsModulePilotTransportOwner){
   fsModulePilotTransportOwner=fsCreateSharedModuleFactories().createCoordinated({
    readState:()=>({identity,verified,session,connectionEpoch,connectionConsent:!!identity?.id&&consentFor(identity.id),...fsModulePilotConsentState()}),
    request:v3Request,now:Date.now,elapsedNow:()=>performance.now(),retainDuringRefresh:true,
    setTimer:(fn,delay)=>setTimeout(fn,delay),clearTimer:handle=>clearTimeout(handle),
    platform:{window,document},resolveHost:()=>fsCreateSharedModuleFactories().resolveTrainingHost({platform:{window,document},resolveAnchor:statusBarAnchor}),
    isGymForeground:fsModulePilotGymForeground,
    readSummary:(...args)=>fsReadSharedGymSummary(...args),subscribeSummary:fn=>fsSubscribeSharedGymSummary(fn),
    bindGymSummary:reader=>fsBindGymSummaryPreference(reader),onPreferenceChange:fsModulePilotCoordinatedChanged
   });
  }
  const owner=fsModulePilotTransportOwner,ticket=owner.lifecycle.beginDispatch(route,method,auth);
  return ticket?{owner,ticket}:null;
 }catch{fsModulePilotTransportTransition();return null;}
}
function fsModulePilotTransportComplete(handle,data){
 if(!handle||handle.owner!==fsModulePilotTransportOwner)return;
 try{handle.owner.lifecycle.completeDispatch(handle.ticket,data);}catch{fsModulePilotTransportTransition();}
}
function fsModulePilotTransportFail(handle){
 if(!handle||handle.owner!==fsModulePilotTransportOwner)return;
 try{handle.owner.lifecycle.failDispatch(handle.ticket);}catch{fsModulePilotTransportTransition();}
}
let fsModulePilotInstance=null,fsModulePilotView=null,fsModulePilotGeneration=0;
function fsModulePilotEligiblePlayer(){
 const id=fsModulePilotApprovedPlayer();
 return validId(id)&&identity?.id===id&&identity.member===true&&verified?.id===id&&session?.id===id&&session.expires>Date.now()&&/^[a-f0-9]{64}$/.test(session.token||'')&&consentFor(id)&&['personal','status_bar'].every(p=>verified.permissions?.includes(p))?id:null;
}
// A single session owner serializes teardown before a replacement can start.
// The first contextual adapter is read-only; legacy data ownership is unchanged.
let fsModulePilotIntegration=null,fsModulePilotIntegrationRequest=0,fsModulePilotIntegrationStatus='IDLE';
function fsModulePilotIntegrationState(){
 const instance=fsModulePilotInstance;
 return {
  pilotEnabled:!!instance&&fsModulePilotEligiblePlayer()===instance.id&&connectionEpoch===instance.connectionEpoch&&session?.token===instance.auth,
  pilotPlayerId:instance?.id??null,identity,verified,session,
  connectionConsent:!!instance&&consentFor(instance.id),preferenceConsent:instance?.optedIn===true,
  connectionEpoch,consentEpoch:fsModulePilotGeneration
 };
}
function fsPaintModulePilotIntegrationStatus(){
 const node=fsModulePilotView?.integrationStatus;
 if(!node)return;
 const failed=['CLEANUP_FAILED','ACTIVATION_FAILED','TRANSITION_FAILED','START_FAILED'].includes(fsModulePilotIntegrationStatus);
 node.hidden=!failed;
 node.textContent=failed?'Module integration unavailable ('+fsModulePilotIntegrationStatus+'). Reopen Settings to retry.':'';
}
function fsSyncModulePilotIntegration(){
 if(!fsModulePilotIntegration&&!fsModulePilotInstance?.optedIn)return;
 const state=fsModulePilotIntegrationState();
 if(!fsModulePilotIntegration&&!(state.pilotEnabled&&state.preferenceConsent))return;
 const revision=++fsModulePilotIntegrationRequest;
 const publish=status=>{
  if(revision!==fsModulePilotIntegrationRequest)return;
  fsModulePilotIntegrationStatus=status;
  fsPaintModulePilotIntegrationStatus();
 };
 try{
  if(!fsModulePilotIntegration){
   const platform={window,document};
   const registration=fsCreateTrainingContextRegistration({
    platform,resolveAnchor:statusBarAnchor,
    isAdmitted:()=>{
     const current=fsModulePilotIntegrationState();
     return current.pilotEnabled&&current.connectionConsent&&current.preferenceConsent;
    },
    readPreference:()=>fsModulePilotInstance?.pilot?.presentationPreference()??null,
    isGymForeground:fsModulePilotGymForeground,
    readSummary:fsReadSharedGymSummary,subscribeSummary:fsSubscribeSharedGymSummary
   });
   fsModulePilotIntegration=fsCreateVerifiedIntegrationSession({
    readState:fsModulePilotIntegrationState,platform,...registration
   });
  }
  void fsModulePilotIntegration.refresh().then(result=>publish(result.status),()=>publish('TRANSITION_FAILED'));
 }catch{publish('START_FAILED');}
}
function fsDisposeModulePilotView(){
 const view=fsModulePilotView;fsModulePilotView=null;
 if(view){view.controls?.dispose();view.root.remove();}
}
function fsDisposeModulePilotInstance(){
 fsDisposeModulePilotView();
 const instance=fsModulePilotInstance;fsModulePilotInstance=null;
 if(instance){instance.optedIn=false;fsModulePilotGeneration++;instance.unbind?.();}
}
function fsSyncModulePilotSettings(){
 fsDeveloperSync();
 if(typeof fsAttackSyncCombatSettings==='function')fsAttackSyncCombatSettings();
 if(typeof fsCasinoSyncNativeSettings==='function')fsCasinoSyncNativeSettings();
 if(fsModulePilotTransportEnabled()){fsSyncCoordinatedPilotSettings();return;}
 const id=fsModulePilotEligiblePlayer();
 if(fsModulePilotInstance&&(id!==fsModulePilotInstance.id||connectionEpoch!==fsModulePilotInstance.connectionEpoch||session?.token!==fsModulePilotInstance.auth))fsDisposeModulePilotInstance();
 fsSyncModulePilotIntegration();
 const visible=id!==null&&!identityBox.hidden&&identityBox.dataset.fsSettingsCategory==='appearance';
 if(!visible){fsDisposeModulePilotView();return;}
 if(!fsModulePilotInstance){
  const instance={id,connectionEpoch,auth:session.token,optedIn:false,unbind:null,pilot:null};
  fsModulePilotInstance=instance;
  instance.pilot=fsCreateModulePreferencePilot({
   readState:()=>({
    pilotEnabled:fsModulePilotInstance===instance&&fsModulePilotEligiblePlayer()===instance.id&&connectionEpoch===instance.connectionEpoch&&session?.token===instance.auth,
    pilotPlayerId:instance.id,identity,verified,session,connectionConsent:consentFor(instance.id),
    preferenceConsent:instance.optedIn,connectionEpoch,consentEpoch:fsModulePilotGeneration
   }),request:v3Request,onPreferenceChange:()=>{
    if(fsModulePilotInstance!==instance)return;
    fsSyncModulePilotIntegration();fsNotifySharedGymSummary();
   }
  });
 }
 const instance=fsModulePilotInstance;
 if(fsModulePilotView){fsModulePilotView.controls?.refresh();return;}
 const root=make('section',null,fsDisplaySettings,'fs-module-pilot');
 const opt=fsDsSwitch(root,{label:'Sync module preferences',hint:'Optional pilot. Save module display preferences to your faction account. Consent lasts for this verified session.',checked:instance.optedIn});
 const host=make('div',null,root);
 const integrationStatus=make('p','',root,'sx-caption');integrationStatus.setAttribute?.('role','status');
 const view={root,opt,host,controls:null,integrationStatus};fsModulePilotView=view;
 fsPaintModulePilotIntegrationStatus();
 const refresh=()=>{
  if(view.controls){view.controls.dispose();view.controls=null;}
  if(instance.optedIn)view.controls=instance.pilot.mount(host);
 };
 opt.onchange=()=>{
  if(fsModulePilotView!==view||fsModulePilotInstance!==instance||fsModulePilotEligiblePlayer()!==instance.id||connectionEpoch!==instance.connectionEpoch||session?.token!==instance.auth){fsSyncModulePilotSettings();return;}
  if(instance.optedIn!==opt.checked){
   instance.optedIn=opt.checked===true;fsModulePilotGeneration++;
   if(instance.optedIn){instance.unbind=instance.pilot.bindGymSummary();}
   else{instance.unbind?.();instance.unbind=null;}
  }
  fsSyncModulePilotIntegration();refresh();paintStatusBar();
 };
 refresh();
}
