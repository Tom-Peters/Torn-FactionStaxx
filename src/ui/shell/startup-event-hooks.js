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
window.addEventListener('focus',()=>{syncChristmasManualOverlay();if(memberLogView?.live())memberLogView.refresh()});
document.addEventListener('fs:member-evidence',()=>memberCoachView?.draw());
setInterval(()=>{if(ocReadinessView&&!ocReadinessView.tick())ocReadinessView=null;updatePhaseCountdown();publishFactionActions();tickSeasonalWorkspace();if(!document.hidden&&Date.now()-identityCheckedAt>=300000)void recognize();if(profileOpen&&profileLast&&Date.now()-profileLast>=60000)clearProfile();syncProfile()},30000);
let fsSuspendedView=null;
function fsSuspendWorkspace(){
 fsSuspendedView=null;
 if(panel.hidden||!fsUiRoute||!session?.token||session.expires<=Date.now()||identity?.id!==verified?.id)return;
 const owner=accessSignature(verified)+'|'+connectionEpoch;
 if(owner!==fsUiOwner)return;
 fsSuspendedView={owner,session,route:fsUiSnapshot(),stack:fsUiStack.slice()};
}
function fsResumeWorkspace(){
 const prior=fsSuspendedView;fsSuspendedView=null;
 if(panel.hidden||!verified)return;
 if(prior&&session===prior.session&&fsUiValid()){
  fsUiSyncOwner();
  if(fsUiOwner===prior.owner&&fsUiRouteAllowed(prior.route)){
   fsUiStack=prior.stack.filter(fsUiRouteAllowed);
   renderFeatureAccess(prior.route);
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
 if(document.hidden){fsApiHistory.flush();void fsCacheStorage.flush();fsChristmasHideOverlay();clearPageCache(false);clearProfile();fsSuspendWorkspace();if(verified&&!identityBox.hidden)showAccountSettings(false);clearFeatureAccess();return}fsCheckWorkspaceExpiry();fsResumeWorkspace();paintStatusBar();void pollStatusBar();if(Date.now()-identityCheckedAt>=300000)void recognize();syncProfile();syncChristmasManualOverlay()});
