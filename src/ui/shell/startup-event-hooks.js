// Do not leave a protected panel visible until the next identity poll.
// A renewal that is already running owns its result. Retire only the old view.
function fsCheckWorkspaceExpiry(){
 if(!verified||session?.expires>Date.now())return;
 if(!identityBox.hidden)showAccountSettings(false);
 if(connecting){
  if(!featureHost.hidden)clearFeatureAccess();
  return;
 }
 invalidateConnection();drawIdentity();
}
setInterval(()=>{fsCheckWorkspaceExpiry();fsPaintIdentityCooldown();if(!document.hidden&&!barHost.hidden&&(barResuming||statusBarAllowed())&&(!barHost.isConnected||!barHost.parentElement?.getClientRects().length))mountStatusBar();if(resourceView?.live())resourceView.tick();else resourceView=null;if(memberCoachView&&!memberCoachView.tick())memberCoachView=null;if(memberLogView?.live())memberLogView.tick();else memberLogView=null;paintStatusBar();if(typeof fsAttackRuntimeShellTick==='function')void fsAttackRuntimeShellTick();tickWarWorkspace();syncChristmasManualOverlay();void pollStatusBar();void pollWarAdvice();void fsPollWarPrepMonitor();if(!document.hidden&&warWorkspaceActive())void fsReadSharedPrep()},1000);
// Offline retires admission even when a pending sync later completes.
// A real return may check a still-valid session, never replay a sync.
window.addEventListener('offline',()=>{
 fsAttackOffline=true;fsAttackSuspendNavigationAccess();
});
window.addEventListener('online',()=>{
 if(!fsAttackOffline)return;
 fsAttackOffline=false;
 if(!document.hidden&&!connecting&&!recognizing&&session?.expires>Date.now()&&verified?.id===identity?.id&&
    !fsSessionWaitUntil()&&!fsTornCooldownUntil()&&fsAttackDeviceChoices(identity.id)?.featureConsent)
  void connect(false,{readOnly:true});
});
window.addEventListener('focus',()=>{syncChristmasManualOverlay();if(memberLogView?.live())memberLogView.refresh()});
document.addEventListener('fs:member-evidence',()=>memberCoachView?.draw());
setInterval(()=>{if(ocReadinessView&&!ocReadinessView.tick())ocReadinessView=null;updatePhaseCountdown();publishFactionActions();tickSeasonalWorkspace();if(!document.hidden&&Date.now()-identityCheckedAt>=300000)void recognize();if(profileOpen&&profileLast&&Date.now()-profileLast>=60000)clearProfile();syncProfile()},30000);
let fsSuspendedView=null,fsWorkspaceRefresh=null;
// A document can become hidden while Torn identity is resolving, or while
// the server rechecks access. Keep a route only across this exact exchange.
function fsBeginWorkspaceRefresh(){
 if(panel.hidden||!session?.token||session.expires<=Date.now()||!verified||verified.id!==identity?.id)return null;
 const owner=accessSignature(verified)+'|'+connectionEpoch;
 if(fsUiOwner!==owner&&!(fsSuspendedView?.owner===owner&&fsSuspendedView.session===session))return null;
 return fsWorkspaceRefresh={owner,marker:fsUiMarker,epoch:connectionEpoch+1,token:session.token,expires:session.expires,context:fsUiWarContext()};
}
function fsRefreshOwnsView(op,view){
 return !!op&&op===fsWorkspaceRefresh&&op.epoch===connectionEpoch&&op.marker===fsUiMarker&&
  view?.owner===op.owner&&view.session?.token===op.token&&view.session.expires===op.expires;
}
function fsFinishWorkspaceRefresh(op,unchanged){
 const view=fsSuspendedView;
 if(!fsRefreshOwnsView(op,view))return false;
 fsWorkspaceRefresh=null;
 if(!unchanged||panel.hidden||fsUiRoute||session?.token!==op.token||session.expires!==op.expires||
    session.expires<=Date.now()||op.context!==fsUiWarContext()||op.owner!==accessSignature(verified)+'|'+(connectionEpoch-1)){
  fsSuspendedView=null;return false;
 }
 view.owner=accessSignature(verified)+'|'+connectionEpoch;
 view.session=session;
 if(document.hidden)return false;
 fsResumeWorkspace();return true;
}
function fsEndWorkspaceRefresh(op){
 if(fsWorkspaceRefresh!==op)return;
 const pending=fsRefreshOwnsView(op,fsSuspendedView);
 fsWorkspaceRefresh=null;
 if(pending){
  fsSuspendedView=null;
  if(!document.hidden&&!panel.hidden&&verified&&!fsUiRoute)renderFeatureAccess();
 }
}
function fsSuspendWorkspace(){
 if(!fsUiRoute&&fsRefreshOwnsView(fsWorkspaceRefresh,fsSuspendedView))return;
 fsSuspendedView=null;
 if(panel.hidden||!fsUiRoute||!session?.token||session.expires<=Date.now()||identity?.id!==verified?.id)return;
 const owner=fsUiOwner;
 if(owner!==accessSignature(verified)+'|'+connectionEpoch&&
    !fsRefreshOwnsView(fsWorkspaceRefresh,{owner,session}))return;
 // Remember only the open surface. Rebuild its contents with current permissions.
 const actions=fsUiOverlay?.getAttribute('aria-label')==='Action Centre';
 fsSuspendedView={owner,session,route:fsUiSnapshot(),stack:fsUiStack.slice(),actions,context:fsUiWarContext()};
}
function fsResumeWorkspace(){
 if(fsRefreshOwnsView(fsWorkspaceRefresh,fsSuspendedView))return;
 const prior=fsSuspendedView;fsSuspendedView=null;
 if(panel.hidden||!verified)return;
 if(prior&&session===prior.session&&fsUiValid()){
  fsUiSyncOwner();
  if(fsUiOwner===prior.owner&&fsUiRouteAllowed(prior.route)){
   fsUiStack=prior.stack.filter(fsUiRouteAllowed);
   renderFeatureAccess(prior.route);
   if(prior.actions&&prior.context===fsUiWarContext()&&fsUiRoute?.key===prior.route.key&&
      !fsUiOverlay&&!document.hidden&&fsUiValid()&&fsUiOwner===prior.owner)fsUiActions();
   return;
  }
 }
 renderFeatureAccess();
}
// Repeated hidden notifications must not overwrite the only route snapshot
// after its DOM was cleared. Likewise, restore and refetch once per return.
let fsWorkspaceHidden=document.hidden;
window.addEventListener('blur',fsChristmasSuspendOverlay);document.addEventListener('visibilitychange',()=>{
 if(fsWorkspaceHidden===document.hidden)return;
 fsWorkspaceHidden=document.hidden;
 if(document.hidden){fsAttackSuspendNavigationAccess();fsApiHistory.flush();void fsCacheStorage.flush();fsChristmasHideOverlay();clearPageCache(false);clearProfile();fsSuspendWorkspace();if(verified&&!identityBox.hidden)showAccountSettings(false);clearFeatureAccess();return}fsCheckWorkspaceExpiry();fsAttackAccountOwner?.restore();fsResumeWorkspace();
 if(!connecting&&Date.now()-identityCheckedAt<300000)fsAttackResumeNavigationAccess();
 paintStatusBar();void pollStatusBar();if(Date.now()-identityCheckedAt>=300000)void recognize();syncProfile();syncChristmasManualOverlay()});
