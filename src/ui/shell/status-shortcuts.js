const fsCombatControls=make('div',null,barHost,'fs-combat-controls');
const fsNativeToggle=button('War List',fsCombatControls,()=>fsSetCombatToggle('native'));
fsNativeToggle.setAttribute('aria-pressed','false');fsNativeToggle.title='Toggle enhanced war list';
const fsFFToggle=button('FFS',fsCombatControls,()=>fsSetCombatToggle('ff'));
fsFFToggle.setAttribute('aria-pressed','false');
const fsTravelJump=button('Travel',fsCombatControls,()=>{if(fsCombatAllowed()&&warWorkspaceActive())location.href='https://www.torn.com/travelagency.php';});
fsTravelJump.classList.add('fs-travel-jump');fsTravelJump.hidden=true;fsTravelJump.title='Open Torn travel agency';fsTravelJump.setAttribute('aria-label','Open Torn travel agency');
const fsFactionPath='https://www.torn.com/factions.php?step=your&type=1';
 const fsMedicalJump=button('Meds',fsCombatControls,()=>{location.href=fsFactionPath+'#/tab=armoury&start=0&sub=medical';});
 fsMedicalJump.classList.add('fs-medical-jump');fsMedicalJump.title='Faction medical armoury';fsMedicalJump.setAttribute('aria-label','Faction medical items');
 const fsWarJump=button('War',fsCombatControls,()=>{
  if(!fsCombatAllowed()||!warWorkspaceActive())return;
  // Explicit War navigation opens the enhanced list, even after its toggle was disabled.
  try{localStorage.setItem('fs-combat-'+identity.id+'-native','1');}catch{}
  const target=fsFactionPath+'#/war';
  if(location.href===target){fsSyncCombat();fsQueueLiveTacticalRefresh();}else location.href=target;
 });
 fsWarJump.classList.add('fs-war-jump');fsWarJump.title='Open enhanced faction war list';fsWarJump.setAttribute('aria-label','Open enhanced faction war list');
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
// Keep a compact, non-actionable setup row visible while the admitted runtime is unavailable.
const fsAttackCommandFallback=make('div',null,fsAttackCommandHost,'fs-aa-group fs-command-fallback');
fsAttackCommandFallback.hidden=true;
const fsAttackFallbackNext=button('Attack Next',fsAttackCommandFallback,()=>{},'fs-aa-next');
const fsAttackFallbackSave=button('Save Chain',fsAttackCommandFallback,()=>{},'fs-aa-save');
for(const b of [fsAttackFallbackNext,fsAttackFallbackSave]){b.disabled=true;b.title='Attack Assistant is not ready. Open Settings to check access and preferences.';}
const fsAttackFallbackSettings=button('Settings',fsAttackCommandFallback,()=>{if(fsAttackCommandFallbackAllowed())fsAttackOpenCombatSettings();});
fsAttackFallbackSettings.title='Open Attack Assistant settings';
function fsAttackCommandFallbackAllowed(){
 return !barResuming&&statusBarAllowed()&&barEnabled()&&['personal','status_bar','war'].every(k=>verified?.permissions?.includes(k))&&(fsAttackGrantMatches(verified?.attackAssistantPilot,verified?.id)||verified?.attackAssistantPilotHint===1);
}
function fsSyncStatusShortcuts(){
 fsAttackCommandFallback.hidden=!fsAttackCommandFallbackAllowed();
 if(!fsAttackCommandFallback.hidden){
  let label='Check access';
  try{
   const own=fsAttackAccountSnapshot();
   if(fsAttackPendingGrant(verified))label='Verifying';
   else if(own?.available&&own.actorId===verified.id)label=!own.featureConsent?'Allow access':!own.attackDeveloperOptIn?'Assistant off':'Not ready';
  }catch{}
  if(fsAttackFallbackNext.textContent!==label)fsAttackFallbackNext.textContent=label;
  fsAttackFallbackNext.title=label+' - open Settings to check Attack Assistant';
 }
 if(barResuming)return;
 const allowed=fsCombatAllowed(),war=allowed&&warWorkspaceActive(),event=allowed&&!war?fsChristmasDisplayMode():null,other=allowed&&!war?fsOtherActiveEvent():null,training=allowed&&!war&&event!=='event'&&!other&&['training','peace','recovery'].includes(verified?.war?.phase);
 fsCombatControls.hidden=!allowed;
 fsNativeToggle.hidden=fsTravelJump.hidden=fsMedicalJump.hidden=fsWarJump.hidden=!war;
 // FFScouter consent and preferences remain accessible through Settings and Home.
 fsFFToggle.hidden=true;
 for(const b of fsTrainingJumps)b.hidden=!training;
 fsChristmasJump.hidden=!event;
}
