'use strict';
const {createPilotSettings}=require('./module-pilot-settings.cjs');
const {mountModuleSettingsControls}=require('./module-settings-controls.cjs');
const {createVerifiedIntegrationSession}=require('./verified-integration-session.cjs');
const {createTrainingContextRegistration}=require('./training-context-registration.cjs');
const {createBrowserActivationBoundary}=require('./browser-activation-boundary.cjs');
// Isolated composition: one explicit preference opt-in, one admitted resource
// generation, one Settings view and one existing native integration owner.
function createPilotSettingsIntegration({lifecycle,readState,request,now=Date.now,platform,resolveHost,isGymForeground,readSummary,subscribeSummary}){
 let entry=null;
 function attach(host){
  if(entry)return entry.scope.isCurrent()?entry.publicView:null;
  if(readState()?.preferenceConsent!==true)return null;
  const scope=lifecycle.acquireScope();
  if(!scope)return null;
  const guardedState=()=>{
   const s=readState(),id=scope.isCurrent()?lifecycle.approvedPlayer():null;
   return {...s,pilotEnabled:id!==null,pilotPlayerId:id,preferenceConsent:id!==null&&s?.preferenceConsent===true};
  };
  const settings=createPilotSettings({readState:guardedState,request,now});
  const admitted=()=>guardedState().preferenceConsent===true;
  const registration=createTrainingContextRegistration({
   isAdmitted:admitted,readPreference:settings.presentationPreference,isGymForeground,resolveHost,readSummary,subscribeSummary
  });
  const session=createVerifiedIntegrationSession({readState:guardedState,now,createBoundary:({admitted})=>createBrowserActivationBoundary({platform,admitted,...registration})});
  const e={scope,view:null,closing:null,publicView:null};entry=e;
  function signalClose(){
   if(!e.closing)e.closing=Promise.resolve(session.close()).catch(()=>({status:'CLEANUP_FAILED'}));
  }
  function removeView(){if(e.view){e.view.dispose();e.view=null;}}
  function abort(){
   try{removeView();}catch{/* resource cleanup retries */}
   try{signalClose();}catch{/* resource cleanup retries */}
  }
  // Disposal order: view first, then integration owner, then release entry.
  scope.own(()=>{if(entry===e)entry=null;});
  scope.own(async()=>{
   try{signalClose();const result=await e.closing;if(result.status!=='CLOSED')throw Error('Integration cleanup failed');}
   finally{e.closing=null;}
  });
  scope.own(removeView);
  scope.own(()=>scope.signal.removeEventListener('abort',abort));
  scope.signal.addEventListener('abort',abort,{once:true});
  const refresh=()=>{
   if(!scope.isCurrent()||!admitted())return Promise.resolve({status:'UNAVAILABLE'});
   return session.refresh();
  };
  try{
   e.view=mountModuleSettingsControls(host,settings.controller,()=>{if(scope.isCurrent())void refresh().catch(()=>{});});
   e.publicView=Object.freeze({refresh,preference:()=>scope.isCurrent()?settings.presentationPreference():null});
   return e.publicView;
  }catch{lifecycle.transition();return null;}
 }
 // Explicit opt-out or authority transition retires the whole generation;
 // a new grant and explicit opt-in are required for another attachment.
 function retire(){lifecycle.transition();return lifecycle.whenSettled();}
 return Object.freeze({attach,retire});
}
module.exports={createPilotSettingsIntegration};
