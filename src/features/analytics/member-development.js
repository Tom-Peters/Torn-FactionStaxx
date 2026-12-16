function renderMemberDevelopment(parent,data,leadership=false){
 const members=Array.isArray(data?.members)?data.members:[];
 if(!members.length){make('p','No development data available.',parent,'sx-caption');return}
 const statusName={met:'Met all targets',review:'Verified missed target',insufficient:'Insufficient evidence',excluded:'Excluded',unknown_phase:'Unverified phase',no_targets:'No active targets'};
 const grid=make('div',null,parent,'sx-grid');
 if(leadership){
  featureCard(grid,'Members',fmt(members.length));
  featureCard(grid,'Review required',fmt(members.filter(m=>m.rolling?.missed>0).length));
  featureCard(grid,'All eligible days met',fmt(members.filter(m=>m.rolling?.eligible>0&&m.rolling.met===m.rolling.eligible).length));
  featureCard(grid,'Evidence gaps',fmt(members.filter(m=>m.rolling?.unknown>0||m.rolling?.unverified>0).length));
  const priorities=members.filter(m=>developmentPriorities(m.rolling).some(f=>f.priority==='priority'));
  const alert=featureCard(grid,'Repeated missed objectives',fmt(priorities.length));if(priorities.length)alert.classList.add('sx-warn');
  if(priorities.length){const urgent=make('details',null,parent,'sx-card');urgent.open=true;make('summary','Priority review \u00b7 '+priorities.length+' members',urgent,'sx-warn');for(const m of priorities){const row=make('div',null,urgent,'sx-row');make('span',m.name,row);make('span',developmentPriorities(m.rolling).filter(f=>f.priority==='priority').map(f=>f.label+' \u00d7'+f.missed).join(', '),row,'sx-warn')}}
  const summary=make('details',null,parent,'sx-card');make('summary','Compact weekly report',summary);renderWeeklySummary(summary,data,members);
  renderAttention(parent,data);
  renderFactionGoals(parent,data.factionGoals);
  renderFactionGains(parent,data,members);
  const qualified=members.filter(m=>Number.isFinite(m.growth?.daily));
  const total=make('div',null,parent,'sx-card');make('strong','Faction growth scenario',total);
  make('p',qualified.length+' / '+members.length+' members have sufficient captured gym evidence.',total,'sx-caption');
  const tiles=make('div',null,total,'sx-grid');
  for(const d of [30,60,90])featureCard(tiles,d+'-day logged pace',qualified.length?'+'+fmt(qualified.reduce((n,m)=>n+m.growth.projections.find(p=>p.days===d).gain,0)):'Unknown');
  make('p','Only included members. Linear scenario at captured 28-day gym-log pace, not a guaranteed forecast.',total,'sx-caption');
 }
 make('h3','Training compliance \u00b7 last 7 completed days',parent);
 make('p','Missing evidence is not failure. Only eligible days are assessed.',parent,'sx-caption');
 const search=leadership?make('input',null,parent):null;if(search){search.type='search';search.placeholder='Find member';search.setAttribute('aria-label','Find member')}
 const filter=leadership?make('select',null,parent):null;
 if(filter)for(const [v,t] of [['all','All members'],['priority','Repeated missed objectives'],['review','Verified missed targets'],['gap','Evidence gaps'],['streak','3+ day gym streak'],['inactive','2+ verified zero gym days'],['met','All eligible days met']]){const o=make('option',t,filter);o.value=v}
 const list=make('div',null,parent);
 function draw(){
  list.replaceChildren();
  const visible=members.filter(m=>{const q=search?.value.trim().toLowerCase()||'',r=m.rolling||{};return (!q||String(m.name).toLowerCase().includes(q)||String(m.id).includes(q))&&(!filter||filter.value==='all'||filter.value==='priority'&&developmentPriorities(r).some(f=>f.priority==='priority')||filter.value==='review'&&r.missed>0||filter.value==='gap'&&(r.unknown>0||r.unverified>0)||filter.value==='streak'&&m.consistency?.current>=3||filter.value==='inactive'&&m.consistency?.zero>=2||filter.value==='met'&&r.eligible>0&&r.met===r.eligible)}).sort((a,b)=>(b.rolling?.missed||0)-(a.rolling?.missed||0)||String(a.name).localeCompare(String(b.name)));
  if(!visible.length){make('p','No matching members.',list,'sx-caption');return}
  for(const m of visible){
   const card=make('details',null,list,'sx-card');card.style.margin='8px 0';card.open=!leadership;
   const r=m.rolling||{},w=m.weekly||{},g=m.growth;
   make('summary',m.name+' \u00b7 '+(m.objectivesEnabled?fmt(r.met)+' / '+fmt(r.eligible)+' days met':'Objectives disabled'),card,r.missed?'sx-warn':'sx-accent');
   fsReadableMetrics(card,[['Review days',fmt(r.missed),r.missed>0?'sx-warn':''],['Insufficient evidence',fmt(r.unknown)],['Unknown phase',fmt(r.unverified)],['Excluded days',fmt(r.excluded)]]);
   if(m.consistency){const c=m.consistency,g=make('div',null,card,'sx-grid');featureCard(g,'Gym streak',fmt(c.current)+' days');featureCard(g,'Longest streak',fmt(c.longest)+' days');featureCard(g,'Gym evidence',Number.isFinite(c.coverage)?c.coverage+'%':'Unknown');featureCard(g,'Verified zero streak',fmt(c.zero)+' days');make('p','Completed eligible days only. Unknown data interrupts streaks.',card,'sx-caption');}
   const priorities=developmentPriorities(r);
   if(priorities.length){const plan=make('div',null,card,'sx-card');make('strong','Suggested improvement plan',plan);for(const f of priorities)fsFocusRow(plan,f.label,f.missed+' verified missed days'+(f.priority==='priority'?' / Priority':''),developmentAdvice(f.key),f.priority==='priority');make('p','Review suggestions with leadership; missing evidence is not a missed objective.',plan,'sx-caption')}
   make('h3','Previous completed TCT week',card);
   make('p',stamp(data.week?.start)+' to '+stamp(data.week?.end)+' (end exclusive)',card,'sx-caption');
   const wk=make('div',null,card,'sx-grid');featureCard(wk,'Days met',fmt(w.met));featureCard(wk,'Review days',fmt(w.missed));featureCard(wk,'Evidence gaps',fmt((w.unknown||0)+(w.unverified||0)));featureCard(wk,'Excluded',fmt(w.excluded));
   for(const f of Object.values(w.fields||{})){const row=make('div',null,card,'sx-row');make('span',f.label,row);make('span',f.met+' met / '+f.missed+' missed / '+f.unknown+' unknown',row,'sx-caption')}
   const detail=make('details',null,card);make('summary','Daily evidence',detail);
   for(const day of w.days||[]){const row=make('div',null,detail,'sx-row');make('span',stamp(day.day).slice(0,10),row);make('span',statusName[day.status]||'Unknown',row,day.status==='review'?'sx-warn':day.status==='met'?'sx-good':'sx-caption')}
   renderTrendWeeks(card,m.trends);
   renderEfficiency(card,m.efficiency);
   if(m.recommendations?.length){const rc=make('div',null,card,'sx-card');make('strong','Suggested targets at captured pace',rc);for(const g of m.recommendations)make('p',g.days+' days \u00b7 '+fmt(g.target),rc,'sx-caption');make('p','Linear captured gym pace, not guaranteed.',rc,'sx-caption')}
   if(m.goals?.length){make('h3','Leadership goals',card);for(const goal of m.goals)renderGoalCard(card,goal)}
   if(m.trainingPlans?.length){make('h3','Individual training plans',card);for(const plan of m.trainingPlans)renderTrainingPlan(card,plan)}
   make('h3','Battle-stat growth scenario',card);
   if(!g){make('p','Not available for this member.',card,'sx-caption');continue}
   make('p',fmt(g.loggedDays)+' days with gym logs in '+fmt(g.span)+' completed calendar days. Captured gains: '+fmt(g.captured)+'.',card,'sx-caption');
   const forecast=make('div',null,card,'sx-grid');
   for(const p of g.projections||[]){const c=featureCard(forecast,p.days+' days',Number.isFinite(p.gain)?'+'+fmt(p.gain):'Insufficient evidence');if(Number.isFinite(p.total))make('p','Scenario total '+fmt(p.total),c,'sx-caption')}
   const milestone=nextStatMilestone(g);
   if(milestone){const goal=make('div',null,card,'sx-card');make('strong','Next battle-stat milestone: '+fmt(milestone.target),goal);make('p',fmt(milestone.remaining)+' remaining \u00b7 '+milestone.progress+'% of milestone',goal,'sx-caption');const bar=make('progress',null,goal);bar.max=100;bar.value=milestone.progress;bar.style.cssText='width:100%;accent-color:#38bdf8';make('p',milestone.days===null?'No reliable pace estimate':'Scenario at captured pace: '+fmt(milestone.days)+' days',goal,'sx-caption')}
   make('p','Captured calendar-day pace only; missing logs may understate growth. No compounding or assumed future training schedule.',card,'sx-caption');
  }
 }
 if(search)search.oninput=draw;if(filter)filter.onchange=draw;draw();
}
