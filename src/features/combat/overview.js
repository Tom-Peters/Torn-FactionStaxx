function fsIntelEstimateHistory(parent,data,range){
 const card=make('section',null,parent,'sx-card');make('h3','Estimated battle stat growth',card);
 const rows=(Array.isArray(data.scouterHistory)?data.scouterHistory:[]).filter(r=>Number.isFinite(r.at)&&Number.isFinite(r.value)&&r.value>0).sort((a,b)=>a.at-b.at);
 const latest=rows.at(-1),same=latest?rows.filter(r=>r.source===latest.source):[];
 if(!latest){make('p','No dated FFScouter estimates in this period yet. Daily history is collected automatically.',card,'sx-caption');return;}
 featureCard(card,'Latest dated estimate','~'+fmt(latest.value));make('p',stamp(latest.at)+' / '+latest.source,card,'sx-caption');
 if(same.length>=2){const first=same[0],change=latest.value-first.value;featureCard(card,'Estimated change',(change>=0?'+':'')+fmt(change)+' ('+(100*change/first.value).toFixed(1)+'%)');const daily=new Map();for(const r of same)daily.set(Math.floor(r.at/86400000)*86400000,{day:Math.floor(r.at/86400000)*86400000,value:r.value});fsDailyLine(card,'Same-source estimates',[...daily.values()],v=>'~'+fmt(v),'#38bdf8');}
 else make('p','One comparable estimate so far. Growth requires at least two dated readings from the same source.',card,'sx-caption');
 make('p','Estimates can change as provider evidence improves. Not verified training gains. '+range+'d selected.',card,'sx-caption');
}
function fsIntelContributionViews(views,data,range){
 if(views.combat){const p=views.combat,combat=data.contribution?.combat;make('h3','Ranked combat / '+range+'d',p);
 const grid=make('div',null,p,'sx-grid fs-ui-evidence-grid');grid.setAttribute('role','group');grid.setAttribute('aria-label','Captured combat totals');for(const [label,value] of [['Captured ranked attacks',combat?.rankedAttacks],['Captured respect earned',combat?.earned],['Captured respect conceded',combat?.conceded]])featureCard(grid,label,Number.isFinite(value)?fmt(value):'Unknown');
 make('p','Captured archive records across the selected period, not certified war totals. Missing records are not zero; use Combat history for individual fights.',p,'sx-caption');}
 if(views.oc){const p=views.oc,oc=data.contribution?.oc;make('h3','Organised crimes / '+range+'d',p);
 const grid=make('div',null,p,'sx-grid fs-ui-evidence-grid');grid.setAttribute('role','group');grid.setAttribute('aria-label','Captured organised crime totals');featureCard(grid,'Captured completed',oc?.completed?fmt(oc.completed):'Unknown');featureCard(grid,'Successful',oc?.completed?oc.successful+' / '+oc.completed:'Unknown');
 if(oc?.partial)make('p','OC archive coverage incomplete.',p,'sx-caption');
 for(const r of oc?.roles||[]){const c=make('div',null,p,'fs-ui-evidence-row');make('strong',String(r.name||'OC')+' / '+String(r.role||'Role unknown'),c);make('p',(r.success?'Successful':'Failed')+' / CPR '+(Number.isFinite(r.cpr)?r.cpr+'%':'Unknown')+' / '+stamp(r.at*1000),c,'sx-caption');}
 if(!oc?.roles?.length)make('p','No completed OCs recorded for this period. Personal crime progression is not tracked here.',p,'sx-caption');}
 if(views.development){fsIntelEstimateHistory(views.development,data,range);const g=data.growth;featureCard(views.development,'Verified net stat change',Number.isFinite(g?.gain)?fmt(g.gain):'Unknown');}
 if(views.resources){const p=views.resources;make('h3','Captured resource usage / '+range+'d',p);const days=Array.isArray(data.activity)?data.activity:[],today=Math.floor(Date.now()/86400000)*86400;for(const [key,label] of [['xanax','Xanax'],['refills','Refills']]){const rows=fsProfileDailyRows(days,today,range,key).filter(d=>Number.isFinite(d.value));featureCard(p,label,rows.length?fmt(rows.reduce((n,d)=>n+d.value,0)):'Unknown');make('p',rows.length+' / '+range+' observed days',p,'sx-caption');}}
}
function fsIntelOverview(parent,data,daysRange,access,go){
 fsIntelAssessment(parent,data,daysRange,access,go);
 const evidence=make('details',null,parent,'fs-intel-evidence-fold');if(validId(data.id))fsUiMemberFold(evidence,fsUiMemberPrefs(data.id),'evidence');make('summary','Detailed activity and stat evidence',evidence);
 const metricGrid=make('div',null,evidence,'fs-intel-grid');
 const tile=(label,value,note,tone='normal')=>{const c=make('div',null,metricGrid,'fs-intel-metric');make('span',label,c);const v=make('strong',value,c);v.dataset.tone=tone;make('small',note,c)};
 const focus=[];
 const today=Math.floor(Date.now()/86400000)*86400;
 if(access.activity){
  const ext=fsIntelExternalModel(data);
  tile('Last active on Torn',ext.elapsed,(ext.activity.status||'Status unknown')+' / '+(ext.absent?'Approved absence':ext.level),ext.age===null?'unknown':ext.age>=48&&!ext.absent?'warn':ext.age<24?'good':'normal');
  tile('FactionStaxx',ext.observed?'Connected before':'No connection recorded',ext.observed?'Last recorded: '+stamp(ext.activity.adoption.lastAt):'External evidence still available',ext.observed?'good':'unknown');
  if(ext.age!==null&&ext.age>=24&&!ext.absent)focus.push([ext.level,'Last Torn action '+ext.elapsed+'. Review independently of script installation.','activity','warn']);
  const days=Array.isArray(data.activity)?data.activity:[],pattern=trainingPattern(days,today,daysRange),coverage=trainingCoverage(days,today,daysRange);
  const totals=key=>{const known=fsProfileDailyRows(days,today,daysRange,key).filter(r=>Number.isFinite(r.value));return {n:known.length,total:known.reduce((sum,r)=>sum+r.value,0)}};
  const gym=totals('gym'),hits=totals('hits'),xanax=totals('xanax'),war=totals('warE');
  tile('Gym energy',gym.n?fmt(gym.total)+' E':'Unknown',gym.n+' / '+daysRange+' days observed',gym.n?'good':'unknown');
  tile('Days trained',pattern.observed?pattern.trained+' / '+pattern.observed:'Unknown','Observed days, not all days',pattern.observed?'normal':'unknown');
  tile('Hits recorded',hits.n?fmt(hits.total):'Unknown',hits.n+' / '+daysRange+' days observed',hits.n?'normal':'unknown');
  tile('Xanax recorded',xanax.n?fmt(xanax.total):'Unknown',xanax.n+' / '+daysRange+' days observed',xanax.n?'normal':'unknown');
  tile('War energy',war.n?fmt(war.total)+' E':'Unknown',war.n+' / '+daysRange+' days observed',war.n?'normal':'unknown');
  tile('Training evidence',(coverage.completed-coverage.unknown)+' / '+coverage.completed,'Completed days with evidence',coverage.unknown?'unknown':'normal');
  if(coverage.unknown)focus.push(['Training evidence incomplete',coverage.unknown+' completed day(s) have insufficient training evidence. This does not establish Torn inactivity.','training','warn']);
  if(coverage.zeroRun>=2)focus.push(['Check recent training',coverage.zeroRun+' consecutive completed days with no increase in both gym counters. Confirm context before taking action.','training','warn']);
  fsIntelActivityCalendar(evidence,data,7);
  make('h3','Last 7 days of training',evidence);
  const strip=make('div',null,evidence,'fs-intel-day-strip');
  for(let day=today-6*86400;day<=today;day+=86400){
   const samples=days.filter(d=>d?.recorded&&d.day===day);
   const state=samples.some(d=>d.gym>0||d.trains>0)?'trained':samples.some(d=>d.gym===0&&d.trains===0)?'zero':'unknown';
   const cell=make('div',null,strip,'fs-intel-day');cell.dataset.state=state;const label=new Date(day*1000).toISOString().slice(8,10);make('span',day===today?'Today':label,cell);make('strong',state==='trained'?'Yes':state==='zero'?'0':'?',cell);cell.setAttribute('aria-label',new Date(day*1000).toISOString().slice(0,10)+': '+(state==='trained'?'Training observed':state==='zero'?'Counters unchanged':'Insufficient evidence'));
  }
  make('p','Yes = trained \u00b7 0 = counters unchanged \u00b7 ? = unknown. Today is partial.',evidence,'sx-caption');
 }
 if(access.stats){
  const model=profileStatModel(data.stats,data.gymGains),health=gymHealthLabel(data.gymGains?.health);
  const estimate=data.scouter,estimated=Number.isFinite(estimate?.bse)&&estimate.bse>0,exact=Number.isFinite(model.total);
  tile('Battle stats',exact?fmt(model.total):estimated?'~'+fmt(estimate.bse):'Unknown',exact?model.evidence.label:estimated?'FFScouter estimate / '+(Number.isFinite(estimate.bseAt)?stamp(estimate.bseAt):'estimate date unknown'):'No verified reading or estimate',exact||estimated?'normal':'unknown');
  if(estimated&&exact)tile('FFScouter estimate','~'+fmt(estimate.bse),Number.isFinite(estimate.bseAt)?stamp(estimate.bseAt):'Estimate date unknown');
  tile('Logged stat gains',Number.isFinite(model.gain)?'+'+fmt(model.gain):'Unknown',health.label,model.gain===null?'unknown':'good');
  if((model.evidence.key==='unknown'||model.evidence.key==='stale')&&!estimated)focus.push(['Battle stat reading '+(model.evidence.key==='unknown'?'unavailable':'out of date'),model.evidence.label+'. Check the member\u2019s verified stat sync.','training','warn']);
  if(health.key!=='captured'&&(!access.activity||data.externalActivity?.adoption))focus.push(['Gym log sync',health.label+'. Check log sharing and sync status before comparing growth.','training','warn']);
 }
 if(access.objectives){
  const o=data.objectives||{},fields=o.phase!=='war'&&Array.isArray(o.fields)?o.fields.filter(f=>Number.isFinite(f.target)&&f.target>0):[],met=fields.filter(f=>f.met===true).length;
  tile('Today\u2019s targets',o.phase==='war'?'Paused':fields.length?met+' / '+fields.length:'Unknown',o.phase==='war'?'Ranked war':fields.length?'Recorded as met':'No eligible targets available',fields.length&&met===fields.length?'good':'normal');
  if(o.absent&&showAbsenceApprovals)focus.push(['Approved absence','Consider the approved absence when reviewing contribution.','today','normal']);
 }
 if(!metricGrid.children.length){metricGrid.hidden=true;evidence.hidden=true;}
 const focusHeading=make('h3','Leadership focus',parent);
 if(!focus.length)make('p','No specific evidence or sync warnings identified here. Review the available activity before assessing performance.',parent,'sx-caption');
 for(const [title,detail,tab,tone] of focus){const row=make('div',null,parent,'fs-intel-focus');row.dataset.tone=tone;make('strong',title,row);make('p',detail,row);button(tab==='training'?'View training':tab==='activity'?'View activity':'View today',row,()=>go(tab))}
 make('p','Selected period: '+daysRange+' days. Totals are captured evidence only; unknown does not mean zero.',evidence,'sx-caption');
 parent.insertBefore(focusHeading,evidence);parent.append(evidence);
}
