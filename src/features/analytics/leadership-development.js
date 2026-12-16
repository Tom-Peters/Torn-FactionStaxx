function renderCircleDevelopment(parent,data,fresh){
 if(!data?.summary||!Array.isArray(data.members)||!Array.isArray(data.members[0]?.gaps)&&data.members.length){fsUiStatus(parent,'error','Growth review unavailable','This feature requires the updated Worker.');return}
 const members=data.members.filter(m=>validId(m?.id)&&typeof m.name==='string'&&Array.isArray(m.attention)&&Array.isArray(m.gaps)),models=new Map(members.map(m=>[m.id,growthReviewModel(m)]));
 const banner=make('div',null,parent,'fs-compact-context');make('p','Last 7 completed TCT days / '+phaseName(data.phase?.phase),banner,'sx-caption');
 if(data.paused)make('p','Training review alerts paused for the current phase. Historical outcomes remain visible.',banner,'sx-warn');
 const overview=make('div',null,parent,'fs-responsive-chart-pair fs-development-overview');const visual=make('div',null,overview,'fs-visual-ring-grid');const grid=make('div',null,overview,'fs-operation-metrics fs-review-metrics');
 const pick=mode=>{if(!fresh())return;circleReviewMode=mode;draw()};
 for(const [label,color,mode] of [['Review','#fbbf24','attention'],['Data gaps','#94a3b8','gaps'],['3+ day streak','#4ade80','streaks'],['Improving','#4ade80','improving'],['Declining','#fbbf24','declining'],['Approved absence','#a78bfa','absence']]){if(mode==='absence'&&!showAbsenceApprovals)continue;
  const n=members.filter(m=>growthReviewMatches(m,models.get(m.id),mode)).length;
  const tile=['attention','gaps','streaks'].includes(mode)?warVisualMeasure(visual,label,n,members.length,fmt(n)+' / '+members.length,color,()=>pick(mode)):operationMetric(grid,label,fmt(n),color,()=>pick(mode)).card;
  tile.dataset.reviewMode=mode;
 }
 const search=make('input',null,parent);search.type='search';search.placeholder='Find member or ID';search.value=circleReviewQuery;search.autocomplete='off';search.setAttribute('aria-label','Find development review member');search.style.width='100%';
 const searchUI=fsSearchControl(search);
 const choices=[['all','Everyone'],['attention','Needs review'],['gaps','Data gaps'],['streaks','Training streaks'],['improving','Improving'],['declining','Declining'],['absence','Approved absence'],['clear','No current flags'],['excluded','No eligible days']].filter(([mode])=>showAbsenceApprovals||mode!=='absence');
 if(!showAbsenceApprovals&&circleReviewMode==='absence')circleReviewMode='all';
 const filters=make('div',null,parent,'sx-tabs fs-review-filters'),tabs=choices.map(([key,label])=>[key,button(label,filters,()=>pick(key))]);
 const sort=caseSelect(parent,'Sort by',[['attention','Review priority'],['growth','Captured 28-day gains'],['streak','Gym streak'],['compliance','Verified days met'],['coverage','Objective evidence coverage'],['trend','Weekly trend'],['last','Last Torn action'],['name','Name A-Z']],circleReviewSort);sort.parentElement.classList.add('fs-review-sort');
 const controls=make('div',null,parent,'sx-tabs fs-review-controls'),layouts=[['cards',button('Review cards',controls,()=>{if(fresh()){circleReviewLayout='cards';draw()}})],['table',button('Compare table',controls,()=>{if(fresh()){circleReviewLayout='table';draw()}})]];
 const direction=button('Reverse sort',controls,()=>{if(fresh()){circleReviewReverse=!circleReviewReverse;draw()}});
 const reset=button('Clear filters',controls,()=>{if(!fresh())return;circleReviewMode='all';circleReviewQuery='';search.value='';sort.value=circleReviewSort='attention';circleReviewReverse=false;fsUiRefreshRelated();draw()});
 const options=fsCompactDetails(parent,'More filters & display',[grid,filters,sort.parentElement,controls]);
 const count=make('p','',parent,'sx-caption');count.setAttribute('role','status');
 const results=make('div',null,parent);const prefs=fsViewState('growth-review',()=>({expanded:new Set(),limit:25,filtersOpen:false}));const expanded=prefs.expanded;let limit=prefs.limit;options.open=prefs.filtersOpen;options.addEventListener('toggle',()=>{if(options.isConnected)prefs.filtersOpen=options.open;});
 const matches=m=>growthReviewMatches(m,models.get(m.id),circleReviewMode);
 function draw(){
  if(!fresh())return;searchUI.update();
  for(const [key,b] of tabs)b.setAttribute('aria-pressed',String(key===circleReviewMode));for(const b of parent.querySelectorAll('button[data-review-mode]'))b.setAttribute('aria-pressed',String(b.dataset.reviewMode===circleReviewMode));
  const q=search.value.trim().toLowerCase();
  const shown=members.filter(m=>matches(m)&&(!q||m.name.toLowerCase().includes(q)||String(m.id).includes(q)));
  shown.sort((a,b)=>compareGrowthReview(a,b,sort.value,circleReviewReverse,models));
  for(const [key,b] of layouts)b.setAttribute('aria-pressed',String(key===circleReviewLayout));
  direction.setAttribute('aria-pressed',String(circleReviewReverse));direction.textContent=circleReviewReverse?'Reversed sort':'Default sort';
  reset.disabled=!q&&circleReviewMode==='all'&&sort.value==='attention'&&!circleReviewReverse;
  options.querySelector('summary').textContent='Filters & display / '+(choices.find(([key])=>key===circleReviewMode)?.[1]||'Everyone');
  count.textContent=shown.length+' / '+members.length+' members match';fsCaptureRows(results,expanded);results.replaceChildren();prefs.limit=limit;
  if(!shown.length){emptyState(results,'No matching members','Try a different review filter or search.');return;}
  const metricKey=['growth','compliance','coverage','streak'].includes(sort.value)?sort.value:'growth';
  const rankTitle={growth:'Captured 28-day gains',compliance:'Verified 7-day compliance',coverage:'Objective evidence coverage',streak:'Current gym streak'}[metricKey];
  const leaders=shown.filter(m=>Number.isFinite(models.get(m.id)[metricKey])).sort((a,b)=>models.get(b.id)[metricKey]-models.get(a.id)[metricKey]||a.id-b.id).slice(0,5);
  if(leaders.length){const pct=metricKey==='coverage'||metricKey==='compliance';fsVisualBars(results,'Top '+leaders.length+' / '+rankTitle,leaders.map(m=>[m.name,models.get(m.id)[metricKey]*(metricKey==='compliance'?100:1),'#38bdf8']),v=>pct?Math.round(v)+'%':fmt(v)+(metricKey==='streak'?'d':''),pct?100:null);if(metricKey==='growth')make('small','Captured gains, not a training efficiency ranking.',results,'sx-caption');}
  if(circleReviewLayout==='table'){
   make('p','7-day compliance is ranked only with full evidence. 28-day gains are captured totals, not an efficiency ranking.',results,'sx-caption');
   const wrap=mobileTableWrap(results,'Member development comparison'),table=make('table',null,wrap,'fs-roster-table fs-wide-table fs-roster-compare'),head=make('tr',null,make('thead',null,table));
   for(const [key,label] of [['name','Member'],['attention','Review'],['compliance','7d met'],['coverage','Evidence'],['streak','Streak'],['growth','28d gain'],['trend','Trend']]){const th=make('th',null,head);th.scope='col';button(label+(sort.value===key?' *':''),th,()=>{if(!fresh())return;circleReviewReverse=sort.value===key?!circleReviewReverse:false;sort.value=circleReviewSort=key;draw()});}
   const body=make('tbody',null,table);for(const m of shown.slice(0,limit)){const v=models.get(m.id),tr=make('tr',null,body),name=make('td',null,tr);link(m.name,'profiles.php?XID='+m.id,name);circleMemberButton(name,m.id,'circle_development',fresh,'Intel');
    const statuses={absence:showAbsenceApprovals?'Approved absence':'Not assessed',attention:v.attention+' review',gaps:'Evidence gaps',clear:'No current flags',excluded:'No eligible days'};
    for(const [value,tone] of [[statuses[v.status],v.status==='attention'?'warn':v.status==='clear'?'good':'unknown'],[v.compliance===null?'--':fmt(v.met)+'/'+fmt(v.eligible),v.compliance===null?'unknown':v.compliance===1?'good':'normal'],[v.coverage===null?'--':fmt(v.coverage)+'%',v.coverage===100?'good':'unknown'],[v.streak===null?'--':fmt(v.streak)+'d',v.streak===null?'unknown':v.streak>=3?'good':'normal'],[v.growth===null?'--':'+'+fmt(v.growth)+(v.loggedDays!==null&&v.span!==null?' ('+v.loggedDays+'/'+v.span+'d)':''),v.growth===null?'unknown':'normal'],[v.trend===null?'--':(v.trend>0?'+':'')+fmt(v.trend)+' pp',v.trend===null?'unknown':v.trend>0?'good':v.trend<0?'warn':'normal']]){const td=make('td',value,tr);td.dataset.tone=tone;}
   }fsMoreRows(results,shown.length,limit,()=>{limit+=25;draw();});return;
  }
  const fragment=document.createDocumentFragment();
  for(const m of shown.slice(0,limit)){
   const r=m.rolling||{},c=m.consistency||{},g=m.growth,eff=m.efficiency,v=models.get(m.id);
   const card=make('details',null,fragment,'sx-card fs-member-detail fs-circle-member fs-player-card fs-scan-growth');card.style.setProperty('--fs-scan-colour',v.status==='attention'?'#fbbf24':v.status==='clear'?'#4ade80':v.status==='gaps'?'#94a3b8':'#60a5fa');fsRememberRow(card,m.id,expanded);
   const heading=make('summary',null,card,'fs-growth-player-summary'),line=make('div',null,heading,'sx-row');
   make('strong',m.name,line);
   make('span',v.status==='absence'?(showAbsenceApprovals?'Approved absence':'Not assessed'):v.status==='attention'?v.attention+' review':v.status==='gaps'?'Evidence gaps':v.status==='excluded'?'No eligible days':'No current flags',line,v.status==='attention'?'sx-warn':v.status==='clear'?'sx-good':'sx-caption');
   const summary=make('div',null,heading,'fs-circle-member-metrics');
   for(const [label,value,ratio,tone] of [['7d met',v.compliance===null?'--':fmt(v.met)+'/'+fmt(v.eligible),v.compliance,v.compliance===null?'unknown':v.compliance===1?'good':'normal'],['Evidence',v.coverage===null?'--':fmt(v.coverage)+'%',v.coverage===null?null:v.coverage/100,v.coverage===null?'unknown':v.coverage===100?'good':'normal'],['Gym streak',v.streak===null?'--':fmt(v.streak)+'d',null,v.streak===null?'unknown':'good'],['28d gain',v.growth===null?'--':'+'+fmt(v.growth),null,v.growth===null?'unknown':'good']]){
    const cell=make('span',null,summary);make('small',label,cell,'sx-caption');const number=make('strong',value,cell);number.dataset.tone=tone;
    if(Number.isFinite(ratio)){const track=make('span',null,cell,'fs-review-progress');track.setAttribute('aria-hidden','true');const fill=make('span',null,track);fill.style.width=Math.max(0,Math.min(100,ratio*100))+'%';}
   }
   fsLazyDetails(card,fresh,()=>{
    const content=make('div',null,card);circleMemberButton(content,m.id,'circle_development',fresh);link('Open Torn profile','profiles.php?XID='+m.id,content);
    if(m.attention.length)fsReadableNotes(content,'Evidence-backed review',m.attention.map(a=>a.label)).dataset.tone='warn';
    if(m.gaps.length)fsReadableNotes(content,'Evidence gaps (not failures)',m.gaps.map(a=>a.label)).dataset.tone='unknown';
    const tiles=make('div',null,content,'fs-member-grid');
    memberTile(tiles,'Training coverage',Number.isFinite(c.coverage)?c.coverage+'%':'--','#38bdf8',fmt(c.known)+' / '+fmt(c.eligible)+' eligible days');
    memberTile(tiles,'Longest streak',c.known?fmt(c.longest)+'d':'--','#4ade80','Eligible days');
    fsUiDrawWeeklyProgress(content,fsUiWeeklyProgress(m.trends));
    memberTile(tiles,'Gym efficiency',eff?.comparable?Math.round(eff.ratio*100)+'%':'--','#38bdf8','Against personal baseline');
    memberTile(tiles,'Latest total',fmt(g?.baseline),'#38bdf8',g?.baselineAt?stamp(g.baselineAt):'No fresh reading');
    memberTile(tiles,'Logged gain / total',Number.isFinite(g?.loggedPercent)?g.loggedPercent.toFixed(2)+'%':'--','#4ade80','Gain / latest total; not period growth rate');
    make('p','Last Torn action: '+(Number.isFinite(m.lastAction)?stamp(m.lastAction*1000):'Unknown'),content,'sx-caption');
    const calendar=make('div',null,content,'fs-week-grid');
    for(const d of r.days||[]){const cell=make('div',null,calendar,'fs-week-cell');make('span',tctDate(d.day).slice(8),cell,'sx-caption');const status=make('strong',({met:'OK',review:'Review',excluded:'Rest',insufficient:'?',unknown_phase:'?',no_targets:'--'})[d.status]||'?',cell);status.style.color=d.status==='met'?'#4ade80':d.status==='review'?'#fbbf24':'#94a3b8';calendarCell(cell,d.status,tctDate(d.day))}
    if(g){
     make('h4','Captured gym gains',content);make('p',fmt(g.loggedDays)+' / '+fmt(g.span)+' calendar days with captured logs',content,'sx-caption');
     const gains=new Map((m.gains||[]).map(d=>[d.day,d.gain])),peak=Math.max(1,...gains.values()),chart=make('div',null,content,'fs-circle-gain-chart');
     chart.setAttribute('role','img');chart.setAttribute('aria-label','Daily captured gym gains; exact values listed below.');chartScale(content,fmt(peak),'Daily chart maximum');content.insertBefore(content.lastChild,chart);const gainRows=[];
     for(let day=g.from;Number.isFinite(day)&&day<g.to&&chart.childElementCount<28;day+=86400000){const n=gains.get(day),col=make('span',null,chart);col.title=tctDate(day)+': '+(Number.isFinite(n)?'+'+fmt(n):'No captured log');evidenceBar(col,n,peak,'#4ade80');gainRows.push([day,n]);}
     if(gainRows.length){chartDates(content,tctDate(gainRows[0][0]),tctDate(gainRows[gainRows.length-1][0]));chartKey(content,[['Captured gains','#4ade80'],['No captured log','#526176']]);const detail=make('details',null,content,'fs-member-detail');make('summary','Daily gain values / '+gainRows.length+' days',detail);for(const [day,n] of gainRows){const row=make('div',null,detail,'sx-row');make('span',tctDate(day),row);make('strong',Number.isFinite(n)?'+'+fmt(n):'Unknown',row,Number.isFinite(n)?'sx-good':'sx-caption');}}
     make('p','Grey = no captured log; not a confirmed zero.',content,'sx-caption');
     for(const p of g.projections||[])if(Number.isFinite(p.total)){const row=make('div',null,content,'sx-row');make('span',p.days+'-day scenario',row);make('strong',fmt(p.total),row,'sx-accent')}
    }
    for(const goal of m.goals||[])renderGoalCard(content,goal);
   });
  }
  results.append(fragment);fsMoreRows(results,shown.length,limit,()=>{limit+=25;draw();});
  if(!shown.length)fsUiStatus(results,'empty','No matching members','Try changing the search or review filters.');
 }
 search.addEventListener('input',()=>{if(fresh()){circleReviewQuery=search.value;fsUiRefreshRelated();}});fsDebouncedSearch(search,()=>{limit=25;draw();},fresh);sort.onchange=()=>{if(fresh()){limit=25;circleReviewSort=sort.value;circleReviewReverse=false;draw()}};draw();
 make('p','Review flags use recorded evidence, not proof of misconduct. Streaks count eligible days; unknown evidence interrupts a streak.',parent,'sx-caption');
}
