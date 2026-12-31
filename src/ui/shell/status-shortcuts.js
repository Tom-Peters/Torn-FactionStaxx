const fsCombatControls=make('div',null,barHost,'fs-combat-controls');
const fsNativeToggle=button('War List',null,()=>fsSetCombatToggle('native'),'fs-war-list-switch');
fsNativeToggle.setAttribute('aria-pressed','false');fsNativeToggle.title='Toggle enhanced war list';
const fsFFToggle=button('FFS',fsCombatControls,()=>fsSetCombatToggle('ff'));
fsFFToggle.setAttribute('aria-pressed','false');
// Keep the existing energy tile's route and permission checks.
const fsStackJump=button('Stack \u2014',fsCombatControls,()=>{
 if(!barResuming&&statusBarAllowed()&&warMode(verified?.war)==='stacking')barValues.objectives.parentElement.click();
},'fs-stack-jump');
fsStackJump.hidden=true;
const fsTravelJump=button('Travel',fsCombatControls,()=>{if(fsCombatAllowed()&&warWorkspaceActive())location.href='https://www.torn.com/travelagency.php';});
fsTravelJump.classList.add('fs-travel-jump');fsTravelJump.hidden=true;fsTravelJump.title='Open Torn travel agency';fsTravelJump.setAttribute('aria-label','Open Torn travel agency');
const fsFactionPath='https://www.torn.com/factions.php?step=your&type=1';
 const fsMedicalJump=button('Meds',fsCombatControls,()=>{location.href=fsFactionPath+'#/tab=armoury&start=0&sub=medical';});
 fsMedicalJump.classList.add('fs-medical-jump');fsMedicalJump.title='Faction medical armoury';fsMedicalJump.setAttribute('aria-label','Faction medical items');
 const fsWarJump=button('War',fsCombatControls,()=>{
  if(!fsCombatAllowed()||!warWorkspaceActive())return;
  const target=fsFactionPath+'#/war';
  if(location.href===target){fsSyncCombat();fsQueueLiveTacticalRefresh();}else location.href=target;
 });
 fsWarJump.classList.add('fs-war-jump');fsWarJump.title='Open faction war list';fsWarJump.setAttribute('aria-label','Open faction war list');
