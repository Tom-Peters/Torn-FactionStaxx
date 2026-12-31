function paintStatusBar(){
 const prior=fsGymPaintScope;fsGymPaintScope={};
 try{fsPaintStatusBarFrame();}finally{fsGymPaintScope=prior;}
}
function fsPaintStatusBarFrame(){
 fsSyncNativeGymToolbar();fsGymObserveTraining(Date.now());fsNotifySharedGymSummary();
 fsPaintNotificationBell();
 if(barResuming&&barEnabled()){fsLocalTopBarClear();fsPaintStatusResume(Date.now());return}
 if(fsLocalTopBarPaint())return;
 fsLocalTopBarClear();
 if(!statusBarAllowed()||!barEnabled()){if(!barHost.hidden)hideBar();return}
 if(barHost.hidden||document.hidden)return;
 syncChristmasFestive();
 if(fsPersonalCalendarCanRead())void fsRefreshPersonalCalendar();
 const now=Date.now(),phase=verified?.war?.phase||'unknown',reset=tctResetAt(now);
 const mode=warMode(verified?.war,now),eventMode=fsChristmasDisplayMode(now),otherEvent=fsOtherActiveEvent(now);fsStatusLayoutPhase(mode,eventMode==='event'||otherEvent?'event':phase);fsSyncStatusShortcuts();if(['preparing','stacking','war'].includes(mode)){paintWarBar(mode,now);fsPaintCommandTelemetry(now);fsRememberStatusLayout(now);return}
 restoreNormalBar();
 // Restore ordinary labels after leaving event time without a war transition.
 setWarBarCell('objectives','Objectives',barValues.objectives.textContent);
 barText.textContent=fsHeaderOperatingMode(mode);barText.style.color=mode==='normal'?'#4ade80':phaseColor(phase);
 const next=verified?.war?.tomorrow?.at===reset?verified.war.tomorrow:verified?.war?.next?.at===reset?verified.war.next:barObjectives?.tomorrow?.at===reset?barObjectives.tomorrow:null;
 barPlan.textContent=next?(phaseName(next.phase)===phaseName(phase)?'':'Tomorrow: '+phaseName(next.phase)):'Tomorrow: awaiting plan';
 barPlan.style.color=next?phaseColor(next.phase):'#94a3b8';
 const data=verified.permissions.includes('personal')&&resourceCache?.player===identity.id&&now-resourceCache.at<180000?resourceCache:null;
 const liveDrug=verified.permissions.includes('personal')?fsCurrentDrug(now):null;
 const ready=liveDrug||(verified.permissions.includes('personal')?fsReadHeaderDrug(now):null);
 fsPaintHeaderDrug(ready,now,!liveDrug);
 const progress=verified.permissions.includes('objectives')?statusObjectiveSummary(barObjectives,now):null;
 const hidePausedObjectives=!verified.permissions.includes('objectives')||(['training','peace'].includes(phase)&&progress?.text==='Paused');
 barValues.objectives.parentElement.hidden=hidePausedObjectives;barData.classList.toggle('fs-no-objectives',hidePausedObjectives);
 barValues.objectives.textContent=progress&&now-barObjectiveObservedAt>=120000?'~'+progress.text:progress?.text||'\u2014';barValues.objectives.style.color=progress?.remaining===0?'#4ade80':'#38bdf8';
 setWarBarCell('reset','Daily reset','',true);
 if(eventMode==='event'||otherEvent){barTrainCell.hidden=true;barData.classList.remove('fs-has-trains');}else fsPaintGymTrains(now,phase);
 const comp=allowedFeature('competitions')?competitionBarSummary(barCompetition,now):null;
 barCompCell.hidden=!comp;barData.classList.toggle('fs-has-comp',!!comp);
 if(comp){barValues.competition.textContent=comp.text;barValues.competition.style.color=comp.color;barCompCell.title=comp.title;barCompCell.setAttribute('aria-label',comp.title+'; open competitions');}
 else{barValues.competition.textContent='--';barCompCell.title='';}
 barHint.dataset.kind='routine';barHint.removeAttribute('title');barHint.textContent=['war','preparation'].includes(phase)?barOrderText||'Review war instructions':progress?.remaining===0?'Daily targets reached':Number.isFinite(progress?.remaining)?progress.remaining+' daily targets remaining':'Faction objectives awaiting evidence';
 if(hidePausedObjectives)barHint.textContent='';
 if(memberPref('alerts')&&!['war','preparation'].includes(phase)){const alert=memberAlertText(barObjectives,data,now);if(alert){barHint.dataset.kind='alert';barHint.textContent=alert;}}
 if(eventMode==='event'){
  barHint.dataset.kind='event';const context=fsSeasonalContext(now),p=fsChristmasStatusProgress(now);
  barText.textContent='Seasonal';barText.style.color=phaseColor('event');
  barPlan.textContent='Christmas Town | '+fsChristmasIndividualTiming(context);barPlan.style.color='#fbbf24';
  setWarBarCell('objectives','Christmas rewards',p.done+'/8');
  barValues.objectives.style.color=p.complete?'#4ade80':'#fbbf24';barData.classList.remove('fs-no-objectives');
  barHint.textContent=(p.complete?'Daily rewards recorded | ':'Next: ')+p.next;
 }else if(fsChristmasNativeMapContext().map){
  // Live local tools do not modify the faction plan or objective values.
  barText.textContent='Christmas Town';barText.style.color=phaseColor('event');
 }else if(otherEvent){
  barHint.dataset.kind='event';barText.textContent='Seasonal';barText.style.color=phaseColor('event');
  barPlan.textContent=otherEvent.name+' | '+fsPersonalEventTiming(otherEvent,now);barPlan.style.color='#fbbf24';
  setWarBarCell('objectives','Daily objectives','Paused');barValues.objectives.style.color='#a7f3d0';barData.classList.remove('fs-no-objectives');barHint.textContent='Normal training targets paused. Check your event details in Torn.';
 }else if(eventMode==='preview'){
  const context=fsSeasonalContext(now);
  const timing=fsChristmasPersonalCountdown(context),detail='Christmas Town | '+timing+(barHint.textContent?' | '+barHint.textContent:'');
  const wasAlert=barHint.dataset.kind==='alert';barHint.dataset.kind='event';barHint.title=detail;barHint.textContent=fsHeaderDisplayPrefs().mode==='compact'?'Xmas: '+timing.split(' | ')[0].replace('to estimated personal opening','~ opening')+(barHint.textContent&&wasAlert?' | '+barHint.textContent:''):detail;
 }
 fsPaintCommandTelemetry(now);fsRememberStatusLayout(now);
}
async function pollStatusBar(){
 if(barHost.hidden||document.hidden||!statusBarAllowed())return;
 // A matched war owns this refresh window. Keep the local Gym calculator
 // and shared energy/cooldown readings, without enqueueing Gym requests.
 if(!warWorkspaceActive()){
  const at=Date.now();
  void fsRefreshGymReading(at);void fsRefreshGymStats(at);void fsRefreshGymPerks(at);
 }
 if(typeof fsRecoverHeaderDrug==='function')void fsRecoverHeaderDrug(Date.now());
 if(barPolling)return;
 const now=Date.now(),needResources=verified.permissions.includes('personal')&&now-barFetchAt>=60000,needGoals=!warWorkspaceActive()&&verified.permissions.includes('objectives')&&(now-barObjectiveAt>=120000||barObjectives&&barObjectives.day!==Math.floor(now/86400000)*86400000);
 const canComp=allowedFeature('competitions'),needComp=canComp&&now-barCompetitionAt>=300000;
 if(!canComp){barCompetition=null;barCompetitionAt=0;}
 if(!needResources&&!needGoals&&!needComp)return;
 const id=identity.id,auth=session.token,epoch=connectionEpoch;
 const fresh=()=>statusBarAllowed()&&identity?.id===id&&session?.token===auth&&epoch===connectionEpoch;
 barPolling=true;
 if(needResources)barFetchAt=now;if(needGoals)barObjectiveAt=now;if(needComp)barCompetitionAt=now;
 try{
  const [resources,goals,comp]=await Promise.allSettled([needResources?readLiveResources(id):null,needGoals?v3('objectives?period=today','GET',auth):null,needComp?v3('competition-home','GET',auth):null]);
  if(!fresh())return;
  if(needGoals){if(goals.status==='fulfilled'){barObjectives=goals.value;barObjectiveObservedAt=Date.now();}else if(now-barObjectiveObservedAt>=300000)barObjectives=null;}
  if(needComp&&barCompetitionAt===now&&comp.status==='fulfilled'&&allowedFeature('competitions'))barCompetition={...comp.value,receivedAt:Date.now()};
  if(needResources&&resources.status==='rejected'&&resourceCache?.player===id&&Date.now()-resourceCache.at>=180000)resourceCache=null;
  paintStatusBar();
 }finally{barPolling=false}
}

