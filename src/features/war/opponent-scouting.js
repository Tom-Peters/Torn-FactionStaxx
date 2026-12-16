function fsScoutingWars(wars,now=Date.now()){
 const completed=new Map();
 for(const war of wars){
  if(!validId(war?.warId)||!Number.isSafeInteger(war.end)||war.end<=0||war.end>now/1000)continue;
  if(!completed.has(war.warId))completed.set(war.warId,war);
 }
 return [...completed.values()].sort((a,b)=>b.end-a.end||b.warId-a.warId).slice(0,5);
}
function fsScoutingRows(roster,wars,reports){
 const entries=wars.map(w=>{
  const report=reports.get(w.warId);
  return report?new Map(report.members.filter(m=>validId(m?.id)).map(m=>[m.id,Number.isFinite(m.score)&&m.score>=0?m.score:null])):null;
 });
 return fsOfficialRows(roster).filter(p=>validId(p?.id)).map(p=>{
  const scores=entries.map(report=>!report?{state:'unavailable',score:null}:!report.has(p.id)?{state:'absent',score:null}:{state:'reported',score:report.get(p.id)});
  const known=scores.filter(x=>x.score!==null);
  return {id:p.id,name:typeof p.name==='string'&&p.name?p.name:'Player #'+p.id,level:p.level,scores,total:known.length?known.reduce((sum,x)=>sum+x.score,0):null,known:known.length,partial:scores.some(x=>x.state==='unavailable'||x.state==='reported'&&x.score===null)};
 });
}
function renderOpponentScouting(parent,targetId){
 const box=make('section',null,parent,'sx-card fs-opponent-scouting');
 const {actions,refresh}=fsToolbar(box,'Opponent scouting',()=>void load());
 const {warId,opponentId,opponentName}=verified.war,auth=session.token,viewer=verified.id,epoch=featureEpoch;
 if(!validId(opponentId)){refresh.disabled=true;make('p','Waiting for a verified opponent faction.',box,'sx-caption');return;}
 fsFFExternalLink(actions,'FFScouter faction profile','/faction-profile/'+opponentId);
 const live=()=>box.isConnected&&fsUiValid()&&!usualWarView&&session.token===auth&&verified.id===viewer&&verified.war?.warId===warId&&verified.war?.opponentId===opponentId&&featureEpoch===epoch&&canViewWarReadiness(verified);
 const status=make('p','',box,'sx-caption');status.setAttribute('role','status');
 const matrix=make('div',null,box);
 renderFFActivity(box,'faction',opponentId,opponentName||'Faction #'+opponentId,live);
 const playerActivity=make('div',null,box);
 const prefs=fsViewState('opponent-scouting',()=>({sort:'score',target:null}));
 if(validId(targetId))prefs.target=targetId;
 let busy=false,estimateBusy=false,rows=[],wars=[],reports=new Map(),estimates=new Map(),estimateAccess=null;
 const points=new Intl.NumberFormat('en-GB',{maximumFractionDigits:1});
 const compact=new Intl.NumberFormat('en-GB',{notation:'compact',maximumFractionDigits:2});
 function selectPlayer(id,focus=false){
  playerActivity.replaceChildren();
  const p=rows.find(row=>row.id===id);
  prefs.target=p?.id??null;
  if(!p)return;
  const control=renderFFActivity(playerActivity,'player',p.id,p.name,live);
  if(focus)control.focus();
 }
 function draw(){
  matrix.replaceChildren();
  if(!rows.length){emptyState(matrix,'No current roster returned','Refresh to check the current Torn roster.');return;}
  const head=make('div',null,matrix,'sx-row');
  const sort=make('select',null,head);sort.setAttribute('aria-label','Sort opponent scouting roster');
  for(const [value,label] of [['score','Highest reported score'],['stats','Highest loaded estimate'],['name','Player name']])make('option',label,sort).value=value;
  sort.value=prefs.sort;sort.disabled=estimateBusy;sort.onchange=()=>{prefs.sort=sort.value;draw();matrix.querySelector('select')?.focus();};
  const estimateOutput=make('p','',matrix,'sx-caption');estimateOutput.setAttribute('role','status');
  const estimate=button('Load FFScouter estimates',head,()=>void loadEstimates(estimate,sort,estimateOutput));
  estimate.disabled=estimateBusy;estimate.title='Uses your own registered FFScouter key';
  if(estimateAccess&&!estimateAccess.live()){estimates.clear();estimateAccess=null;}
  const stats=p=>estimates.get(p.id)?.total;
  const strongest=rows.filter(p=>Number.isFinite(stats(p))).sort((a,b)=>stats(b)-stats(a))[0];
  const scorer=rows.filter(p=>p.total!==null).sort((a,b)=>b.total-a.total)[0];
  if(strongest||scorer){
   const summary=make('div',null,matrix,'sx-grid');
   if(scorer)featureCard(summary,'Highest reported score',scorer.name+' / '+points.format(scorer.total));
   if(strongest)featureCard(summary,'Highest loaded estimate',strongest.name+' / ~'+compact.format(stats(strongest))).classList.add('fs-scout-estimate-summary');
  }
  const ordered=rows.slice().sort((a,b)=>{
   const byName=a.name.localeCompare(b.name)||a.id-b.id;
   if(prefs.sort==='name')return byName;
   const metric=p=>prefs.sort==='score'?p.total:stats(p);
   return (metric(b)??-1)-(metric(a)??-1)||byName;
  });
  const wrap=mobileTableWrap(matrix,'Opponent ranked war scores by player');
  const table=make('table',null,wrap,'fs-wide-table fs-scout-table');
  const header=make('tr',null,make('thead',null,table));
  for(const h of ['Player','Level','FFS estimate',...wars.map(w=>new Date(w.end*1000).toISOString().slice(0,10)),'Reported total'])make('th',h,header).scope='col';
  const tbody=make('tbody',null,table);
  for(const p of ordered){
   const line=make('tr',null,tbody),name=make('th',null,line);name.scope='row';
   const choose=button(p.name,name,()=>{if(live())selectPlayer(p.id,true);});
   choose.setAttribute('aria-label','Scout '+p.name+' [#'+p.id+']');
   make('td',Number.isFinite(p.level)?String(p.level):'?',line);
   const reading=estimates.get(p.id);
   const stat=make('td',Number.isFinite(reading?.total)?'~'+compact.format(reading.total):'?',line,'fs-scout-estimate');
   if(reading?.total)stat.title='FFScouter '+({premium:'premium estimate',bss:'public estimate',spies:'spy estimate'}[reading.source]||'estimate')+(reading.updatedAt>0&&reading.updatedAt<=Date.now()?' | '+new Date(reading.updatedAt).toISOString().slice(0,10):' | update date unknown');
   for(const x of p.scores){
    const cell=make('td',x.score!==null?points.format(x.score):x.state==='absent'?'\u2014':'?',line);
    if(x.score===null)cell.title=x.state==='absent'?'Player absent from this report':x.state==='unavailable'?'Report unavailable':'Score unavailable';
   }
   const total=make('td',p.total===null?'?':points.format(p.total)+(p.partial?'*':''),line);
   total.title=p.known+' of '+wars.length+' wars with a reported player score';
  }
  make('p','Scores from Torn ranked-war reports. Dates are war end dates (TCT). \u2014 absent from report, ? unavailable, * partial total.',matrix,'sx-caption');
  if(estimateAccess)estimateOutput.textContent=estimateAccess.label+' | '+estimates.size+' player estimates returned.';
 }
 async function loadEstimates(control,sort,output){
  if(!live()||busy||estimateBusy)return;
  estimateBusy=true;control.disabled=sort.disabled=refresh.disabled=true;
  estimates.clear();estimateAccess=null;
  for(const cell of matrix.querySelectorAll('.fs-scout-estimate')){cell.textContent='?';cell.removeAttribute('title');}
  matrix.querySelector('.fs-scout-estimate-summary')?.remove();
  output.textContent='Checking your FFScouter access...';
  let access;
  try{
   access=await fsFFPremiumAccess(live);
   if(!access)return;
   const ids=rows.map(p=>p.id);
   const results=await fsFFReadEstimates(access.key,ids);
   if(!access.live())return;
   estimates=new Map([...results].filter(([,x])=>x.total!==null));
   estimateAccess={live:access.live,label:access.label};
   estimateBusy=false;draw();matrix.querySelector('button')?.focus();
  }catch(e){if(access?access.live():live())fsFFShowNotice(output,e);}
  finally{estimateBusy=false;control.disabled=sort.disabled=refresh.disabled=false;}
 }
 async function load(){
  if(!live()||busy||estimateBusy)return;
  busy=true;refresh.disabled=true;estimates.clear();estimateAccess=null;
  matrix.replaceChildren();playerActivity.replaceChildren();
  status.textContent='Reading the Torn roster and completed ranked-war reports...';
  const projection=r=>r?.phase?.warId===warId&&r.phase.opponentId===opponentId;
  try{
   const [roster,history]=await Promise.allSettled([fsOfficialFactionRead(opponentId,'members'),v3('war-opponent-history','GET',auth)]);
   if(!live())return;
   const h=history.status==='fulfilled'&&projection(history.value)?history.value.history:null;
   const historyValid=h?.opponentId===opponentId&&Array.isArray(h.wars)&&Number.isFinite(h.at);
   wars=historyValid?fsScoutingWars(h.wars):[];
   reports=new Map();
   await Promise.all(wars.map(async w=>{
    try{
     const r=await v3('war-opponent-history?report='+w.warId,'GET',auth),p=r?.report;
     if(live()&&projection(r)&&p?.warId===w.warId&&p.opponentId===opponentId&&Array.isArray(p.members))reports.set(w.warId,p);
    }catch{/* One missing report leaves an unknown column. */}
   }));
   if(!live())return;
   let members=roster.status==='fulfilled'?roster.value?.members:null,rosterNote='';
   if(!members||typeof members!=='object'){
    const fallback=await v3('war-enemies','GET',auth);
    if(!live())return;
    if(!projection(fallback)||fallback.roster?.rosterFresh!==true||!Array.isArray(fallback.roster.rows)){
     status.textContent='Current Torn roster unavailable. Refresh the roster and reports to retry.';return;
    }
    members=fallback.roster.rows;rosterNote=' Using the recent CoreStaxx roster snapshot.';
   }
   rows=fsScoutingRows(members,wars,reports);
   status.textContent=(historyValid?(wars.length?reports.size+' of '+wars.length+' completed reports available'+(Date.now()-h.at>3600000?' | History snapshot is over an hour old.':'.'):'No completed ranked wars returned. Available roster shown.'):'Official history unavailable. Available roster shown.')+rosterNote;
   draw();selectPlayer(prefs.target);
  }catch{if(live())status.textContent='Scouting data unavailable. Refresh to retry.';}
  finally{busy=false;refresh.disabled=false;}
 }
 void load();
}
