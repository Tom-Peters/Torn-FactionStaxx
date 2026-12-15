// Pilot admission remains disabled in the rolling release. A later approved
// server-authoritative admission must supply the verified pilot player ID.
function fsModulePilotApprovedPlayer(){return null;}
let fsModulePilotInstance=null,fsModulePilotView=null,fsModulePilotGeneration=0;
function fsModulePilotEligiblePlayer(){
 const id=fsModulePilotApprovedPlayer();
 return validId(id)&&identity?.id===id&&identity.member===true&&verified?.id===id&&session?.id===id&&session.expires>Date.now()&&/^[a-f0-9]{64}$/.test(session.token||'')&&consentFor(id)&&['personal','status_bar'].every(p=>verified.permissions?.includes(p))?id:null;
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
   }),request:v3Request
  });
 }
 const instance=fsModulePilotInstance;
 if(fsModulePilotView){fsModulePilotView.controls?.refresh();return;}
 const root=make('section',null,fsDisplaySettings,'fs-module-pilot');
 const opt=fsDsSwitch(root,{label:'Sync module preferences',hint:'Optional pilot. Save module display preferences to your faction account. Consent lasts for this verified session.',checked:instance.optedIn});
 const host=make('div',null,root);
 const view={root,opt,host,controls:null};fsModulePilotView=view;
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
  refresh();paintStatusBar();
 };
 refresh();
}
