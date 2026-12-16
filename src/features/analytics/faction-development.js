function renderFactionGains(parent,data,members){
 const known=members.filter(m=>Number.isFinite(m.growth?.baseline)),card=make('div',null,parent,'sx-card');
 make('h3','Faction battle-stat milestones',card);make('p',known.length+' / '+members.length+' members with a recent verified total. Incomplete roster coverage is not a faction total.',card,'sx-caption');
 if(known.length){const baseline=known.reduce((n,m)=>n+m.growth.baseline,0),milestone=nextStatMilestone({baseline});featureCard(card,'Verified subtotal',fmt(baseline));if(milestone){make('p','Next subtotal milestone: '+fmt(milestone.target)+' \u00b7 '+milestone.progress+'%',card,'sx-caption');const progress=make('progress',null,card);progress.max=100;progress.value=milestone.progress;progress.style.cssText='width:100%;accent-color:#38bdf8'}}
 const history=Array.isArray(data.gainHistory)?data.gainHistory:[],values=history.filter(d=>Number.isFinite(d.gain));
 make('h3','28-day captured gym gains',card);make('p',values.length?fmt(values.reduce((n,d)=>n+d.gain,0))+' captured across '+values.length+' recorded days':'No captured gym gains',card,'sx-caption');
 if(values.length){const max=Math.max(0,...values.map(d=>d.gain)),chart=make('div',null,card,'fs-development-gain-chart');chart.setAttribute('role','img');chart.setAttribute('aria-label','Daily captured gym gains; cyan bars are captured gains, green marks are captured zero, grey marks are missing evidence');
 chartScale(card,fmt(max),'Peak daily gain');card.insertBefore(card.lastElementChild,chart);
 for(const d of history){const bar=make('div',null,chart);evidenceBar(bar,d.gain,max,d.gain===0?'#4ade80':'#38bdf8');bar.title=tctDate(d.day)+': '+(Number.isFinite(d.gain)?fmt(d.gain)+' from '+d.players+' members':'No captured data');}
 chartDates(card,tctDate(history[0].day),tctDate(history.at(-1).day));chartKey(card,[['Captured gain','#38bdf8'],['Captured zero','#4ade80'],['No evidence','#526176']]);
 const details=make('details',null,card);make('summary','Daily values and coverage',details);for(const d of history.slice().reverse()){const row=make('div',null,details,'sx-row');make('span',tctDate(d.day),row);make('span',Number.isFinite(d.gain)?fmt(d.gain)+' \u00b7 '+d.players+' members':'Unknown',row,'sx-caption')}}
 make('p','Gains are from captured player gym logs, not observed stat differences. Uncaptured data is unknown.',card,'sx-caption');
}
function renderEfficiency(parent,e){
 if(!e)return;
 const card=make('div',null,parent,'sx-card');make('strong','Personal training efficiency',card);
 const ratio=Number.isFinite(e.ratio)?Math.round(100*e.ratio):null;
 const measures=make('div',null,card,'fs-visual-ring-grid');warVisualMeasure(measures,'Historical gain / energy',ratio,Math.max(100,ratio??0),ratio===null?'Unknown':ratio+'%',!e.comparable||ratio===null?'#94a3b8':ratio<80?'#fbbf24':'#4ade80');
 if(ratio===null)make('small','Insufficient comparable gym logs',card,'sx-caption');
 else if(e.comparable&&ratio<80)make('small','Below comparable historical baseline',card,'sx-warn');
 make('p',fmt(e.matched)+' / '+fmt(e.sessions)+' matched sessions \u00b7 preceding 28-day same-stat baseline',card,'sx-caption');
 make('p',e.comparable?'Comparable captured sessions; review gym, happiness and perks if below baseline.':'Partial evidence; no negative performance flag.',card,'sx-caption');
 fsVisualBars(card,'Comparable gym gains',[['Captured gain',e.actual,'#38bdf8'],['Baseline expectation',e.expected,'#94a3b8']],fmt);
}
function renderAttention(parent,data){
 const items=Array.isArray(data.attention)?data.attention:[];
 const card=make('section',null,parent,'sx-card fs-attention-board');make('h3','Leadership attention centre',card);
 if(!Array.isArray(data.attention)){emptyState(card,'Review evidence unavailable','Refresh to check the latest evidence.');return;}
 const categories=[['objectives','Missed objectives'],['inactivity','Inactivity'],['goals','Overdue goals'],['efficiency','Efficiency'],['trend','Declining compliance']];
 const totalFlags=items.reduce((n,m)=>n+(Array.isArray(m.items)?m.items.length:0),0);
 const grid=make('div',null,card,'sx-grid');featureCard(grid,'Members to review',fmt(items.length));featureCard(grid,'Review flags',fmt(totalFlags));
 if(!items.length){make('p','No evidence-backed review flags',card,'sx-good');make('p','Missing data is not a failure.',card,'sx-caption');return;}
 const counts=categories.map(([key,label])=>[key,label,items.filter(m=>(m.items||[]).some(i=>i.kind===key)).length]);
 fsVisualBars(card,'Members affected by category',counts.map(([,label,n])=>[label,n,'#fbbf24']),fmt,items.length);
 make('p','Members can appear in multiple categories. Review evidence before taking action; missing data is not a failure.',card,'sx-caption');
 const tools=make('div',null,card,'fs-attention-tools'),filter=make('select',null,tools);filter.setAttribute('aria-label','Filter review flags');
 for(const [k,v,n] of [['all','All categories',items.length],...counts]){const o=make('option',v+' ('+n+')',filter);o.value=k;}
 const search=make('input',null,tools);search.type='search';search.placeholder='Find member';search.setAttribute('aria-label','Find member requiring review');
 const result=make('p',null,card,'sx-caption');result.setAttribute('role','status');
 const list=make('div',null,card,'fs-scan-list');const draw=()=>{list.replaceChildren();let shown=0;const query=search.value.trim().toLowerCase();
 for(const m of items){if(query&&!String(m.name).toLowerCase().includes(query))continue;const matched=(m.items||[]).filter(i=>filter.value==='all'||i.kind===filter.value);if(!matched.length)continue;shown++;
 const row=make('div',null,list,'sx-card fs-scan-player');row.style.setProperty('--fs-scan-colour','#fbbf24');const head=make('div',null,row,'fs-scan-title');make('strong',m.name,head);make('small',matched.length+' review flag'+(matched.length===1?'':'s'),head,'sx-warn');
 const reasons=make('ul',null,row,'fs-decision-list fs-decision-warnings');for(const i of matched)make('li',i.label,reasons);}
 result.textContent=shown+' of '+items.length+' members';if(!shown)make('p','No matching flags',list,'sx-caption');};filter.onchange=draw;search.oninput=draw;draw();
}
function renderFactionGoals(parent,goals){
 for(const g of goals||[]){const card=make('section',null,parent,'sx-card fs-development-goal');
 const head=make('div',null,card,'fs-goal-head');make('h3',g.days+'-day faction goal',head);make('strong','+'+g.percent+'%',head,'sx-accent');
 make('p','Due '+tctDate(g.due)+' TCT / '+({met:'Captured target met',ended:'Window ended; evidence may be incomplete',active:'In progress'}[g.status]||'Unknown'),card,g.status==='met'?'sx-good':'sx-caption');
 const grid=make('div',null,card,'sx-grid');featureCard(grid,'Captured gains',fmt(g.gain));featureCard(grid,'Target gains',fmt(g.target));
 const progress=make('div',null,card,'fs-visual-line');make('span','Goal progress',progress);make('strong',Number.isFinite(g.progress)?g.progress+'%':'Unknown',progress);fsVisualTrack(progress,g.progress,100,g.status==='met'?'#4ade80':'#38bdf8');
 const coverage=make('div',null,card,'fs-visual-line');make('span','Baseline cohort recorded',coverage);make('strong',fmt(g.recorded)+' / '+fmt(g.cohort),coverage);fsVisualTrack(coverage,g.recorded,g.cohort,'#a78bfa');
 make('p',fmt(g.available)+' currently eligible. Fixed starting cohort, not net stat growth.',card,'sx-caption');
 }
}
function renderMonthly(parent,data){
 const members=(data.members||[]).filter(m=>m.monthly),period=data.months;
 make('h3','Monthly faction performance',parent);
 if(!period){make('p','Monthly report unavailable. Server update required.',parent,'sx-caption');return}
 make('p',tctDate(period.start)+' to '+tctDate(period.end)+' TCT (end exclusive)',parent,'sx-caption');
 const gain=members.filter(m=>Number.isFinite(m.monthly.captured?.gain)),scored=members.filter(m=>Number.isFinite(m.monthly.compliance)),up=members.filter(m=>m.monthly.change>0),down=members.filter(m=>m.monthly.change<0);
 const chart=make('div',null,parent,'fs-visual-ring-grid');warVisualMeasure(chart,'Comparable compliance',scored.length,members.length,scored.length+' / '+members.length,'#38bdf8');
 const grid=make('div',null,parent,'sx-grid');featureCard(grid,'Captured gym gains',gain.length?fmt(gain.reduce((n,m)=>n+m.monthly.captured.gain,0)):'Unknown');
 const unchanged=members.filter(m=>Number.isFinite(m.monthly.change)&&m.monthly.change===0).length,unknown=members.filter(m=>!Number.isFinite(m.monthly.change)).length;
 fsVisualBars(parent,'Monthly change by member count',[['Improved',up.length,'#4ade80'],['Unchanged',unchanged,'#38bdf8'],['Declined',down.length,'#fbbf24'],['Not comparable',unknown,'#94a3b8']],fmt,members.length);
 const filter=make('select',null,parent);filter.setAttribute('aria-label','Rank monthly results by');for(const [k,v] of [['gain','Captured gains'],['compliance','Compliance'],['change','Improvement'],['review','Attention required']]){const o=make('option',v,filter);o.value=k}
 const list=make('div',null,parent);function draw(){list.replaceChildren();const metric=m=>filter.value==='gain'?m.monthly.captured?.gain:filter.value==='compliance'?m.monthly.compliance:filter.value==='change'?m.monthly.change:m.monthly.review?.missed;
 const ranked=members.filter(m=>Number.isFinite(metric(m))).sort((a,b)=>metric(b)-metric(a)||a.id-b.id);
 const unknown=members.filter(m=>!Number.isFinite(metric(m)));let rank=0,last=null;
 for(const [idx,m] of [...ranked,...unknown].entries()){const x=m.monthly,c=make('details',null,list,'sx-card fs-player-card');const v=metric(m);if(Number.isFinite(v)&&v!==last)rank=idx+1;last=v;const key=filter.value,display=Number.isFinite(v)?key==='compliance'?v+'%':key==='change'?(v>0?'+':'')+v+' pp':fmt(v):'Unknown';
 fsPlayerSummary(c,(Number.isFinite(v)?'#'+rank+' \u00b7 ':'')+m.name,key==='gain'?'Captured gains':key==='compliance'?'Compliance':key==='change'?'Monthly change':'Review days',display,fmt(x.captured?.days)+' recorded gym days',!Number.isFinite(v)?'unknown':key==='review'&&v>0||key==='change'&&v<0?'warn':'neutral');
 if(key==='compliance'&&Number.isFinite(v))fsVisualTrack(c,v,100,'#4ade80');
 fsReadableMetrics(c,[['Gym gains',fmt(x.captured?.gain)],['Recorded days',fmt(x.captured?.days)],['Compliance',Number.isFinite(x.compliance)?x.compliance+'%':'Unknown'],['Change',Number.isFinite(x.change)?(x.change>0?'+':'')+x.change+' pp':'Unknown'],['Review days',fmt(x.review?.missed),x.review?.missed>0?'sx-warn':''],['Insufficient evidence',fmt(x.review?.unknown)],['Unknown phase',fmt(x.review?.unverified)]]);}
 }filter.onchange=draw;draw();
 fsUiExplain(parent,'Ranking criteria','Captured data only; incomplete records are not ranked as zero.',['Compliance: at least 7 eligible days with complete outcome evidence.','Improvement compares consecutive completed TCT months.']);
}
function renderTrainingPlan(parent,plan){
 const card=make('div',null,parent,'sx-card');card.style.margin='6px 0';
 make('strong',plan.days+'-day goal \u00b7 '+fmt(plan.target),card);
 const labels={met:'Goal reached',overdue:'Deadline passed; review goal with leadership',absence:showAbsenceApprovals?'Paused for approved absence':'Training plan paused',paused:'Training paused during current faction phase',unknown_phase:'Awaiting verified faction phase',insufficient:'Insufficient verified goal evidence',active:'Training plan active'};
 make('p',labels[plan.state]||'Plan unavailable',card,plan.state==='active'||plan.state==='met'?'sx-good':'sx-caption');
 if(plan.state!=='active')return;
 const grid=make('div',null,card,'sx-grid');featureCard(grid,'Days remaining',fmt(plan.daysRemaining??plan.calendarDays));featureCard(grid,'Daily stat gain',fmt(plan.dailyGain));featureCard(grid,'Estimated gym E/day',fmt(plan.dailyEnergy));featureCard(grid,'Gain per energy',Number.isFinite(plan.gainPerEnergy)?plan.gainPerEnergy.toFixed(2):'Unknown');
 make('p',fmt(plan.sessions)+' captured sessions across '+fmt(plan.observedDays)+' days. Estimates assume every remaining calendar day is available; future wars and breaks may increase the required pace.',card,'sx-caption');
 make('p','Follow faction orders and cooldowns. Energy estimate is historical, not a guaranteed or mandatory target.',card,'sx-caption');
}
