 // Display-only phase and dimensions are retained across full PDA page loads.
 // Recent owner-bound readings are display-only; no permission or actionable order is restored.
 const fsStatusLayoutSlot='factionstaxx-bar-layout-v1';
 let fsStatusLayout=null,fsStatusLayoutSerial='',fsStatusLayoutQueued=false,fsStatusLayoutAt=0;
 function fsStatusLayoutMode(resume,now){
  if(resume?.activeWar===true)return 'war';
  if(resume?.phase==='preparation'&&validId(resume.warId))return warMode({phase:'preparation',warId:resume.warId,startAt:resume.startAt},now);
  return 'normal';
 }
 function fsStatusLayoutPhase(mode,phase){
  const key=['preparing','stacking','war'].includes(mode)?mode:'normal:'+phase;
  if(barHost.dataset.layoutPhase!==key){barHost.dataset.layoutPhase=key;barHost.style.removeProperty('min-height');}
 }
 function fsStatusResumeLock(on){
  barHost.dataset.resuming=String(on);if(on){fsStopStickyPresentation();delete barHost.dataset.chainWarning;delete barHost.dataset.headerDisplay;}barHost.setAttribute('aria-busy',String(on));
  if(!on)barHost.style.removeProperty('min-height');fsHeaderStyleSelect.disabled=on||!statusBarAllowed();
  barData.inert=on;fsCommandHost.inert=on;fsPersonalEnergyCell.hidden=true;fsCombatControls.inert=on;barMain.inert=on;fsLiveWarStrip.inert=on;fsWarDetails.disabled=on;
 }
 function fsApplyStatusLayout(resume,old,now){
  const x=readSession(fsStatusLayoutSlot),mode=fsStatusLayoutMode(resume,now),phase=resume.phase||'unknown';
  fsStatusLayoutPhase(mode,phase);
  fsStatusLayout=x?.id===resume.id&&x.proof===resume.proof&&x.expires===old.expires&&x.warId===(resume.warId??null)&&x.mode===mode&&x.phase===phase&&Number.isFinite(x.at)&&x.at<=now&&now-x.at<1800000?x:null;
  // Reserve the prior height only for the same viewport and phase. A real
  // phase change, disconnect or different viewport must not inherit it.
  if(!fsAttackHeaderRoute()&&['preparing','stacking','war'].includes(mode)&&fsStatusLayout&&Number.isFinite(x.height)&&x.height>0&&x.height<600&&Math.abs(x.viewport-innerWidth)<2)barHost.style.minHeight=Math.ceil(x.height)+'px';
 }
 function fsRememberStatusLayout(now){
  if(barResuming||barHost.hidden||!barHost.isConnected||!statusBarAllowed()||fsStatusLayoutQueued||now-fsStatusLayoutAt<1000)return;
  fsStatusLayoutQueued=true;fsStatusLayoutAt=now;
  requestAnimationFrame(()=>{
   fsStatusLayoutQueued=false;
   if(barResuming||barHost.hidden||!barHost.isConnected||!statusBarAllowed())return;
   const w=verified?.war,mode=warMode(w),phase=w?.phase||'unknown',height=barHost.getBoundingClientRect().height;
   const value={id:identity.id,proof:identityKeyProof,expires:session.expires,warId:w?.warId??null,mode:['preparing','stacking','war'].includes(mode)?mode:'normal',phase,viewport:innerWidth,height:Math.ceil(height),objectives:!barValues.objectives.parentElement.hidden,trains:!barTrainCell.hidden,competition:!barCompCell.hidden,warCompetition:!fsWarCompetitionPosition.hidden,controls:!fsCombatControls.hidden,commands:!fsAttackCommandFallback.hidden,hint:!!barHint.textContent};
   if(value.mode==='normal'&&verified.permissions.includes('objectives')&&value.objectives&&now-barObjectiveObservedAt<300000){
    const progress=statusObjectiveSummary(barObjectives,now);if(progress&&/^\d+\/\d+$/.test(progress.text))value.objectiveSample={at:barObjectiveObservedAt,text:progress.text,day:barObjectives.day};
   }
   if(value.mode==='normal'&&verified.permissions.includes('personal')&&value.trains){
    const gym=fsGymReadingFor(identity.id,now);if(gym)value.trainSample={at:gym.at,cost:gym.cost};
   }
   const serial=JSON.stringify(value);
   if(serial!==fsStatusLayoutSerial||!fsStatusLayout||now-fsStatusLayout.at>=60000){fsStatusLayoutSerial=serial;fsStatusLayout={...value,at:now};writeSession(fsStatusLayoutSlot,fsStatusLayout);}
  });
 }
 function fsPaintStatusResume(now){
  if(typeof fsAttackCommandFallback!=='undefined')fsAttackCommandFallback.hidden=true;
  const resume=readSession(resumeCache),old=readSession(sessionCache);
  if(!resume||resume.id!==identity?.id||resume.bar!==true||old?.id!==resume.id||old.expires<=now||!identityKeyProof||identityKeyProof!==resume.proof||!consentFor(resume.id)){hideBar();return;}
  const mode=fsStatusLayoutMode(resume,now),phase=resume.phase||'unknown',war=['preparing','stacking','war'].includes(mode),layout=fsStatusLayout;
  fsStatusLayoutPhase(mode,phase);
  const controls=layout?.controls!==false;
  fsStackJump.hidden=true;
  const headerPrefs=fsPageHeaderPrefs(fsReadLocalHeaderDisplay(resume.id),resume.id);barHost.dataset.headerDisplay=headerPrefs.mode;fsHeaderStyleSelect.value=fsHeaderStyleChoice(headerPrefs);barHost.dataset.currentGym=String(location.pathname==='/gym.php');
  if(mode==='war'){
   const cached=fsPaintNavResume(now);
   if(!cached){
    barData.classList.add('fs-war-bar');barHost.classList.add('fs-active-war');fsWarDetails.hidden=false;fsLiveWarStrip.hidden=false;
    setWarBarCell('drug','Drug','Unknown');setWarBarCell('objectives','Energy remaining','Unknown',true);setWarBarCell('reset','Verified matches','Unknown',true);
    fsChainCell.hidden=false;fsFinishCell.hidden=false;fsLiveChain.textContent='Unknown';fsLiveFinish.textContent='Unknown';fsScoreUs.textContent='Us ?';fsScoreThem.textContent='Them ?';fsScoreLead.textContent='?';fsScoreMeter.hidden=true;fsLiveEnergyMeter.hidden=true;fsLiveEnergyText.textContent='Us ?';fsEnergyThemText.textContent='Them ?';fsLiveRadar.textContent='Opponent status unknown';fsLiveMomentum.textContent='Awaiting live pace';
   }
   barText.textContent='Checking war';barText.style.color='#fbbf24';barPlan.textContent='Ranked war #'+resume.warId;barPlan.style.color='#fbbf24';barHint.textContent='Checking faction server';
   barTrainCell.hidden=true;barCompCell.hidden=true;barData.classList.remove('fs-no-objectives','fs-has-trains','fs-has-comp');
  }else if(war){
   barData.classList.add('fs-war-bar');barHost.classList.remove('fs-active-war');fsWarDetails.hidden=true;fsLiveWarStrip.hidden=true;fsChainCell.hidden=true;fsFinishCell.hidden=true;
   barText.textContent=mode==='preparing'?'Preparing':'Stacking';barText.style.color=phaseColor(mode==='preparing'?'preparation':mode);
   barPlan.textContent='Starts in '+warTime(resume.startAt,now);barPlan.style.color=barText.style.color;
   setWarBarCell('drug','Drug cooldown','Unknown',mode==='preparing');setWarBarCell('objectives','Energy remaining','Unknown',mode!=='stacking');setWarBarCell('reset','War starts',warTime(resume.startAt,now));
   barTrainCell.hidden=true;barCompCell.hidden=true;barData.classList.remove('fs-no-objectives','fs-has-trains','fs-has-comp');
   barHint.dataset.kind='routine';barHint.textContent='Checking faction server';
  }else{
   restoreNormalBar();barText.textContent=resume.phase&&phase!=='unknown'?phaseName(phase)+' (checking)':'Checking status';barText.style.color=phaseColor(phase);barPlan.textContent='';barPlan.style.color='#94a3b8';
   const objectives=layout?layout.objectives:!['training','peace'].includes(phase),trains=layout?layout.trains:resume.personal===true&&['training','peace'].includes(phase),comp=layout?.competition===true;
   setWarBarCell('drug','Drug cooldown','\u2014');setWarBarCell('objectives','Objectives','\u2014',!objectives);setWarBarCell('reset','Daily reset','',true);
   barTrainCell.hidden=!trains;barValues.trains.textContent='\u2014';barCompCell.hidden=!comp;barValues.competition.textContent='\u2014';barData.classList.toggle('fs-no-objectives',!objectives);barData.classList.toggle('fs-has-trains',trains);barData.classList.toggle('fs-has-comp',comp);
   barHint.textContent='';barHint.dataset.kind='routine';
   barValues.drug.parentElement.hidden=resume.personal!==true;barValues.drug.parentElement.querySelector('.fs-top-label').textContent='Drug';
   fsPersonalEnergyCell.hidden=resume.personal!==true;
   const native=resume.personal===true?fsReadNativeEnergy(document):null;
   fsPersonalEnergyValue.textContent=native?native.current+'/'+native.maximum:'\u2014';fsPersonalEnergyValue.dataset.tone=native?(native.current<25?'danger':'good'):'unknown';
   fsPersonalEnergyCell.title=native?'Visible Torn energy; checking faction access':'Unavailable';
   if(resume.personal===true)fsPaintHeaderDrug(fsReadHeaderDrug(now,resume.id,old.expires),now,true);
   const objective=layout?.objectiveSample;
   if(objectives&&objective&&objective.day===Math.floor(now/86400000)*86400000&&Number.isFinite(objective.at)&&objective.at<=now&&now-objective.at<300000&&/^\d+\/\d+$/.test(objective.text)){
    barValues.objectives.textContent='~'+objective.text;barValues.objectives.title='Cached objectives; checking faction access';
   }
   const train=layout?.trainSample;
   if(trains&&native&&train&&Number.isFinite(train.at)&&train.at<=now&&now-train.at<600000&&Number.isSafeInteger(train.cost)&&train.cost>0){
    barValues.trains.textContent='~'+Math.floor(native.current/train.cost);barValues.trains.title='Cached gym cost; checking faction access';
   }
   fsChainCell.hidden=true;barHost.dataset.chainState='unknown';
   if(typeof fsAttackCommandFallback!=='undefined')fsAttackCommandFallback.hidden=layout?.commands!==true;
  }
  if(war&&typeof fsShowArrival==='function'&&fsAttackHeaderRoute()&&old.attackChoices?.featureConsent===true&&
     old.attackChoices.attackDeveloperOptIn===true&&layout?.commands!==false)fsShowArrival();
  fsWarCompetitionPosition.hidden=!(war&&layout?.warCompetition);if(!fsWarCompetitionPosition.hidden)fsWarCompetitionPosition.textContent='Comp \u00b7 --';
  fsCombatControls.hidden=!controls;fsTravelJump.hidden=fsMedicalJump.hidden=fsWarJump.hidden=!war;fsFFToggle.hidden=true;
  for(const b of fsTrainingJumps)b.hidden=war||!['training','peace','recovery'].includes(phase);
  fsChristmasJump.hidden=true;
 }
 function fsPaintNavResume(now){
  const r=fsNavRecord,old=readSession(sessionCache),resume=readSession(resumeCache);
  if(!fsNavMatches(r,identity?.id,old,resume,now)||!consentFor(identity?.id)||identityKeyProof!==resume.proof){
   if(barHost.classList.contains('fs-active-war')){restoreNormalBar();barText.textContent='Connecting...';barPlan.textContent='Checking faction server';barHint.textContent='Restoring verified status';}
   return false;
  }
  const score=fsNavScore(r.score,now)?.value,chain=fsNavChain(r.chain,now),energy=fsNavEnergy(r.energy,now)?.value,drug=resume.personal===true?fsNavFresh(r.drug,now,180000):null,end=fsNavFresh(r.finish,now,120000)?.value,radar=fsNavRadar(r.radar,now);
  if(!score&&!chain&&!energy&&!drug&&!radar&&!end){restoreNormalBar();barText.textContent='Connecting...';barPlan.textContent='Checking faction server';return false;}
  barTrainCell.hidden=true;barData.classList.remove('fs-has-trains');barData.classList.add('fs-war-bar');barHost.classList.add('fs-active-war');fsWarDetails.hidden=false;
  fsLiveWarStrip.hidden=false;fsChainCell.hidden=false;fsFinishCell.hidden=false;
  barText.textContent='CACHED';barText.style.color='#fbbf24';barText.title='Cached readings only; no live attack advice before verification.';
  barPlan.textContent='Ranked war #'+r.warId;barPlan.style.color='#fbbf24';
  barHint.textContent='Checking faction server';barHint.title='Last known readings, not a live target recommendation.';
  setWarBarCell('drug','Drug',Number.isFinite(drug?.value)?warStackSummary({drugReadyAt:drug.value},now).drug:'Unknown');
  setWarBarCell('objectives','Energy remaining','Unknown',true);setWarBarCell('reset','Verified matches','Unknown',true);barCompCell.hidden=true;fsWarCompetitionPosition.hidden=true;fsCombatControls.hidden=true;
  fsScoreUs.textContent=score?'Us '+fmt(score.ours):'Us ?';fsScoreThem.textContent=score?'Them '+fmt(score.theirs):'Them ?';fsPaintScoreNeeded(score,end&&end.ours===score?.ours&&end.theirs===score?.theirs&&(end.nextDecay===null||end.nextDecay>now)?end:null,true);
  fsScoreMeter.hidden=true;fsLiveEnergyMeter.hidden=true;
  const show=n=>Number.isFinite(n)&&n>=0?'~'+fmt(n)+' E':'?';fsLiveEnergyText.textContent='Us '+show(energy?.ours);fsEnergyThemText.textContent='Them '+show(energy?.theirs);
  const c=chain?{...chain.value,remaining:chain.value.timeout-Math.floor((now-chain.at)/1000),source:'api'}:null;
  fsLiveChain.textContent=fsChainDisplay(c).top.replace(/^Chain /i,'');fsLiveChain.title='Cached API estimate; verify timing in Torn.';
  fsLiveFinish.textContent=end?fsFinishShort(end,now).text:'Unknown';fsLiveFinish.title='Cached estimate; awaiting fresh score.';
  fsLiveRadar.textContent=radar||'Opponent status unknown';fsLiveMomentum.textContent='Awaiting live pace';
  return true;
 }
 function fsRememberNav(now,score,finish,officialRoster){
  const w=verified?.war;
  if(!statusBarAllowed()||!verified.permissions.includes('war')||warMode(w)!=='war'||!identityKeyProof||!validId(w.warId)||!validId(w.opponentId))return;
  const r=fsNavRecord&&fsNavRecord.id===identity.id&&fsNavRecord.warId===w.warId&&fsNavRecord.opponentId===w.opponentId&&fsNavRecord.expires===session.expires?fsNavRecord:{v:1,id:identity.id,warId:w.warId,opponentId:w.opponentId,expires:session.expires};
  const official=fsLiveValue('score',now,120000),scoreAt=official?fsLiveReads.score.observedAt:score?.observedAt;
  r.score=fsNavSample(r.score,official||score,scoreAt,now,120000);
  if(official&&r.score?.at===scoreAt)r.score.attempt=fsLiveReads.score.at;
  const chain=fsLiveValue('chain',now,90000);
  r.chain=fsNavSample(r.chain,chain,fsLiveReads.chain.observedAt,now,90000);
  if(chain&&r.chain?.at===fsLiveReads.chain.observedAt)r.chain.attempt=fsLiveReads.chain.at;
  const data=fsNativeCombatData(now),energy=data?.energy;
  r.energy=fsNavSample(r.energy,energy,fsNativeCombatFeed.at,now,180000);
  const drug=verified.permissions.includes('personal')&&resourceCache?.player===identity.id&&Number.isFinite(resourceCache.drugReadyAt)?resourceCache:null;
  r.drug=verified.permissions.includes('personal')?fsNavSample(r.drug,drug?.drugReadyAt,drug?.at,now,180000):null;
  const snap=finish?.snapshot;
  const sameScore=score&&snap&&score.ours===snap.ours&&score.theirs===snap.theirs&&Number.isFinite(scoreAt);
  const end=sameScore?{end:finish.end,side:finish.side,text:finish.text,projected:finish.projected?{end:finish.projected.end,side:finish.projected.side}:null,ours:snap.ours,theirs:snap.theirs,target:finish.target,targetIsEstimated:finish.targetIsEstimated,nextDecay:finish.nextDecay}:null;
  r.finish=fsNavSample(r.finish,end,scoreAt,now,120000);
  if(officialRoster){
   const rows=[...officialRoster.values()],radar={ready:rows.filter(p=>p.status==='ready').length,unknown:rows.filter(p=>p.status==='unknown').length,hosp:rows.filter(p=>p.status==='hospital').map(p=>Number.isFinite(p.until)&&p.until>0?p.until:null)};
   r.radar=fsNavSample(r.radar,radar,fsLiveReads.roster.observedAt,now,90000);
  }else r.radar=fsNavFresh(r.radar,now,90000);
  fsNavRecord=r;const serial=JSON.stringify(r);if(serial!==fsNavSerial){fsNavSerial=serial;writeSession(fsNavSlot,r);}
 }
