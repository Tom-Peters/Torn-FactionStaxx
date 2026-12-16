function fsEnemyMatchupCandidates(matrix,targetId){
 const index=matrix.enemies.findIndex(p=>p.id===targetId);
 if(index<0)return [];
 const rank={P:0,F:1,E:2,C:3,R:4,U:5,A:6};
 const tierRank={P:0,B:1,U:2,A:3,R:4};
 return matrix.friendly.map(p=>({player:p,code:p.cells?.[index]||'U',priority:p.priorityCells?.[index]||'U'})).sort((a,b)=>(tierRank[a.priority]??2)-(tierRank[b.priority]??2)||(rank[a.code]??5)-(rank[b.code]??5)||Number(a.player.skull)-Number(b.player.skull)||a.player.name.localeCompare(b.player.name));
}
// Quick filters use the same predicate as the underlying list; stale counts stay unknown.
function fsWarQuickFilters(host,select,options,change){
 const bar=make('div',null,host,'fs-war-quick-filters');bar.setAttribute('role','group');bar.setAttribute('aria-label',select.getAttribute('aria-label')||'Quick filters');
 const buttons=options.map(([key,label])=>{const b=button(label,bar,()=>{if(b.disabled)return;select.value=key;change();});b.disabled=true;b.setAttribute('aria-pressed','false');return {key,label,b};});
 return (rows,known,predicate)=>{bar.hidden=!rows;for(const {key,label,b} of buttons){b.disabled=!rows;b.setAttribute('aria-pressed',String(select.value===key));b.textContent=label+(rows?' '+(known?rows.filter(p=>predicate(p,key)).length:'?'):'');b.title='Counts from captured roster, before text search';}};
}
function renderWarMatchups(parent,targetId=null){
 const box=make('section',null,parent,'sx-card fs-war-matchups');
 const {refresh}=fsToolbar(box,'Enemy target coverage',()=>void load(true));
 const meta=make('small','Loading matchups...',box,'sx-caption');
 const coverage=make('div',null,box,'sx-grid'),controls=make('div',null,box,'sx-grid');
 const search=make('input',null,controls);search.type='search';search.placeholder='Find enemy';search.setAttribute('aria-label','Find enemy target');if(Number.isSafeInteger(targetId)&&targetId>0)search.value=String(targetId);
 const filter=make('select',null,controls);filter.setAttribute('aria-label','Target coverage filter');
 for(const [v,t] of [['all','All enemies'],['limited','1-2 regular hitters'],['none','No known regular hitter'],['skulls','Skull coverage only'],['unresolved','Unresolved'],['assigned','Assigned'],['covered','Regular coverage']]){const o=make('option',t,filter);o.value=v;}
 const sort=make('select',null,controls);sort.setAttribute('aria-label','Sort enemy targets');
 for(const [v,t] of [['coverage','Least covered first'],['strength','Highest BSE first'],['easy','Most covered first'],['name','Name']]){const o=make('option',t,sort);o.value=v;}
 const list=make('div',null,box,'fs-scan-list fs-matchup-scan-list'),sources=make('details',null,box,'sx-card');make('summary','How to read the results',sources);
 const labels={P:'Proven favourable',F:'Possible favourable',E:'Estimated favourable',C:'Close matchup',A:'Avoid / reassess',U:'Insufficient evidence',R:'Reserved target'};
 const colours={P:'#4ade80',F:'#38bdf8',E:'#a3e635',C:'#fbbf24',A:'#f87171',U:'#94a3b8',R:'#c084fc'};
 const legend=make('div',null,sources,'sx-grid');
 for(const k of Object.keys(labels)){const t=make('small',labels[k],legend);t.style.color=colours[k];}
 const note=make('p','',sources,'sx-caption');
 const auth=session.token,player=verified.id,warId=verified.war.warId,epoch=featureEpoch;
 const prefs=fsViewState('war-matchups',()=>({query:'',filter:'all',sort:'coverage',limit:20}));let data=null,busy=false,requestSerial=0,last=0,limit=prefs.limit,openId=null,detailSerial=0;
 fsBindSelects(prefs,{filter,sort});search.value=prefs.query;if(Number.isSafeInteger(targetId)&&targetId>0){search.value=String(targetId);filter.value='all';limit=20;}
 fsSearchControl(search);const updateQuick=fsWarQuickFilters(controls,filter,[['all','All'],['limited','Limited'],['none','No regular'],['skulls','Skull only'],['unresolved','Unresolved'],['assigned','Assigned']],()=>changeFilters());const resultCount=make('small','',box,'sx-caption fs-war-result-count');box.insertBefore(resultCount,list);loadingState(list,'Reading enemy matchups',true);
 const live=()=>box.isConnected&&!panel.hidden&&!document.hidden&&!usualWarView&&session?.token===auth&&session.expires>Date.now()&&verified?.id===player&&verified?.war?.warId===warId&&featureEpoch===epoch&&canViewWarReadiness(verified)&&['preparing','stacking','war'].includes(warMode(verified.war));
 const number=n=>Number.isFinite(n)?new Intl.NumberFormat('en-GB',{notation:'compact',maximumFractionDigits:2}).format(n):'Unknown';
 const decimal=n=>Number.isFinite(n)?n.toFixed(2):'Unknown';
 const favorable=k=>['P','F','E'].includes(k);
 const fmtCount=n=>data?.rosterFresh&&data.friendly.length&&Number.isFinite(n)?String(n):'Unknown';
 function drawCoverage(){
  coverage.replaceChildren();if(!data)return;
  const c=data.coverage;
  for(const [label,n,col,value] of [['Enemy targets',data.enemies.length,null,data.rosterFresh?String(data.enemies.length):'Unknown'],['Regular coverage',data.enemies.length-c.enemiesNoRegular,'#4ade80'],['Skull only',c.enemiesSkullOnly,'#c084fc'],['Unresolved',c.enemiesUnresolved,'#fbbf24']])fsMetricCard(coverage,label,value??fmtCount(n),{color:col,labelTag:'small'});
  const chart=fsVisualBars(coverage,'Target coverage indicators',[['Regular coverage',data.rosterFresh&&data.friendly.length?data.enemies.length-c.enemiesNoRegular:null,'#4ade80'],['Skull only',data.rosterFresh&&data.friendly.length?c.enemiesSkullOnly:null,'#c084fc'],['Unresolved',data.rosterFresh&&data.friendly.length?c.enemiesUnresolved:null,'#fbbf24']],String,data.rosterFresh?data.enemies.length:null);chart.style.gridColumn='1/-1';make('small','Coverage counts are not a win guarantee.',chart,'sx-caption');
  note.textContent=data.method+(!data.rosterComplete?' Opposition roster incomplete or stale.':'')+(!data.historyAvailable?' Archive unavailable.':data.historyTruncated?' Archive result cap reached.':'');
 }
 function matchesCoverage(p,f){
  const c=p.counts;
  return f==='all'||f==='limited'&&c.regularFavourable>0&&c.regularFavourable<=2||f==='none'&&!c.regularFavourable||f==='skulls'&&!c.regularFavourable&&c.skullFavourable>0||f==='unresolved'&&!c.favourable&&c.unknown>0||f==='assigned'&&p.assigned||f==='covered'&&c.regularFavourable>0;
 }
 function filteredRows(){
  const q=search.value.trim().toLowerCase(),f=filter.value;
  return (data?.enemies||[]).filter(p=>(!q||p.name.toLowerCase().includes(q)||String(p.id).includes(q))&&matchesCoverage(p,f)).sort((a,b)=>sort.value==='name'?a.name.localeCompare(b.name):sort.value==='strength'?(b.bse??-1)-(a.bse??-1)||a.name.localeCompare(b.name):sort.value==='easy'?b.counts.regularFavourable-a.counts.regularFavourable||a.name.localeCompare(b.name):a.counts.regularFavourable-b.counts.regularFavourable||b.counts.unknown-a.counts.unknown||a.name.localeCompare(b.name));
 }
 function candidateLine(host,p,code,priority='U'){
  const row=make('div',null,host,'fs-matchup-candidate');row.style.setProperty('--fs-scan-colour',colours[code]||colours.U);link(p.name+(p.skull?' [Skull]':''),'profiles.php?XID='+p.id,row);
  const label=make('small',labels[code]||labels.U,row,'sx-caption');label.style.color=colours[code]||colours.U;if(priority==='P'||priority==='B'){const fit=make('small',priority==='P'?'Priority strength band':'Lower-strength backup',row,'fs-target-fit');fit.dataset.tier=priority;}
 }
 async function loadEvidence(target,host){
  const serial=++detailSerial;host.replaceChildren();loadingState(host,'Reading pair evidence');
  try{
   const query='?side=enemy&player='+target.id;
   const r=await v3('war-matchups'+query,'GET',auth);
   if(!live()||!parent.open||serial!==detailSerial||openId!==target.id||!host.isConnected)return;
   if(r?.phase?.warId!==warId||r.matrix?.selection?.side!=='enemy'||r.matrix?.selection?.player!==target.id||!Array.isArray(r.matrix.details))throw warProjectionError(r,warId);
   const m=r.matrix,byId=new Map(m.friendly.map(p=>[p.id,p]));
   const codes={proven:'P',possible:'F',estimated:'E',close:'C',avoid:'A',unknown:'U',reserved:'R'};
   const order={P:0,F:1,E:2,C:3,R:4,U:5,A:6};
   const rows=m.details.filter(d=>d.enemy===target.id).sort((a,b)=>(order[codes[a.kind]]??5)-(order[codes[b.kind]]??5)||Number(byId.get(a.friendly)?.skull)-Number(byId.get(b.friendly)?.skull));
   host.replaceChildren();let expandedLimit=20;
   function draw(){
    host.replaceChildren();
    for(const d of rows.slice(0,expandedLimit)){
     const p=byId.get(d.friendly);if(!p)continue;const code=codes[d.kind]||'U';
     const card=make('details',null,host,'sx-card fs-player-card');
     const fit=d.priority?.tier,display=code==='C'&&fit==='priority'?'Priority - close review':favorable(code)&&fit==='backup'?'Backup - '+labels[code]:favorable(code)&&fit==='priority'?'Priority - '+labels[code]:labels[code];
     const observed=Number.isFinite(d.observedFF)?'Recorded FF '+decimal(d.observedFF):!d.history?'Attack history unavailable':d.history.wins===0&&d.history.losses===0&&d.history.stalemates===0?'No attacks recorded':d.history.wins===0?'No wins recorded':'No recorded FF';
     fsPlayerSummary(card,p.name+(p.skull?' [Skull]':''),display,'Est. FF '+decimal(d.estimatedFF),observed,code==='A'?'danger':code==='U'?'unknown':code==='C'?'warn':favorable(code)&&fit==='priority'?'good':'neutral');
     const grid=make('div',null,card,'sx-grid');
     for(const [label,value] of [[p.exact?'Our verified stats':'Our BSE',number(p.exact?.total??p.bse)],['Enemy BSE',number(target.bse)],['BSS ratio',decimal(d.bssRatio)],['Total ratio',decimal(d.totalRatio)],['Confidence',d.confidence||'Unknown'],['Model',d.assessment||'Unknown']])fsMetricCard(grid,label,String(value),{labelTag:'small'});
     if(d.priority){make('small',d.priority.tier==='priority'?'Priority strength band':d.priority.tier==='backup'?'Lower-strength backup':d.priority.tier==='above'?'Above estimated strength band':'Strength band unknown',card,'fs-target-fit');if(d.priority.provisional)make('small','Band provisional: incomplete teammate stats.',card,'sx-caption');}
     if(d.history){const h=d.history;make('small','Wins '+h.wins+' | Losses '+h.losses+' | Stalemates '+h.stalemates+' | Defensive losses '+h.defensiveLosses,card,'sx-caption');}
     else make('small','Combat history unavailable',card,'sx-caption');
     if(d.reserved)make('small','Reserved | '+(labels[codes[d.underlying]]||'Unknown'),card,'sx-caption');
     link('Torn profile','profiles.php?XID='+p.id,card);
    }
    if(rows.length>expandedLimit)button('Show more hitters ('+(rows.length-expandedLimit)+')',host,()=>{expandedLimit+=20;draw();});
    if(!rows.length)emptyState(host,'No pair evidence','No observed friendly matchups.');
   }
   draw();
  }catch(e){if(live()&&serial===detailSerial&&openId===target.id&&host.isConnected){host.replaceChildren();emptyState(host,'Evidence unavailable',warLoadError(e));button('Retry',host,()=>void loadEvidence(target,host));}}
 }
 function drawRows(){
  list.replaceChildren();updateQuick(data?.enemies||null,!!data?.rosterFresh&&!!data?.friendly.length,matchesCoverage);resultCount.textContent='';if(!data)return;
  const rows=filteredRows();prefs.query=search.value;prefs.filter=filter.value;prefs.sort=sort.value;prefs.limit=limit;resultCount.textContent='Showing '+Math.min(limit,rows.length)+' of '+rows.length+' matching targets | '+data.enemies.length+' observed';
  if(!rows.some(p=>p.id===openId)){openId=null;detailSerial++;}
  for(const p of rows.slice(0,limit)){
   const c=p.counts,candidates=fsEnemyMatchupCandidates(data,p.id),known=candidates.filter(x=>favorable(x.code));
   const priority=known.filter(x=>x.priority==='P'),backup=known.filter(x=>x.priority==='B'),review=candidates.filter(x=>x.priority==='P'&&x.code==='C'),unbanded=known.filter(x=>!['P','B'].includes(x.priority));
   const bandsAvailable=data.friendly.some(x=>typeof x.priorityCells==='string'&&x.priorityCells.length===data.enemies.length),regular=priority.filter(x=>!x.player.skull),skulls=priority.filter(x=>x.player.skull);
   const card=make('section',null,list,'sx-card fs-player-card fs-scan-player fs-matchup-target');
   const colour=!data.rosterFresh||!bandsAvailable?'#94a3b8':p.assigned?'#c084fc':priority.length?'#4ade80':review.length?'#fbbf24':backup.length?'#94a3b8':c.unknown>0?'#94a3b8':'#f87171';
   card.style.setProperty('--fs-scan-colour',colour);
   const header=make('div',null,card,'fs-scan-title');link(p.name,'profiles.php?XID='+p.id,header);make('strong',number(p.bse)+' BSE',header);
   const context=make('div',null,card,'fs-scan-context');const coverageState=!data.rosterFresh?'Stale roster':p.assigned?'Assigned target':!bandsAvailable?'Strength bands unavailable':priority.length?'Priority favourable coverage':review.length?'Priority matchup - review':backup.length?'Backup coverage only':unbanded.length?'Favourable - allocation unverified':c.unknown>0?'Unresolved':'No known favourable hitter';const state=make('strong',coverageState,context);state.style.color=colour;
   const chips=make('div',null,card,'fs-scan-metrics');
   for(const [label,value,tone] of [['Priority',bandsAvailable?fmtCount(priority.length):'Unknown','#4ade80'],['Review',bandsAvailable?fmtCount(review.length):'Unknown','#fbbf24'],['Backup',bandsAvailable?fmtCount(backup.length):'Unknown','#94a3b8']]){const t=make('div',null,chips);make('small',label,t,'sx-caption');const n=make('strong',value,t);n.style.color=tone;}
   
   if(data.rosterFresh){
    if(priority.length){const preview=make('div',null,card,'fs-matchup-preview fs-war-priority-preview');make('strong','Priority hitters ('+priority.length+')',preview);for(const x of priority.slice(0,3))candidateLine(preview,x.player,x.code,x.priority);if(priority.length>3){const more=make('details',null,preview,'fs-visual-section');make('summary','More priority hitters ('+(priority.length-3)+')',more);for(const x of priority.slice(3))candidateLine(more,x.player,x.code,x.priority);}}
    if(review.length){const close=make('details',null,card,'fs-matchup-preview fs-visual-section fs-war-review-preview');make('summary','Close priority match - review ('+review.length+')',close);close.open=!priority.length;for(const x of review)candidateLine(close,x.player,x.code,x.priority);}
    if(backup.length){const backups=make('details',null,card,'fs-visual-section');make('summary','Lower-strength backup hitters ('+backup.length+')',backups);for(const x of backup)candidateLine(backups,x.player,x.code,x.priority);}
    if(unbanded.length)make('small',unbanded.length+' favourable pairs outside or without a verified strength band; see full evidence.',card,'sx-caption');
    if(!priority.length&&!review.length&&!backup.length&&!unbanded.length)make('small','No known favourable hitter',card,'sx-caption');
   }else make('small','Stale roster - refresh before planning',card,'sx-caption');
   const distribution=fsMatchupCodeCounts(candidates);const evidence=make('details',null,card,'fs-matchup-evidence-strip fs-visual-section');make('summary','Pair assessment breakdown',evidence);if(data.rosterFresh&&candidates.length){const bar=make('div',null,evidence,'fs-matchup-segments');bar.setAttribute('aria-hidden','true');for(const code of Object.keys(distribution)){const n=distribution[code];if(n){const segment=make('span',null,bar);segment.style.width=(100*n/candidates.length)+'%';segment.style.background=colours[code];}}const key=make('div',null,evidence,'fs-matchup-evidence-key');for(const [code,label] of [['P','Proven'],['F','Possible'],['E','Estimated'],['C','Close'],['A','Avoid'],['U','Unknown'],['R','Reserved']]){const chip=make('span',label+' '+distribution[code],key);chip.style.setProperty('--fs-match-colour',colours[code]);}make('small','Captured pair classifications; not current attack permission.',evidence,'sx-caption');}else make('small','Current pair distribution unavailable.',evidence,'sx-caption');
   const details=make('details',null,card,'fs-visual-section');make('summary','All hitters & evidence ('+candidates.length+')',details);
   const body=make('div',null,details);details.open=openId===p.id;
   details.ontoggle=()=>{
    if(details.open){if(openId===p.id&&body.children.length)return;openId=p.id;for(const other of list.querySelectorAll('details[data-target-evidence]'))if(other!==details&&other.open)other.open=false;void loadEvidence(p,body);}
    else if(openId===p.id){openId=null;detailSerial++;body.replaceChildren();}
   };
   details.dataset.targetEvidence=String(p.id);
   if(details.open)void loadEvidence(p,body);
  }
  if(!rows.length)emptyState(list,'No matching enemy targets','Try a different search or coverage filter.');
  if(rows.length>limit)button('Show more ('+(rows.length-limit)+')',list,()=>{limit+=20;drawRows();});
 }
 async function load(force=false){
  if(!live()||!parent.open||busy&&!force)return;
  if(force){openId=null;detailSerial++;for(const el of list.querySelectorAll('details[data-target-evidence]'))el.open=false;}
  const serial=++requestSerial;busy=true;last=Date.now();refresh.disabled=true;
  try{
   const query='';
   const r=await v3('war-matchups'+query,'GET',auth);
   if(!live()||!parent.open||serial!==requestSerial)return;
   if(r?.phase?.warId!==warId||!r.matrix||!Array.isArray(r.matrix.friendly)||!Array.isArray(r.matrix.enemies))throw warProjectionError(r,warId);
   data=r.matrix;drawCoverage();drawRows();meta.textContent='Updated '+stamp(r.asOf)+(data.rosterFresh?'':' | Stale roster');note.textContent+=warEvidenceNote(r);
  }catch(e){if(live()&&serial===requestSerial){detailSerial++;openId=null;data=null;coverage.replaceChildren();drawRows();note.textContent='';meta.textContent=warLoadError(e);emptyState(list,'Matchups unavailable','Refresh to retry.');}}
  finally{if(serial===requestSerial){busy=false;refresh.disabled=false;}}
 }
 function changeFilters(){if(!live())return;limit=20;openId=null;detailSerial++;prefs.query=search.value;prefs.filter=filter.value;prefs.sort=sort.value;prefs.limit=limit;drawRows();}
 fsDebouncedSearch(search,changeFilters,live);filter.onchange=sort.onchange=changeFilters;
 parent.ontoggle=()=>{if(parent.open)void load(true);else{requestSerial++;detailSerial++;busy=false;data=null;openId=null;coverage.replaceChildren();drawRows();note.textContent='';}};
 return {tick:()=>{if(live()&&parent.open&&openId===null&&Date.now()-last>=60000)void load();}};
}
