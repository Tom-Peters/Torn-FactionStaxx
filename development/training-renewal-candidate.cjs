'use strict';
const {prepareServerAdmittedTraining}=require('./server-admitted-training-candidate.cjs');
const {createTrainingPilotRefresh}=require('./training-pilot-refresh.cjs');
// Development-only exact-source candidate. The public installer is unchanged.
function prepareTrainingRenewal({lifecycle,connection}){
 let source=prepareServerAdmittedTraining(lifecycle);
 const replace=(before,after)=>{
  if(source.split(before).length!==2)throw Error('Unexpected Training renewal boundary');
  source=source.replace(before,after);
 };
 // The current shell owns the only Gym planner. Keep the verified preference
 // binding, but do not supply a second mount point to the pilot adapter.
 replace('resolveHost:()=>fsCreateSharedModuleFactories().resolveTrainingHost({platform:{window,document},resolveAnchor:statusBarAnchor}),',
  'resolveHost:()=>null,');
 const runtime=`
${createTrainingPilotRefresh.toString()}
let fsModulePilotRefresh=null,fsModulePilotRefreshView=null;
function fsModulePilotRefreshController(){
 return fsModulePilotRefresh??=createTrainingPilotRefresh({
  readState:()=>({identity,verified,session,connectionEpoch,connectionConsent:!!identity?.id&&consentFor(identity.id),...fsModulePilotConsentState()}),
  isAdmitted:fsModulePilotCoordinatedId,request:(...args)=>v3(...args),
  now:Date.now,setTimer:(fn,delay)=>setTimeout(fn,delay),clearTimer:id=>clearTimeout(id),
  foreground:()=>!document.hidden&&document.hasFocus()
 });
}
function fsModulePilotDropRefreshView(){
 const view=fsModulePilotRefreshView;fsModulePilotRefreshView=null;
 view?.root.remove();
}
function fsModulePilotSyncRefreshView(){
 const visible=!identityBox.hidden&&identityBox.dataset.fsSettingsCategory==='appearance';
 if(!visible||!fsModulePilotRefresh?.available()||fsModulePilotCoordinatedId()!==null){fsModulePilotDropRefreshView();return;}
 if(fsModulePilotRefreshView)return;
 const root=make('section',null,fsDisplaySettings,'fs-module-pilot'),button=make('button','Check Training module availability',root),status=make('p','',root,'sx-caption');
 button.type='button';status.setAttribute?.('role','status');
 const view={root,button,status,auth:session.token,epoch:connectionEpoch};fsModulePilotRefreshView=view;
 button.onclick=async()=>{
  if(fsModulePilotRefreshView!==view||session?.token!==view.auth||connectionEpoch!==view.epoch||!fsModulePilotRefresh?.available())return;
  button.disabled=true;
  try{const ok=await fsModulePilotRefresh.retry();if(fsModulePilotRefreshView===view&&!ok)status.textContent='Training pilot unavailable. Try again in a moment.';}
  finally{if(fsModulePilotRefreshView===view)button.disabled=false;}
 };
}
function fsModulePilotRefreshVerified(payload){
 if(!payload)return;
 const grant=payload.modulePreferencePilot;
 if(payload.modulePreferencePilotHint!==1&&!(grant?.version===1&&grant.enabled===true&&Array.isArray(grant.modules)&&grant.modules.length===1&&grant.modules[0]==='training.gym-summary')&&!fsModulePilotRefresh)return;
 try{void fsModulePilotRefreshController().verified(payload).then(()=>fsModulePilotSyncRefreshView()).catch(()=>fsModulePilotTransportTransition());fsModulePilotSyncRefreshView();}
 catch{fsModulePilotTransportTransition();}
}
`;
 replace('let fsModulePilotTransportOwner=null,fsModulePilotTransportListeners=false;', 'let fsModulePilotTransportOwner=null,fsModulePilotTransportListeners=false;'+runtime);
 replace('function fsSyncCoordinatedPilotSettings(){','function fsSyncCoordinatedPilotSettings(){\n fsModulePilotRefresh?.changed();fsModulePilotSyncRefreshView();');
 replace('function fsModulePilotTransportTransition(){','function fsModulePilotTransportTransition(){\n fsModulePilotRefresh?.transition();fsModulePilotDropRefreshView();');
 replace('if(fsModulePilotCoordinatedView)fsSyncCoordinatedPilotSettings();}catch{revoke();}', 'fsModulePilotRefresh?.changed();if(fsModulePilotCoordinatedView||fsModulePilotRefreshView)fsSyncCoordinatedPilotSettings();}catch{revoke();}');
 replace("add(window,'focus',check);","add(window,'focus',check);add(window,'blur',check);");
 replace('const owner=fsModulePilotTransportOwner,ticket=owner.lifecycle.beginDispatch(route,method,auth);\n  return ticket?{owner,ticket}:null;','const owner=fsModulePilotTransportOwner,started=Date.now(),ticket=owner.lifecycle.beginDispatch(route,method,auth);\n  return ticket?{owner,ticket,started}:null;');
 replace('try{handle.owner.lifecycle.completeDispatch(handle.ticket,data);fsSyncCoordinatedPilotSettings();}catch{fsModulePilotTransportTransition();}',
 'try{if(handle.owner.lifecycle.completeDispatch(handle.ticket,data))fsModulePilotRefreshController().granted(handle.started);else if(fsModulePilotCoordinatedId()===null)fsModulePilotRefresh?.lost();fsSyncCoordinatedPilotSettings();}catch{fsModulePilotTransportTransition();}');
 replace('try{handle.owner.lifecycle.failDispatch(handle.ticket);fsSyncCoordinatedPilotSettings();}catch{fsModulePilotTransportTransition();}',
 'try{handle.owner.lifecycle.failDispatch(handle.ticket);if(fsModulePilotCoordinatedId()===null)fsModulePilotRefresh?.lost();fsSyncCoordinatedPilotSettings();}catch{fsModulePilotTransportTransition();}');
 replace('if(fsModulePilotCoordinatedId()===null){\n  fsModulePilotClearCoordinatedConsent();fsModulePilotCoordinatedBinding=null;\n  fsModulePilotDropCoordinatedView(false);','if(fsModulePilotCoordinatedId()===null){\n  fsModulePilotClearCoordinatedConsent();fsModulePilotCoordinatedBinding=null;\n  fsModulePilotRefresh?.lost();fsModulePilotDropCoordinatedView(false);');
 const original='finally{\n  connecting=false;\n  if(handoff)fsEndWorkspaceRefresh(handoff);\n  drawIdentity();\n }';
 if(connection.split(original).length!==2||connection.split('void refreshDevelopmentAlerts();').length!==2||connection.split('let d,syncedGym=false;const old=readSession(sessionCache);').length!==2)throw Error('Unexpected verified connection boundary');
 // Never replay the stored resume snapshot. Only the successful current
 // connect attempt can hand its just-installed verified payload to the hint.
 const connectionSource=connection.replace('connecting=true;drawIdentity();','let pilotVerified=null;connecting=true;drawIdentity();')
  .replace('void refreshDevelopmentAlerts();','void refreshDevelopmentAlerts();pilotVerified=d;')
  .replace(original,original.replace('drawIdentity();','drawIdentity();if(live()&&pilotVerified===verified)fsModulePilotRefreshVerified(pilotVerified);'));
 return {lifecycle:source,connection:connectionSource};
}
module.exports={prepareTrainingRenewal};
