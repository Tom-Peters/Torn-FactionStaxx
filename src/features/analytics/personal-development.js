function renderOwnDevelopment(parent,data,player){
 const m=(data?.members||[]).find(x=>x.id===player);
 if(!m){make('p','Personal development data unavailable.',parent,'sx-caption');return}
 const r=m.rolling||{},c=m.consistency||{},g=m.growth;
 const readiness=make('div',null,parent,'fs-visual-ring-grid');
 warVisualMeasure(readiness,'Eligible days met',r.met,r.eligible,Number.isFinite(r.eligible)&&r.eligible>0?fmt(r.met)+' / '+fmt(r.eligible):'Unknown','#4ade80');
 if(Number.isFinite(r.met)&&Number.isFinite(r.missed)&&Number.isFinite(r.eligible))warVisualMeasure(readiness,'Verified outcomes',r.met+r.missed,r.eligible,fmt(r.met+r.missed)+' / '+fmt(r.eligible),'#38bdf8');
 const summary=make('div',null,parent,'sx-card fs-member-summary');make('div','LAST 7 COMPLETED DAYS',summary,'sx-caption');
 make('strong','Training review',summary,'fs-summary-value');
 make('div',fmt(r.missed)+' review \u00b7 '+fmt(r.unknown)+' incomplete \u00b7 '+fmt(r.excluded)+' excluded',summary,'sx-caption');
 const grid=make('div',null,parent,'fs-member-grid');
 memberTile(grid,'Gym streak',Number.isFinite(c.current)?fmt(c.current)+'d':'\u2014','#4ade80','Eligible days');
 memberTile(grid,'Longest streak',Number.isFinite(c.longest)?fmt(c.longest)+'d':'\u2014','#38bdf8');
 memberTile(grid,'Captured growth',Number.isFinite(g?.captured)?'+'+fmt(g.captured):'\u2014','#4ade80','Completed log days');
 memberTile(grid,'Daily logged pace',Number.isFinite(g?.daily)?'+'+fmt(g.daily):'\u2014','#a78bfa','Historical scenario');
 const calendar=make('div',null,parent,'sx-card fs-member-detail');make('strong','Last 7 completed days',calendar);
 const days=make('div',null,calendar,'fs-week-grid'),today=Math.floor(Date.now()/86400000)*86400000;
 for(let offset=7;offset>0;offset--){const at=today-offset*86400000,d=(r.days||[]).find(x=>x.day===at),status=d?.status||'insufficient',cell=make('div',null,days,'fs-week-cell');make('span',new Date(at).toISOString().slice(8,10),cell,'sx-caption');const label=({met:'OK',review:'Review',excluded:'Rest',insufficient:'?',unknown_phase:'?',no_targets:'--'})[status]||'?';const value=make('strong',label,cell);value.style.color=status==='met'?'#4ade80':status==='review'?'#fbbf24':'#94a3b8';calendarCell(cell,status,new Date(at).toISOString().slice(0,10))}
 const comparison=fsVisualDetails(parent,'Weekly performance comparison');fsDecorateDisclosure(comparison,'chart');
 fsUiDrawWeeklyProgress(comparison,fsUiWeeklyProgress(m.trends));
 const weeks=(m.trends||[]).slice().sort((a,b)=>b.start-a.start).slice(0,2);
 for(const week of weeks){const row=make('div',null,comparison,'sx-row');make('span',stamp(week.start).slice(0,10),row);make('strong',fmt(week.met)+' / '+fmt(week.eligible)+' eligible days',row,'sx-good')}
 if(!weeks.length)make('p','No completed-week comparison captured.',comparison,'sx-caption');
 const records=fsVisualDetails(parent,'Personal records & milestones');fsDecorateDisclosure(records,'chart');
 const best=(m.gains||[]).filter(d=>Number.isFinite(d.gain)).sort((a,b)=>b.gain-a.gain)[0];
 if(best)make('p','Best captured gym day: +'+fmt(best.gain)+' / '+stamp(best.day).slice(0,10),records,'sx-good');
 if(c.longest>=7)make('p','Milestone: 7 eligible-day gym streak',records,'sx-good');
 if(c.longest>=30)make('p','Milestone: 30 eligible-day gym streak',records,'sx-good');
 if(g?.baseline>=1000000)make('p','Milestone: 1 million total battle stats',records,'sx-good');
 if(g?.baseline>=10000000)make('p','Milestone: 10 million total battle stats',records,'sx-good');
 if(!best&&!Number.isFinite(c.longest))make('p','Awaiting captured records.',records,'sx-caption');
 const priorities=developmentPriorities(r),plan=make('section',null,parent,'sx-card fs-priority-card');parent.insertBefore(plan,readiness);
 make('strong','Your next focus',plan);
 if(!priorities.length)make('p','No verified missed-objective flags. Continue following your current faction phase.',plan,'sx-good');
 for(const f of priorities.slice(0,3))fsFocusRow(plan,f.label,f.missed+' missed',developmentAdvice(f.key),f.priority==='priority');
 if(allowedFeature('objectives'))button('View today\u2019s objectives',plan,()=>{objectivePeriod='today';void selectFeature('objectives')},'sx-primary');
 if(m.goals?.length){const goals=fsVisualDetails(parent,'Your goals ('+m.goals.length+')');fsDecorateDisclosure(goals,'dashboard');for(const goal of m.goals)renderGoalCard(goals,goal)}
 if(m.trainingPlans?.length){const plans=fsDetailPanel(parent,'Individual training plans','sx-card fs-member-detail');fsDecorateDisclosure(plans,'dashboard');for(const p of m.trainingPlans)renderTrainingPlan(plans,p)}
 const milestone=nextStatMilestone(g);
 if(milestone){
  const card=make('div',null,parent,'sx-card fs-member-detail');parent.insertBefore(card,calendar);make('div','NEXT STAT MILESTONE',card,'sx-caption');make('strong',fmt(milestone.target),card,'fs-summary-value');
  const bar=make('div',null,card,'fs-objective-track'),fill=make('span',null,bar);fill.style.width=milestone.progress+'%';
  make('p',fmt(milestone.remaining)+' remaining \u00b7 '+(milestone.days===null?'No reliable ETA':'~'+fmt(milestone.days)+' days at captured pace'),card,'sx-caption');
 }
 const evidence=fsDetailPanel(parent,'Weekly objective history','sx-card fs-member-detail');fsDecorateDisclosure(evidence,'storage');
 for(const day of m.weekly?.days||[]){const row=make('div',null,evidence,'sx-row');make('span',stamp(day.day).slice(0,10),row);make('span',({met:'Met',review:'Review',insufficient:'Incomplete',excluded:'Excluded',unknown_phase:'Unknown phase',no_targets:'No targets'})[day.status]||'Unknown',row,day.status==='met'?'sx-good':day.status==='review'?'sx-warn':'sx-caption')}
 renderTrendWeeks(evidence,m.trends);
 const more=fsDetailPanel(parent,'Training efficiency & growth scenarios','sx-card fs-member-detail');fsDecorateDisclosure(more,'chart');renderEfficiency(more,m.efficiency);
 const projections=make('div',null,more,'fs-member-grid');for(const p of g?.projections||[])memberTile(projections,p.days+' days',Number.isFinite(p.gain)?'+'+fmt(p.gain):'\u2014','#38bdf8','Captured pace');
 make('p','Missing evidence is not a missed target. Growth scenarios use historical captured gains, not a guaranteed forecast.',more,'sx-caption');
}