// Presentation only: existing native bars or owner-scoped resource cache, never a new request.
function fsCommandEnergyView(native,cached){
 const valid=b=>Number.isSafeInteger(b?.current)&&b.current>=0&&Number.isSafeInteger(b?.maximum)&&b.maximum>0;
 const b=valid(native)?native:valid(cached)?cached:null;
 return {current:b?.current??null,attacks:b?Math.floor(b.current/25):null,text:b?b.current+'/'+b.maximum:'\u2014',tone:b?(b.current<25?'danger':'good'):'unknown',source:b===null?'Unavailable':b===native?'Visible Torn energy':'Recent Torn reading'};
}
function fsNextAttackWait(sample,native,now){
 const e=sample?.energy,r=sample?.energyRegen,at=sample?.energyAt??sample?.at;
 if(!Number.isSafeInteger(e?.current)||e.current<0||e.current>=25||!Number.isSafeInteger(e.maximum)||e.maximum<25||
    native&&(native.current!==e.current||native.maximum!==e.maximum)||!Number.isFinite(at)||now<at||now-at>=180000||
    !Number.isSafeInteger(r?.increment)||r.increment<1||!Number.isSafeInteger(r.interval)||r.interval<60||
    !Number.isFinite(r.ticktime)||r.ticktime<0||r.ticktime>r.interval)return null;
 const seconds=Math.ceil(r.ticktime+(Math.ceil((25-e.current)/r.increment)-1)*r.interval-(now-at)/1000);
 return seconds>0&&seconds<86400?seconds:null;
}
function fsPaintCommandTelemetry(now){
 fsHeaderStyleSelect.value=fsHeaderStyleChoice(fsPageHeaderPrefs(fsHeaderDisplayPrefs(),identity?.id));fsHeaderStyleSelect.disabled=!statusBarAllowed()||barResuming;barHost.dataset.currentGym=String(location.pathname==='/gym.php');
 const personal=statusBarAllowed()&&!barResuming&&verified.permissions.includes('personal');
 const chain=statusBarAllowed()&&!barResuming&&verified.permissions.includes('war');
 const drug=barValues.drug.parentElement;
 drug.hidden=!personal;
 drug.querySelector('.fs-top-label').textContent='Drug';
 if(barValues.drug.textContent==='Unknown')barValues.drug.textContent='\u2014';
 if(!personal){barValues.drug.textContent='\u2014';barValues.drug.title='Unavailable';}
 fsPersonalEnergyCell.hidden=!personal;
 const early=personal&&typeof fsDrugRead!=='undefined'&&fsDrugOwned(fsDrugRead)?fsDrugRead.bars:null;
 const cache=early&&early.at<=now&&now-early.at<180000?early:personal?freshWarResources(now):null;
 // Only an actual current sidebar observation can qualify as combat evidence.
 const ticket=personal&&!document.hidden&&typeof fsAttackCaptureNativeEvidence==='function'?fsAttackCaptureNativeEvidence():null;
 const native=personal?fsReadNativeEnergy(document):null;
 if(ticket&&native)fsAttackRecordNativeEvidence('energy',ticket,{at:Date.now(),source:'native-energy',value:native});
 const energy=fsCommandEnergyView(native,cache?.at<=now?cache.energy:null);
 // Repaint on early resource delivery too, using exactly the same energy sample.
 if(barHost.dataset.layoutPhase==='stacking')fsPaintStackEnergy(energy.current,now);
 else fsStackJump.hidden=true;
 fsPersonalEnergyValue.textContent=energy.text;
 fsPersonalEnergyValue.dataset.tone=energy.tone;
 const hits=energy.attacks;
 fsPersonalEnergyCell.dataset.stacked=String(hits>=40);
 const wait=hits===0?fsNextAttackWait(cache,native,now):null;
 const eta=wait===null?'':wait<60?wait+'s':Math.ceil(wait/60)+'m';
 fsEnergyAttacks.hidden=hits===null;
 fsEnergyAttacks.dataset.wait=String(!!eta);
 fsEnergyAttacks.textContent=hits===null?'':eta||'\u2694\ufe0e'+hits;
 const detail=hits===null?'':' \xb7 '+hits+' attack'+(hits===1?'':'s')+' at 25 energy each'+(eta?' - next attack in about '+eta:'');
 fsPersonalEnergyCell.title=energy.source+detail;
 fsPersonalEnergyCell.setAttribute('aria-label','Personal energy '+energy.text+'; '+energy.source+detail);
 fsChainCell.hidden=!chain;
 fsChainCell.disabled=!chain||warMode(verified.war)!=='war';
 if(chain)fsPaintChainClock(now);else{delete barHost.dataset.chainWarning;delete barHost.dataset.chainState;}
 fsSyncCompactHeaderStickiness();
}
