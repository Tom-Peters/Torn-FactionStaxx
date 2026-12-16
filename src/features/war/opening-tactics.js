function renderOpeningStrategy(parent,navigate){
 const box=make('section',null,parent,'sx-card fs-opening-strategy');
 const {bar:head,refresh}=fsToolbar(box,'Opening strategy',()=>void load(true));
 const meta=make('p','Open to assess the planned opening...',box,'sx-caption');
 const content=make('div',null,box,'fs-opening-content');loadingState(content,'Reading opening assessment',true);
 const auth=session.token,id=verified.id,warId=verified.war.warId,epoch=featureEpoch;
 let busy=false,serial=0,last=0;
 const openSections=new Set();
 function detail(host,key,label){const el=make('details',null,host,'sx-card');el.dataset.openingSection=key;make('summary',label,el);el.open=openSections.has(key);return el;}
 const live=()=>box.isConnected&&!panel.hidden&&!document.hidden&&!usualWarView&&session?.token===auth&&session.expires>Date.now()&&verified?.id===id&&verified?.war?.warId===warId&&featureEpoch===epoch&&canViewWarReadiness(verified)&&['preparing','stacking','war'].includes(warMode(verified.war));
 const num=n=>Number.isFinite(n)?new Intl.NumberFormat('en-GB',{notation:'compact',maximumFractionDigits:2}).format(n):'Unknown';
 const percent=n=>Number.isFinite(n)?Math.round(n*100)+'%':'Unknown';
 const ratio=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&b>0?a+' / '+b:'Unknown';
 const time=n=>Number.isFinite(n)?stamp(n):'Unknown';
 const colours={prepare:'#38bdf8',hold:'#94a3b8',recovery:'#fbbf24',defensive:'#f87171',suppression:'#c084fc',aggressive:'#4ade80',balanced:'#38bdf8'};
 function draw(d){
  for(const el of content.querySelectorAll('details[data-opening-section]')){if(el.open)openSections.add(el.dataset.openingSection);else openSections.delete(el.dataset.openingSection);}
  content.replaceChildren();
  const hero=make('div',null,content,'sx-card fs-opening-hero');hero.style.borderLeft='4px solid '+(colours[d.posture]||'#94a3b8');
  make('small','Recommended opening posture',hero,'sx-caption');const title=make('h2',d.label,hero,'sx-title');title.style.color=colours[d.posture]||'#94a3b8';
  make('p','Confidence: '+d.confidence+' | Scheduled start '+time(d.startAt),hero,'sx-caption');
  const reasons=make('ul',null,hero,'fs-decision-list');for(const r of d.reason)make('li',r,reasons);
  make('small','Advisory only. No orders or assignments are published.',hero,'sx-caption');
  const c=d.coverage,r=d.readiness;
  const grid=make('div',null,content,'fs-war-measures');
  const go=(section,view)=>navigate?()=>{if(live())navigate(section,view)}:null;
  warVisualMeasure(grid,'Ready for war',r.ready,c.friendly,ratio(r.ready,c.friendly),'#38bdf8',go('command','stacking'));
  warVisualMeasure(grid,'At war start',d.roll.confirmed,c.friendly,ratio(d.roll.confirmed,c.friendly),'#38bdf8',go('command','attendance'));
  warVisualMeasure(grid,'Regular target coverage',c.regularCovered,c.enemies,ratio(c.regularCovered,c.enemies),'#4ade80',go('enemy','matchups'));
  warVisualMeasure(grid,'Strength data coverage',d.strength.coverage,1,percent(d.strength.coverage),'#38bdf8',go('enemy','comparison'));
  const actions=make('div',null,content,'fs-war-action-list fs-priority-card');content.insertBefore(actions,grid);
  make('h3','Review before war',actions);
  const actionRow=(label,value,section,view,tone)=>{const row=button('',actions,()=>{if(live())navigate?.(section,view)});row.classList.add('fs-war-action-row');make('span',label,row);const count=make('strong',value,row);count.style.color=tone;make('span','>',row,'sx-caption');};
  if(navigate){
   if(Number.isFinite(r.known)&&c.friendly>0&&r.known<c.friendly)actionRow('Missing energy readings',String(c.friendly-r.known),'command','stacking','#fbbf24');
   if(d.roll.unknown>0)actionRow('Attendance not reported',String(d.roll.unknown),'command','attendance','#fbbf24');
   if(c.specialist>c.coveredSpecialist)actionRow('Specialist coverage gaps',String(c.specialist-c.coveredSpecialist),'skulls','skulls','#fbbf24');
   if(c.limited>0)actionRow('Members with limited targets',String(c.limited),'enemy','matchups','#fbbf24');
  }
  if(actions.children.length===1)make('p','No additional action shortcuts from this assessment.',actions,'sx-caption');
  const risks=detail(content,'risks','Assessment warnings ('+d.risks.length+')');risks.classList.add('fs-opening-risks');risks.open=true;
  if(!d.risks.length)make('small','No additional risk flagged by current rules; verify live conditions.',risks,'sx-caption');
  const riskList=make('ul',null,risks,'fs-decision-list fs-decision-warnings');for(const risk of d.risks)make('li',risk,riskList);
  const plan=detail(content,'plan','Suggested battle plan');plan.classList.add('fs-opening-plan');plan.open=true;
  d.steps.forEach((s,i)=>{const item=make('div',null,plan,'fs-opening-step');make('span',String(i+1),item,'fs-opening-step-number');const body=make('div',null,item);make('strong',s.stage,body);make('p',s.action,body);});
  content.insertBefore(risks,plan);
  const more=detail(content,'coverage','Detailed readiness and coverage');
  const extra=make('div',null,more,'sx-grid');
  for(const [label,v] of [['Fresh energy coverage',ratio(r.known,c.friendly)],['Ready with favourable targets',ratio(c.readyWithTargets,c.friendly)],['Specialist targets covered',ratio(c.coveredSpecialist,c.specialist)],['Limited target opportunities',ratio(c.limited,c.friendly)]]){const t=make('div',null,extra,'sx-card');make('small',label,t,'sx-caption');make('strong',v,t,'sx-number');}
  const history=detail(content,'history','Historical opening-hour activity');
  make('p','Matched historical TCT hours, not guaranteed future availability. Sources are never blended.',history,'sx-caption');
  const activityChart=make('div',null,content,'fs-war-opening-chart');make('h3','Opening activity outlook',activityChart);
  const legend=make('div',null,activityChart,'fs-war-chart-legend');make('span','Ours',legend,'fs-war-legend-ours');make('span','Enemy',legend,'fs-war-legend-enemy');
  for(const metric of ['online','scannerActive']){
   const windows=d.windows.filter(w=>w.metric===metric&&Number.isFinite(w.ours)&&Number.isFinite(w.theirs));if(!windows.length)continue;
   make('p',metric==='online'?'Observed online (%)':'Average scanner players',activityChart,'sx-caption');
   const bars=make('div',null,activityChart,'fs-war-chart-columns');const max=metric==='online'?100:Math.max(1,...windows.flatMap(w=>[w.ours,w.theirs]));
   for(const w of windows){const col=make('div',null,bars,'fs-war-chart-column');const pair=make('div',null,col,'fs-war-chart-pair');for(const [value,colour] of [[w.ours,'#38bdf8'],[w.theirs,'#f87171']]){const bar=make('div',null,pair,'fs-war-chart-bar');const fill=make('div',null,bar);fill.style.height=Math.max(0,Math.min(100,value/max*100))+'%';fill.style.background=colour;make('small',Number(value).toFixed(1),bar);}
    make('small',String(w.hour).padStart(2,'0')+':00',col,'sx-caption');make('small',w.samples+' samples',col,'sx-caption');}
  }
  if(!d.windows.some(w=>w.metric))make('p','Not enough matched historical activity yet.',activityChart,'sx-caption');
  make('p','Historical matched hours (TCT), not a live forecast.',activityChart,'sx-caption');
  content.insertBefore(activityChart,more);
  for(const w of d.windows){
   const item=make('div',null,history,'sx-card');make('strong',time(w.from)+' to '+time(w.until),item);
   if(!w.metric){make('p','Insufficient paired samples.',item,'sx-caption');continue;}
   const unit=w.metric==='online'?'% observed online':' scanner players';
   const g=make('div',null,item,'sx-grid');
   for(const [label,value,color] of [['Our faction',w.ours,'#38bdf8'],['Opposition',w.theirs,'#f87171']]){
    const t=make('div',null,g);make('small',label,t,'sx-caption');const v=make('strong',Number(value).toFixed(1)+unit,t);v.style.color=color;
   }
   make('p',w.samples+' paired completed historical hours. Difference '+(w.difference>=0?'+':'')+w.difference.toFixed(1)+(w.metric==='online'?' percentage points':' players'),item,'sx-caption');
  }
  const priority=detail(content,'specialist','Priority specialist targets ('+c.specialist+')');
  for(const p of d.priorityTargets){
   const item=make('div',null,priority,'sx-card');link(p.name+' ['+p.id+']','profiles.php?XID='+p.id,item);
   const t=make('p','Priority '+p.priority+' | '+(p.favourablePrimary?'Favourable assigned primary':'Coverage gap'),item);t.style.color=p.favourablePrimary?'#4ade80':'#fbbf24';
   make('p',p.reasons.join(' | '),item,'sx-caption');make('p','Primary '+(p.primary?'#'+p.primary:'Unassigned')+' | Backups '+(p.backups.join(', ')||'None')+(p.proposedPrimary?' | Suggested #'+p.proposedPrimary:''),item,'sx-caption');
  }
  if(!d.priorityTargets.length)make('p','No specialist targets classified in current evidence.',priority,'sx-caption');
  const limited=detail(content,'limited','Members with limited opportunities ('+c.limited+')');
  for(const p of d.limited){const item=make('div',null,limited,'sx-card');link(p.name,'profiles.php?XID='+p.id,item);make('p',p.targets+' favourable targets | '+p.exposure+' exposure indicators | '+p.readiness,item,'sx-caption');}
  if(!d.limited.length)make('p','No limited-coverage member in current observations.',limited,'sx-caption');
  const attendance=detail(content,'attendance','Existing opening attendance records');
  make('p',d.roll.confirmed+' at start | '+d.roll.unavailable+' unavailable | '+d.roll.unknown+' unreported / stale.',attendance,'sx-caption');
  for(const p of d.roll.members){const item=make('div',null,attendance,'sx-row');make('span',p.name+(p.skull?' [Skull]':''),item);make('small',p.atStart?'At start':p.choice||'Unknown',item,'sx-caption');}
  const method=detail(content,'method','Data sources and limitations');make('p',d.method,method,'sx-caption');
 }
 async function load(force=false){
  if(!live()||!parent.open||busy&&!force)return;const token=++serial;busy=true;last=Date.now();refresh.disabled=true;
  try{
   const r=await v3('war-opening','GET',auth);if(!live()||!parent.open||token!==serial)return;
   if(r?.phase?.warId!==warId||!r.strategy||!Array.isArray(r.strategy.steps))throw warProjectionError(r,warId);
   draw(r.strategy);meta.textContent='Updated '+time(r.asOf)+warEvidenceNote(r);
  }catch(e){if(live()&&token===serial){content.replaceChildren();meta.textContent=warLoadError(e);emptyState(content,'Opening assessment unavailable','Refresh to retry.');}}
  finally{if(token===serial){busy=false;refresh.disabled=false;}}
 }
 parent.ontoggle=()=>{if(parent.open)void load(true);else{serial++;busy=false;content.replaceChildren();}};
 return {tick:()=>{if(live()&&parent.open&&Date.now()-last>=300000)void load();}};
}
function renderTacticalWindows(parent){
 const box=make('section',null,parent,'sx-card fs-tactical-windows');
 const {bar:head,refresh}=fsToolbar(box,'Tactical windows',()=>void load(true));
 const meta=make('p','Open to assess upcoming tactical opportunities...',box,'sx-caption');
 const tabs=make('div',null,box,'sx-tabs fs-tactical-horizons'),content=make('div',null,box,'fs-tactical-content');loadingState(content,'Reading tactical opportunities',true);
 const auth=session.token,id=verified.id,warId=verified.war.warId,epoch=featureEpoch;
 const prefs=fsViewState('war-tactical',()=>({selected:30}));let busy=false,serial=0,last=0,data=null,selected=prefs.selected;
 const openByWindow=new Map();let displayed=null;
 function detail(key,label){const el=make('details',null,content,'sx-card');el.dataset.tacticalSection=key;make('summary',label,el);el.open=openByWindow.get(selected)?.has(key)||false;return el;}
 const live=()=>box.isConnected&&!panel.hidden&&!document.hidden&&!usualWarView&&session?.token===auth&&session.expires>Date.now()&&verified?.id===id&&verified?.war?.warId===warId&&featureEpoch===epoch&&canViewWarReadiness(verified)&&['preparing','stacking','war'].includes(warMode(verified.war));
 const num=n=>Number.isFinite(n)?new Intl.NumberFormat('en-GB',{notation:'compact',maximumFractionDigits:2}).format(n):'Unknown';
 const time=n=>Number.isFinite(n)?stamp(n):'Unknown';
 const ratio=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&b>0?a+' / '+b:'Unknown';
 const controls=[30,60,120].map(n=>{const b=button(n+' min',tabs,()=>{selected=prefs.selected=n;draw();});b.setAttribute('aria-pressed',String(n===selected));return [n,b];});
 function draw(){
  if(displayed!==null)openByWindow.set(displayed,new Set([...content.querySelectorAll('details[data-tactical-section]')].filter(el=>el.open).map(el=>el.dataset.tacticalSection)));
  content.replaceChildren();displayed=selected;for(const [n,b] of controls)b.setAttribute('aria-pressed',String(n===selected));
  if(!data)return;
  const w=data.windows.find(x=>x.minutes===selected);if(!w)return;
  const horizon=make('section',null,content,'fs-visual-board fs-war-horizon-board');make('h3','Compare tactical windows',horizon);const rows=data.windows.filter(x=>[30,60,120].includes(x.minutes));const max=Math.max(1,...rows.flatMap(x=>[x.immediate?.targets,x.conditional?.targets]).filter(Number.isFinite));chartKey(horizon,[['Immediate','#4ade80'],['Conditional','#38bdf8']]);for(const x of rows){const row=make('div',null,horizon,'fs-war-horizon-row');row.dataset.selected=String(x.minutes===selected);const label=button(x.minutes+' min',row,()=>{selected=prefs.selected=x.minutes;draw();});label.setAttribute('aria-pressed',String(x.minutes===selected));const values=make('div',null,row,'fs-war-horizon-values');for(const [label,v,col] of [['Immediate',x.immediate?.targets,'#4ade80'],['Conditional',x.conditional?.targets,'#38bdf8']]){const line=make('div',null,values,'fs-visual-line');make('span',label,line);make('strong',num(v),line);fsVisualTrack(line,v,max,col);}make('small',num(x.specialist?.uncovered)+' specialist gaps | '+num(x.eventCount)+' captured events',values,'sx-caption');}make('small','Overlapping horizons - do not add their counts.',horizon,'sx-caption');
  const hero=make('div',null,content,'sx-card fs-tactical-hero');content.insertBefore(hero,horizon);make('small','Selected tactical outlook',hero,'sx-caption');const title=make('h2',w.label,hero,'sx-title');title.style.color=w.confidence==='low'?'#94a3b8':w.specialist?.uncovered?'#fbbf24':'#38bdf8';
  make('p',time(w.from)+' to '+time(w.until)+' | Confidence: '+w.confidence,hero,'sx-caption');
  make('p',data.current?'Active ranked war | Verify before acting.':'Preparation outlook only | No immediate ranked-war attacks.',hero,'sx-caption');
  const g=make('div',null,content,'sx-grid'),i=w.immediate,c=w.conditional,e=data.energy,a=data.activity;
  for(const [label,v] of [['Immediate favourable targets',num(i?.targets)],['Immediate energy-ready hitters',num(i?.hitters)],['Conditional targets',num(c?.targets)],['Specialist coverage gaps',num(w.specialist?.uncovered)]]){
   const t=make('div',null,g,'sx-card');make('small',label,t,'sx-caption');make('strong',v,t,'sx-number');
  }
  if(i||c)make('p','Pairings: '+num(i?.pairs)+' immediate / '+num(c?.pairs)+' conditional. Counts are unique hitters and targets, not promised attacks.',hero,'sx-caption');
  const charts=make('div',null,content,'fs-responsive-chart-pair fs-tactical-chart-pair');fsVisualBars(charts,'Target opportunities',[['Immediate',i?.targets,'#4ade80'],['Conditional',c?.targets,'#38bdf8']],num);
  fsVisualBars(charts,'Available hitters by opportunity',[['Immediate energy-ready',i?.hitters,'#4ade80'],['Conditional',c?.hitters,'#38bdf8']],num);
  const radar=w.radar;
  const radarBoard=make('section',null,content,'sx-card fs-opportunity-radar');content.insertBefore(radarBoard,charts);make('h3','Upcoming opportunity radar',radarBoard);
  if(radar){const metrics=make('div',null,radarBoard,'sx-grid');for(const [label,value] of [['Dated targets',radar.datedTargets],['Uncertain arrivals',radar.uncertainTargets]])fsMetricCard(metrics,label,num(value),{labelTag:'small'});
   if(radar.best){const best=make('div',null,radarBoard,'sx-action');make('small','Strongest dated review window',best,'sx-caption');make('strong',time(radar.best.from)+' - '+time(radar.best.to),best);make('small',num(radar.best.distinct)+' distinct possible matchups | '+num(radar.best.onlineHitters)+' currently present online / idle hitters',best,'sx-caption');}
   else make('small','No dated transition supports a distinct review window.',radarBoard,'sx-caption');
   const bucketMax=Math.max(1,...(radar.buckets||[]).map(b=>b.distinct||0));for(const b of radar.buckets||[]){const row=make('div',null,radarBoard,'fs-visual-line');make('span',new Date(b.from).toISOString().slice(11,16)+' TCT',row);make('strong',num(b.distinct),row);fsVisualTrack(row,b.distinct,bucketMax,b.from===radar.best?.from?'#4ade80':'#38bdf8');}
   const arrivals=make('details',null,radarBoard);make('summary','Review dated targets ('+num(radar.datedTargets)+')',arrivals);for(const p of radar.rows||[]){const row=make('div',null,arrivals,'sx-card');link(String(p.name||p.id),'profiles.php?XID='+p.id,row);make('small',p.kind+' | '+p.country+' | '+time(p.latest),row,'sx-caption');make('small',num(p.hitters)+' potential hitters | '+num(p.observedHitters)+' observed-win matches',row,'sx-caption');}
   if(radar.best?.history?.length){const h=make('details',null,radarBoard);make('summary','Historical activity context',h);for(const p of radar.best.history)make('small',p.samples+' paired hours | Ours '+num(p.ours)+' / enemy '+num(p.theirs)+(p.metric==='online'?' % online':' scanner players'),h,'sx-caption');}
   make('small','Each 15-minute bucket is independent. Historical activity does not predict future login or attacks.',radarBoard,'sx-caption');
  }else make('small','Dated outlook unavailable. Verify current roster and assignment coverage.',radarBoard,'sx-caption');
  const compare=detail('comparison','Compare horizons and target coverage');compare.append(horizon,charts);
  const risks=make('section',null,content,'sx-card fs-tactical-risks');content.insertBefore(risks,compare);make('h3','Review before committing ('+w.risks.length+')',risks);
  if(!w.risks.length)make('small','No additional gap flagged by these rules. Live status can change.',risks,'sx-caption');
  const riskList=make('ul',null,risks,'fs-decision-list fs-decision-warnings');for(const r of w.risks)make('li',r,riskList);
  const events=detail('events','Hospital and flight timeline ('+w.eventCount+')');const captured=w.events||[];const eventCounts=[['Our hospital',captured.filter(p=>p.side==='friendly'&&p.kind==='hospital').length,'#38bdf8'],['Enemy hospital',captured.filter(p=>p.side!=='friendly'&&p.kind==='hospital').length,'#f87171'],['Our landings',captured.filter(p=>p.side==='friendly'&&p.kind!=='hospital').length,'#38bdf8'],['Enemy landings',captured.filter(p=>p.side!=='friendly'&&p.kind!=='hospital').length,'#f87171']];if(captured.length){const grid=make('div',null,events,'sx-grid');for(const [label,v,col] of eventCounts)fsMetricCard(grid,label,String(v),{color:col,labelTag:'small'});make('small','Counts describe listed events, not all possible releases or landings.',events,'sx-caption');}
  if(!openByWindow.has(selected))events.open=false;
  for(const p of [...w.events].sort((a,b)=>(a.earliest??Infinity)-(b.earliest??Infinity))){
   const t=make('div',null,events,'fs-tactical-event fs-event-scan');t.dataset.side=p.side==='friendly'?'friendly':'enemy';const top=make('div',null,t,'fs-event-person');
   const name=link(p.name,'profiles.php?XID='+p.id,top);make('small',(p.side==='friendly'?'Our faction':'Enemy')+(p.specialist?' | Specialist':''),top,'sx-caption');
   make('small',(p.kind==='hospital'?'Hospital release':'Estimated landing')+' | '+(p.country||'Unknown location'),top,'fs-tactical-event-kind');
   const timing=fsWarEventTiming(p.earliest,p.latest,false),clock=make('div',null,t,'fs-event-clock');make('strong',timing.clock,clock);make('small',p.mayExtendBeyond?'May extend beyond window':'Captured estimate; verify',clock,'sx-caption');
  }
  if(!w.events.length)make('p','No events recorded for this period. Records may be incomplete.',events,'sx-caption');
  if(w.eventCount>w.events.length)make('p','Showing first '+w.events.length+' events.',events,'sx-caption');
  const coordinated=w.coordinated;
  const allocation=detail('distinct','Distinct target coverage');allocation.classList.add('fs-tactical-distinct');
  make('h3','Distinct target coverage',allocation);
  if(coordinated&&Number.isFinite(coordinated.count)){
   const metrics=make('div',null,allocation,'sx-grid');
   for(const [label,value] of [['Distinct pairings',coordinated.count],['Candidate hitters',coordinated.hitters],['Candidate targets',coordinated.targets],['Uncertain pairs excluded',coordinated.uncertainPairs]])fsMetricCard(metrics,label,num(value),{labelTag:'small'});
   const preview=make('details',null,allocation);make('summary','Review possible pairings',preview);
   for(const p of coordinated.rows||[]){const row=make('div',null,preview,'sx-card');make('strong',String(p.hitterName)+' / '+String(p.targetName),row);make('small',(p.country||'Unknown location')+' | '+time(p.earliest)+' to '+time(p.latest),row,'sx-caption');}
   if(coordinated.count>(coordinated.rows||[]).length)make('small','First '+coordinated.rows.length+' pairings shown.',preview,'sx-caption');
   make('small',coordinated.method,allocation,'sx-caption');
  }else make('small','Distinct coverage unavailable; verify shared roster and energy evidence.',allocation,'sx-caption');
  const targets=detail('targets','Conditional target opportunities ('+num(c?.targets)+')');
  for(const p of c?.rows||[]){
   const t=make('div',null,targets,'sx-card');link(p.name,'profiles.php?XID='+p.id,t);make('p',p.country+' | Earliest '+time(p.earliest)+(p.latest!==p.earliest?' | Later bound '+time(p.latest):''),t,'sx-caption');
   const hitters=make('div',null,t,'fs-war-hitter-chips');make('strong','Potential hitters ('+p.hitters.length+')',hitters);for(const name of p.hitters)make('span',String(name),hitters,'fs-war-hitter-chip');if(p.uncertainArrival)make('p','Arrival may fall outside this window.',t,'sx-caption');if(p.specialist)make('p','Specialist target; existing reservations respected.',t,'sx-caption');
  }
  if(!c?.rows?.length)make('p','No supported conditional opportunities in this view.',targets,'sx-caption');
  const gaps=detail('gaps','Potential specialist coverage gaps ('+num(w.specialist?.uncovered)+')');
  for(const p of w.specialist?.rows||[]){const t=make('div',null,gaps,'sx-card');link(p.name,'profiles.php?XID='+p.id,t);make('p',p.primary?'Assigned #'+p.primary+' | Eligible primary not established':'No assigned primary',t,'sx-caption');}
  if(!w.specialist?.rows?.length)make('p','No gap established from available evidence.',gaps,'sx-caption');
  if(w.attendance){
   const a=w.attendance,roll=detail('attendance','Declared availability / reinforcements');
   make('p',a.starting+' at scheduled start ('+a.startingSkulls+' Skulls) | '+a.declaredWindows+' overlapping later windows | '+a.unknown+' unknown.',roll,'sx-caption');
   for(const p of a.joins){const t=make('div',null,roll,'sx-row');make('strong',p.name+(p.skull?' [Skull]':''),t);make('span',time(p.from)+' to '+time(p.until),t,'sx-caption');}
   make('p',a.method,roll,'sx-caption');
  }
  const evidence=detail('coverage','Detailed energy and activity coverage');const eg=make('div',null,evidence,'sx-grid');
  for(const [label,v] of [['Conditional hitters',num(c?.hitters)],['Shared energy coverage',ratio(e.known,e.members)],['Known energy',num(e.total)],['Our online / known',ratio(a.friendlyOnline,a.friendlyKnown)],['Enemy online / known',ratio(a.enemyOnline,a.enemyKnown)],['Immediate hitters with unknown E',num(i?.unknownEnergyHitters)]]){const t=make('div',null,eg,'sx-card');make('small',label,t,'sx-caption');make('strong',v,t,'sx-number');}
  const history=detail('history','Historical activity and observed score pace');
  if(w.pace){const p=w.pace;const pace=make('section',null,content,'sx-card fs-tactical-pace');content.insertBefore(pace,risks);make('h3','Official score change',pace);
   const max=Math.max(1,...[p.ours,p.theirs].filter(Number.isFinite).map(Math.abs));for(const [label,value,colour] of [['Our faction',p.ours,'#38bdf8'],['Opposition',p.theirs,'#f87171']]){const line=make('div',null,pace,'fs-visual-line');make('span',label,line);make('strong',Number.isFinite(value)?(value>0?'+':'')+num(value):'Unknown',line);fsVisualTrack(line,Number.isFinite(value)?Math.abs(value):null,max,colour);}make('small','Bar length = magnitude of change | '+time(p.from)+' to '+time(p.to),pace,'sx-caption');
   make('small','Last score '+num(p.score.ours)+' / '+num(p.score.theirs),pace,'sx-caption');make('small','Official observed score change shown above.',history,'sx-caption');}
  else make('p','Comparable official score observations unavailable.',history,'sx-caption');
  for(const h of w.historical){
   if(!h.metric)continue;make('p',time(h.from)+' | '+h.samples+' paired historical hours',history,'sx-caption');
   make('p','Ours '+Number(h.ours).toFixed(1)+' | Enemy '+Number(h.theirs).toFixed(1)+(h.metric==='online'?' % observed online':' scanner players'),history);
  }
  if(!w.historical.some(h=>h.metric))make('p','Insufficient historical activity samples.',history,'sx-caption');
  const method=detail('method','Data sources and limitations');make('p',data.method,method,'sx-caption');
 }
 async function load(force=false){
  if(!live()||!parent.open||busy&&!force)return;const token=++serial;busy=true;last=Date.now();refresh.disabled=true;
  try{
   const r=await v3('war-tactical','GET',auth);
   if(!live()||!parent.open||token!==serial)return;
   if(r?.phase?.warId!==warId||!r.tactical||!Array.isArray(r.tactical.windows))throw warProjectionError(r,warId);
   data=r.tactical;draw();meta.textContent='Updated '+time(r.asOf)+warEvidenceNote(r);
  }catch(e){if(live()&&token===serial){data=null;content.replaceChildren();meta.textContent=warLoadError(e);emptyState(content,'Tactical outlook unavailable','Refresh to retry.');}}
  finally{if(token===serial){busy=false;refresh.disabled=false;}}
 }
 parent.ontoggle=()=>{if(parent.open)void load(true);else{serial++;busy=false;data=null;content.replaceChildren();}};
 return {tick:()=>{if(live()&&parent.open&&Date.now()-last>=60000)void load();},refresh:()=>void load(true)};
}
