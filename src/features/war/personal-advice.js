function fsPersonalQueue(data,now,live=null){
 const fresh=!!data&&Number.isFinite(data.enemyAt)&&data.enemyAt<=now&&now-data.enemyAt<=120000;
 const candidates=(data?.targets||[]).filter(t=>Number.isSafeInteger(t?.id)&&t.id>0);
 const plan=data?.allocation,planFresh=!!plan&&['coordinated','personal'].includes(plan.source)&&Number.isFinite(plan.asOf)&&plan.asOf<=now&&now-plan.asOf<=60000;
 const byId=new Map(candidates.map(t=>[t.id,t])),seen=new Set(),primary=[];
 if(fresh&&planFresh)for(const p of [plan.primary,...(plan.backups||[])]){const row=byId.get(Number(p?.id));if(row&&!seen.has(row.id)){primary.push({...row,queueRole:Number(plan.primary?.id)===row.id?'Primary':'Backup'});seen.add(row.id);}}
 else if(fresh&&!plan)for(const row of candidates.slice(0,3)){primary.push(row);seen.add(row.id);}
 if(live&&Array.isArray(live.eligibleIds)){
  const ids=new Set(live.eligibleIds),ordered=Array.isArray(live.queueIds)?live.queueIds:live.eligibleIds;
  const allowed=ordered.filter(id=>ids.has(id)&&byId.has(id));
  primary.splice(0,primary.length,...allowed.slice(0,3).map((id,i)=>({...byId.get(id),queueRole:i?'Backup':'Primary'})));
  seen.clear();for(const t of primary)seen.add(t.id);
 }
 return {fresh:fresh||Boolean(live&&primary.length),planFresh,source:planFresh?plan.source:null,primary,other:candidates.filter(t=>!seen.has(t.id))};
}
function renderPersonalWarAdvice(parent){
 const card=make('section',null,parent,'sx-card fs-war-focus-card');
 const head=make('div',null,card,'sx-row');make('strong','What to do now',head);
 const refresh=button('Refresh advice',head,async()=>{refresh.disabled=true;try{await pollWarAdvice(true);draw();}finally{refresh.disabled=false;}});
 const chainNotice=make('small','',card,'sx-caption');chainNotice.hidden=true;
 const body=make('div',null,card,'fs-war-personal-advice');
 let previous='';
 function draw(){
  const now=Date.now(),data=currentWarAdvice(now),energy=fsWarEnergy(now),advice=fsSharedWarDecision(data,energy,now);
  const cue=fsChainTacticalCue(fsChainSnapshot(now),advice.order,advice.next),notice=cue?.text||'';if(chainNotice.textContent!==notice)chainNotice.textContent=notice;chainNotice.hidden=!cue;chainNotice.style.color=cue?.critical?'#f87171':'#fbbf24';
  const local=fsLocalWarDecision,live=local&&local.advice===data&&now>=local.at&&now-local.at<=3000?local:null;
  const projection=fsPersonalQueue(data,now,live),prefs=fsViewState('war-personal-disclosures',()=>({open:new Set()}));
  const travelCheck=data?.travel?fsTravelProjection(data,now):null,travelSignature=travelCheck?[travelCheck.reason,travelCheck.defensive.map(r=>r.name).join(','),travelCheck.offensive.map(r=>r.name).join(',')].join(':'):'';
  const signature=[data?.receivedAt,advice.order,advice.reason,energy,projection.fresh,projection.planFresh,projection.primary.map(t=>t.id).join(','),travelSignature,Math.floor(now/60000)].join('|');
  if(signature===previous)return;previous=signature;
  for(const el of body.querySelectorAll('details[data-personal-section]')){if(el.open)prefs.open.add(el.dataset.personalSection);else prefs.open.delete(el.dataset.personalSection);}
  body.replaceChildren();const disclosure=(key,label,open=false)=>{const d=make('details',null,body,'sx-card');d.dataset.personalSection=key;make('summary',label,d);d.open=prefs.open.has(key)||open;return d;};
  const shownOrder=!projection.fresh&&advice.order==='attack'?'unknown':advice.order==='attack'&&data?.allocation&&!projection.primary.length?'hold':advice.order;
  const title=make('h2',adviceLabel(shownOrder),body,'sx-title');title.style.color=adviceColor(shownOrder);
  make('p',advice.reason,body,'sx-caption');
  if(data?.override){const o=make('div',null,body,'sx-card fs-war-target');make('strong','Leadership order: '+data.override.label,o);make('p',data.override.reason+' | '+(data.override.expiresAt===null?'Until cancelled':'Expires '+stamp(data.override.expiresAt)),o,'sx-caption');}
  if(!data){make('p','Waiting for fresh worker intelligence. Existing verified assignments remain available below.',body,'sx-caption');return;}
  const observed=Number.isFinite(data.enemyAt)?stamp(data.enemyAt):'Unknown';
  const rosterAge=Number.isFinite(data.enemyAt)?now-data.enemyAt:null;
  const rosterStatus=make('small',rosterAge!==null&&rosterAge>=0?'Opponent scan '+Math.floor(rosterAge/60000)+'m '+Math.floor(rosterAge%60000/1000)+'s ago':'Opponent scan time unknown',body,'sx-caption');
  if(rosterAge===null||rosterAge<0||rosterAge>120000){rosterStatus.style.color='#fbbf24';make('p','Availability may have changed. Check the target in Torn before attacking.',body,'sx-caption');}
  const hits=Number.isFinite(energy)?Math.floor(Math.max(0,energy)/25):null;
  const quick=make('div',null,body,'sx-grid');
  for(const [label,value] of [['Possible 25 E attacks',hits===null?'Unknown':String(hits)],['Targets at last scan',String(data.targets.length)],['Upcoming',String(data.upcoming.length)]])fsMetricCard(quick,label,value,{labelTag:'small'});
  if(advice.order==='attack'&&!data.targets.length)make('p','No verified available targets returned. Recheck Torn and refresh advice before choosing an enemy.',body,'sx-caption');
  if(advice.order==='travel')link('Open travel agency','travelagency.php',body,'sx-primary');
  if(advice.order==='turtle')link('Check medical items','item.php',body);
  const evidenceSummary=disclosure('evidence','Intelligence coverage and source timestamps');
  make('p','Opponent roster: '+observed+' | '+(data.scouterConfigured?'FFScouter: '+(data.scouterCovered??0)+' covered opponents':'FFScouter worker key not configured; historical advice only.'),evidenceSummary,'sx-caption');
  const grid=make('div',null,evidenceSummary,'sx-grid');
  for(const [label,n] of [['Beatable evidence',data.targets.length],['Avoid',data.avoid],['Unassessed',data.unknown],['Reserved',data.reserved]]){
   const c=make('div',null,grid,'sx-card');make('small',label,c,'sx-caption');make('strong',String(n??'--'),c,'sx-number');
  }
  function targetRow(t,upcoming=false,host=body,allowAttack=false){
   if(!Number.isSafeInteger(t?.id)||t.id<=0)return;
   const row=make('div',null,host,'sx-card fs-war-target fs-war-personal-target');
   const top=make('div',null,row,'sx-row');link(String(t.name||t.id),'profiles.php?XID='+t.id,top);
   const label=make('strong',(t.queueRole?t.queueRole+' | ':'')+(t.classification==='proven'?'Proven favourable':t.classification==='estimated'?'Estimated favourable':'Possible favourable'),top);label.style.color=t.classification==='proven'?'#4ade80':t.classification==='estimated'?'#60a5fa':'#fbbf24';
   const m=t.estimate;const quick=make('div',null,row,'fs-war-personal-target-metrics');for(const [label,value] of [['BSE',Number.isFinite(m?.bse)?fmt(m.bse):'Unknown'],['Recorded FF',Number.isFinite(t.observedFF)?t.observedFF.toFixed(2):t.wins===0&&t.losses===0&&t.stalemates===0?'No attacks yet':'Not recorded'],['Modelled FF',Number.isFinite(m?.estimatedFF)?m.estimatedFF.toFixed(2):'Unknown']]){const cell=make('div',null,quick);make('small',label,cell,'sx-caption');make('strong',value,cell);}
   if(t.targetTier)make('small',t.targetTier==='priority'?'Priority strength band':t.targetTier==='backup'?'Lower-strength backup':'Strength band '+t.targetTier,row,'fs-target-fit');
   const evidence=make('details',null,row,'fs-visual-section fs-war-personal-evidence');make('summary','Fight history & estimate sources',evidence);const history=make('small',t.wins+' wins / '+t.losses+' losses / '+t.stalemates+' stalemates',row,'sx-caption');row.insertBefore(history,evidence);
   if(m&&(Number.isFinite(m.bss)||Number.isFinite(m.bse))){
    const stats=make('div',null,evidence,'fs-stacking-grid');
    for(const [name,val] of [['BSS',Number.isFinite(m.bss)?fmt(m.bss):'Unknown']]){
     const cell=make('div',null,stats);make('small',name,cell,'sx-caption');make('strong',val,cell);
    }
    make('p',(m.source||'Unknown source')+' | '+m.confidence+(Number.isFinite(m.ratio)?' | BSS ratio '+m.ratio.toFixed(2):'')+(Number.isFinite(m.totalRatio)?' | Total ratio '+m.totalRatio.toFixed(2):''),evidence,'sx-caption');
    make('p','BSS updated '+(Number.isFinite(m.bssAt)?stamp(m.bssAt):'Unknown')+' | BSE updated '+(Number.isFinite(m.bseAt)?stamp(m.bseAt):'Unknown'),evidence,'sx-caption');
   }
   if(upcoming){make('p','Hospital release: '+warTime(t.availableAt,now)+' (recheck availability)',row,'sx-caption');return;}
   const finish=make('p',t.finish==='hospitalise'?'HOSPITALISE: '+t.recentHits+' captured enemy hits within 5 minutes':'LEAVE',row,'sx-caption');finish.style.color=t.finish==='hospitalise'?'#f87171':'#4ade80';
   if(allowAttack&&shownOrder==='attack'&&projection.fresh)link('Attack '+String(t.name||t.id),'loader.php?sid=attack&user2ID='+t.id,row,'sx-primary');
   else make('p','Check current energy and orders before attacking.',row,'sx-caption');
  }
  // Prefer the same current primary/backups as the native interface. Other matches are reference only.
  if(projection.primary.length&&shownOrder==='attack'){make('h3',projection.source==='coordinated'?'Your coordinated targets':'Your suggested targets',body);projection.primary.forEach(t=>targetRow(t,false,body,true));}
  else if(data.targets.length&&advice.order==='attack')make('p','No fresh eligible allocation. Refresh or check the live native war roster.',body,'sx-caption');
  const reference=shownOrder==='attack'?projection.other:[...projection.primary,...projection.other];if(reference.length){const more=disclosure('reference','Other favourable observations ('+reference.length+')');fsLazyDetails(more,()=>body.isConnected&&currentWarAdvice()===data,()=>reference.forEach(t=>targetRow(t,false,more,false)));}
  if(data.upcoming.length){const upcoming=data.upcoming.filter(t=>Number.isSafeInteger(t?.id)&&t.id>0&&Number.isFinite(t.availableAt)&&t.availableAt>now).sort((a,b)=>a.availableAt-b.availableAt);if(upcoming.length){make('small','Next observed release: '+String(upcoming[0].name||upcoming[0].id)+' | '+warTime(upcoming[0].availableAt,now),body,'sx-caption');const more=disclosure('releases','Hospital release details ('+upcoming.length+')');fsLazyDetails(more,()=>body.isConnected&&currentWarAdvice()===data,()=>upcoming.forEach(t=>targetRow(t,true,more)));}}
  const protection=disclosure('protection','Defence, revives and travel',advice.order==='turtle'||data.order==='travel'||(data.repeatedAttackers?.length??0)>0);fsLazyDetails(protection,()=>body.isConnected&&currentWarAdvice()===data,()=>renderWarProtection(protection,data));
  make('p','History and dated stat estimates inform advice; neither proves a win. Modelled FF is not win probability. Check Torn before acting.',body,'sx-caption');
 }
 draw();void pollWarAdvice();
 return {draw};
}
function canViewWarCommand(member){
 return !!member?.groups?.some(g=>g==='inner_circle'||g==='leadership')&&['war','orders','stats_all','activity_all','reports','review'].every(p=>member.permissions?.includes(p));
}
