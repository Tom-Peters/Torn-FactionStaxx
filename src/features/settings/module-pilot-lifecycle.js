// Pilot admission remains disabled in the rolling release. A later approved
// server-authoritative admission must supply the verified pilot player ID.
function fsModulePilotApprovedPlayer(){return null;}
// Transport preparation only. Never enable independently of the approved
// server grant, consent integration and operational pilot acceptance.
function fsModulePilotTransportEnabled(){return false;}
let fsModulePilotTransportOwner=null,fsModulePilotTransportListeners=false;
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
  try{fsModulePilotTransportOwner?.lifecycle.approvedPlayer();}catch{revoke();}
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
 if(!fsModulePilotTransportOwner)return;
 try{fsModulePilotTransportOwner.lifecycle.transition();}catch{/* never disrupt existing access */}
}
function fsModulePilotTransportBegin(route,method,auth){
 if(!fsModulePilotTransportEnabled()||route!=='me'||method!=='GET')return null;
 try{
  if(typeof auth!=='string'||auth!==session?.token)return null;
  if(!fsModulePilotInstallTransportListeners())return null;
  if(!fsModulePilotTransportOwner){
   fsModulePilotTransportOwner=fsCreateSharedModuleFactories().createCoordinated({
    readState:()=>({identity,verified,session,connectionEpoch,connectionConsent:!!identity?.id&&consentFor(identity.id),preferenceConsent:false,consentEpoch:0}),
    request:v3Request,now:Date.now,elapsedNow:()=>performance.now(),
    setTimer:(fn,delay)=>setTimeout(fn,delay),clearTimer:handle=>clearTimeout(handle),
    platform:{window,document},resolveHost:()=>fsCreateSharedModuleFactories().resolveTrainingHost({platform:{window,document},resolveAnchor:statusBarAnchor}),
    isGymForeground:()=>!document.hidden&&document.hasFocus()&&location.pathname==='/gym.php'&&statusBarAllowed()&&['training','peace'].includes(verified?.war?.phase)&&!warWorkspaceActive()&&fsChristmasDisplayMode(Date.now())!=='event'&&!fsOtherActiveEvent(Date.now()),
    readSummary:(...args)=>fsReadSharedGymSummary(...args),subscribeSummary:fn=>fsSubscribeSharedGymSummary(fn),
    bindGymSummary:reader=>fsBindGymSummaryPreference(reader),onPreferenceChange:()=>{fsNotifySharedGymSummary();paintStatusBar();}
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
    isGymForeground:()=>!document.hidden&&document.hasFocus()&&location.pathname==='/gym.php'&&statusBarAllowed()&&['training','peace'].includes(verified?.war?.phase)&&!warWorkspaceActive()&&fsChristmasDisplayMode(Date.now())!=='event'&&!fsOtherActiveEvent(Date.now()),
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
