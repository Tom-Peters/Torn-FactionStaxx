'use strict';
const {createPilotSettings}=require('./module-pilot-settings.cjs');
const {mountModuleSettingsControls}=require('./module-settings-controls.cjs');
const {createVerifiedIntegrationSession}=require('./verified-integration-session.cjs');
const {createTrainingContextRegistration}=require('./training-context-registration.cjs');
const {createBrowserActivationBoundary}=require('./browser-activation-boundary.cjs');
// One consent generation owns the controller, gym preference binding and
// contextual session. Opening/closing Settings only owns its view.
function createPilotSettingsIntegration({lifecycle,readState,request,now=Date.now,platform,resolveHost,isGymForeground,readSummary,subscribeSummary,bindGymSummary=null,onPreferenceChange=()=>{}}){
 let entry=null;
 function attach(host){
  if(entry){
   if(!entry.current())return null;
   return entry.mount(host)?entry.publicView:null;
  }
  const initial=readState();
  if(initial?.preferenceConsent!==true||!Number.isSafeInteger(initial.consentEpoch)||initial.consentEpoch<0)return null;
  const scope=lifecycle.acquireScope();
  if(!scope)return null;
  const consentEpoch=initial.consentEpoch;
  function current(){
   if(!scope.isCurrent())return false;
   try{
    const s=readState();
    if(s?.preferenceConsent===true&&s.consentEpoch===consentEpoch)return true;
   }catch{}
   lifecycle.transition();return false;
  }
  const guardedState=()=>{
   const s=readState(),id=current()?lifecycle.approvedPlayer():null;
   return {...s,pilotEnabled:id!==null,pilotPlayerId:id,preferenceConsent:id!==null&&s?.preferenceConsent===true};
  };
  const settings=createPilotSettings({readState:guardedState,request,now});
  const admitted=()=>current();
  const preference=()=>current()?settings.presentationPreference():null;
  const registration=createTrainingContextRegistration({
   isAdmitted:admitted,readPreference:preference,isGymForeground,resolveHost,readSummary,subscribeSummary
  });
  const session=createVerifiedIntegrationSession({readState:guardedState,now,createBoundary:({admitted})=>createBrowserActivationBoundary({platform,admitted,...registration})});
  const e={scope,current,view:null,host:null,unbind:null,closing:null,publicView:null,mount:null};entry=e;
  function signalClose(){
   if(!e.closing)e.closing=Promise.resolve(session.close()).catch(()=>({status:'CLEANUP_FAILED'}));
  }
  function removeView(){if(e.view){e.view.dispose();e.view=null;e.host=null;}}
  function removeBinding(){if(e.unbind){e.unbind();e.unbind=null;}}
  function notify(){try{onPreferenceChange();}catch{}}
  function abort(){
   try{removeView();}catch{/* resource cleanup retries */}
   try{removeBinding();}catch{/* resource cleanup retries */}
   try{signalClose();}catch{/* resource cleanup retries */}
   notify();
  }
  scope.own(()=>{if(entry===e)entry=null;});
  scope.own(async()=>{
   try{signalClose();const result=await e.closing;if(result.status!=='CLOSED')throw Error('Integration cleanup failed');}
   finally{e.closing=null;}
  });
  scope.own(removeBinding);
  scope.own(removeView);
  scope.own(()=>scope.signal.removeEventListener('abort',abort));
  scope.signal.addEventListener('abort',abort,{once:true});
  const refresh=()=>{
   if(!current())return Promise.resolve({status:'UNAVAILABLE'});
   return session.refresh();
  };
  function changed(){
   if(!current())return;
   // Completion may belong to a detached view. Render the current host.
   try{e.view?.refresh();}catch{lifecycle.transition();return;}
   void refresh().catch(()=>{});
   notify();
  }
  e.mount=host=>{
   if(!current())return false;
   try{
    if(e.view&&e.host===host){e.view.refresh();return true;}
    removeView();
    e.view=mountModuleSettingsControls(host,settings.controller,changed);e.host=host;
    return true;
   }catch{lifecycle.transition();return false;}
  };
  e.publicView=Object.freeze({refresh,preference,detach:()=>{
   if(!current())return false;
   try{removeView();return true;}catch{lifecycle.transition();return false;}
  }});
  try{
   if(bindGymSummary!==null){
    const release=bindGymSummary(preference);
    if(typeof release!=='function')throw Error('Gym preference release required');
    e.unbind=release;
    if(!current()){removeBinding();return null;}
   }
   if(!e.mount(host))return null;
   return e.publicView;
  }catch{lifecycle.transition();return null;}
 }
 // Explicit opt-out retires the whole consent/authority generation.
 function retire(){lifecycle.transition();return lifecycle.whenSettled();}
 return Object.freeze({attach,retire});
}
module.exports={createPilotSettingsIntegration};
