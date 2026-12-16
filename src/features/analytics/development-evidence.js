function statEvidence(stats,now=Date.now()){
 if(!Number.isFinite(stats?.total)||!Number.isFinite(stats.at)||stats.at<=0||stats.at>now)return {key:'unknown',label:'No verified reading',age:null};
 const age=Math.floor((now-stats.at)/60000);
 return {key:age<=45?'fresh':age<=1440?'delayed':'stale',label:age<60?age+'m ago':age<1440?Math.floor(age/60)+'h ago':Math.floor(age/1440)+'d ago',age};
}
function observedStatChanges(data){
 const rows=(Array.isArray(data?.history)?data.history:[]).flatMap(d=>[d.first,d.last]).filter(r=>Number.isFinite(r?.at));
 const first=rows.find(r=>r.at===data.firstAt),last=rows.find(r=>r.at===data.lastAt);
 if(!first||!last||last.at<=first.at)return null;
 return Object.fromEntries(['strength','defense','speed','dexterity'].map(k=>[k,Number.isFinite(first[k])&&Number.isFinite(last[k])?last[k]-first[k]:null]));
}
function trainingPattern(days,today,range){
 const samples=new Map(days.filter(d=>d.recorded&&Number.isInteger(d.day)&&d.day%86400===0&&d.day<=today&&d.day>today-range*86400&&(Number.isFinite(d.gym)||Number.isFinite(d.trains))).map(d=>[d.day,d.gym>0||d.trains>0]));
 const trained=[...samples].filter(([,positive])=>positive).map(([day])=>day);
 let cursor=samples.get(today)?today:today-86400,streak=0;
 while(samples.get(cursor)){streak++;cursor-=86400}
 return {observed:samples.size,trained:trained.length,streak,last:trained.length?Math.max(...trained):null};
}
function trainingCoverage(days,today,range){
 const D=86400,samples=new Map();
 for(const d of days){
  if(!d?.recorded||!Number.isSafeInteger(d.day)||d.day%D!==0||d.day>=today||d.day<today-(range-1)*D)continue;
  const gym=Number.isFinite(d.gym)&&d.gym>=0?d.gym:null,trains=Number.isFinite(d.trains)&&d.trains>=0?d.trains:null;
  const state=gym>0||trains>0?'trained':gym===0&&trains===0?'zero':'unknown';
  if(!samples.has(d.day)||samples.get(d.day)!=='trained')samples.set(d.day,state);
 }
 let zeroRun=0,unknown=0,zero=0;
 for(let day=today-D;day>=today-(range-1)*D;day-=D){
  const state=samples.get(day)||'unknown';
  if(state==='unknown')unknown++;
  if(state==='zero')zero++;
 }
 for(let day=today-D;samples.get(day)==='zero';day-=D)zeroRun++;
 return {zeroRun,unknown,zero,completed:Math.max(0,range-1)};
}
function renderBriefingComparison(output,brief,week){
 const metrics=[['gym','Gym E'],['trains','Trains'],['attacks','Hits'],['hitE','Attack E'],['mugs','Mugs'],['drugCount','Drugs'],['refills','Refills'],['points','Points']];
 const box=make('div',null,output,'sx-card');box.style.cssText='padding:8px;margin:8px 0';
 const table=make('table',null,box,'fs-workspace-table');table.style.cssText='width:100%;border-collapse:collapse;table-layout:fixed;font-size:12px;font-variant-numeric:tabular-nums';
 const head=make('thead',null,table),tr=make('tr',null,head);
 for(const [label,width] of [['Metric','32%'],['Daily','34%'],['Weekly','34%']]){const th=make('th',label,tr);th.scope='col';th.style.cssText='width:'+width+';text-align:left;padding:5px;color:#94a3b8'}
 const body=make('tbody',null,table);
 for(const [key,label] of metrics){
  const row=make('tr',null,body),th=make('th',label,row);th.scope='row';th.style.cssText='text-align:left;padding:6px 4px;border-top:1px solid #26374e';
  const daily=brief?.totals?.[key],weekly=week?.totals?.[key];
  for(const [v,coverage] of [[daily?.value,Number.isFinite(daily?.known)&&Number.isFinite(brief?.players)?daily.known+'/'+brief.players+' players':'No coverage'],[weekly?.value,Number.isFinite(weekly?.days)?weekly.days+'/7 days':'No coverage']]){
   const cell=make('td',null,row);cell.style.cssText='padding:6px 4px;border-top:1px solid #26374e;overflow-wrap:anywhere';
   make('strong',fmt(v),cell,Number.isFinite(v)?'sx-accent':'sx-caption');
   make('div',coverage,cell,'sx-caption');
  }
 }
 return box;
}
function gymHealthLabel(health,now=Date.now()){
 if(!health||!Number.isFinite(health.at))return {key:'missing',label:'No log sync yet'};
 const labels={captured:'Logs captured',history_pending:'Historical pages pending',pagination_blocked:'Historical pagination blocked',partial:'Partial log data',key_restricted:'API key restricted',selection_denied:'Log selection denied',rate_limited:'API rate limited',timeout:'Sync timed out',request_failed:'Sync failed',invalid_response:'Invalid log response'};
 const stale=now-health.at>86400000||health.at>now;
 const key=stale?'stale':health.status==='captured'?'captured':health.status==='history_pending'||health.status==='partial'?'partial':'attention';
 return {key,label:(labels[health.status]||'Sync status unknown')+(stale?' \u00b7 Stale':'')};
}
function renderDevelopment(parent,report){
 if(!report||!Array.isArray(report.members))return;
 make('h3','Daily development review',parent);
 make('p',tctDate(report.day)+' TCT \u00b7 '+phaseName(report.phase)+' \u00b7 verified objectives only',parent,'sx-caption');
 const members=report.members,flagged=members.filter(m=>m.actions?.length),scored=members.filter(m=>Number.isFinite(m.score)),grid=make('div',null,parent,'sx-grid');
 const readiness=make('div',null,parent,'fs-visual-ring-grid');parent.insertBefore(readiness,grid);
 warVisualMeasure(readiness,'Members needing review',flagged.length,members.length,fmt(flagged.length)+' / '+members.length,'#fbbf24');
 warVisualMeasure(readiness,'Fully scored',scored.length,members.length,scored.length+' / '+members.length,'#38bdf8');
 const overview=report.summary;
 if(overview){
  warVisualMeasure(readiness,'Average eligible score',overview.score,100,Number.isFinite(overview.score)?overview.score+'/100':'Unscored','#4ade80');
  featureCard(grid,'Captured gym gains',Number.isFinite(overview.gymGains)?'+'+fmt(overview.gymGains):'Unknown');
  featureCard(grid,'Members with gym logs',fmt(overview.gymMembers)+' / '+fmt(overview.members));
  featureCard(grid,'Comparable members',fmt(overview.comparable));
  featureCard(grid,'Matched actual',Number.isFinite(overview.actual)?'+'+fmt(overview.actual):'Unknown');
  featureCard(grid,'Historical expected',Number.isFinite(overview.expected)?'+'+fmt(overview.expected):'Unknown');
 }
 if(!flagged.length)make('p','No evidence-backed review flags. Missing data does not establish compliance.',parent,'sx-caption');
 for(const m of [...flagged].sort((a,b)=>Number(b.actions.some(x=>x.priority==='high'))-Number(a.actions.some(x=>x.priority==='high'))||a.name.localeCompare(b.name))){
  const card=make('div',null,parent,'sx-card');card.style.margin='6px 0';
  link(m.name,'profiles.php?XID='+m.id,card);
  make('p','Development index: '+(Number.isFinite(m.score)?m.score+'/100':'Unscored')+' \u00b7 '+fmt(m.coverage)+'% objective evidence',card,'sx-caption');
  for(const a of m.actions)make('p',a.text+(Number.isFinite(a.actual)&&Number.isFinite(a.target)?' ('+fmt(a.actual)+' / '+fmt(a.target)+')':''),card,a.priority==='high'?'sx-warn':'sx-caption');
 }
 const detail=make('details',null,parent,'sx-card');make('summary','All development scores',detail);
 for(const m of [...members].sort((a,b)=>(b.score??-1)-(a.score??-1)||a.name.localeCompare(b.name))){
  const row=make('div',null,detail,'sx-row');link(m.name,'profiles.php?XID='+m.id,row);
  make('span',m.absent?(showAbsenceApprovals?'Absence':'Unscored'):Number.isFinite(m.score)?m.score+'/100':'Unscored',row,'sx-caption');
  make('span',fmt(m.coverage)+'% evidence',row,'sx-caption');
  if(m.gym&&Number.isFinite(m.gym.total))make('div','Gym logs: +'+fmt(m.gym.total)+' \u00b7 '+fmt(m.gym.sessions)+' entries',detail,'sx-caption');
 }
 make('p','Only eligible, verified days are assessed. Efficiency flags are reviews, not proof of wasted energy.',parent,'sx-caption');
}
