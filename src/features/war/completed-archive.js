function renderCompletedWarArchive(parent,auth,fresh,auto=false){
 const box=make('details',null,parent,'sx-card fs-war-archive');make('summary','Completed war reports',box);if(auto)box.classList.add('fs-ui-single-report');
 const header=make('div',null,box,'sx-row'),select=make('select',null,header);select.setAttribute('aria-label','Completed ranked war');select.style.maxWidth='100%';
 const refresh=button('Refresh',header,()=>void loadList());
 const meta=make('p','Open to load archived wars.',box,'sx-caption'),content=make('div',null,box);
 const id=verified.id,live=()=>fresh()&&box.isConnected&&box.open&&session?.token===auth&&verified?.id===id&&canViewWarReadiness(verified);
 let serial=0,loaded=false,limit=20,selectedWar=fsViewState('ui-war-archive',()=>({id:null})).id,report=null;
 const time=n=>Number.isFinite(n)?new Date(n*1000).toISOString().slice(0,16).replace('T',' ')+' TCT':'Unknown';
 const n=v=>Number.isFinite(v)?new Intl.NumberFormat('en-GB',{maximumFractionDigits:2}).format(v):'Unknown';
 function tile(host,label,value){return fsMetricCard(host,label,String(value),{labelTag:'small'}).card;}
 function draw(){
  content.replaceChildren();if(!report)return;
  const a=report,r=a.report,official=a.finalScore;
  const title=make('div',null,content,'sx-card');make('h3',a.opponentName||'Faction #'+a.opponent,title);
  make('p','Ranked war #'+a.warId+' | Started '+time(a.start)+' | '+(a.end?'Ended '+time(a.end):'Exact finish unknown; last verified active '+time(a.cutoff)),title,'sx-caption');
  make('p','End evidence: '+a.endEvidence+' | Observed closed '+time(a.closedAt),title,'sx-caption');
  const final=official||a.lastScore;
  fsVisualBars(title,official?'Final official score':'Last observed score (not final)',[['Our faction',final?.ours,'#38bdf8'],['Opposition',final?.theirs,'#f87171']],n);
  if(!official)make('p','Result not verified; the last observed score is not a final result.',title,'sx-caption');
  if(a.officialReport){const o=make('section',null,content,'sx-card');make('h4','Official ranked war member scores',o);const table=make('table',null,mobileTableWrap(o,'Official member scores'),'fs-roster-table');const h=make('tr',null,make('thead',null,table));for(const label of ['Member','Attacks','Score'])make('th',label,h);const body=make('tbody',null,table);for(const p of a.officialReport.members||[]){const tr=make('tr',null,body);link(p.name||String(p.id),'profiles.php?XID='+p.id,make('td',null,tr));make('td',n(p.attacks),tr);make('td',n(p.score),tr);}make('p','Official score does not identify points conceded by each member.',o,'sx-caption');}
  if(!r){make('p','Combat report pending or unavailable. Official scores are still available.',content,'sx-caption');return;}
  const c=r.contribution,s=c.summary;
  const summary=make('div',null,content,'sx-grid');
  tile(summary,'Archived encounters',n(c.coverage?.count));
  fsVisualBars(content,'Captured attack energy',[['Ranked war',s.warEnergy,'#38bdf8'],['Outside faction',s.outsideEnergy,'#a78bfa'],['Same faction',s.friendlyEnergy,'#fbbf24'],['Unclassified',s.unclassifiedEnergy,'#94a3b8']],v=>n(v)+' E');
  fsVisualBars(content,'Traced combat respect',[['Earned',c.trace?.earned,'#4ade80'],['Conceded',c.trace?.conceded,'#f87171']],n);
  make('small','Traced respect is distinct from the official faction score.',content,'sx-caption');
  make('p','Captured interval: '+time(c.coverage?.earliest)+' to '+time(c.coverage?.latest)+' | Generated '+time(r.generatedAt),content,'sx-caption');
  const lessons=make('div',null,content,'sx-card');make('h4','Priorities for the next war',lessons);
  const findings=make('ul',null,lessons,'fs-decision-list fs-decision-warnings');for(const p of r.lessons)make('li',p,findings);
  if(!r.lessons.length)make('p','No specific evidence gap flagged by the current rules. Review individual results.',lessons,'sx-caption');
  const sk=make('details',null,content,'sx-card');make('summary','Black Skull contribution and retained assignments',sk);
  const sg=make('div',null,sk,'sx-grid');
  for(const [l,v] of [['Observed Skull members',r.specialist.members],['Captured ranked wins',r.specialist.rankedWins],['Ranked energy',r.specialist.rankedEnergy],['Traced respect',r.specialist.tracedRespect],['Retained assigned targets',r.specialist.assignedTargets],['Retained locks',r.specialist.lockedTargets],['Assignment edits',r.specialist.assignmentChanges]])tile(sg,l,n(v));
  make('p','Retained assignments are not proof of successful suppression.',sk,'sx-caption');
  const opening=make('details',null,content,'sx-card');make('summary','Opening attendance',opening);
  if(r.opening){const g=make('div',null,opening,'sx-grid');for(const [l,v] of [['Observed roster',r.opening.roster],['Reported before start',r.opening.reported],['Declared at start',r.opening.declaredStart],['Declared opening Skulls',r.opening.declaredSkulls]])tile(g,l,n(v));make('p','Snapshot '+time(r.opening.at)+(r.opening.late?' | Late / potentially incomplete':'')+' | Declarations, not verified attendance.',opening,'sx-caption');}
  else make('p','No retained opening roll-call snapshot.',opening,'sx-caption');
  const orders=make('details',null,content,'sx-card');make('summary','Issued leadership orders',orders);
  if(r.orders){for(const o of r.orders){const row=make('div',null,orders,'sx-row');make('strong',o.orderType+' | '+o.scope,row);make('span',o.count+' issued | '+o.cancelled+' cancelled',row,'sx-caption');}if(!r.orders.length)make('p','No issued orders recorded.',orders,'sx-caption');}
  else make('p','Order history unavailable.',orders,'sx-caption');
  const members=make('section',null,content,'sx-card fs-archive-members');make('h3','Historical member performance ('+c.rows.length+')',members);
  const search=make('input',null,members);search.type='search';search.placeholder='Search member';search.style.width='100%';
  const sort=make('select',null,members);sort.setAttribute('aria-label','Sort historical members');
  for(const [v,l] of [['earned','Traced respect earned'],['conceded','Traced respect conceded'],['energy','Ranked energy'],['efficiency','Respect per 100 E'],['losses','Defeats received'],['failed','Failed attacks'],['name','Name']]){const o=make('option',l,sort);o.value=v;}
  const list=make('div',null,members),rank={earned:p=>p.war.respect,conceded:p=>p.conceded.respect,energy:p=>p.war.energy,efficiency:p=>p.war.efficiency,losses:p=>p.conceded.wins,failed:p=>p.war.losses};
  function drawMembers(){
   list.replaceChildren();const q=search.value.trim().toLowerCase(),k=sort.value;
   const rows=c.rows.filter(p=>!q||p.name.toLowerCase().includes(q)||String(p.id).includes(q)).sort((a,b)=>{if(k==='name')return a.name.localeCompare(b.name);const x=rank[k](a),y=rank[k](b);return Number(Number.isFinite(y))-Number(Number.isFinite(x))||(Number.isFinite(x)&&Number.isFinite(y)?y-x:0)||a.name.localeCompare(b.name);});
   if(rank[k]){const top=rows.filter(p=>Number.isFinite(rank[k](p))&&rank[k](p)>=0).slice(0,5);if(top.length)fsVisualBars(list,'Top '+top.length+' / '+sort.options[sort.selectedIndex].textContent,top.map(p=>[p.name,rank[k](p),k==='conceded'||k==='losses'||k==='failed'?'#f87171':'#38bdf8']),n);}
   for(const p of rows.slice(0,limit)){const t=make('details',null,list,'sx-card fs-player-card fs-archive-member');const primary=k==='name'?'earned':k;const labels={earned:'Respect earned',conceded:'Respect conceded',energy:'Ranked energy',efficiency:'Respect / 100 E',losses:'Defeats received',failed:'Failed attacks'};
    const head=fsPlayerSummary(t,p.name+(p.skull?' [Skull]':''),labels[primary],n(rank[primary](p)),n(p.war.wins)+' hits / '+n(p.conceded.wins)+' defeats','neutral');const stats=make('div',null,head,'fs-player-secondary fs-scan-metrics');
    for(const [label,value] of [['Earned',p.war.respect],['Conceded',p.conceded.respect],['Ranked E',p.war.energy]]){const cell=make('div',null,stats);make('small',label,cell,'sx-caption');make('strong',n(value),cell);}
    const details=make('div',null,t,'sx-grid');for(const [label,value] of [['Wins',p.war.wins],['Failed attacks',p.war.losses],['Defeats received',p.conceded.wins],['Stalemates',p.war.stalemates],['Average FF',p.war.ff],['Respect / 100 E',p.war.efficiency]])tile(details,label,n(value));fsUiMemberLink(t,p.id,p.name,fresh,'Member preview');link('Torn profile','profiles.php?XID='+p.id,t);
   }
   if(rows.length>limit)button('Show more ('+(rows.length-limit)+')',list,()=>{limit+=20;drawMembers();});
   if(!rows.length)make('p','No matching observed members.',list,'sx-caption');
  }
  search.oninput=sort.onchange=()=>{limit=20;drawMembers();};drawMembers();
  make('p',r.method,content,'sx-caption');
 }
 async function loadReport(war){
  if(!live()||!war)return;const token=++serial;selectedWar=war;report=null;content.replaceChildren();meta.textContent='Loading completed war...';fsUiStatus(content,'loading','Loading completed war','Reading the selected retained report.');
  try{const res=await v3('war-archive?war='+war,'GET',auth);if(!live()||token!==serial)return;if(res?.archive?.warId!==war)throw Error('Archive unavailable');report=res.archive;limit=20;draw();meta.textContent='Historical review | '+(report.reportAt?'Updated '+time(report.reportAt):'Pending report');}
  catch(e){if(live()&&token===serial){content.replaceChildren();meta.textContent=e.status===403?'War archive permission required.':'Unable to load completed war.';fsUiStatus(content,'error','Completed war unavailable',meta.textContent,e.status===401||e.status===403?null:()=>{if(live())void loadReport(war)});}}
 }
 async function loadList(){
  if(!live())return;const token=++serial;refresh.disabled=true;meta.textContent='Loading completed wars...';
  try{const res=await v3('war-archive','GET',auth);if(!live()||token!==serial)return;if(!Array.isArray(res.archive))throw Error('Archive unavailable');fsUiIndexRows('war_history',res.archive.map(a=>({id:a.warId,name:a.opponentName||'Faction #'+a.opponent})));select.replaceChildren();for(const a of res.archive){const o=make('option',(a.opponentName||'Faction #'+a.opponent)+' | '+time(a.start).slice(0,10),select);o.value=String(a.warId);}
   loaded=true;const war=res.archive.some(a=>a.warId===selectedWar)?selectedWar:res.archive[0]?.warId;if(war){select.value=String(war);void loadReport(war);}else{content.replaceChildren();meta.textContent='No completed wars recorded since archive collection began.';fsUiStatus(content,'empty','No completed wars','No completed wars have been retained yet.');}
  }catch(e){if(live()&&token===serial)meta.textContent=e.status===404?'Updated worker required.':'Unable to load archive.';}
  finally{if(box.isConnected)refresh.disabled=false;}
 }
 select.onchange=()=>{const id=Number(select.value);if(fsUiRoute?.key==='war_history')fsUiRecord({key:'war_history',tab:'archive',id},false);fsViewState('ui-war-archive',()=>({id:null})).id=id;void loadReport(id);};box.ontoggle=()=>{if(box.open){if(!loaded)void loadList();else if(selectedWar)void loadReport(selectedWar);}else{serial++;report=null;content.replaceChildren();}};if(auto||selectedWar)box.open=true;
}
