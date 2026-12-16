function renderWarComparison(parent,navigate){
 const box=make('section',null,parent,'sx-card fs-war-comparison');
 const {bar:header,refresh}=fsToolbar(box,'Opposition overview',()=>void load(true));
 const meta=make('small','Loading opposition...',box,'sx-caption');
 const content=make('div',null,box),supplement=make('div',null,box,'fs-compare-supplement');loadingState(content,'Reading comparison',true);
 const auth=session.token,player=verified.id,warId=verified.war.warId,epoch=featureEpoch;
 let busy=false,last=0,extrasBusy=false,extrasAt=0,extraSerial=0;
 const opponentId=verified.war.opponentId;
 const expanded=new Set();
 function detail(key,label){const el=make('details',null,content,'sx-card');el.dataset.comparisonSection=key;make('summary',label,el);el.open=expanded.has(key);return el;}
 const live=()=>box.isConnected&&!panel.hidden&&!document.hidden&&!usualWarView&&session?.token===auth&&session.expires>Date.now()&&verified?.id===player&&verified?.war?.warId===warId&&featureEpoch===epoch&&canViewWarReadiness(verified)&&['preparing','stacking','war'].includes(warMode(verified.war));
 const number=n=>Number.isFinite(n)?new Intl.NumberFormat('en-GB',{notation:'compact',maximumFractionDigits:2}).format(n):'Unknown';
 const ratio=(n,d)=>Number.isFinite(n)&&Number.isFinite(d)&&d>0?n+' / '+d:'Unknown';
 function go(view,section='enemy'){if(live()&&navigate)navigate(section,view);}
 function compareRow(host,label,ours,theirs,format=number){const line=make('div',null,host,'sx-row fs-compare-score-row');line.style.cssText='display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr) minmax(0,1fr);gap:4px;text-align:center';const left=make('strong',format(ours),line);left.style.color='#38bdf8';make('small',label,line,'sx-caption');const right=make('strong',format(theirs),line);right.style.color='#f87171';return line;}
 function draw(r){
  for(const el of content.querySelectorAll('details[data-comparison-section]')){if(el.open)expanded.add(el.dataset.comparisonSection);else expanded.delete(el.dataset.comparisonSection);}
  content.replaceChildren();
  const c=r.comparison,a=c.ours,b=c.theirs;
  const overview=make('div',null,content,'sx-card fs-compare-overview');
  const names=make('div',null,overview,'sx-row');const oursName=make('strong','Our faction',names);oursName.style.color='#38bdf8';const enemyName=make('strong',verified.war.opponentName||'Opposition',names);enemyName.style.color='#f87171';
  compareRow(overview,'Observed roster',a.rosterFresh?a.count:null,b.rosterFresh?b.count:null);
  compareRow(overview,'Online / known',a.rosterFresh&&a.activityKnown>0?ratio(a.online,a.activityKnown):'Unknown',b.rosterFresh&&b.activityKnown>0?ratio(b.online,b.activityKnown):'Unknown',String);
  compareRow(overview,'BSE coverage',a.rosterFresh?ratio(a.bse.known,a.count):'Unknown',b.rosterFresh?ratio(b.bse.known,b.count):'Unknown',String);
  const onlinePct=side=>side.rosterFresh&&Number.isFinite(side.online)&&Number.isFinite(side.activityKnown)&&side.activityKnown>0?100*side.online/side.activityKnown:null;
  fsVisualBars(overview,'Online among known members',[['Our faction',onlinePct(a),'#38bdf8'],['Opposition',onlinePct(b),'#f87171']],v=>Math.round(v)+'%',100);
  if(navigate)button('View enemy roster',overview,()=>go('enemies'));
  const summary=make('div',null,content,'sx-card fs-compare-hero');make('h3','Strength at a glance',summary);
  for(const [key,label] of [['bse','Estimated battle stats (BSE)'],['bss','Public battle-stat score (BSS)']]){
   const ours=a[key],enemy=b[key],complete=a.rosterFresh&&b.rosterFresh&&a.count>0&&b.count>0&&ours.known===a.count&&enemy.known===b.count&&Number.isFinite(ours.total)&&Number.isFinite(enemy.total);
   const group=make('div',null,summary,'fs-compare-metric');make('strong',label,group);
   const max=Math.max(1,ours.total||0,enemy.total||0);
   for(const [side,metric,roster,colour] of [['Ours',ours,a,'#38bdf8'],['Enemy',enemy,b,'#f87171']]){
    const line=make('div',null,group,'fs-compare-line');make('small',side,line);const track=make('div',null,line,'fs-compare-track');const fill=make('div',null,track);fill.style.background=colour;fill.style.width=Number.isFinite(metric.total)?(metric.total/max*100)+'%':'0%';make('strong',number(metric.total),line);
    if(metric.known!==roster.count||!roster.rosterFresh)make('small',side+' '+ratio(metric.known,roster.count)+' known',group,'sx-caption');
   }
   if(complete&&ours.total>0&&enemy.total>0){const larger=Math.max(ours.total,enemy.total),smaller=Math.min(ours.total,enemy.total);make('small',ours.total===enemy.total?'Equal observed totals':(enemy.total>ours.total?'Enemy':'Ours')+' '+(larger/smaller).toFixed(2)+'x observed total',group,'fs-compare-insight');}
   else{const warning=make('small','Partial coverage',group,'sx-caption');warning.title='Coverage incomplete; no reliable total-strength ratio';}
  }
  const grid=make('div',null,content,'sx-grid');
  for(const [label,side] of [['Our faction',a],['Opposition',b]]){
   const card=make('div',null,grid,'sx-card');make('strong',label,card);
   make('div',number(side.count),card,'sx-number');make('small','Roster observed'+(side.rosterFresh?'':' (stale / unavailable)'),card,'sx-caption');
   make('small','BSE '+ratio(side.bse.known,side.count)+' | BSS '+ratio(side.bss.known,side.count),card,'sx-caption');
   make('small','Online '+(side.activityKnown>0?ratio(side.online,side.activityKnown)+' known':'Unknown'),card,'sx-caption');
  }
  const rosterDetail=detail('roster','Roster and data coverage');rosterDetail.append(grid);
  make('p','Observed members only. Coverage may be incomplete; do not compare raw totals without checking the denominators.',rosterDetail,'sx-caption');
  const table=make('div',null,content,'fs-war-comparison-table');
  const row=(label,our,their,heading=false)=>{
   const line=make('div',null,table,'sx-row');line.style.cssText='display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr) minmax(0,1fr);gap:6px;overflow-wrap:anywhere';
   for(const v of [label,our,their])make(heading?'strong':'span',v,line,heading?'sx-caption':'');
  };
  row('Strength metric','Ours','Enemy',true);
  for(const [key,label] of [['bse','Estimated BSE'],['bss','Public BSS'],['best','Best available total']]){
   row(label,number(a[key].total),number(b[key].total));
   row('Coverage',ratio(a[key].known,a.count),ratio(b[key].known,b.count));
  }
  const full=detail('stats','Detailed strength statistics');full.append(table);
  for(const [key,label] of [['exact','Verified total'],['bse','Estimated BSE'],['bss','Public BSS'],['bestBss','Best available BSS']]){
   make('h4',label,full);compareRow(full,'Total',a[key].total,b[key].total);compareRow(full,'Known',a[key].known,b[key].known);
   if(key==='bse'||key==='bss'){compareRow(full,'Average',a[key].mean,b[key].mean);compareRow(full,'Median',a[key].median,b[key].median);}
  }
  const dist=make('section',null,content,'sx-card fs-strength-distribution');
  make('h3','Strength distribution',dist);chartKey(dist,[['Our faction','#38bdf8'],['Opposition','#f87171']]);
  make('small','Share of members with known strength | counts shown',dist,'sx-caption');
  for(let i=0;i<a.distribution.length;i++){
   const l=make('div',null,dist,'fs-compare-distribution');make('span',a.distribution[i].label,l);
   const bars=make('div',null,l,'fs-compare-distribution-bars');
   for(const [side,colour] of [[a,'#38bdf8'],[b,'#f87171']]){
    const count=side.distribution[i].count,bar=make('div',null,bars,'fs-compare-dist-line');
    const known=side.rosterFresh&&Number.isFinite(side.best.known)&&side.best.known>0&&Number.isFinite(count);
    const p=fsVisualTrack(bar,known?count:null,known?side.best.known:null,colour);
    make('small',known?String(count):'?',bar);bar.title=(side===a?'Our':'Enemy')+' '+side.distribution[i].label+': '+(known?count+' / '+side.best.known:'Unknown');
   }
  }
  make('small','Unknown strength (ours / enemy): '+number(a.unknownStrength)+' / '+number(b.unknownStrength),dist,'sx-caption');
  content.insertBefore(dist,rosterDetail);
  const strongest=detail('strongest','Strongest observed members');
  for(const [label,side] of [['Our faction',a],['Opposition',b]]){
   make('h4',label,strongest);
   for(const p of side.strongest){
    const l=make('div',null,strongest,'sx-row');link(p.name,'profiles.php?XID='+p.id,l);
    make('span',number(p.bestTotal)+(p.exact!==null?' exact':' est.'),l,'sx-caption');
   }
   if(!side.strongest.length)make('p','No usable intelligence.',strongest,'sx-caption');
  }
  const m=c.regularMatchups,coverage=make('div',null,content,'fs-war-action-list');make('h3','Target coverage',coverage);
  const counts=[m.enemiesWithEstimatedFavourable,m.potentialHeavyTargets,m.unresolved];
  if(b.rosterFresh&&Number.isFinite(b.count)&&b.count>0&&counts.every(n=>Number.isFinite(n)&&n>=0)&&counts.reduce((x,y)=>x+y,0)===b.count){
   const track=make('div',null,coverage,'fs-war-coverage-track');track.setAttribute('aria-label','Estimated regular coverage '+counts[0]+', potential heavy targets '+counts[1]+', unresolved '+counts[2]);
   for(const [i,colour] of ['#4ade80','#fbbf24','#64748b'].entries()){const segment=make('div',null,track);segment.style.background=colour;segment.style.width=counts[i]/b.count*100+'%';}
  }
  const tiles=make('div',null,coverage,'fs-war-coverage-labels');
  for(const [label,n,colour,section,view] of [['Regular targets',b.rosterFresh?counts[0]:null,'#4ade80','enemy','matchups'],['Potential heavy targets',b.rosterFresh?counts[1]:null,'#fbbf24','skulls','skulls'],['Unresolved matchups',b.rosterFresh?counts[2]:null,'#94a3b8','enemy','matchups']]){const tile=make(navigate?'button':'div',null,tiles,'fs-war-coverage-tile');if(navigate){tile.type='button';tile.onclick=()=>{if(live())navigate(section,view)};}const v=make('strong',number(n),tile);v.style.color=colour;make('span',label,tile,'sx-caption');}
  const coverageDetail=detail('heavy','Provisional heavy-hitter coverage');
  const coverageGrid=make('div',null,coverageDetail,'sx-grid');
  for(const [label,n] of [['Our Black Skulls',a.skulls],['Our regular members',a.regulars],['Enemies with estimated favourable regular matchup',b.rosterFresh?m.enemiesWithEstimatedFavourable:null],['Potential heavy targets',b.rosterFresh?m.potentialHeavyTargets:null],['Unresolved enemy matchups',b.rosterFresh?m.unresolved:null],['Regulars with known strength',m.knownRegulars]]){
   const t=make('div',null,coverageGrid,'sx-card');make('small',label,t,'sx-caption');make('strong',number(n),t,'sx-number');
  }
  content.insertBefore(coverage,rosterDetail);
  if(a.skulls===0)make('small','No Black Skulls classified',coverage,'sx-caption');
  // Keep the overview above supporting disclosures, with independent data loading.
  content.insertBefore(supplement,rosterDetail);
  const evidence=detail('sources','Data sources and limitations');
  make('p','Aggregate estimates are not win probabilities. Estimate-only coverage, not confirmed wins, historical evidence or target reservations. '+c.method,evidence,'sx-caption');
  make('p','Stale estimates excluded: ours '+a.staleEstimates+' | enemy '+b.staleEstimates+'. Roster observations: '+(a.rosterAt?stamp(a.rosterAt):'Unknown')+' / '+(b.rosterAt?stamp(b.rosterAt):'Unknown'),evidence,'sx-caption');
 }
 async function loadExtras(force=false){
  if(!live()||extrasBusy||!force&&Date.now()-extrasAt<300000)return;
  extrasBusy=true;extrasAt=Date.now();const serial=++extraSerial;
  supplement.replaceChildren();
  const activityCard=make('section',null,supplement,'sx-card'),historyCard=make('section',null,supplement,'sx-card');
  const activityHead=make('div',null,activityCard,'sx-row');make('strong','Peak activity (7 days)',activityHead);if(navigate)button('Heatmaps',activityHead,()=>go('activity'));
  const activityBody=make('div',null,activityCard);loadingState(activityBody,'Loading activity');
  const historyHead=make('div',null,historyCard,'sx-row');make('strong','Recent enemy wars',historyHead);if(navigate){button('War history',historyHead,()=>go('opponentHistory'));button('Opponent scouting',historyHead,()=>go('scouting'));}
  const historyBody=make('div',null,historyCard);loadingState(historyBody,'Loading history');
  const valid=r=>live()&&serial===extraSerial&&r?.phase?.warId===warId&&r.phase.opponentId===opponentId;
  const current=()=>live()&&serial===extraSerial;
  try{await Promise.all([
   (async()=>{try{
    const r=await v3('war-activity?days=7&side=all&group=all','GET',auth);
    if(!current())return;if(!valid(r)||!Array.isArray(r.activity?.groups))throw warProjectionError(r,warId);
    const groups=r.activity.groups,metric=fsPreferredActivityMetric(groups,'all'),names={scannerScore:'FFScouter score',online:'Torn online %',recent:'Recent action %',attacks:'Captured attacks'};
    activityBody.replaceChildren();make('small',(names[metric]||metric)+' | TCT',activityBody,'sx-caption');
    const grid=make('div',null,activityBody,'sx-grid');
    for(const [key,label,colour] of [['friendly','Ours','#38bdf8'],['enemy','Enemy','#f87171']]){
     const series=groups.find(g=>g.key===key)?.series||[],peaks=fsPeakActivityHours(series,metric),cell=make('div',null,grid);
     const h=make('strong',label,cell);h.style.color=colour;
     if(!peaks.length)make('small','Insufficient data',cell,'sx-caption');
     for(const p of peaks){const row=make('div',null,cell,'sx-row');make('strong',String(p.hour).padStart(2,'0')+':00',row);make('small',number(p.value)+(['online','recent'].includes(metric)?'%':''),row,'sx-caption');}
    }
   }catch(e){if(current()){activityBody.replaceChildren();make('small','Activity unavailable',activityBody,'sx-caption');}}})(),
   (async()=>{try{
    const r=await v3('war-opponent-history','GET',auth);
    if(!current())return;if(!valid(r))throw warProjectionError(r,warId);
    historyBody.replaceChildren();const h=r.history;
    if(!h){make('small','Awaiting official history',historyBody,'sx-caption');return;}
    if(h.opponentId!==opponentId||!Array.isArray(h.wars)||!Number.isFinite(h.at))throw warProjectionError(r,warId);
    const wars=h.wars,{wins,losses,unknown,rate}=fsOpponentResults(wars);
    const grid=make('div',null,historyBody,'fs-visual-ring-grid');warVisualMeasure(grid,'Win rate',wins,wins+losses,rate===null?'Unknown':rate+'%','#4ade80');fsMetricCard(grid,'Wins / losses',wins+' / '+losses,{labelTag:'small'});
    const form=make('div',null,historyBody,'fs-war-form');form.setAttribute('aria-label','Recent results, newest first');
    for(const w of wars.slice(0,10)){const mark=make('span',w.result==='win'?'W':w.result==='loss'?'L':'?',form);mark.dataset.result=w.result||'unknown';mark.title=(w.opponentName||'Faction #'+w.opponentId)+' | '+(w.result||'unknown');}
    make('small','Latest '+wars.length+' completed wars'+(unknown?' | '+unknown+' unverified':''),historyBody,'sx-caption');
    if(h.at<Date.now()-3600000)make('small','Stale history',historyBody,'sx-caption');
    for(const w of wars.slice(0,3)){const row=make('div',null,historyBody,'sx-row');link(w.opponentName||'Faction #'+w.opponentId,'factions.php?step=profile&ID='+w.opponentId,row);const result=make('strong',w.result==='win'?'W':w.result==='loss'?'L':'?',row);result.style.color=w.result==='win'?'#4ade80':w.result==='loss'?'#f87171':'#94a3b8';result.setAttribute('aria-label',w.result==='win'?'Win':w.result==='loss'?'Loss':'Unknown result');make('small',number(w.score)+' : '+number(w.against),row,'sx-caption');}
    if(!wars.length)make('small','No completed wars returned',historyBody,'sx-caption');
   }catch(e){if(current()){historyBody.replaceChildren();make('small','History unavailable',historyBody,'sx-caption');}}})()
  ]);}finally{if(serial===extraSerial)extrasBusy=false;}
 }
 async function load(force=false){
  if(busy||!live())return;busy=true;last=Date.now();refresh.disabled=true;
  try{const r=await v3('war-comparison','GET',auth);if(!live())return;if(r?.phase?.warId!==warId||!r.comparison)throw warProjectionError(r,warId);draw(r);void loadExtras(force);meta.textContent='Updated '+stamp(r.asOf);if(r.unavailable?.length)make('small',warEvidenceNote(r).replace(/^ \| /,''),content.querySelector('[data-comparison-section="sources"]')||content,'sx-caption');}
  catch(e){if(live()){extraSerial++;extrasBusy=false;extrasAt=0;supplement.replaceChildren();content.replaceChildren();meta.textContent=warLoadError(e);}}
  finally{busy=false;refresh.disabled=false;}
 }
 void load();return {tick:()=>{if(live()&&Date.now()-last>=60000)void load();}};
}
