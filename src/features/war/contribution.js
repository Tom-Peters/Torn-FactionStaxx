function fsContributionEnergyMix(p){
 const parts=[['Ranked war',p.war?.energy,'#38bdf8'],['Outside faction',p.outside?.energy,'#a78bfa'],['Same faction',p.friendly?.energy,'#fbbf24'],['Unclassified',p.unknown?.energy,'#94a3b8']];
 const known=parts.filter(x=>Number.isFinite(x[1])&&x[1]>=0),total=known.reduce((n,x)=>n+x[1],0);
 return {parts,known,total,complete:known.length===parts.length};
}
// Leadership-only captured ranked efficiency: unknown is never rendered as zero.
function fsWarEfficiencyView(e){
 const value=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0?n:null;
 const a=e?.ours,b=e?.theirs,rows=[
  {label:'Respect / 25 E',ours:value(a?.respectPer25),theirs:value(b?.respectPer25),suffix:''},
  {label:'Successful attacks',ours:value(a?.winPct),theirs:value(b?.winPct),suffix:'%'},
  {label:'Ranked attack energy',ours:value(a?.energy),theirs:value(b?.energy),suffix:' E'},
  {label:'Traced respect earned',ours:value(a?.tracedRespect),theirs:value(b?.tracedRespect),suffix:''},
  {label:'Traced respect conceded',ours:value(b?.tracedRespect),theirs:value(a?.tracedRespect),suffix:''}
 ];
 const comparable=rows[0].ours!==null&&rows[0].theirs!==null;
 const label=comparable?(e.advantage==='ours'?'Our captured attacks are more efficient':e.advantage==='theirs'?'Enemy captured attacks are more efficient':e.advantage==='similar'?'Similar captured efficiency':'Comparison unavailable'):'Efficiency evidence incomplete';
 const delta=typeof e?.energyDelta==='number'&&Number.isFinite(e.energyDelta)?e.energyDelta:null;
 return {rows,label,delta,comparable,ours:a,theirs:b};
}
function fsRenderWarEfficiency(host,e,n){
 const view=fsWarEfficiencyView(e),section=make('section',null,host,'sx-card fs-war-efficiency');
 make('strong','Ranked war efficiency',section);
 const label=make('p',view.label,section,'sx-caption');
 if(view.comparable)label.style.color=e.advantage==='ours'?'#4ade80':e.advantage==='theirs'?'#f87171':'';
 // Each pair uses its own unit and scale; missing evidence never becomes zero.
 const charts=make('div',null,section,'fs-efficiency-chart-grid');
 for(const metric of view.rows){
  fsVisualBars(charts,metric.label,[['Us',metric.ours,'#a78bfa'],['Them',metric.theirs,'#f87171']],v=>n(v)+metric.suffix,metric.suffix==='%'?100:null);
 }
 const tableDetails=fsVisualDetails(section,'Exact comparison table');
 const table=make('table',null,tableDetails);table.style.cssText='width:100%;table-layout:fixed;border-collapse:collapse;font-size:12px;font-variant-numeric:tabular-nums';
 const header=make('tr',null,make('thead',null,table));
 for(const [i,v] of ['Captured metric','Us','Them'].entries()){const cell=make('th',v,header);cell.style.cssText='text-align:'+(i?'right':'left')+';padding:5px 3px;'+(!i?'width:48%':'');}
 const body=make('tbody',null,table);
 for(const r of view.rows){const tr=make('tr',null,body);for(const [i,v] of [r.label,r.ours===null?'Unknown':n(r.ours)+r.suffix,r.theirs===null?'Unknown':n(r.theirs)+r.suffix].entries()){const cell=make(i?'td':'th',v,tr);cell.style.cssText='padding:5px 3px;border-top:1px solid #ffffff18;text-align:'+(i?'right':'left')+';overflow-wrap:anywhere;'+(!i?'font-weight:500':'');}}
 if(view.delta!==null)make('small',view.delta===0?'Equal captured ranked energy':(view.delta>0?'Us':'Them')+' spent '+n(Math.abs(view.delta))+' E more in captured ranked attacks',section,'sx-caption');
 const detail=fsVisualDetails(section,'Evidence & limitations');
 for(const [name,side] of [['Us',view.ours],['Them',view.theirs]])make('p',side?name+': '+n(side.knownCost)+' / '+n(side.attempts)+' known-cost attempts; '+n(side.respectKnown)+' / '+n(side.wins)+' wins with recorded respect.':name+': no captured ranked evidence.',detail,'sx-caption');
 make('p',e?.method||'Shared efficiency evidence not available yet. Missing records are not confirmed zero.',detail,'sx-caption');
 return section;
}
function renderWarContribution(parent,all=false,memberScope=false){
 const box=make('section',null,parent,'sx-card fs-war-contribution');box.classList.toggle('fs-war-contribution-public',memberScope);
 const {bar:head,refresh}=fsToolbar(box,all?'War contribution':'Your war contribution',()=>void load(true));const meta=make('p','Reading captured contribution...',box,'sx-caption');
 const totals=make('div',null,box,'sx-grid fs-contrib-totals'),chartDetails=fsVisualDetails(box,'Charts & score reconciliation'),score=make('div',null,chartDetails,'fs-contrib-charts'),filters=make('div',null,box,'sx-grid');chartDetails.hidden=memberScope;
 function select(label,options){const el=make('select',null,filters);el.setAttribute('aria-label',label);for(const [v,t] of options){const o=make('option',t,el);o.value=v;}return el;}
 const mode=select('Contribution view',[['points','Points & attacks'],['energy','Energy & flights']]);
 const scope=select('Member group',[['all','All members'],['skulls','Black Skulls'],['regular','Regular members']]);scope.hidden=!all;
 const sort=select('Sort contribution',[['earned','Traced respect earned'],['conceded','Traced respect conceded'],['net','Net traced respect'],['hits','Successful hits'],['losses','Defeats received'],['failed','Failed attacks'],['efficiency','Respect per 100 E'],['war','Ranked energy'],['outside','Outside energy'],['friendly','Same-faction energy'],['flights','Flights'],['name','Name']]);sort.hidden=!all;
 const search=make('input',null,box);search.type='search';search.placeholder='Find member';search.style.width='100%';search.hidden=!all;
 const content=make('div',null,box),info=fsVisualDetails(box,'About these figures'),note=make('p','',info,'sx-caption');loadingState(content,'Reading captured contribution',true);
 const auth=session.token,id=verified.id,warId=verified.war.warId,epoch=featureEpoch;
 const prefs=fsViewState(memberScope?'war-contribution-members':all?'war-contribution-all':'war-contribution-own',()=>({limit:20,query:'',sort:all?'net':'earned',expanded:new Set(),reconciliation:false}));const expanded=prefs.expanded;let data=null,busy=false,last=0,serial=0,limit=prefs.limit,summaryData=null;
 search.value=prefs.query;fsBindSelects(prefs,{mode,scope,sort});if(!memberScope)fsWarSegmented(mode,[['points','Points & attacks'],['energy','Energy & flights']],'Contribution view');else{mode.value='points';mode.hidden=true;for(const o of [...sort.options])if(!['earned','conceded','net','hits','losses','failed','efficiency','name'].includes(o.value))o.remove();if(!sort.value)sort.value='net';}if(all){fsWarSegmented(scope,[['all','All'],['skulls','Black Skulls'],['regular','Regulars']],'Member group');fsSearchControl(search);}
 const live=()=>box.isConnected&&!panel.hidden&&!document.hidden&&!usualWarView&&session?.token===auth&&session.expires>Date.now()&&verified?.id===id&&verified?.war?.warId===warId&&featureEpoch===epoch&&verified.permissions.includes('war')&&(!all||memberScope||canViewWarReadiness(verified)&&canViewWarCommand(verified))&&warMode(verified.war)==='war';
 const n=v=>Number.isFinite(v)?new Intl.NumberFormat('en-GB',{maximumFractionDigits:2}).format(v):'Unknown';
 const rank={earned:p=>p.war.respect,conceded:p=>p.conceded.respect,net:p=>p.netRespect,hits:p=>p.war.wins,losses:p=>p.conceded.wins,failed:p=>p.war.losses,efficiency:p=>p.war.efficiency,war:p=>p.war.energy,outside:p=>p.outside.energy,friendly:p=>p.friendly.energy,flights:p=>p.flights};
 function tile(host,label,value){return fsMetricCard(host,label,String(value),{labelTag:'small'}).card;}
 function draw(){
  fsCaptureRows(content,expanded);content.replaceChildren();note.textContent='';if(!data){totals.replaceChildren();score.replaceChildren();summaryData=null;return;}
  if(summaryData!==data){summaryData=data;totals.replaceChildren();score.replaceChildren();const d=data.summary||{};
  if(!memberScope)tile(totals,'Logged flights',n(d.flights));
  if(!all&&data.rows.length===1){const p=data.rows[0];tile(totals,'Traced respect earned',n(p.war.respect));tile(totals,'Ranked attacks',n(p.war.hits));tile(totals,'Ranked attack energy',n(p.war.energy));tile(totals,'Traced respect conceded',n(p.conceded.respect));tile(totals,'Net traced respect',n(p.netRespect));}
  const charts=make('div',null,score,'fs-responsive-chart-pair');if(!memberScope)fsVisualBars(charts,'Captured attack energy',[['Ranked war',d.warEnergy,'#38bdf8'],['Outside faction',d.outsideEnergy,'#a78bfa'],['Same faction',d.friendlyEnergy,'#fbbf24'],['Unclassified',d.unclassifiedEnergy,'#94a3b8']],v=>n(v)+' E');
  if(all){
   tile(totals,'Traced respect earned',n(data.trace?.earned));tile(totals,'Traced respect conceded',n(data.trace?.conceded));tile(totals,'Net traced respect',n(Number.isFinite(data.trace?.earned)&&Number.isFinite(data.trace?.conceded)?data.trace.earned-data.trace.conceded:null));tile(totals,'Official score',n(data.official?.ours));
   if(!memberScope){make('p','Recorded departures: '+d.flightMembers+' members. Missing records do not establish zero flights.',totals,'sx-caption');
   fsVisualBars(charts,'Official faction scores',[['Our faction',data.official?.ours,'#38bdf8'],['Enemy',data.official?.theirs,'#f87171']],n);
   fsRenderWarEfficiency(score,data.efficiency,n);
   const reconciliation=fsVisualDetails(score,'Score reconciliation');reconciliation.open=prefs.reconciliation;reconciliation.addEventListener('toggle',()=>{if(reconciliation.isConnected)prefs.reconciliation=reconciliation.open;});const grid=make('div',null,reconciliation,'sx-grid');
   for(const [l,v] of [['Traced attack respect earned',data.trace?.earned],['Traced attack respect conceded',data.trace?.conceded],['Official minus traced earned',data.trace?.unattributedEarned],['Official minus traced conceded',data.trace?.unattributedConceded]])tile(grid,l,n(v));
   make('p','Official scores and attack respect are distinct. Differences are reconciliation indicators, not exact missing points.',reconciliation,'sx-caption');
  }}
  }
  const q=search.value.trim().toLowerCase(),group=scope.value,k=sort.value;prefs.query=search.value;prefs.limit=limit;prefs.mode=mode.value;prefs.scope=scope.value;prefs.sort=sort.value;
  const rows=data.rows.filter(p=>(!q||p.name.toLowerCase().includes(q)||String(p.id).includes(q))&&(group==='all'||group==='skulls'&&p.skull||group==='regular'&&!p.skull)).sort((a,b)=>{
   if(k==='name')return a.name.localeCompare(b.name);
   const av=rank[k]?.(a),bv=rank[k]?.(b);
   return Number(Number.isFinite(bv))-Number(Number.isFinite(av))||(Number.isFinite(av)&&Number.isFinite(bv)?bv-av:0)||a.name.localeCompare(b.name);
  });
  if(all){
   make('small',rows.length+' members | Captured values only; unknown values sorted last.',content,'sx-caption');
   if(rank[k]){
    const ranked=rows.filter(p=>Number.isFinite(rank[k](p))).slice(0,5),title='Top '+ranked.length+' by '+sort.options[sort.selectedIndex].textContent.toLowerCase();
    if(ranked.length){const top=fsVisualDetails(content,title);top.open=prefs.topOpen!==false;top.addEventListener('toggle',()=>{if(top.isConnected)prefs.topOpen=top.open;});const bars=ranked.map(p=>[p.name,rank[k](p),k==='conceded'||k==='losses'||k==='failed'?'#f87171':k==='net'&&rank[k](p)<0?'#f87171':'#38bdf8']);if(k==='net')fsSignedBars(top,title,bars,n);else fsVisualBars(top,title,bars,n);}
   }
  }
  if(mode.value==='energy')chartKey(content,[['Ranked war','#38bdf8'],['Outside faction','#a78bfa'],['Same faction','#fbbf24'],['Unclassified','#94a3b8']]);
  for(const p of rows.slice(0,limit)){
   const card=make('details',null,content,'sx-card fs-war-contribution-member');if(all)fsRememberRow(card,p.id,expanded);else card.open=true;
   card.classList.add('fs-player-card');
   const w=p.war,c=p.conceded;
   const summary=fsPlayerSummary(card,p.name+(p.skull?' [Skull]':''),mode.value==='points'?'Traced contribution':'Captured activity',mode.value==='points'?n(w.respect)+' earned':n(w.energy)+' ranked E',mode.value==='points'?n(c.respect)+' conceded':n(p.flights)+' flights','neutral');const strip=make('span',null,summary,'fs-war-contrib-strip');if(mode.value==='points')strip.style.gridTemplateColumns='repeat(4,minmax(0,1fr))';const values=mode.value==='points'?[['Hits',w.wins],['Defeats',c.wins],['Failed',w.losses],['Net',p.netRespect]]:[['Outside E',p.outside.energy],['Same-faction E',p.friendly.energy],['Unclassified E',p.unknown.energy]];for(const [label,v] of values){const cell=make('span',null,strip);make('small',label,cell,'sx-caption');const value=make('strong',n(v),cell);if(label==='Net'&&Number.isFinite(v))value.style.color=v<0?'#f87171':v>0?'#4ade80':'#e8f6ff';else if((label==='Defeats'||label==='Failed')&&Number.isFinite(v)&&v>0)value.style.color='#f87171';}
   if(mode.value==='energy'){const mix=fsContributionEnergyMix(p),visual=make('span',null,summary,'fs-contrib-energy-mix');if(mix.total>0){const track=make('span',null,visual,'fs-contrib-energy-track');track.setAttribute('aria-hidden','true');for(const [,value,colour] of mix.known){if(value>0){const segment=make('span',null,track);segment.style.width=(100*value/mix.total)+'%';segment.style.background=colour;}}}make('small',mix.known.length?n(mix.total)+' E captured'+(mix.complete?'':' / incomplete categories'):'Energy evidence unavailable',visual,'sx-caption');}else{const evidence=make('small',Number.isFinite(w.efficiency)?n(w.efficiency)+' respect / 100 E':'Efficiency unknown',summary,'sx-caption fs-contrib-efficiency');}
   fsLazyDetails(card,live,()=>{const grid=make('div',null,card,'sx-grid');
   const fields=memberScope?[['Traced earned respect',w.respect],['Traced conceded respect',c.respect],['Net traced respect',p.netRespect],['Ranked attacks',w.hits],['Wins',w.wins],['Failed attacks',w.losses],['Stalemates',w.stalemates],['Defeats received',c.wins],['Traced respect per 100 E',w.efficiency]]:mode.value==='points'?[['Traced earned respect',w.respect],['Traced conceded respect',c.respect],['Net traced respect',p.netRespect],['Ranked attacks',w.hits],['Wins',w.wins],['Failed attacks',w.losses],['Stalemates',w.stalemates],['Defeats received',c.wins],['Average observed FF',w.ff],['Traced respect per 100 E',w.efficiency]]:[['Ranked attack E',w.energy],['Outside attack E',p.outside.energy],['Same-faction attack E',p.friendly.energy],['Unclassified attack E',p.unknown.energy],['Ranked unknown-cost attacks',w.energyUnknown],['Outside unknown-cost attacks',p.outside.energyUnknown],['Same-faction unknown-cost attacks',p.friendly.energyUnknown],['Logged flights',p.flights]];
   for(const [l,v] of fields)tile(grid,l,n(v));
   if(mode.value==='points'&&fsNativeFryingWar()){
    const a=fsNativeMemberCombat(p.id,false)?.panContribution;
    if(a&&Number.isSafeInteger(a.attempts)){
     const counts=fsPanContributionCounts({panContribution:a},null,a.attempts,true);
     if(counts.nonPan!==null){
      const compliance=make('div',null,card,'sx-grid');
      for(const [label,value] of [['Cross-faction attempts',a.attempts],['Confirmed non-pan',counts.nonPan],['After confirmed deductions',counts.afterConfirmedDeductions],['Awaiting evidence',counts.unresolved],['Fully verified valid',counts.verifiedAdjustedOutgoing]])tile(compliance,label,n(value));
      make('p','Shared compliance evidence, when available. Separate from ranked attack respect and competition points.',card,'sx-caption');
     }
    }
   }
   if(mode.value==='points')fsVisualBars(card,'Ranked attack outcomes',[['Wins',w.wins,'#4ade80'],['Failed attacks',w.losses,'#f87171'],['Stalemates',w.stalemates,'#fbbf24']],n);
   if(!memberScope)make('p','Respect coverage: '+w.respectKnown+' / '+n(w.wins)+' captured wins | Incoming '+c.respectKnown+' / '+n(c.wins)+' successful hits | FF '+w.ffKnown+' / '+n(w.wins)+' wins.',card,'sx-caption');
   if(!memberScope)make('p',p.flightSync?'Flight log sync: '+p.flightSync.status+' | '+stamp(p.flightSync.at):'Flight log evidence unavailable.',card,'sx-caption');
   if(all)link('Torn profile','profiles.php?XID='+p.id,card);
   });
  }
  fsMoreRows(content,rows.length,limit,()=>{limit+=20;draw();});
  if(!rows.length)make('p','No matching members.',content,'sx-caption');
  note.textContent=(data.method||'Captured attack respect can differ from official war scores. Unknown values are not treated as zero.')+' Hits are successful outgoing attacks; defeats are successful incoming attacks; failed attacks are outgoing losses. Counts are captured evidence only.';
 }
 async function load(force=false){
  if(!live()||!parent.open||busy&&!force)return;const token=++serial;busy=true;last=Date.now();refresh.disabled=true;
  try{
   const r=await v3('war-contribution'+(memberScope?'?scope=members':all?'?scope=all':''),'GET',auth);
   if(!live()||!parent.open||token!==serial)return;
   if(r?.phase?.warId!==warId||!r.contribution||!Array.isArray(r.contribution.rows))throw warProjectionError(r,warId);
   data=memberScope?{...r.contribution,rows:r.contribution.rows.map(p=>({...p,war:p.war||{},conceded:p.conceded||{},outside:{},friendly:{},unknown:{}}))}:r.contribution;draw();meta.textContent='Current war since '+stamp(r.phase.startAt)+' | Updated '+stamp(r.asOf)+(data.coverage?' | '+data.coverage.count+' archived encounters':'');
  }catch(e){if(live()&&token===serial){data=null;draw();meta.textContent=warLoadError(e);emptyState(content,'Contribution unavailable','Refresh to retry.');}}
  finally{if(token===serial){busy=false;refresh.disabled=false;}}
 }
 mode.onchange=()=>{sort.value=mode.value==='energy'?'war':'net';limit=20;draw();};scope.onchange=sort.onchange=()=>{limit=20;draw();};fsDebouncedSearch(search,()=>{limit=20;draw();},live);
 parent.ontoggle=()=>{if(parent.open)void load(true);else{serial++;busy=false;data=null;draw();}};
 return {tick:()=>{if(live()&&parent.open&&Date.now()-last>=60000)void load();}};
}
// A war workspace is one task at a time. Do not mount hidden intelligence
// panels: their refresh timers and permission-scoped data belong to that view.
// Draft only: no API mutations, no specialist reservation changes.
