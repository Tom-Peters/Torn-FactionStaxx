function developmentPriorities(rolling){
 const fields=Object.entries(rolling?.fields||{}).filter(([,f])=>Number.isInteger(f?.missed)&&f.missed>0).map(([key,f])=>({key,label:typeof f.label==='string'?f.label:key,missed:f.missed,met:Number.isInteger(f.met)&&f.met>=0?f.met:0,unknown:Number.isInteger(f.unknown)&&f.unknown>=0?f.unknown:0}));
 return fields.sort((a,b)=>b.missed-a.missed||a.key.localeCompare(b.key)).map(f=>({...f,priority:f.missed>=2?'priority':'review'}));
}
function nextStatMilestone(growth){
 const base=growth?.baseline,pace=growth?.daily;
 if(!Number.isFinite(base)||base<0)return null;
 const scale=Math.pow(10,Math.max(3,Math.floor(Math.log10(Math.max(1,base)))));
 const target=[scale,2*scale,5*scale,10*scale].find(n=>n>base);
 if(!Number.isFinite(target))return null;
 const remaining=target-base,days=Number.isFinite(pace)&&pace>0?Math.ceil(remaining/pace):null;
 return {target,remaining,progress:Math.min(100,Math.round(base/target*100)),days:Number.isSafeInteger(days)?days:null};
}
function developmentAdvice(key){
 return ({gym:'Reserve energy for the planned training phase and review daily gym energy.',energyRefill:'Set a daily reminder to check the energy refill before TCT reset.',nerveRefill:'Check the nerve refill before TCT reset.',xanax:'Review the planned drug and cooldown schedule.',attacks:'Review the objective and coordinate available energy with leadership.'})[key]||'Review the target with leadership and plan the next eligible day.';
}
function renderWeeklySummary(parent,data,members){
 const card=make('div',null,parent,'sx-card');card.style.margin='8px 0';
 make('h3','Weekly leadership overview',card);
 make('p',stamp(data.week?.start).slice(0,10)+' to '+stamp(data.week?.end).slice(0,10)+' TCT (end exclusive)',card,'sx-caption');
 const brief=data.weeklyBrief;
 if(brief){const grid=make('div',null,card,'sx-grid');featureCard(grid,'Evidence coverage',Number.isFinite(brief.coverage)?brief.coverage+'%':'Unknown');featureCard(grid,'Verified missed days',fmt(brief.missed));featureCard(grid,'3+ day training streak',fmt(brief.recentTrainingStreakMembers));featureCard(grid,'2+ verified zero gym days',fmt(brief.recentVerifiedZeroGymMembers));make('p','Streak and inactivity counts use recent completed eligible days, not only the previous week.',card,'sx-caption');}
 if(brief)fsVisualBars(card,'Completed-day outcomes',[['Met',brief.met,'#4ade80'],['Missed',brief.missed,'#fbbf24'],['Excluded',brief.excluded,'#94a3b8']]);
 const rows=members.slice().sort((a,b)=>(b.weekly?.missed||0)-(a.weekly?.missed||0)||String(a.name).localeCompare(String(b.name)));
 const roster=fsVisualDetails(card,'Member-by-member weekly results ('+rows.length+')');
 const table=make('table',null,roster,'fs-workspace-table fs-roster-table fs-weekly-table');table.style.cssText='width:100%;border-collapse:collapse;font-size:13px;table-layout:fixed';
 const header=make('tr',null,make('thead',null,table));
 for(const [label,width] of [['Member','40%'],['Met','15%'],['Missed','15%'],['Gap','15%'],['Excl.','15%']]){const h=make('th',label,header);h.scope='col';h.style.cssText='width:'+width+';text-align:left;padding:4px;color:#94a3b8'}
 const body=make('tbody',null,table);
 for(const m of rows){
  const w=m.weekly||{},tr=make('tr',null,body);tr.style.borderTop='1px solid #26374e';
  for(const [value,cls] of [[m.name,''],[fmt(w.met),'sx-good'],[fmt(w.missed),w.missed>0?'sx-warn':''],[Number.isFinite(w.unknown)&&Number.isFinite(w.unverified)?fmt(w.unknown+w.unverified):'\u2014','sx-caption'],[fmt(w.excluded),'sx-caption']]){const td=make('td',value,tr,cls);td.style.cssText='padding:5px 3px;overflow-wrap:anywhere'}
 }
 fsUiExplain(card,'Reading this report','Missing evidence and excluded days are not failures.',['Counts represent completed days, not attacks or individual objectives.','Gap = insufficient evidence or unknown phase.']);
 return card;
}
function renderGoalCard(parent,g){
 const card=make('section',null,parent,'sx-card fs-development-goal');
 const head=make('div',null,card,'fs-goal-head');make('h3',g.days+'-day goal',head);make('strong',({met:'Met',overdue:'Past due',active:'In progress',unknown:'Awaiting verified stats'}[g.status]||'Unknown'),head,g.status==='met'?'sx-good':g.status==='overdue'?'sx-warn':'sx-caption');
 make('p','Due '+tctDate(g.due)+' TCT',card,'sx-caption');
 const grid=make('div',null,card,'sx-grid');featureCard(grid,'Target stats',fmt(g.target));featureCard(grid,'Remaining',fmt(g.remaining));
 const progress=make('div',null,card,'fs-visual-line');make('span','Goal progress',progress);make('strong',Number.isFinite(g.progress)?g.progress+'%':'Unknown',progress);fsVisualTrack(progress,g.progress,100,g.status==='met'?'#4ade80':'#38bdf8');
 make('p',Number.isFinite(g.eta)?'Captured gym pace scenario: '+fmt(g.eta)+' days remaining':'No reliable ETA',card,'sx-caption');
}
