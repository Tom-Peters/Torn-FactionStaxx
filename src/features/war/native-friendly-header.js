 function fsNativeFriendlyMetric(row,impacts,key=fsNativeFriendlySort,enemyScore=null){
  const p=fsNativeMemberCombat(fsCombatRows.get(row));
  if(['nonpan','valid','panunavailable','panpending'].includes(key)){const a=fsPanAuditMember(fsCombatRows.get(row));return key==='nonpan'?a.nonPan:key==='valid'?a.valid:key==='panunavailable'?a.unavailable:a.awaiting;}
  if(key==='earned')return fsNativeEarned(row);
  if(key==='given')return p?.given;
  if(key==='net')return p?.net;
  if(key==='incoming')return p?.incomingWins;
  if(key==='outgoing')return p?.outgoing;
  if(key==='share')return p?.enemyShare;
  return null;
 }
 function fsNativeFriendlyCompare(a,b,impacts,enemyScore){
  const av=fsNativeFriendlyMetric(a,impacts,fsNativeFriendlySort,enemyScore),bv=fsNativeFriendlyMetric(b,impacts,fsNativeFriendlySort,enemyScore);
  return Number(Number.isFinite(bv))-Number(Number.isFinite(av))||(Number.isFinite(av)&&Number.isFinite(bv)?(fsNativeFriendlyDesc?bv-av:av-bv):0);
 }
 const fsNativeFriendlyColumns=[['status','STATUS'],['earned','EARN'],['given','GIVEN'],['net','NET'],['share','ENEMY %'],['incoming','WAR IN'],['outgoing','ATK OUT']];
 function fsNativeFriendlyHeader(list,rows,impacts,now){
  const frying=fsNativeFryingWar(),columns=frying?[...fsNativeFriendlyColumns,['nonpan','NON PAN'],['valid','VALID'],['panunavailable','N/A'],['panpending','PENDING']]:fsNativeFriendlyColumns;
  if(!frying&&['nonpan','valid','panunavailable','panpending'].includes(fsNativeFriendlySort)){fsNativeFriendlySort='given';fsNativeFriendlyDesc=true;}
  let summary=list.querySelector(':scope > .fsnw-friendly-summary'),legend=list.querySelector(':scope > .fsnw-friendly-legend');
  if(!summary){
   summary=make('li',null,null,'fsnw-friendly-summary');
   make('strong','',summary,'fsnw-friendly-score');const controls=make('div',null,summary,'fsnw-friendly-switch');
   const all=button('All',controls,()=>{fsNativeSkullsOnly=false;fsSyncNativeCombat();});all.dataset.scope='all';
   const skull=button('Skulls',controls,()=>{fsNativeSkullsOnly=true;fsSyncNativeCombat();});skull.dataset.scope='skulls';
   make('small','',summary,'fsnw-friendly-trace');list.prepend(summary);
  }
  if(legend&&(legend.classList.contains('fsnw-pan-columns')!==frying||legend.children.length!==columns.length)){legend.remove();legend=null;}
  if(!legend){
   legend=make('li',null,null,'fsnw-friendly-legend');legend.classList.toggle('fsnw-pan-columns',frying);
   for(const [key,label] of columns){
    const cell=key==='status'?make('span',label,legend):button(label,legend,()=>{if(fsNativeFriendlySort===key)fsNativeFriendlyDesc=!fsNativeFriendlyDesc;else{fsNativeFriendlySort=key;fsNativeFriendlyDesc=true;}fsSyncNativeCombat();});
    cell.dataset.sort=key;
   }
   summary.after(legend);
  }
  const score=fsCoreCombatScore(now),allScope=Boolean(fsNativeMemberData(now))||canViewWarReadiness(verified)||Boolean(impacts?.size),coverage=allScope&&impacts&&rows.length>0&&rows.every(row=>impacts.has(fsCombatRows.get(row)));
  const skullCount=coverage?rows.filter(row=>impacts.get(fsCombatRows.get(row))?.skull===true).length:0;
  if(!coverage)fsNativeSkullsOnly=false;
  const title=summary.querySelector('.fsnw-friendly-score'),label=score?'E '+fsNativeImpactNumber(score.ours)+' | G '+fsNativeImpactNumber(score.theirs)+' | NET '+(score.gap>0?'+':'')+fsNativeImpactNumber(score.gap):'War score unavailable';
  if(title.textContent!==label)title.textContent=label;
  const trace=summary.querySelector('.fsnw-friendly-trace'),values=rows.map(row=>fsNativeMemberCombat(fsCombatRows.get(row),false,now)?.given).filter(Number.isFinite);
  const traceText=coverage&&values.length===rows.length?fsNativeImpactNumber(values.reduce((a,b)=>a+b,0))+' traced to defenders \u00b7 CoreStaxx':allScope?'CoreStaxx combat evidence incomplete':'Waiting for CoreStaxx contribution';
  const auditText=frying?' | NON PAN'+(fsNativeTemplateKind()==='frying'?'':' (manual)')+': '+(warMode(verified.war)!=='war'?'War not started; ':'')+'attacks, not strikes; N/A = evidence unavailable; pending = awaiting review'+fsSharedPanAuditStatus(now):'';
  const scoreNote=' | EARN/GIVEN/NET: recorded respect, not official individual score';if(trace.textContent!==traceText+scoreNote+auditText)trace.textContent=traceText+scoreNote+auditText;
  for(const b of summary.querySelectorAll('button[data-scope]')){
   const skull=b.dataset.scope==='skulls',label=skull?'Skulls '+skullCount:'All '+rows.length;
   if(b.textContent!==label)b.textContent=label;b.hidden=skull&&!coverage;b.setAttribute('aria-pressed',String(skull===fsNativeSkullsOnly));
  }
  for(const b of legend.querySelectorAll('button[data-sort]')){
   const key=b.dataset.sort,active=key===fsNativeFriendlySort,label=columns.find(x=>x[0]===key)[1]+(active?(fsNativeFriendlyDesc?' \u2193':' \u2191'):'');
   if(b.textContent!==label)b.textContent=label;b.setAttribute('aria-pressed',String(active));b.title=key==='nonpan'?'Sort attacks with at least one confirmed non-pan damaging hit':key==='valid'?'Sort verified compliant attacks':key==='panunavailable'?'Sort reviewed attacks with unavailable weapon evidence, including stealth':key==='panpending'?'Sort attacks awaiting evidence review':key==='share'?'Traced respect conceded divided by official enemy score; not exact attribution':'Sort '+key;
  }
 }
