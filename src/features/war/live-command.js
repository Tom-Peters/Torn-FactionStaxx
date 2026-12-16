function renderLiveWarCommand(parent,navigate){
 const box=make('section',null,parent,'fs-stacking-command fs-live-command');
 const {bar:head,refresh}=fsToolbar(box,'War command',()=>void load());
 const meta=make('p','Loading faction intelligence...',box,'sx-caption');
 const strategyBox=make('div',null,box,'sx-card fs-live-strategy');loadingState(strategyBox,'Reading live command intelligence',true);
 const distribution=make('div',null,box,'sx-card fs-command-distribution');make('h3','Member recommendations',distribution);
 const totals=make('div',null,distribution,'sx-grid fs-command-action-grid'),fields={},actionTiles=new Map();
 for(const [k,l] of [['attack','Attack'],['turtle','Turtle'],['travel','Travel'],['hold','Hold'],['unknown','Unknown'],['energy','Known energy'],['online','Online at scan'],['exposed','Repeated hits']]){
  const actionable=['attack','turtle','travel','hold','unknown','exposed'].includes(k);const c=actionable?button(null,totals,()=>{if(!live()||!data?.summary)return;filter=k;query='';search.value='';searchUI.update();limit=25;drawMembers();controls.scrollIntoView({block:'nearest'});},'sx-card fs-command-action-tile'):make('div',null,totals,'sx-card fs-command-stat-tile');make('small',l,c,'sx-caption');fields[k]=make('strong','--',c,'sx-number');if(actionable){actionTiles.set(k,c);c.disabled=true;c.setAttribute('aria-pressed','false');make('small','View members >',c,'sx-caption');fields[k].style.color=k==='exposed'?'#f87171':adviceColor(k);}
 }
 const commands=make('details',null,box,'sx-card fs-war-target fs-command-orders');const ordersTitle=make('summary','Leadership orders',commands);
 const form=make('div',null,commands,'fs-stacking-grid');
 function field(label,options){
  const wrap=make('label',label,form),sel=make('select',null,wrap);sel.style.width='100%';
  for(const [v,l] of options){const o=make('option',l,sel);o.value=v;}return sel;
 }
 const order=field('Order',[['','Choose order'],['attack','Full attack'],['turtle','Full turtle'],['hold','Hold energy'],['chain','Chain building'],['push','Coordinated push'],['stack','Stack energy'],['suppression','Black Skull suppression']]);
 const scope=field('Scope',[['all','Entire faction'],['regular','Regular members'],['skulls','Black Skulls'],['member','Individual member']]);
 const duration=field('Duration',[['30','30 minutes'],['60','1 hour'],['120','2 hours'],['240','4 hours'],['manual','Until cancelled']]);duration.value='60';
 const member=field('Member',[['','Choose member']]);member.parentElement.hidden=true;scope.onchange=()=>{member.parentElement.hidden=scope.value!=='member'};
 const startWrap=make('label','Start (TCT, optional)',form),start=make('input',null,startWrap);start.type='datetime-local';start.style.width='100%';
 const reason=make('input',null,commands);reason.type='text';reason.placeholder='Reason for order (required)';reason.maxLength=180;reason.style.width='100%';reason.setAttribute('aria-label','Order reason');
 const confirmWrap=make('label','',commands),confirm=make('input',null,confirmWrap);confirm.type='checkbox';make('span',' Confirm issue to selected members',confirmWrap);
 const issue=button('Issue order',commands,()=>void mutateIssue(),'sx-primary');issue.disabled=true;
 const message=make('p','Orders expire automatically. Existing target restrictions still apply.',commands,'sx-caption');message.setAttribute('role','status');
 const audit=make('div',null,commands);const orderStatus=make('div',null,box,'fs-war-order-status');strategyBox.after(orderStatus);make('strong','Leadership orders',orderStatus);const orderCount=make('small','Awaiting verified orders',orderStatus,'sx-caption');const openOrders=button('Review orders',orderStatus,()=>{if(!live()||!data?.summary)return;commands.open=true;commands.scrollIntoView?.({block:'nearest'});});openOrders.disabled=true;
 const membersSection=make('details',null,box,'sx-card fs-command-member-panel');const membersSummary=make('summary','Members - review and filter',membersSection);
  const controls=make('div',null,membersSection,'fs-command-controls');controls.hidden=true;make('h3','Member actions',controls);
 const filters=make('div',null,controls,'sx-tabs'),filterButtons=[];
 const prefs=fsViewState('war-command',()=>({filter:'all',query:'',expanded:new Set(),strategy:new Set(),limit:25,membersOpen:false}));let data=null,dataStale=false,busy=false,mutating=false,last=0,lastGood=0,filter=prefs.filter,query=prefs.query,chainClock=null,limit=prefs.limit;
 const expandedMembers=prefs.expanded,expandedStrategy=prefs.strategy;membersSection.open=Boolean(prefs.membersOpen);
 const allocationRow=id=>data?.allocation?.rows?.find(r=>r.hitter===id)||null;
 const yieldLabel=t=>Number.isFinite(t?.efficiency?.medianPer25)&&t.efficiency.attempts>=3?' | Median '+t.efficiency.medianPer25.toFixed(2)+' R/25 E ('+t.efficiency.attempts+' ranked attempts)':'';
 for(const [k,l] of [['all','All'],['attack','Attack'],['turtle','Turtle'],['travel','Travel'],['hold','Hold'],['unknown','Unknown'],['exposed','Exposed'],['unmatched','Unmatched']]){
  const b=button(l,filters,()=>{filter=k;limit=25;drawMembers()});filterButtons.push([k,b]);
 }
 const search=make('input',null,controls);search.type='search';search.placeholder='Find member';search.style.width='100%';search.setAttribute('aria-label','Find war member');search.value=query;const searchUI=fsSearchControl(search);fsDebouncedSearch(search,()=>{query=search.value.toLowerCase().trim();limit=25;drawMembers()},()=>live());
 const count=make('p','',controls,'sx-caption');const list=make('div',null,membersSection,'fs-stacking-members fs-scan-list');
  membersSection.addEventListener('toggle',()=>{if(!membersSection.isConnected)return;prefs.membersOpen=membersSection.open;if(membersSection.open)drawMembers();else list.replaceChildren();});
 const auth=session.token,playerId=verified.id,warId=verified.war.warId,epoch=featureEpoch;
 const live=()=>box.isConnected&&!panel.hidden&&!document.hidden&&!usualWarView&&session?.token===auth&&session.expires>Date.now()&&verified?.id===playerId&&verified?.war?.warId===warId&&warMode(verified.war)==='war'&&featureEpoch===epoch&&canViewWarCommand(verified);
 const nameFor=id=>data?.members?.find(m=>m.id===id)?.name||String(id??'Unknown');
 function drawMembers(){
  if(!live())return;
  for(const el of list.querySelectorAll('details[data-player]')){const id=Number(el.dataset.player);if(el.open)expandedMembers.add(id);else expandedMembers.delete(id);}
  list.replaceChildren();controls.hidden=!data?.summary;if(!data?.summary||!membersSection.open)return;
  const rank={turtle:0,attack:1,travel:2,hold:3,unknown:4};
  const exposed=m=>m.repeatedAttackers?.length>0&&['okay','abroad'].includes(String(m.state).toLowerCase());
   const unmatched=m=>data?.allocation?.ready===true&&m.order==='attack'&&data.allocation.rows?.some(r=>r.hitter===m.id&&!r.primary);
  const filterCounts={all:data.members.length,exposed:data.members.filter(exposed).length,unmatched:data.members.filter(unmatched).length,...data.summary.orders};
  for(const [k,tile] of actionTiles){tile.disabled=false;tile.setAttribute('aria-pressed',String(filter===k));}
  for(const [k,b] of filterButtons){b.setAttribute('aria-pressed',String(filter===k));b.textContent=({all:'All',attack:'Attack',turtle:'Turtle',travel:'Travel',hold:'Hold',unknown:'Unknown',exposed:'Exposed',unmatched:'Unmatched'})[k]+' ('+(filterCounts[k]??0)+')';}
  const members=data.members.filter(m=>(!query||String(m.name).toLowerCase().includes(query)||String(m.id).includes(query))&&(filter==='all'||filter==='exposed'&&exposed(m)||filter==='unmatched'&&unmatched(m)||filter===m.order)).sort((a,b)=>Number(exposed(b))-Number(exposed(a))||Number(b.online)-Number(a.online)||(rank[a.order]??9)-(rank[b.order]??9)||(b.energy??-1)-(a.energy??-1));
  prefs.filter=filter;prefs.query=query;prefs.limit=limit;count.textContent=members.length+' of '+data.members.length+' members';
  for(const m of members.slice(0,limit)){
   const card=make('details',null,list,'sx-card fs-war-target fs-command-member');fsRememberRow(card,m.id,expandedMembers);
   card.classList.add('fs-player-card');
   const h=fsPlayerSummary(card,String(m.name||m.id)+(m.skull?' [Skull]':''),adviceLabel(m.order)+(exposed(m)?' | Exposed':''),Number.isFinite(m.energy)?fmt(m.energy)+' E':'Energy unknown',(m.online?'Online | ':'')+(m.state||'Unknown'),exposed(m)?'danger':m.order==='attack'?'good':m.order==='unknown'?'unknown':'neutral');
   h.querySelector('.fs-player-status').style.color=adviceColor(m.order);
   const who=h.querySelector('.fs-war-roster-identity'),stat=h.querySelector('.fs-war-roster-stat');const drug=Number.isFinite(m.drugReadyAt)?m.drugReadyAt<=Date.now()?'Ready':warTime(m.drugReadyAt):'Unknown';const cd=make('small','Drug: '+drug,stat,'sx-caption fs-war-member-cd');cd.dataset.tone=Number.isFinite(m.drugReadyAt)?m.drugReadyAt<=Date.now()?'good':'warn':'unknown';if(Number.isFinite(m.targetCount))make('small',m.targetCount+' potential targets',who,'sx-caption');if(m.override)make('small','Order: '+m.override.label,who,'sx-caption fs-war-member-order');const alloc=allocationRow(m.id);if(alloc?.primary&&m.order==='attack')make('small','Primary: '+String(alloc.primary.name||alloc.primary.id),who,'sx-caption');if(Number.isFinite(m.nextTargetAt)&&m.order!=='attack')make('small','Next target: '+warTime(m.nextTargetAt),stat,'sx-caption');
   fsLazyDetails(card,live,()=>{
   make('p',(m.skull?'Black Skull | ':'')+(m.online?'Online | ':'')+(m.state||'Unknown')+' | '+(m.location||'Unknown location'),card,'sx-caption');
   link('Torn profile','profiles.php?XID='+m.id,card);
   const grid=make('div',null,card,'fs-stacking-grid');
   for(const [l,v] of [['Energy',Number.isFinite(m.energy)?fmt(m.energy)+' E':'Unknown'],['Drug CD',Number.isFinite(m.drugReadyAt)?m.drugReadyAt<=Date.now()?'Ready':warTime(m.drugReadyAt):'Unknown'],['Targets',String(m.targetCount??'--')]]){
    const t=make('div',null,grid);make('small',l,t,'sx-caption');make('strong',v,t);
   }
   make('p',m.reason,card,'sx-caption');
   if(m.override)make('p','Leadership: '+m.override.label+' | '+(m.override.expiresAt===null?'Until cancelled':stamp(m.override.expiresAt)),card,'sx-caption');
   if(m.repeatedAttackers?.length){const w=make('p',m.repeatedAttackers.map(a=>a.name+' ('+a.hits+')').join(', ')+' | repeated successful incoming hits in 5 minutes',card,'sx-caption');w.style.color='#f87171';}
   if(m.defence){make('p','Revives: '+(m.defence.reviveSetting||'Unknown')+' | Medical cooldown at scan: '+(Number.isSafeInteger(m.medicalCooldown)?Math.ceil(m.medicalCooldown/60)+' min':'Unknown')+(m.defence.activeDuty?' | Active assignment/duty':''),card,'sx-caption');for(const a of m.defence.incomingFlights||[])make('p','Incoming '+a.name+' | '+stamp(a.earliest)+' to '+stamp(a.latest),card,'sx-caption');}
   if(Number.isFinite(m.nextTargetAt))make('p','Next possible target: '+warTime(m.nextTargetAt),card,'sx-caption');
   if(alloc&&m.order==='attack'){
    const section=make('div',null,card,'sx-card');make('strong','Suggested allocation',section);
    if(alloc.primary&&validId(alloc.primary.id)){const row=make('div',null,section,'sx-row');make('span','Primary',row,'sx-caption');link(String(alloc.primary.name||alloc.primary.id),'profiles.php?XID='+alloc.primary.id,row);make('small',alloc.primary.existing?'Existing claim / assignment':alloc.primary.classification+' | '+alloc.primary.tier+yieldLabel(alloc.primary),row,'sx-caption');}
    else make('p','No distinct eligible primary at this scan.',section,'sx-caption');
    for(const b of alloc.backups||[])if(validId(b.id)){const row=make('div',null,section,'sx-row');make('span','Backup',row,'sx-caption');link(String(b.name||b.id),'profiles.php?XID='+b.id,row);make('small',b.classification+' | '+b.tier+yieldLabel(b),row,'sx-caption');}
    make('small','Suggestions only. Check availability and reservations in Torn.',section,'sx-caption');
   }
   if(m.targets?.length){const d=make('details',null,card);make('summary','Top '+m.targets.length+' favourable targets',d);for(const t of m.targets)if(validId(t.id)){const r=make('div',null,d,'sx-row');link(String(t.name||t.id),'profiles.php?XID='+t.id,r);make('span',t.classification+' | '+t.finish,r,'sx-caption');}}
   if(m.order==='travel'||m.order==='turtle'){
    if(m.offensive?.length)make('p','Offensive: '+m.offensive.map(x=>x.name+' ('+x.targets+')').join(', '),card,'sx-caption');
    if(m.defensive?.length)make('p','Clear at scan: '+m.defensive.join(', ')+' (member must select eligible flight)',card,'sx-caption');
    else if(!m.travelComplete)make('p','Destination coverage incomplete.',card,'sx-caption');
   }
   if(!Number.isFinite(m.energy))make('p','No fresh shared energy data.',card,'sx-caption');
   });
  }
  fsMoreRows(list,members.length,limit,()=>{limit+=25;drawMembers();});if(!members.length)make('p','No members match.',list,'sx-caption');
 }
 function drawStrategy(){
  for(const el of strategyBox.querySelectorAll('details[data-command-section]')){if(el.open)expandedStrategy.add(el.dataset.commandSection);else expandedStrategy.delete(el.dataset.commandSection);}
  // Move shared recommendation controls out before replacing strategy content; preserve their listeners.
  box.insertBefore(distribution,commands);strategyBox.replaceChildren();chainClock=null;const d=data?.strategy;
  function detail(key,label){const el=make('details',null,strategyBox,'sx-card');el.dataset.commandSection=key;make('summary',label,el);el.open=expandedStrategy.has(key);return el;}
  if(!d){make('p','Strategic assessment unavailable. A server update is required.',strategyBox,'sx-caption');return;}
  const n=v=>Number.isFinite(v)?fmt(v):'Unknown',signed=v=>Number.isFinite(v)?(v>0?'+':'')+fmt(v):'Unknown';
  const decision=make('section',null,strategyBox,'sx-card fs-command-decision');
  const colours={hold:'#94a3b8',defensive:'#f87171',suppression:'#c084fc',chain:'#fbbf24',recovery:'#fbbf24',conserve:'#fbbf24',push:'#4ade80',balanced:'#38bdf8'};
  make('small',d.override?'Leadership directive':'Recommended posture',decision,'sx-caption');const title=make('h2',d.override?d.effective.label:d.label,decision,'sx-title');title.style.color=colours[d.posture]||'#94a3b8';
  make('p','Confidence: '+d.confidence+' | '+d.effective.source+(d.override?' | Automatic: '+d.label:''),decision,'sx-caption');
   const focusScore=make('div',null,decision,'fs-command-focus-scores');
   const scoreValues=[d.score?.ours,d.score?.theirs].filter(v=>Number.isFinite(v)&&v>=0),scoreMax=scoreValues.length===2?Math.max(...scoreValues):null;
   for(const [label,value] of [['Our score',d.score?.ours],['Enemy score',d.score?.theirs],['Difference',d.score?.gap]]){
    const cell=make('div',null,focusScore);make('small',label,cell,'sx-caption');make('strong',Number.isFinite(value)?(label==='Difference'&&value>0?'+':'')+fmt(value):'Unknown',cell);
    if(label==='Difference'&&Number.isFinite(value))cell.dataset.tone=value>=0?'good':'danger';
    if(label!=='Difference'&&scoreMax!==null)fsVisualTrack(cell,value,scoreMax,label==='Our score'?'#a78bfa':'#f87171');
   }
   make('small',d.score?.at?'Official score observed '+stamp(d.score.at):'Official score unavailable; verify in Torn.',decision,'sx-caption');
   if(scoreMax!==null)make('small','Bars compare observed faction scores, not progress to the war target.',decision,'sx-caption fs-command-score-note');
  make('h3','Needs attention',decision,'fs-command-focus-label');
   const decisionGrid=make('div',null,decision,'sx-grid fs-command-focus-actions');const jumpMember=(k)=>{if(!live()||!data?.summary)return;filter=k;query='';search.value='';searchUI.update();limit=25;membersSection.open=true;prefs.membersOpen=true;drawMembers();membersSection.scrollIntoView({block:'nearest'});};
  const urgent=[['Attack ready',d.opportunities?.attackReady,'attack'],['Under repeated attack',d.opportunities?.exposed,'exposed'],['Unmatched hitters',data.allocation?.unmatched,'unmatched']];for(const [label,value,k] of urgent){const tile=button('',decisionGrid,()=>jumpMember(k),'sx-card fs-command-action-tile');make('small',label,tile,'sx-caption');make('strong',n(value),tile,'sx-number').style.color=k==='exposed'&&value>0?'#f87171':k==='attack'?'#4ade80':'#94a3b8';if(k==='unmatched'&&data?.allocation?.ready!==true){tile.disabled=true;tile.title='Allocation has not been verified; refresh command intelligence.';}}
  
  if(d.reasons?.length)make('p','Reason: '+d.reasons[0],decision,'fs-command-focus-reason');if(d.risks?.length)make('p',d.risks.length+' risk'+(d.risks.length===1?'':'s')+' need review',decision,'fs-command-risk-count');
  const reasoning=make('ul',null,strategyBox,'fs-command-reasons fs-decision-list');for(const reason of d.reasons)make('li',reason,reasoning);
  if(d.override){
   const card=make('div',null,strategyBox,'sx-card');make('strong','Active faction-wide order: '+d.override.label,card);
   make('p',d.override.reason+' | '+nameFor(d.override.actor)+' | '+(d.override.expiresAt===null?'Until cancelled':stamp(d.override.expiresAt)),card,'sx-caption');
   make('p',d.scopedOverrides+' other active scoped order(s); newer matching orders take precedence for individual members.',card,'sx-caption');
  }else if(d.scopedOverrides)make('p',d.scopedOverrides+' active scoped order(s). Individual recommendations reflect their effective orders.',strategyBox,'sx-caption');
  const scoreChart=fsVisualBars(strategyBox,'Official score',[['Our faction',d.score?.ours,'#38bdf8'],['Opposition',d.score?.theirs,'#f87171']],n);scoreChart.classList.add('fs-war-live-score');strategyBox.insertBefore(scoreChart,reasoning);const gapRow=make('div',null,scoreChart,'fs-war-score-gap');make('span','Score difference',gapRow);const gap=make('strong',signed(d.score?.gap),gapRow);gap.style.color=!Number.isFinite(d.score?.gap)?'#94a3b8':d.score.gap>=0?'#4ade80':'#f87171';make('small',d.score?'Observed '+stamp(d.score.at):'No fresh official score observation.',scoreChart,'sx-caption');
  const pace=make('section',null,strategyBox,'sx-card fs-command-momentum');make('h3','Observed score momentum',pace);
  if(!d.pace.length)make('small','No comparable score observations',pace,'sx-caption');
  for(const p of d.pace){const board=fsSignedBars(pace,p.minutes+' min',[['Ours',p.ours,'#38bdf8'],['Enemy',p.theirs,'#f87171']],n);make('small','Net '+signed(p.net)+(Number.isFinite(p.from)&&Number.isFinite(p.to)?' | '+stamp(p.from)+' to '+stamp(p.to):''),board,'sx-caption');}
  make('small','Separate lookback windows; not consecutive periods.',pace,'sx-caption');
  const eff=d.efficiency;
  if(eff&&Number.isFinite(eff.ours)&&Number.isFinite(eff.theirs)&&Number.isFinite(eff.from)&&Number.isFinite(eff.to)){
   const detail=make('section',null,strategyBox,'sx-card fs-command-efficiency');
   make('h4','Checked ranked efficiency',detail);
   const fmtRate=v=>Number.isFinite(v)?v.toLocaleString('en-GB',{maximumFractionDigits:2}):'Unknown';
   fsVisualBars(detail,'Respect / 25 E',[['Us',eff.ours,'#38bdf8'],['Them',eff.theirs,'#f87171']],fmtRate);
   make('small','Captured attempts: '+n(eff.ourAttempts)+' us / '+n(eff.theirAttempts)+' them | '+stamp(eff.from)+' - '+stamp(eff.to),detail,'sx-caption');
   make('small','Mature checked window; not a live total or proof of every attack.',detail,'sx-caption');
  }
  const chain=make('div',null,strategyBox,'sx-card fs-command-chain');make('h4','Faction chain',chain);
  if(d.chain){const chainGrid=make('div',null,chain,'sx-grid');for(const [l,v] of [['Observed hits',d.chain.count],['Next milestone',d.chain.next],['Hits remaining',d.chain.nextIn]])fsMetricCard(chainGrid,l,n(v),{labelTag:'small'});if(Number.isFinite(d.chain.count)&&Number.isFinite(d.chain.next)&&d.chain.next>0)fsVisualTrack(chain,d.chain.count,d.chain.next,'#38bdf8');chainClock=make('p','',chain,'sx-caption');make('p','Observed '+stamp(d.chain.at)+' | Check Torn directly before a chain-critical action.',chain,'sx-caption');}
  else make('p','Chain data unavailable. Check Torn directly.',chain,'sx-caption');
  const cp=d.chainPlan;if(cp){const host=make('div',null,chain,'sx-card fs-chain-coverage');make('strong',cp.urgency==='critical'?'Chain critical - review coverage':cp.urgency==='urgent'?'Chain preservation':'Milestone approaching',host).style.color=cp.urgency==='critical'?'#f87171':'#fbbf24';make('p','Regular hitters with distinct targets: '+n(cp.available),host,'sx-caption');for(const [i,h] of (cp.shortlist||[]).entries()){const row=make('div',null,host,'sx-row');make('small',i===0?'First review':'Alternative',row,'sx-caption');make('strong',String(h.name||h.id)+' -> '+String(h.targetName||h.target),row);make('small',h.classification+' | '+n(h.energy)+' E',row,'sx-caption');}make('small','Coordinate one hitter at a time. No milestone ownership or order is assigned.',host,'sx-caption');}
  strategyBox.insertBefore(chain,pace);
  const scoreDetail=detail('scoreDetail','Full score, momentum and efficiency');scoreDetail.append(scoreChart,pace);const efficiencyPanel=strategyBox.querySelector('.fs-command-efficiency');if(efficiencyPanel)scoreDetail.append(efficiencyPanel);
  const chainDetail=detail('chainDetail','Chain status and coverage');chainDetail.append(chain);if(d.chainPlan?.urgency==='critical')chainDetail.open=true;
  const g=make('div',null,strategyBox,'sx-grid fs-command-priority-metrics'),o=d.opportunities;
  for(const [label,v] of [['Push-ready matches',o.commandDistinct],['Effective attack-ready',o.attackReady],['Specialist coverage gaps',o.specialistGaps],['Repeated-hit exposure',o.exposed]]){
   const t=make('div',null,g,'sx-card');make('small',label,t,'sx-caption');make('strong',typeof v==='string'?v:n(v),t,'sx-number');
  }
  strategyBox.insertBefore(g,reasoning);strategyBox.insertBefore(distribution,reasoning);
  const membersDetail=detail('membersDetail','Member recommendations and readiness');membersDetail.append(distribution,g);
  const allocation=data?.allocation;
  const allocationCard=make('section',null,strategyBox,'sx-card');make('h3','Target allocation',allocationCard);
  if(allocation&&Array.isArray(allocation.rows)){
   const tiles=make('div',null,allocationCard,'sx-grid');for(const [label,value] of [['Primary targets',allocation.matched],['Backups',allocation.backupCount],['Unmatched hitters',allocation.unmatched],['Contested targets',allocation.contested],['Awaiting recheck',allocation.recentChanges]])fsMetricCard(tiles,label,n(value),{labelTag:'small'});
   make('small','Effective attack-ready members only | '+stamp(allocation.asOf),allocationCard,'sx-caption');make('small','Contested = multiple eligible hitters before allocation; not duplicate assignments. Awaiting recheck = successful attacks newer than the roster observation.',allocationCard,'sx-caption');
   const see=button('Review member targets',allocationCard,()=>{if(!live()||!data?.summary)return;filter='attack';query='';search.value='';searchUI.update();limit=25;membersSection.open=true;prefs.membersOpen=true;drawMembers();membersSection.scrollIntoView({block:'nearest'});});see.disabled=!allocation.ready;
   const details=make('details',null,allocationCard);make('summary','Allocation rules',details);make('p',allocation.method,details,'sx-caption');
  }else make('small','Allocation unavailable. An up-to-date, complete roster and server update are required.',allocationCard,'sx-caption');
  strategyBox.insertBefore(allocationCard,reasoning);
  const allocationDetail=detail('allocationDetail','Target allocation | '+n(allocation?.matched)+' primary / '+n(allocation?.unmatched)+' unmatched');allocationDetail.append(allocationCard);
  const outlook=detail('outlook','Further tactical opportunities');make('p','Immediate targets: '+n(o.immediateTargets)+' | Immediate hitters: '+n(o.immediateHitters),outlook);make('p','Distinct immediate matches: '+n(o.immediateDistinct),outlook);make('small','Push-ready matches use separate favourable targets and automatically eligible, online, energy-ready hitters. Conditional arrivals are excluded.',outlook,'sx-caption');fsVisualBars(outlook,'Conditional targets',[['30 min',o.conditional30,'#38bdf8'],['60 min',o.conditional60,'#38bdf8'],['120 min',o.conditional120,'#38bdf8']],n);make('small','Overlapping horizons, not additive.',outlook,'sx-caption');
  if(Array.isArray(d.outlook)){const board=make('div',null,outlook,'sx-card');make('strong','Upcoming dated opportunities',board);for(const w of d.outlook){const row=make('div',null,board,'sx-row');make('strong',w.minutes+' min',row);make('small',n(w.datedTargets)+' dated | '+n(w.uncertainTargets)+' uncertain',row,'sx-caption');if(w.best)make('small',stamp(w.best.from)+' - '+stamp(w.best.to)+' | '+n(w.best.distinct)+' distinct',row,'sx-caption');}make('small','Review windows only; future energy and activity are not guaranteed.',board,'sx-caption');}
  if(navigate&&canViewWarReadiness(verified)){const shortcuts=make('div',null,strategyBox,'fs-war-command-shortcuts');for(const [label,section,view] of [['Assign targets','skulls','factionTargets'],['Enemy roster','enemy','enemies'],['Tactical windows','command','tactical'],['Enemy matchups','enemy','matchups'],['Black Skull planning','skulls','skulls'],['Faction contribution','contribution','factionContribution']]){const b=button(label,shortcuts,()=>{if(live()&&canViewWarReadiness(verified))navigate(section,view);});b.setAttribute('aria-label','Open '+label);}strategyBox.insertBefore(shortcuts,reasoning);const extraTools=detail('tools','Other war tools');extraTools.append(shortcuts);}
  if(d.risks.length){const risks=detail('risks','Risks and evidence gaps ('+d.risks.length+')');risks.classList.add('fs-command-critical-risks');const warnings=make('ul',null,risks,'fs-decision-list fs-decision-warnings');for(const r of d.risks)make('li',r,warnings);decision.append(risks);}
  if(d.suggestedOrder==='push'&&!d.override&&!(Number.isSafeInteger(o.commandDistinct)&&o.commandDistinct>=3))make('p','Push coverage not verified. Refresh after the shared worker is updated; no push draft is offered.',strategyBox,'sx-caption');
  if(d.suggestedOrder&&!d.override&&(d.suggestedOrder!=='push'||Number.isSafeInteger(o.commandDistinct)&&o.commandDistinct>=3)){const review=button('Review suggested order',strategyBox,()=>{
   if(!live()||!data?.strategy||data.strategy.suggestedOrder!==d.suggestedOrder||d.suggestedOrder==='push'&&!(Number.isSafeInteger(data.strategy.opportunities?.commandDistinct)&&data.strategy.opportunities.commandDistinct>=3))return;
   order.value=d.suggestedOrder;scope.value=d.suggestedOrder==='suppression'?'skulls':'all';scope.onchange();reason.value=d.reasons.join(' ').slice(0,180);start.value='';duration.value='30';confirm.checked=false;commands.open=true;commands.scrollIntoView?.({block:'nearest'});message.textContent='Draft only. Review the scope, duration and reason, then confirm if appropriate.';
  });strategyBox.insertBefore(review,reasoning);decision.append(review);}
  const method=detail('method','Assessment reasoning and data sources');method.append(reasoning);make('p',d.method,method,'sx-caption');updateChainClock();
 }
 function updateChainClock(){
  const c=data?.strategy?.chain;if(!chainClock||!c)return;
  const age=Date.now()-c.at,remaining=Math.max(0,c.timeout-Math.floor(age/1000));const coverage=strategyBox.querySelector('.fs-chain-coverage');if(coverage)coverage.hidden=age<0||age>120000||remaining<=0||!Number.isFinite(data?.allocation?.asOf)||Date.now()-data.allocation.asOf>60000;
  chainClock.textContent=age<0||age>120000?'Stale observation - verify in Torn.':c.cooldown>0?'Cooldown at observation - verify current status.':c.count===0?'Inactive at observation.':remaining>0?'Estimated remaining: '+Math.floor(remaining/60)+'m '+String(remaining%60).padStart(2,'0')+'s':'Timer estimate elapsed - verify in Torn; chain break not confirmed.';
 }
 function draw(){
  if(!live()||!data?.summary)return;const t=data.summary;drawStrategy();
  for(const k of ['attack','turtle','travel','hold','unknown'])fields[k].textContent=String(t.orders[k]??0);
  fields.energy.textContent=Number.isFinite(t.energy)?fmt(t.energy)+' E':'Unknown';fields.online.textContent=String(t.online);fields.exposed.textContent=String(t.exposed);
  meta.textContent='Updated '+stamp(data.asOf)+' | Energy coverage '+t.energyKnown+'/'+t.members+' | '+t.overridden+' overridden'+(data.historyTruncated?' | History sample truncated':'');
   membersSummary.textContent='Members ('+data.members.length+') - review and filter';
  const chosen=member.value;member.replaceChildren();const first=make('option','Choose member',member);first.value='';
  for(const m of [...data.members].sort((a,b)=>String(a.name).localeCompare(String(b.name)))){const o=make('option',String(m.name||m.id),member);o.value=String(m.id);}member.value=chosen;
  audit.replaceChildren();make('h4','Active and scheduled orders',audit);
  const active=data.activeOrders||[];ordersTitle.textContent='Leadership orders ('+active.length+' active / scheduled)';orderCount.textContent=active.length?active.length+' active / scheduled | '+t.overridden+' overridden':'Automatic recommendations active';openOrders.disabled=false;issue.disabled=false;
  for(const o of active){
   const r=make('div',null,audit,'sx-card fs-war-active-order');make('strong',o.order.toUpperCase()+' | '+(o.scope==='member'?nameFor(o.player):o.scope),r);make('p',o.reason,r);const info=make('div',null,r,'fs-war-order-grid');for(const [label,value] of [['Issued by',nameFor(o.actor)],['Start (TCT)',stamp(o.startAt)],['Expiry',o.expiresAt===null?'Until cancelled':stamp(o.expiresAt)]]){const cell=make('div',null,info);make('small',label,cell,'sx-caption');make('strong',value,cell);}
   button('Cancel order',r,()=>{if(live()&&window.confirm('Cancel this leadership order?'))void mutate({type:'cancel',id:o.id})});
  }
  if(!active.length)make('p','Automatic recommendations active.',audit,'sx-caption');
  const history=make('details',null,audit);make('summary','Order history',history);history.open=!!prefs.orderHistory;history.addEventListener('toggle',()=>{if(history.isConnected)prefs.orderHistory=history.open;});
  for(const o of data.orders||[]){make('p',stamp(o.createdAt)+' | '+nameFor(o.actor)+' | '+o.order+' | '+o.reason+(o.cancelledAt?' | Cancelled by '+nameFor(o.cancelledBy):''),history,'sx-caption');}
  drawMembers();
 }
 async function load(){
  if(busy||mutating||!live())return;busy=true;last=Date.now();refresh.disabled=true;
  try{const r=await v3('war-command-centre','GET',auth);if(!live())return;if(r?.phase?.warId!==warId||!r.summary||!Array.isArray(r.members))throw warProjectionError(r,warId);data=r;dataStale=false;lastGood=Date.now();draw();}
  catch(e){if(live()){if(data&&temporaryWorkerError(e)){dataStale=true;issue.disabled=true;meta.textContent='Cached command intelligence from '+new Date(lastGood).toISOString().slice(11,16)+' TCT. Orders are read-only until refresh succeeds.';return;}data=null;box.insertBefore(distribution,commands);strategyBox.replaceChildren();emptyState(strategyBox,'Command intelligence unavailable',warLoadError(e));chainClock=null;drawMembers();audit.replaceChildren();ordersTitle.textContent='Leadership orders (unavailable)';orderCount.textContent='Orders unavailable';openOrders.disabled=true;issue.disabled=true;for(const f of Object.values(fields))f.textContent='--';for(const tile of actionTiles.values()){tile.disabled=true;tile.setAttribute('aria-pressed','false');}meta.textContent=warLoadError(e);}}
  finally{busy=false;refresh.disabled=false;}
 }
 async function mutate(payload){
  if(dataStale)return;
  if(!live()||mutating||busy||!data?.summary)return;mutating=true;issue.disabled=true;
  try{await v3('war-overrides','PUT',auth,{warId,...payload});if(!live())return;message.textContent='Order saved. Members receive the change on their next refresh.';confirm.checked=false;data=null;void pollWarAdvice(true);}
  catch(e){if(live())message.textContent=e.message||'Order not saved';}
  finally{mutating=false;issue.disabled=!data?.summary;if(live())void load();}
 }
 function mutateIssue(){
  if(dataStale)return;
  if(!confirm.checked||!order.value||!reason.value.trim()||scope.value==='member'&&!member.value){message.textContent='Choose order, target scope and reason, then confirm.';return;}
  const startAt=start.value?Date.parse(start.value+'Z'):null;if(start.value&&!Number.isFinite(startAt)){message.textContent='Invalid TCT start.';return;}
  return mutate({type:'issue',order:order.value,scope:scope.value,player:scope.value==='member'?Number(member.value):null,minutes:duration.value==='manual'?null:Number(duration.value),reason:reason.value.trim(),startAt});
 }
 make('p','Recommendations are advisory. Energy may be unknown or stale; no attack, flight or medical action is automated.',box,'sx-caption');
 void load();return {tick:()=>{if(live()){updateChainClock();if(Date.now()-last>=60000)void load();}}};
}
function warLoadError(e){
 if(e?.status===401)return 'Faction session expired. Reconnect in account settings.';
 if(e?.status===403)return 'Your verified role does not have access to this section.';
 if(e?.status===404)return 'Endpoint or selected player unavailable. Check the shared Worker deployment.';
 if(e?.status===429)return 'Request limit reached. Retry shortly.';
 if(e?.status>=500)return 'Faction Worker could not load this data (HTTP '+e.status+'). Retry after checking the Worker.';
 if(e?.code==='war-changed')return 'The server has a different or unverified ranked war. Refresh your faction connection.';
 if(e?.code==='projection-missing')return 'The Worker returned incomplete intelligence. Check its deployment and collection status.';
 if(/timed out/i.test(e?.message||''))return 'Request timed out. Retry using Refresh.';
 if(/cross-origin|native transport|native cross-origin/i.test(e?.message||''))return 'Native HTTP connection failed. Check Torn PDA or userscript permissions.';
 return 'Could not load verified intelligence. Refresh to retry.';
}
function warEvidenceNote(r){
 const names={'opponent-roster':'opponent roster','command-room':'shared command room',scouter:'FFScouter estimates','scouter-not-configured':'FFScouter key not configured on Worker','scouter-collection-failed':'FFScouter collection failed','scouter-awaiting-collection':'awaiting first FFScouter collection','scouter-attempt':'FFScouter collection status',flights:'flight estimates','travel-coverage':'roster coverage'};
 const issues=Array.isArray(r?.unavailable)?r.unavailable.map(x=>names[x]).filter(Boolean):[];
 return issues.length?' | Unavailable: '+issues.join(', '):'';
}
function warProjectionError(r,warId){
 return Object.assign(Error('Invalid war intelligence response'),{code:r?.phase?.warId!==warId?'war-changed':'projection-missing'});
}
