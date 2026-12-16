 function fsPaintWarFinish(score,now){
  const result=fsFinishForecast(score,now),minutes=result.end?Math.max(0,Math.ceil((result.end-now)/60000)):0;
  const duration=minutes>=60?Math.floor(minutes/60)+'h '+String(minutes%60).padStart(2,'0')+'m':minutes+'m';
  const p=result.projected,pm=p?Math.max(0,Math.ceil((p.end-now)/60000)):0,pd=pm>=60?Math.floor(pm/60)+'h '+String(pm%60).padStart(2,'0')+'m':pm+'m';
  const date=fsWarFinishDate(p?.end??result.end);
  const line=p?p.side+' ~'+pd+' | '+date+' (pace)':result.end?result.side+' ~'+duration+' | '+date+' (if held)':'War end: '+result.text;
  const short=fsFinishShort(result,now);if(fsLiveFinish.textContent!==short.text)fsLiveFinish.textContent=short.text;
  const side=short.side;fsLiveFinish.dataset.forecast=short.mode;
  fsLiveFinish.dataset.tone=side==='Win'?'good':side==='Loss'?'danger':'normal';
  const pace=result.pace,trend=pace?pace.net>0?'Gaining':pace.net<0?'Losing ground':'Steady':'Measuring pace';
  const momentum=pace?'Us '+Math.round(pace.ours)+'/h | Them '+Math.round(pace.theirs)+'/h':trend+' (10m)';
  if(fsLiveMomentum.textContent!==momentum)fsLiveMomentum.textContent=momentum;
  fsLiveMomentum.dataset.tone=pace?pace.net>0?'good':pace.net<0?'danger':'normal':'normal';
  fsLiveMomentum.title=pace?trend+' | Official score changes over '+pace.minutes+' minutes; rates are respect-score points per hour, not attack counts. '+(pace.source==='CoreStaxx'?'Shared CoreStaxx history, sampled '+Math.floor((now-pace.at)/60000)+'m ago.':'Live browser score history.'):'Requires fresh official samples over at least ten minutes; resets after a long gap or score correction.';
  const details=[result.target>0?'Current lead target: '+fmt(Math.ceil(result.target)):null,Number.isFinite(result.oursNeeded)?'Us need '+fmt(result.oursNeeded)+' / Them need '+fmt(result.theirsNeeded)+' lead points at current opposing score':null,result.nextDecay>now?'Next target reduction: '+Math.ceil((result.nextDecay-now)/60000)+'m':null,result.estimatedOpening?'Opening target inferred; estimate only.':null].filter(Boolean).join(' \u00b7 ');
  fsLiveFinish.title=line+' | '+(result.end?'Standard ranked war estimate; 1% of opening target per hour from hour 24. '+(result.source==='native'?'Native scoreboard.':'Latest API score.')+' Special war templates may differ. Estimated finish: '+new Date(result.end).toLocaleString():'Standard war estimate unavailable; check Torn war rules and score.')+(details?' \u00b7 '+details:'');
  if(p)fsLiveFinish.title+=' | Pace projection: '+new Date(p.end).toLocaleString()+' (constant recent rate, maximum six-hour horizon).';
  else if(pace&&!result.estimatedOpening)fsLiveFinish.title+=' | No pace crossing within six hours; any shown finish is the fixed-score scenario.';
  if(result.end)fsLiveFinish.title+=' | Held-lead scenario: '+result.side+' '+duration+' if neither side changes the net lead.';
  if(p&&result.side&&p.side!==result.side)fsLiveFinish.title+=' | Recent scoring reverses the current lead; outcome uncertain.';
  return result;
 }

 function fsScoreNeededText(view,finish){
  if(!view||!Number.isFinite(view.gap)||!Number.isFinite(finish?.target)||finish.target<0)return 'Target ?';
  const needed=Math.max(0,Math.ceil(Math.max(1,finish.target)-view.gap));
  if(!needed)return 'Checking win';
  return (finish.targetIsEstimated?'~':'')+fmt(needed)+' to win';
 }
 function fsPaintScoreNeeded(view,finish,cached=false){
  fsScoreLead.textContent=fsScoreNeededText(view,finish);
  fsScoreLead.title=(cached?'Cached reading; awaiting verification. ':'')+(Number.isFinite(finish?.target)&&view?'Current lead: '+fmt(view.gap)+' / target: '+fmt(Math.ceil(finish.target))+(finish.targetIsEstimated?' (estimated decay)':'')+'. Additional respect-score points needed at the current opposing score; victory requires Torn confirmation.':'Waiting for a consistent score and current lead target.');
 }
 function fsPaintLiveWarStrip(now){
  if(barResuming)return;
  fsLiveWarStrip.hidden=!fsLiveContext()||barHost.hidden;if(fsLiveWarStrip.hidden)return;
  const score=fsLiveValue('score',now,120000)??fsSharedOfficialScore(now)??fsCoreCombatScore(now),roster=fsEffectiveEnemyRoster(now,Boolean(fsLiveContext()));
  fsPaintChainClock(now);
  const finish=fsPaintWarFinish(score,now),view=Object.hasOwn(finish,'snapshot')?finish.snapshot:fsFinishScoreChoice(score,null);
  fsScoreUs.textContent=view?'Us '+fmt(view.ours):'Us ?';fsScoreThem.textContent=view?'Them '+fmt(view.theirs):'Them ?';fsPaintScoreNeeded(view,finish);
 const scoreSplit=fsNativeEnergySplit(view);fsScoreMeter.hidden=!scoreSplit;if(scoreSplit){fsScoreUsFill.style.width=scoreSplit.ours+'%';fsScoreThemFill.style.width=scoreSplit.theirs+'%';}
  const liveEnergy=fsNativeCombatData(now)?.energy,cachedEnergy=(!liveEnergy&&verified.permissions.includes('war'))?fsNavEnergy(fsNavForVerified()?.energy,now)?.value:null,energy=liveEnergy||cachedEnergy,split=fsNativeEnergySplit(energy),showEnergy=n=>Number.isFinite(n)&&n>=0?'~'+fmt(n)+' E':'?';fsLiveEnergyText.textContent='Us '+showEnergy(energy?.ours);fsEnergyThemText.textContent='Them '+showEnergy(energy?.theirs);fsLiveEnergyMeter.hidden=!split;if(split){fsLiveEnergyUs.style.width=split.ours+'%';fsLiveEnergyThem.style.width=split.theirs+'%';}fsLiveEnergy.title=fsNativeEnergyTitle+' | '+(cachedEnergy?'Cached aggregate; awaiting fresh feed':fsNativeCombatStatus(now));
  fsLiveScore.dataset.tone=view?view.gap>0?'good':view.gap<0?'danger':'normal':'unknown';
  fsLiveScore.title=view?(view.source==='native'?'Verified native scoreboard':view.source==='CoreStaxx'?'Recent official score captured by CoreStaxx':'Latest official API score'):'Waiting for a consistent war score';
  const nativeRows=/^\/factions\.php$/i.test(location.pathname)&&/^#\/war(?:\/|$)/i.test(location.hash||'')?[...document.querySelectorAll('.faction-war ul.members-list > li.enemy')]:[];
  const entries=nativeRows.length?nativeRows.map(row=>{const id=Number(row.getAttribute('data-player_id'))||fsCombatPlayerId(row.querySelector('a[href*="profiles.php" i]')),status=fsNativeStatus(row.querySelector('div.status')?.textContent),p=roster?.get(id);return {...(p?.status===status?p:{}),status};}):roster?[...roster.values()]:[];
  fsRememberNav(now,score,finish,fsLiveValue('roster',now,90000));
  const cachedRadar=!entries.length&&verified.permissions.includes('war')?fsNavRadar(fsNavForVerified()?.radar,now):null;
  const cachedDrug=verified.permissions.includes('personal')&&!Number.isFinite(freshWarResources(now)?.drugReadyAt)&&fsNavFresh(fsNavForVerified()?.drug,now,180000);
  fsNavMark.hidden=!(cachedEnergy||cachedRadar||cachedDrug||fsNavHydrated.score&&fsLiveValue('score',now,120000)||fsNavHydrated.chain&&fsLiveValue('chain',now,90000));
  const local=fsLocalWarDecision,live=local&&now>=local.at&&now-local.at<=3000&&local.advice===currentWarAdvice(now)?local:null;
 if(live){fsLiveRadar.textContent=live.ready+' ready | '+live.soon+' in 5m | '+live.recommended+' matches';fsLiveRadar.title='Shared live native target counts; ? indicates incomplete data';return;}
 const ready=entries.filter(p=>p.status==='ready').length,soon=entries.filter(p=>p.status==='hospital'&&fsHospitalRadar(p,now).tier==='soon').length,unknown=entries.filter(p=>p.status==='unknown').length;
  const uncertainTimers=entries.filter(p=>p.status==='hospital'&&!Number.isFinite(p.until)).length;
  fsLiveRadar.textContent=entries.length?(unknown===entries.length?'Opponent status unknown':ready+' ready | '+(uncertainTimers&&soon===0?'?':uncertainTimers?'>='+soon:soon)+' H \u22645m'+(unknown?' | '+unknown+' unknown':'')):cachedRadar||'Opponent status unknown';
  fsLiveRadar.title=entries.length?'Visible Torn status or recent official/CoreStaxx observation: '+entries.length+' members. Not verified favourable matches.':cachedRadar?'Cached public roster counts; not live target availability.':'No usable opponent roster';
 }
