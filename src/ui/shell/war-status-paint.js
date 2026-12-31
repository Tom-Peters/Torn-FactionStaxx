function paintWarBar(mode,now){
 const w=verified.war;
 const advice=mode==='war'?fsSharedWarDecision(currentWarAdvice(now),fsWarEnergy(now),now):null;
 barText.textContent=(mode==='war'?fsHeaderOperatingMode(mode)+' | '+adviceLabel(advice.order):mode==='preparing'?'Preparing':'Stacking');barText.style.color=advice?adviceColor(advice.order):phaseColor(mode==='preparing'?'preparation':mode);
 barPlan.textContent=mode==='war'?'Ranked war #'+w.warId:'Starts in '+warTime(w.startAt,now);barPlan.style.color=barText.style.color;
 barTrainCell.hidden=true;barData.classList.remove('fs-no-objectives','fs-has-trains');barData.classList.add('fs-war-bar');barHost.classList.toggle('fs-active-war',mode==='war');fsWarDetails.hidden=mode!=='war';
 const personal=verified.permissions.includes('personal'),liveDrug=personal?fsCurrentDrug(now):null;
 const known=personal&&!liveDrug?fsReadHeaderDrug(now):null;
 const nav=personal&&!liveDrug&&!known&&mode==='war'?fsNavFresh(fsNavForVerified()?.drug,now,180000):null;
 const cachedAt=known?.readyAt??nav?.value;
 const drugText=liveDrug?warStackSummary({drugReadyAt:liveDrug.readyAt},now).drug:
  Number.isFinite(cachedAt)?(cachedAt>now?'~'+warTime(cachedAt,now):'Check'):'Unknown';
 setWarBarCell('drug',mode==='war'?'Drug':'Drug cooldown',drugText,mode==='preparing');
 barValues.drug.title=Number.isFinite(cachedAt)?'Last known cooldown; verify in Torn':'Drug cooldown';
 if(mode!=='stacking')setWarBarCell('objectives','Energy remaining','\u2014',true);
 fsChainCell.hidden=mode!=='war';fsFinishCell.hidden=mode!=='war';
 const intel=mode==='war'?currentWarAdvice(now):null;
 if(mode==='war'){
  setWarBarCell('reset','Verified matches',intel?String(intel.targets.length):'Unknown',true);
  const first=advice.next,next=intel?.upcoming?.[0];
  barPlan.textContent=first&&advice.order==='attack'?'Next: '+String(first.name||first.id):next&&Number.isFinite(next.availableAt)?'Release: '+warTime(next.availableAt,now):'Ranked war #'+w.warId;
 }else setWarBarCell('reset','War starts',warTime(w.startAt,now));
 // War top row uses the single position shortcut, avoiding duplicates below.
 barCompCell.hidden=true;barData.classList.remove('fs-has-comp');
 const comp=allowedFeature('competitions')?competitionBarSummary(barCompetition,now):null;
 fsWarCompetitionPosition.hidden=!comp;
 if(comp){
  fsWarCompetitionPosition.textContent='Comp \u00b7'+(competitionOrdinal(comp.rank)||comp.text)+(comp.rank&&comp.partial?'*':'');
  fsWarCompetitionPosition.title=comp.title+'; open competition leaderboard';
  fsWarCompetitionPosition.setAttribute('aria-label',comp.title+'; open competition leaderboard');
  fsWarCompetitionPosition.dataset.rank=comp.rank===1?'first':comp.rank?'ranked':'unranked';
 }
 const prep=fsWarPrepBarState?.warId===verified?.war?.warId?fsWarPrepBarState:null;
 barHint.dataset.kind=prep?.frying&&prep.state!=='ready'||mode==='war'?'alert':'routine';
 barHint.textContent=prep?.frying&&prep.state!=='ready'?'FRYING PAN: '+prep.message:mode==='preparing'?'Check medical supplies and equipment':mode==='stacking'?'':advice.reason;
 if(mode==='war'){const cue=fsChainTacticalCue(fsChainSnapshot(now),advice.order,advice.next);barPlan.title=barPlan.textContent;if(cue){barHint.textContent=cue.short+' | '+(advice.order==='attack'&&advice.next?'Coordinate chain hit':advice.reason);barPlan.title=barPlan.textContent+' | '+cue.text;}}
 bar.style.borderBottomColor=barText.style.color;barText.title=mode==='war'?advice.reason:'';barHint.title=barHint.textContent;
 fsPaintLiveWarStrip(now);
}

function fsPaintStackEnergy(current,now){
 const {energy,remaining}=warStackSummary({energy:{current}},now);
 const detail=energy===null?'Energy unknown':energy+' / '+(fsSharedPrepCurrent()?.energyTarget??1000)+' E \u00b7 '+(remaining?'Preserve energy':'Stack complete');
 setWarBarCell('objectives','Energy remaining',remaining===null?'\u2014':remaining+' E');
 if(barHint.dataset.kind==='routine')barHint.title=barHint.textContent=detail;
 fsStackJump.hidden=remaining===null||fsTravelJump.hidden;
 fsStackJump.textContent=remaining===null?'Stack \u2014':remaining===0?'Stacked':remaining+' E left';
 fsStackJump.dataset.complete=String(remaining===0);
 fsStackJump.title=detail;
 fsStackJump.setAttribute('aria-label',fsStackJump.textContent+' \u00b7 '+detail);
}
