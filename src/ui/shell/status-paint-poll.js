function paintStatusBar(){
 fsNotifySharedGymSummary();
 fsPaintNotificationBell();
 if(barResuming&&barEnabled()){fsPaintStatusResume(Date.now());return}
 if(!statusBarAllowed()||!barEnabled()){if(!barHost.hidden)hideBar();return}
 if(barHost.hidden||document.hidden)return;
 syncChristmasFestive();
 if(fsPersonalCalendarCanRead())void fsRefreshPersonalCalendar();
 const now=Date.now(),phase=verified?.war?.phase||'unknown',reset=tctResetAt(now);
 const mode=warMode(verified?.war,now),eventMode=fsChristmasDisplayMode(now),otherEvent=fsOtherActiveEvent(now);fsStatusLayoutPhase(mode,eventMode==='event'||otherEvent?'event':phase);fsSyncStatusShortcuts();if(['preparing','stacking','war'].includes(mode)){paintWarBar(mode,now);fsRememberStatusLayout(now);return}
 restoreNormalBar();
 // Restore ordinary labels after leaving event time without a war transition.
 setWarBarCell('objectives','Objectives',barValues.objectives.textContent);
 barText.textContent=fsHeaderOperatingMode(mode);barText.style.color=mode==='normal'?'#4ade80':phaseColor(phase);
 const next=verified?.war?.tomorrow?.at===reset?verified.war.tomorrow:verified?.war?.next?.at===reset?verified.war.next:barObjectives?.tomorrow?.at===reset?barObjectives.tomorrow:null;
 barPlan.textContent=next?'Tomorrow: '+phaseName(next.phase):'Tomorrow: awaiting plan';
 barPlan.style.color=next?phaseColor(next.phase):'#94a3b8';
 const data=verified.permissions.includes('personal')&&resourceCache?.player===identity.id&&now-resourceCache.at<180000?resourceCache:null;
 const ready=data?.drugReadyAt;barValues.drug.textContent=Number.isFinite(ready)?ready<=now?'Ready':countdownText(ready,now).slice(0,5):'\u2014';
 barValues.drug.style.color=Number.isFinite(ready)&&ready<=now?'#4ade80':'#fbbf24';
 const progress=verified.permissions.includes('objectives')?statusObjectiveSummary(barObjectives,now):null;
 const hidePausedObjectives=['training','peace'].includes(phase)&&(!progress||progress.text==='Paused');
 barValues.objectives.parentElement.hidden=hidePausedObjectives;barData.classList.toggle('fs-no-objectives',hidePausedObjectives);
 barValues.objectives.textContent=progress?.text||'\u2014';barValues.objectives.style.color=progress?.remaining===0?'#4ade80':'#38bdf8';
 setWarBarCell('reset','Daily reset','',true);
 if(eventMode==='event'||otherEvent){barTrainCell.hidden=true;barData.classList.remove('fs-has-trains');}else fsPaintGymTrains(now,phase);
 const comp=allowedFeature('competitions')?competitionBarSummary(barCompetition,now):null;
 barCompCell.hidden=!comp;barData.classList.toggle('fs-has-comp',!!comp);
 if(comp){barValues.competition.textContent=comp.text;barValues.competition.style.color=comp.color;barCompCell.title=comp.title;barCompCell.setAttribute('aria-label',comp.title+'; open competitions');}
 else{barValues.competition.textContent='--';barCompCell.title='';}
 barHint.textContent=['war','preparation'].includes(phase)?barOrderText||'Review war instructions':progress?.remaining===0?'Daily targets reached':Number.isFinite(progress?.remaining)?progress.remaining+' daily targets remaining':'Faction objectives awaiting evidence';
 if(hidePausedObjectives)barHint.textContent='';
 if(memberPref('alerts')&&!['war','preparation'].includes(phase)){const alert=memberAlertText(barObjectives,data,now);if(alert)barHint.textContent=alert;}
 if(eventMode==='event'){
  const context=fsSeasonalContext(now),p=fsChristmasStatusProgress(now);
  // Seasonal events are activities within the current operating mode.
  barPlan.textContent='Christmas Town | '+fsChristmasIndividualTiming(context);barPlan.style.color='#fbbf24';
  setWarBarCell('objectives','Christmas rewards',p.done+'/8');
  barValues.objectives.style.color=p.complete?'#4ade80':'#fbbf24';barData.classList.remove('fs-no-objectives');
  barHint.textContent=(p.complete?'Daily rewards recorded | ':'Next: ')+p.next;
 }else if(otherEvent){
  // Seasonal events are activities within the current operating mode.
  barPlan.textContent=otherEvent.name+' | '+fsPersonalEventTiming(otherEvent,now);barPlan.style.color='#fbbf24';
  setWarBarCell('objectives','Daily objectives','Paused');barValues.objectives.style.color='#a7f3d0';barData.classList.remove('fs-no-objectives');barHint.textContent='Normal training targets paused. Check your event details in Torn.';
 }else if(eventMode==='preview'){
  const context=fsSeasonalContext(now);
  barHint.textContent='Christmas Town | '+fsChristmasPersonalCountdown(context)+(barHint.textContent?' | '+barHint.textContent:'');
 }
 fsRememberStatusLayout(now);
}
async function pollStatusBar(){
 if(barPolling||barHost.hidden||document.hidden||!statusBarAllowed())return;
 void fsRefreshGymReading(Date.now());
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
  if(needGoals)barObjectives=goals.status==='fulfilled'?goals.value:null;
  if(needComp&&comp.status==='fulfilled'&&allowedFeature('competitions'))barCompetition={...comp.value,receivedAt:Date.now()};
  if(needResources&&resources.status==='rejected'&&resourceCache?.player===id&&Date.now()-resourceCache.at>=180000)resourceCache=null;
  paintStatusBar();
 }finally{barPolling=false}
}