const fsTrainingJumps=[
 ['Faction drugs',fsFactionPath+'#/tab=armoury&start=0&sub=drugs'],
 ['Fly','https://www.torn.com/travelagency.php'],
 ['Gym','https://www.torn.com/gym.php'],
 ['Crimes','https://www.torn.com/loader.php?sid=crimes']
].map(([label,url])=>{const b=button(label,fsCombatControls,()=>{if(label==='Fly'&&(b.hidden||!fsCombatAllowed()||warWorkspaceActive()))return;location.href=url;});b.classList.add('fs-training-jump');if(label==='Faction drugs')b.classList.add('fs-drugs-jump');if(label==='Gym')b.classList.add('fs-gym-jump');b.hidden=true;return b;});
const fsChristmasJump=button('Christmas',fsCombatControls,()=>fsOpenChristmasStatus());fsChristmasJump.hidden=true;fsChristmasJump.setAttribute('aria-label','Open Christmas Town event workspace');fsChristmasJump.style.borderColor='#477e70';
fsCombatControls.hidden=true;
// Dedicated lower row: move the original live chain button, retaining its telemetry and click guard.
const fsCommandHost=make('div',null,barHost,'fs-command-strip');
fsCommandHost.setAttribute('role','group');fsCommandHost.setAttribute('aria-label','Tactical command strip');
fsCommandHost.append(fsChainCell);
const fsAttackCommandHost=make('div',null,fsCommandHost,'fs-command-actions');
// Move the existing cooldown control (no independent data or action owner).
if(typeof barValues!=='undefined'&&typeof fsPersonalEnergyCell!=='undefined'){
 const drug=barValues.drug.parentElement;drug.classList.add('fs-command-drug');fsCommandHost.append(drug,fsPersonalEnergyCell);
}
// Only Settings and a verified access refresh may act in the fallback row.
const fsAttackCommandFallback=make('div',null,fsAttackCommandHost,'fs-aa-group fs-command-fallback');
fsAttackCommandFallback.hidden=true;
const fsAttackFallbackNext=button('Attack Next',fsAttackCommandFallback,event=>{
 if(event?.isTrusted===true&&!fsAttackFallbackNext.disabled&&fsAttackCommandFallback.getClientRects().length)
  void fsAttackRefreshCommand();
},'fs-aa-next');
fsAttackFallbackNext.disabled=true;
fsAttackFallbackNext.title='Attack Assistant is not ready. Open Settings to check access and preferences.';
const fsAttackFallbackSettings=button('Settings',fsAttackCommandFallback,()=>{if(fsAttackCommandFallbackAllowed())fsAttackOpenCombatSettings();});
fsAttackFallbackSettings.title='Open Attack Assistant settings';
function fsArrivalLabel(){
 const hint=typeof fsArrivalName!=='undefined'&&fsArrivalName;
 return hint&&(!verified||verified.war?.warId===hint.war&&verified.war.opponentId===hint.opponent&&
   verified.war.startAt===hint.start)&&fsAttackHeaderRoute()===hint.route&&Date.now()>=hint.at&&Date.now()-hint.at<30000?
  hint.name+' \u00b7 Checking':'Loading targets';
}
function fsShowArrival(){
 fsAttackCommandFallback.hidden=false;
 fsAttackFallbackNext.disabled=true;
 fsAttackFallbackNext.textContent=fsArrivalLabel();
 fsAttackFallbackNext.title='Checking access and availability';
}
function fsAttackCommandFallbackAllowed(){
 return !barResuming&&statusBarAllowed()&&barEnabled()&&['personal','status_bar','war'].every(k=>verified?.permissions?.includes(k))&&(fsAttackGrantMatches(verified?.attackAssistantPilot,verified?.id)||verified?.attackAssistantPilotHint===1);
}
// The focused outside bar may renew its own expiring access. Carry only
// the account and page scope across expiry, never a target or a tap.
let fsAttackBarSeen=null,fsAttackBarUse=null,fsAttackBarChecking=false,fsAttackBarRetryAt=0;
function fsAttackBarContext(){
 if(document.hidden||fsAttackOffline||connecting||recognizing||barHost.hidden||!barHost.isConnected||
    !fsAttackCommandFallbackAllowed()||fsAttackAdvertisedSettings()||!fsAttackResumeChecked||
    !fsAttackGrantMatches(verified?.attackAssistantPilot,identity?.id)||!consentFor(identity.id)||
    verified.id!==identity.id||session?.id!==identity.id||!(session.expires>Date.now()))return null;
 const own=fsAttackAccountSnapshot(),page=fsAttackReadPageToken();
 if(!page||!own.available||!own.featureConsent||!own.attackDeveloperOptIn||own.actorId!==identity.id)return null;
 return {id:identity.id,page,epoch:connectionEpoch,consent:own.consentEpoch,generation:fsAttackResumeGeneration};
}
function fsAttackBarMatches(a,b){
 return !!a&&!!b&&a.id===b.id&&a.page===b.page&&a.epoch===b.epoch&&a.consent===b.consent&&a.generation===b.generation;
}
fsAttackCommandHost.addEventListener?.('click',e=>{
 if(!e.isTrusted||!e.target.closest('.fs-aa-next,.fs-aa-targets,.fs-aa-enemies,.fs-aa-enemy,.fs-aa-enemy-rank')||
    !fsAttackCommandHost.querySelector('.fs-aa-bar:not([hidden]) .fs-aa-targets:not([hidden]),.fs-aa-bar:is([data-war=active],[data-war=preview]):not([hidden]) .fs-aa-next:not([hidden])'))return;
 const ctx=fsAttackBarContext(),state=fsAttackTransportOwner()?.guardedState();
 if(ctx&&state?.pilotPlayerId===ctx.id&&Number.isSafeInteger(state.authorizationAt)){
  fsAttackBarSeen=ctx;fsAttackBarUse={ctx,at:state.authorizationAt};
 }
},true);
async function fsAttackRefreshCommand(){
 const ctx=fsAttackBarContext(),now=Date.now(),transport=fsAttackTransportOwner();
 if(!fsAttackBarMatches(ctx,fsAttackBarSeen)||!transport||fsAttackBarChecking||now<fsAttackBarRetryAt||fsSessionWaitUntil()||fsTornCooldownUntil()||
    transport.approvedPlayer()!==null)return;
 fsAttackBarChecking=true;fsAttackBarUse=null;fsAttackBarRetryAt=now+10000;
 const before=verified,token=session.token;
 const current=()=>fsAttackBarMatches(ctx,fsAttackBarContext())&&verified===before&&session.token===token;
 try{
  fsAttackFallbackNext.disabled=true;fsAttackFallbackNext.textContent='Verifying';
  if(await transport.whenSettled()!==true||!current()||transport.approvedPlayer()!==null)return;
  const me=await v3Request('me','GET',token,null,current);
  if(!current())return;
  if(!fsAttackConfirmPhase(me,ctx.id)){fsAttackBarSeen=null;return;}
  const owner=fsAttackRuntimeOwner();
  if(await owner?.load('preferences')&&current())await owner.tick();
 }catch(e){
  if([401,403].includes(e?.status)&&current())fsAttackBarSeen=null;
 }finally{fsAttackBarChecking=false;}
}
// Run on the existing admission expiry notification, with the normal
// status tick as a fallback. Consume the scope once before any async work.
function fsAttackRenewCommand(){
 const use=fsAttackBarUse;
 if(!use)return;
 const now=Date.now(),ctx=fsAttackBarContext(),owner=fsAttackTransportOwner();
 const active=owner?.approvedPlayer();
 if(!fsAttackBarMatches(ctx,use.ctx)||now<use.at||now-use.at>=70000||
    (active!=null&&owner.guardedState().authorizationAt!==use.at))fsAttackBarUse=null;
 else if(now-use.at>=60000&&active===null){
  fsAttackBarUse=null;
  if(!use.passive||document.hasFocus?.()===true&&fsAttackReadFFState()?.consent)void fsAttackRefreshCommand();
 }
}
function fsSyncStatusShortcuts(){
 fsAttackCommandFallback.hidden=!fsAttackCommandFallbackAllowed();
 if(!fsAttackCommandFallback.hidden){
  let label='Check access',retry=false;
  try{
   const own=fsAttackAccountSnapshot();
   if(fsAttackPendingGrant(verified))label='Verifying';
   else if(own?.available&&own.actorId===verified.id)label=!own.featureConsent?'Allow access':!own.attackDeveloperOptIn?'Assistant off':'Refresh access';
   if(label==='Refresh access'){
    const now=Date.now(),ctx=fsAttackBarContext();
    const owner=fsAttackTransportOwner(),active=owner?.approvedPlayer();
    if(ctx&&active===ctx.id){
     fsAttackBarSeen=ctx;
     const at=owner.guardedState().authorizationAt;
     if(fsAttackBarUse?.passive)fsAttackBarUse=null;
     if(Number.isSafeInteger(at)&&document.hasFocus?.()===true&&
        fsAttackCommandHost.querySelector('.fs-aa-bar:not([hidden]) .fs-aa-targets:not([hidden]),.fs-aa-bar:is([data-war=active],[data-war=preview]):not([hidden]) .fs-aa-next:not([hidden])')?.getClientRects().length&&
        fsAttackReadFFState()?.consent)fsAttackBarUse={ctx,at,passive:true};
    }
    if(active===null)fsAttackRenewCommand();
    if(fsAttackBarChecking)label='Verifying';
    else if(active!=null){
     const prefs=fsAttackRuntimeInstance?.diagnosticSnapshot()?.sources?.preferences;
     label=!prefs||['loading','not-loaded'].includes(prefs.status)?'Loading targets':prefs.status==='ready'?'Check settings':'Settings unavailable';
    }
    else if(!fsAttackBarMatches(ctx,fsAttackBarSeen))label='Check access';
    else if(now<fsAttackBarRetryAt)label='Retry '+Math.ceil((fsAttackBarRetryAt-now)/1000)+'s';
    else retry=!!ctx&&!!owner&&!fsSessionWaitUntil()&&!fsTornCooldownUntil();
   }
   // A pending restoration is read-only. Keep real access failures actionable.
   if(['Check access','Check settings'].includes(label)&&!fsAttackOffline&&
      (!fsAttackResumeChecked||fsAttackResumePending===fsAttackResumeGeneration))label='Loading targets';
  }catch{}
  const checking=label==='Loading targets';
  if(checking)label=fsArrivalLabel();
  fsAttackFallbackNext.disabled=!retry;
  if(fsAttackFallbackNext.textContent!==label)fsAttackFallbackNext.textContent=label;
  fsAttackFallbackNext.title=retry?'Verify access and reload Attack Assistant':checking?label:label+' - open Settings to check Attack Assistant';
 }
 if(barResuming)return;
 const allowed=fsCombatAllowed(),war=allowed&&warWorkspaceActive(),event=allowed&&!war?fsChristmasDisplayMode():null,other=allowed&&!war?fsOtherActiveEvent():null,training=allowed&&!war&&event!=='event'&&!other&&['training','peace','recovery'].includes(verified?.war?.phase);
 fsCombatControls.hidden=!allowed;
 fsTravelJump.hidden=fsMedicalJump.hidden=fsWarJump.hidden=!war;
 // FFScouter consent and preferences remain accessible through Settings and Home.
 fsFFToggle.hidden=true;
 for(const b of fsTrainingJumps)b.hidden=!training;
 fsChristmasJump.hidden=!event;
}
