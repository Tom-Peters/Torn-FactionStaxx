function fsEnemyCoverageLabel(p){
 if(p.activeClaim)return {label:'Claimed',tone:'warn'};
 if(p.assignment)return {label:p.assignment.locked?'Assigned / locked':'Assigned',tone:'warn'};
 if(p.heavy==='potential')return {label:'Potential heavy',tone:'warn'};
 if(Number.isFinite(p.regularCandidates)&&p.regularCandidates>0)return {label:p.regularCandidates+' regular candidates',tone:'good'};
 if(Number.isFinite(p.candidateCount)&&p.candidateCount>0)return {label:p.candidateCount+' specialist candidates',tone:'neutral'};
 return {label:'Unresolved',tone:'unknown'};
}
function fsWarEventTiming(earliest,latest,fresh,now=Date.now()){
 const valid=t=>Number.isFinite(t)&&t>0&&t<=8640000000000000;
 const clock=t=>{const iso=new Date(t).toISOString();return iso.slice(5,10)+' '+iso.slice(11,16)+' TCT';};
 if(!valid(earliest))return {clock:'Time unknown',relative:'No dated observation',tone:'unknown'};
 const end=valid(latest)&&latest>=earliest?latest:null;
 const exact=end===earliest,range=end!==null&&!exact;
 const label=clock(earliest)+(range?' - '+clock(end):end===null?' earliest':'');
 if(!fresh)return {clock:label,relative:'Stale observation',tone:'unknown'};
 if(end!==null&&end<=now)return {clock:label,relative:'Estimate elapsed - verify',tone:'warn'};
 if(earliest<=now)return {clock:label,relative:range?'Within estimated window - verify':'Earliest time elapsed - verify',tone:'warn'};
 return {clock:label,relative:'In '+warTime(earliest,now)+(range?' - '+warTime(end,now):end===null?' or later':''),tone:'normal'};
}
function fsMatchupCodeCounts(candidates){
 const counts={P:0,F:0,E:0,C:0,A:0,U:0,R:0};
 for(const row of candidates){const code=row?.code;counts[Object.hasOwn(counts,code)?code:'U']++;}
 return counts;
}
function renderEnemyRoster(parent,navigate){
 const box=make('section',null,parent,'sx-card fs-war-enemy-roster');
 const {bar:top,refresh}=fsToolbar(box,'Enemy intelligence',()=>void load());
 const meta=make('small','Loading enemy roster...',box,'sx-caption');
 const summary=make('div',null,box,'sx-grid');
 const search=make('input',null,box);search.type='search';search.placeholder='Search enemy name or ID';search.setAttribute('aria-label','Search enemy roster');search.style.width='100%';
 const filters=make('div',null,box,'sx-grid fs-filter-pair');
 const filter=make('select',null,filters);filter.setAttribute('aria-label','Enemy filter');
 for(const [v,l] of [['all','All enemies'],['online','Online'],['hospital','In hospital'],['travel','Travelling / abroad'],['heavy','Black Skull / heavy'],['coverage','Regular candidates'],['unknown','Unresolved'],['claimed','Reserved / claimed'],['recent','Recent attacks on us'],['history','Captured combat history'],['ranked','Previous ranked war participants']]){const o=make('option',l,filter);o.value=v;}
 const sort=make('select',null,filters);sort.setAttribute('aria-label','Enemy sort');
 for(const [v,l] of [['bse','BSE high to low'],['bss','BSS high to low'],['hits','Recent captured hits'],['history','Captured wins against us'],['rankedScore','Previous wars: score'],['rankedAttacks','Previous wars: attacks'],['rankedEfficiency','Previous wars: score / attack'],['hospital','Hospital release'],['coverage','Fewest suitable hitters'],['name','Name']]){const o=make('option',l,sort);o.value=v;}
 const quick=make('div',null,box,'fs-enemy-quick-filters');box.insertBefore(quick,search);const quickButtons=new Map();for(const [k,label] of [['all','All'],['online','Online'],['hospital','Hospital'],['travel','Travel'],['heavy','Heavy'],['claimed','Reserved']]){const b=button(label,quick,()=>{if(!live()||!data)return;filter.value=k;if(k==='hospital')sort.value='hospital';limit=20;draw();});quickButtons.set(k,{b,label});b.disabled=true;}
 const searchUI=fsSearchControl(search);const count=make('small','',box,'sx-caption fs-scan-count');const list=make('div',null,box,'fs-scan-list'),evidence=make('details',null,box,'sx-card');make('summary','Data sources & coverage',evidence);const note=make('p','',evidence,'sx-caption');searchUI.wrap.hidden=filters.hidden=true;loadingState(list,'Reading enemy roster',true);
 const auth=session.token,player=verified.id,warId=verified.war.warId,epoch=featureEpoch;
 const prefs=fsViewState('war-enemies',()=>({limit:20,expanded:new Set(),query:''}));const expanded=prefs.expanded;let busy=false,last=0,data=null,limit=prefs.limit,summaryData=null,serial=0;
 search.value=prefs.query;searchUI.update();fsBindSelects(prefs,{filter,sort});
 const live=()=>box.isConnected&&!panel.hidden&&!document.hidden&&!usualWarView&&session?.token===auth&&session.expires>Date.now()&&verified?.id===player&&verified?.war?.warId===warId&&featureEpoch===epoch&&canViewWarReadiness(verified)&&['preparing','stacking','war'].includes(warMode(verified.war));
 const number=n=>Number.isFinite(n)?new Intl.NumberFormat('en-GB',{notation:'compact',maximumFractionDigits:2}).format(n):'Unknown';
 const time=n=>Number.isFinite(n)?stamp(n):'Unknown';
 const labels={assigned:'Black Skull assigned',potential:'Potential heavy target',regular_coverage:'Regular coverage',unresolved:'Unresolved'};
 const matchLabels={proven:'Proven favourable',possible:'Possible favourable',estimated:'Estimated favourable'};
 const metric=(p,k)=>Number.isFinite(p[k])?p[k]:-1;
 const rankedMetric=(p,k)=>p.rankedPerformance?.[{rankedScore:'score',rankedAttacks:'attacks',rankedEfficiency:'efficiency'}[k]];
 const rankedOrder=(a,b,k)=>{const x=rankedMetric(a,k),y=rankedMetric(b,k);return Number(Number.isFinite(y))-Number(Number.isFinite(x))||(Number.isFinite(x)&&Number.isFinite(y)?y-x:0)||a.id-b.id;};
 function draw(){
  if(!live())return;
  fsCaptureRows(list,expanded);list.replaceChildren();count.textContent='';quick.hidden=searchUI.wrap.hidden=filters.hidden=!data;if(!data){summary.replaceChildren();summaryData=null;for(const {b} of quickButtons.values())b.disabled=true;return;}
  if(summaryData!==data){summaryData=data;summary.replaceChildren();const a=data.summary;
  for(const [label,n,col] of [['Observed enemies',a.observed,null],['Online',a.activityKnown>0?a.online:null,'#4ade80'],['Heavy / assigned',a.assigned+a.potentialHeavy,'#c084fc'],['Unresolved',a.unresolved,'#fbbf24']])fsMetricCard(summary,label,number(n),{color:col,labelTag:'small'});
  const measures=make('div',null,summary,'fs-visual-ring-grid');measures.style.gridColumn='1/-1';
  warVisualMeasure(measures,'BSE coverage',a.bseKnown,a.observed,number(a.bseKnown)+' / '+number(a.observed),'#38bdf8');
  warVisualMeasure(measures,'Known online',a.activityKnown>0?a.online:null,a.activityKnown,a.activityKnown>0?number(a.online)+' / '+number(a.activityKnown):'Unknown','#4ade80');
  }
  const q=search.value.trim().toLowerCase(),f=filter.value;prefs.query=search.value;prefs.limit=limit;prefs.filter=filter.value;prefs.sort=sort.value;
  const observedCounts={all:data.rows.length,online:data.rows.filter(p=>p.activity==='Online').length,hospital:data.rows.filter(p=>String(p.state).toLowerCase()==='hospital').length,travel:data.rows.filter(p=>p.destination||String(p.state).toLowerCase()==='abroad').length,heavy:data.rows.filter(p=>['assigned','potential'].includes(p.heavy)).length,claimed:data.rows.filter(p=>p.assignment||p.activeClaim).length};
  for(const [k,{b,label}] of quickButtons){b.disabled=false;b.textContent=label+' '+(data.rosterFresh&&(k!=='online'||data.summary.activityKnown>0)?observedCounts[k]:'?');b.setAttribute('aria-pressed',String(f===k));b.title='Filter captured roster; counts are observed, not complete availability.';}
  const rows=data.rows.filter(p=>(!q||p.name.toLowerCase().includes(q)||String(p.id).includes(q))&&(f==='all'||f==='online'&&p.activity==='Online'||f==='hospital'&&String(p.state).toLowerCase()==='hospital'||f==='travel'&&(p.destination||String(p.state).toLowerCase()==='abroad')||f==='heavy'&&['assigned','potential'].includes(p.heavy)||f==='coverage'&&p.regularCandidates>0||f==='unknown'&&p.heavy==='unresolved'||f==='claimed'&&(p.assignment||p.activeClaim)||f==='recent'&&p.recentHits>0||f==='history'&&((p.history?.attack?.encounters||0)+(p.history?.defence?.encounters||0)>0)||f==='ranked'&&p.rankedPerformance?.wars>0));
  rows.sort((a,b)=>{const k=sort.value;if(k==='name')return a.name.localeCompare(b.name)||a.id-b.id;if(k==='coverage')return a.candidateCount-b.candidateCount||metric(b,'bse')-metric(a,'bse');if(k==='hospital')return (a.hospitalUntil??Infinity)-(b.hospitalUntil??Infinity)||a.id-b.id;if(k==='history')return (b.history?.attack?.wins??-1)-(a.history?.attack?.wins??-1)||a.id-b.id;if(k.startsWith('ranked'))return rankedOrder(a,b,k);return metric(b,k==='hits'?'recentHits':k)-metric(a,k==='hits'?'recentHits':k)||a.id-b.id;});
  count.textContent=rows.length+' / '+data.rows.length+' enemies';
  for(const p of rows.slice(0,limit)){
   const item=make('details',null,list,'sx-card fs-scan-player');fsRememberRow(item,p.id,expanded);
   item.classList.add('fs-player-card');
   const coverageLabel=fsEnemyCoverageLabel(p),location=p.destination?'To '+p.destination:p.country||'',status=p.state&&p.state!=='Okay'?p.state:(p.activity||'Unknown');
   const special=!!p.assignment||!!p.activeClaim||p.heavy==='potential',unresolved=coverageLabel.tone==='unknown';
   item.dataset.scanState=special?'specialist':unresolved?'unresolved':'regular';item.style.setProperty('--fs-scan-colour',special?'#c084fc':unresolved?'#fbbf24':coverageLabel.tone==='good'?'#4ade80':'#60a5fa');
   const enemyHead=fsPlayerSummary(item,p.name,coverageLabel.label,Number.isFinite(p.bse)?number(p.bse)+' BSE':'BSE unknown',status,coverageLabel.tone);
   const activityLabel=enemyHead.querySelector('.fs-war-roster-stat small');activityLabel.dataset.tone=p.state==='Hospital'?'danger':p.destination||['traveling','travelling','abroad'].includes(String(p.state).toLowerCase())?'travel':p.activity==='Online'?'good':p.activity==='Idle'?'warn':p.activity==='Offline'?'offline':'unknown';
   enemyHead.querySelector('.fs-war-roster-stat strong').dataset.known=String(Number.isFinite(p.bse));
   const who=enemyHead.querySelector('.fs-war-roster-identity'),stat=enemyHead.querySelector('.fs-war-roster-stat');
   // Keep one relevant evidence line in the collapsed row; the full record stays expandable.
   const k=sort.value,h=p.rankedPerformance,combat=p.history;
   let context='',contextTitle='';
   if(k.startsWith('ranked')||f==='ranked'){
    context=k==='rankedEfficiency'?'RW '+(Number.isFinite(h?.efficiency)?h.efficiency.toFixed(2)+' pts/hit':'Unknown'):k==='rankedAttacks'?'RW '+number(h?.attacks)+' hits':'RW '+number(h?.score)+' pts';
    contextTitle=h?h.wars+' reported wars; '+h.scoreWars+' with score, '+h.attackWars+' with attacks':'No collected participation record';
   }else if(k==='history'||f==='history'){
    context=combat?'Vs us '+combat.attack.wins+'W / '+combat.attack.losses+'L':'Combat record unknown';contextTitle='Captured enemy attacks on us; expand for both directions';
   }else if(p.recentHits>0){context=p.recentHits+' hits / 5m';contextTitle='Captured recent attacks on us';}
   else if(k==='bss'){context=number(p.bss)+' BSS';contextTitle='Battle stat score';}
   else if(k==='coverage'||f==='coverage'){context=number(p.candidateCount)+' potential hitters';contextTitle='Potential hitters, not availability or permission';}
   else if(h&&Number.isFinite(h.score)){context='RW '+number(h.score)+' pts';contextTitle=h.wars+' reported wars; expand for efficiency and evidence';}
   if(context){const line=make('small',context,who,'sx-caption fs-enemy-context');line.title=contextTitle;if(p.recentHits>0&&context===p.recentHits+' hits / 5m')line.style.color='#f87171';}
   if(String(p.state).toLowerCase()==='hospital'){const timing=fsWarEventTiming(p.hospitalUntil,p.hospitalUntil,data.rosterFresh);const release=make('small','Release '+timing.clock,stat,'sx-caption fs-enemy-timing');const eta=make('small',timing.relative,stat,'sx-caption fs-enemy-eta');eta.dataset.tone=timing.tone;}
   else if(p.destination||['traveling','travelling','abroad'].includes(String(p.state).toLowerCase())){if(location)make('small',location,stat,'sx-caption');if(p.arrival){const timing=fsWarEventTiming(p.arrival.earliest,p.arrival.latest,data.rosterFresh);make('small','Arrival '+timing.clock,stat,'sx-caption fs-enemy-timing');const eta=make('small',timing.relative,stat,'sx-caption fs-enemy-eta');eta.dataset.tone=timing.tone;}}
   else if(location)make('small',location,stat,'sx-caption');
   if(data.rosterFresh&&Number.isFinite(p.priorityCandidates))make('small',p.priorityCandidates+' priority | '+number(p.backupCandidates)+' backup',who,'sx-caption fs-war-enemy-fit');
   if(!data.rosterFresh)make('small','Stale roster - verify',who,'sx-caption fs-enemy-stale');
   fsLazyDetails(item,live,()=>{
   const actions=make('div',null,item,'sx-row');link('Torn profile','profiles.php?XID='+p.id,actions);
   if(navigate)button('All matchups',actions,()=>{if(live())navigate('enemy','matchups',true,p.id);});
   if(navigate)button('Scouting history',actions,()=>{if(live())navigate('enemy','scouting',true,p.id);});
   if(p.assignment||p.activeClaim)make('small','Reserved target - candidate counts do not authorise attacks.',item,'sx-caption');
   const grid=make('div',null,item,'sx-grid');
   const tile=(label,v)=>{const t=make('div',null,grid);make('small',label,t,'sx-caption');make('strong',v,t);};
   tile('BSE',number(p.bse));tile('BSS',number(p.bss));if(Number.isFinite(p.priorityCandidates)){tile('Priority hitters',number(p.priorityCandidates));tile('Backup hitters',number(p.backupCandidates));}tile('Activity',p.activity||'Unknown');tile('Last action',time(p.lastAction));tile('Recent hits (5m)',number(p.recentHits));tile('Potential hitters',number(p.candidateCount));tile('Regular candidates',number(p.regularCandidates));tile('Specialist candidates',Number.isFinite(p.regularCandidates)&&Number.isFinite(p.candidateCount)?number(Math.max(0,p.candidateCount-p.regularCandidates)):'Unknown');
   if(p.arrival)make('p','Estimated arrival: '+time(p.arrival.earliest)+' to '+time(p.arrival.latest)+' | observed '+time(p.arrival.at),item,'sx-caption');
   const source=make('details',null,item,'fs-visual-section');make('summary','Estimates and locations',source);
   make('small',(p.source||'Unknown')+' | '+p.estimateState,source,'sx-caption');make('small','BSE '+time(p.bseAt)+' | BSS '+time(p.bssAt),source,'sx-caption');make('small','Country '+(p.country||'Unknown')+' | Destination '+(p.destination||'Unknown')+' | Release '+time(p.hospitalUntil),source,'sx-caption');
   if(p.history){
    const h=p.history;
    const history=make('div',null,item,'sx-card');make('strong','Captured combat record',history);
    for(const [label,record,colour] of [['Enemy attacking us',h.attack,'#f87171'],['Our attacks on enemy',h.defence,'#38bdf8']]){const row=make('div',null,history,'sx-row');make('small',label,row,'sx-caption');make('strong',record.wins+'W / '+record.losses+'L / '+record.stalemates+'S',row);fsVisualTrack(history,record.wins,record.encounters,colour);}
    make('small','Last encounter '+time(h.lastAt),history,'sx-caption');
   }else make('p','Combat archive unavailable.',item,'sx-caption');
   const ranked=make('details',null,item,'fs-visual-section');make('summary','Previous ranked war performance',ranked);
   const historyCoverage=data.rankedCoverage;
   if(historyCoverage)make('small',historyCoverage.collected+' / '+historyCoverage.expected+' recent war reports collected',ranked,'sx-caption');
   if(p.rankedPerformance){const h=p.rankedPerformance;const board=make('div',null,ranked,'sx-grid');for(const [label,value] of [['Wars reported',number(h.wars)],['Total score',number(h.score)],['Attacks',number(h.attacks)],['Score / attack',Number.isFinite(h.efficiency)?h.efficiency.toFixed(2):'Unknown']])fsMetricCard(board,label,value,{labelTag:'small'});make('small','Score: '+h.scoreWars+' wars | Attacks: '+h.attackWars+' | Paired: '+h.pairedWars,ranked,'sx-caption');make('small','Last reported war '+time(h.lastAt),ranked,'sx-caption');}else make('small','No collected participation record; not evidence of inactivity.',ranked,'sx-caption');
   if(p.assignment)make('p','Reserved assignment: primary #'+(p.assignment.primary??'Unknown')+' | backups '+(p.assignment.backups.join(', ')||'None')+(p.assignment.locked?' | Locked':''),item,'sx-caption');
   if(p.activeClaim)make('p','Active claim: #'+p.activeClaim.hitter+' until '+time(p.activeClaim.expires),item,'sx-caption');
   const hitters=make('details',null,item,'fs-visual-section');make('summary','Potential hitters ('+p.candidateCount+')',hitters);
   for(const h of p.candidates){
    const line=make('div',null,hitters,'sx-row');link(h.name+(h.skull?' [Skull]':''),'profiles.php?XID='+h.id,line);
    const evidence=make('div',null,line);make('small',matchLabels[h.classification]||h.classification,evidence,'sx-caption');make('small','FF '+(Number.isFinite(h.estimatedFF)?h.estimatedFF.toFixed(2):'?')+' | '+h.wins+'W / '+h.losses+'L',evidence,'sx-caption');
    if(h.priority)make('small',h.priority.tier==='priority'?'Priority strength band':h.priority.tier==='backup'?'Lower-strength backup':'Band '+h.priority.tier,evidence,'fs-target-fit');
    if(Number.isFinite(h.observedFF))make('small','Observed FF '+h.observedFF.toFixed(2),evidence,'sx-caption');
   }
   if(!p.candidates.length)make('p','No suitable candidate found in the available records.',hitters,'sx-caption');
   if(p.candidateCount>p.candidates.length)make('p','Showing first '+p.candidates.length+' candidates.',hitters,'sx-caption');
   });
  }
  if(!rows.length)emptyState(list,data.rows.length?'No matching enemies':'Opponent roster unavailable',data.rows.length?'Clear search or change the selected filter.':'No verified opponent roster collected yet.');
  if(rows.length>limit)button('Show more ('+(rows.length-limit)+' remaining)',list,()=>{limit+=20;draw();});
  note.textContent=data.method+(data.historyTruncated?' Archive result cap reached.':'')+(!data.rosterComplete?' Roster completeness or freshness unverified.':'')+(data.rankedCoverage?' Ranked history: '+data.rankedCoverage.collected+' / '+data.rankedCoverage.expected+' latest reports.':' Ranked history unavailable.');
 }
 search.addEventListener('input',()=>{if(live())prefs.query=search.value;});fsDebouncedSearch(search,()=>{limit=20;draw();},live);for(const el of [filter,sort])el.onchange=()=>{limit=20;draw();};
 async function load(){
  if(busy||!live()||!parent.open)return;const token=++serial;busy=true;last=Date.now();refresh.disabled=true;
  try{const r=await v3('war-enemies','GET',auth);if(!live()||!parent.open||token!==serial)return;if(r?.phase?.warId!==warId||!r.roster||!Array.isArray(r.roster.rows))throw warProjectionError(r,warId);data=r.roster;draw();meta.textContent='Observed '+time(data.enemyAt)+(data.rosterFresh?'':' | stale');note.textContent+=warEvidenceNote(r);}
  catch(e){if(live()&&token===serial){data=null;draw();note.textContent='';meta.textContent=warLoadError(e);emptyState(list,'Roster unavailable','Refresh to retry.');}}
  finally{if(token===serial){busy=false;refresh.disabled=false;}}
 }
 parent.ontoggle=()=>{if(parent.open){void load();}else{serial++;busy=false;refresh.disabled=false;data=null;draw();note.textContent='';}};
 return {tick:()=>{if(live()&&parent.open&&Date.now()-last>=60000)void load();}};
}
// Read the existing compact cross-product from the target's perspective.
