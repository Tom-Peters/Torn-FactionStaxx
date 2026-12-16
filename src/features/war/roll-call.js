function renderWarRollCall(parent,leadership=false){
 const box=make('section',null,parent,'sx-card fs-roll-call');
 const {bar:head,refresh}=fsToolbar(box,leadership?'Opening force / attendance':'War availability',()=>void load(true));
 const meta=make('p','Loading shared roll call...',box,'sx-caption');
 const message=make('p','',box,'sx-caption');message.setAttribute('role','status');
 const auth=session.token,id=verified.id,warId=verified.war.warId,epoch=featureEpoch;
 let busy=false,mutating=false,serial=0,last=0,data=null,dirty=false,choice=null,from=null,until=null,save=null,filter=null,query=null;
 const content=make('div',null,box,leadership?'fs-attendance-content':'fs-availability-content');
 const live=()=>box.isConnected&&!panel.hidden&&!document.hidden&&!usualWarView&&session?.token===auth&&session.expires>Date.now()&&verified?.id===id&&verified?.war?.warId===warId&&featureEpoch===epoch&&verified.permissions.includes('war')&&(!leadership||canViewWarReadiness(verified))&&['preparing','stacking','war'].includes(warMode(verified.war));
 const visible=()=>live()&&(!leadership||parent.open);
 const time=n=>Number.isFinite(n)?stamp(n):'Unknown';
 const num=n=>Number.isFinite(n)?new Intl.NumberFormat('en-GB',{notation:'compact',maximumFractionDigits:2}).format(n):'Unknown';
 const label=r=>r.stale?'Needs reconfirmation':r.atStart?'At war start':r.choice==='later'?(r.expired?'Window elapsed':r.windowKnown?'Joining later':'Later - no dated window'):r.choice==='unavailable'?'Unavailable':'Not reported';
 const tctInput=n=>Number.isFinite(n)?new Date(n-new Date(n).getTimezoneOffset()*60000).toISOString().slice(0,16):'';
 if(!leadership){
  make('p','Tell leadership when you expect to be available. Times below use your device time zone. Update this if your plans change.',content,'sx-caption');
  const current=make('div','Awaiting verified response',content,'fs-availability-current');current.setAttribute('role','status');
  choice=make('select',null,content);choice.style.width='100%';choice.setAttribute('aria-label','War availability');
  for(const [v,l] of [['','Select availability'],['at start','Available at war start'],['later','Joining later'],['unavailable','Unavailable']]){const o=make('option',l,choice);o.value=v;}
  const windowBox=make('div',null,content,'sx-grid');windowBox.hidden=true;
  function dateField(label){const l=make('label',label,windowBox,'sx-caption'),e=make('input',null,l);e.type='datetime-local';e.style.width='100%';return e;}
  from=dateField('Available from (local time)');until=dateField('Available until (local time)');
  const edited=()=>{dirty=true;message.textContent='Unsaved changes';save.disabled=mutating||!data||!choice.value;};
  choice.onchange=()=>{windowBox.hidden=choice.value!=='later';edited();};
  from.oninput=until.oninput=edited;
  save=button('Save availability',content,()=>void submit(),'sx-primary');save.disabled=true;
  make('p','Only your own response is editable here. Leadership can view attendance; a declaration does not trigger an attack or change assignments.',content,'sx-caption');
  function submitValues(){
   if(!data||!choice.value)return null;
   const later=choice.value==='later',a=later?Date.parse(from.value):null,b=later?Date.parse(until.value):null;
   if(later&&(!Number.isFinite(a)||!Number.isFinite(b)||a<data.phase.startAt||b<=a||b<=Date.now()))return null;
   return {warId,revision:data.revision,choice:choice.value,from:a,until:b};
  }
  async function submit(){
   if(!live()||busy||mutating||!data)return;const body=submitValues();
   if(!body){message.textContent='Select availability and, if joining later, enter a valid local-time window after the scheduled start.';return;}
   mutating=true;save.disabled=true;
   try{
    const r=await v3('war-roll-call','PUT',auth,body);
    if(!live())return;
    if(r?.phase?.warId!==warId||!r.mine)throw Error('Unable to verify saved response');
    data=r;dirty=false;draw();message.textContent='Availability saved to the shared war plan.';
    // Refresh leadership and tactical projections after a successful write.
    if(warViewNodes?.rollReport)warViewNodes.rollReport.refresh?.();
    if(warViewNodes?.tactical)warViewNodes.tactical.refresh?.();
   }catch(e){if(live()){message.textContent=e.status===409?'Shared plan changed. Refresh, then save again; your draft is retained.':e.message||'Availability not saved.';}}
   finally{mutating=false;if(live())save.disabled=!data;}
  }
  function drawMine(){
   const r=data.mine;fsWarAvailabilityEvidence={player:id,warId,at:Date.now(),mine:r};if(!dirty){choice.value=r.choice||'';from.value=tctInput(r.from);until.value=tctInput(r.until);windowBox.hidden=choice.value!=='later';}
   warViewNodes?.warPrep?.updateAvailability?.();
   current.textContent=label(r);current.dataset.tone=r.atStart?'good':r.stale||!r.choice?'warn':'neutral';
   meta.textContent='Scheduled start: '+fsWarLocalTime(data.phase.startAt)+' (your local time)'+(r.at?' | Updated '+fsWarLocalTime(r.at):'');
   save.disabled=mutating||!data;
  }
  var draw=drawMine;
 }else{
  const summary=make('div',null,content,'sx-grid');
  const coverage=make('div',null,content,'sx-card fs-attendance-coverage');const response=make('strong','',coverage);const progress=make('progress',null,coverage);progress.max=1;progress.hidden=true;progress.setAttribute('aria-label','Attendance response coverage');const missing=make('p','',coverage,'sx-caption');
  const attendanceChart=make('div',null,content,'fs-war-chart-slot');const timeline=make('div',null,content,'sx-card fs-attendance-timeline');
  const controls=make('div',null,content,'fs-attendance-controls');controls.hidden=true;make('h3','Member responses',controls);
  filter=make('select',null,controls);filter.style.width='100%';filter.setAttribute('aria-label','Attendance filter');
  for(const [v,l] of [['all','All members'],['start','At war start'],['later','Joining later'],['unavailable','Unavailable'],['unknown','Not reported / stale'],['skulls','Black Skulls']]){const o=make('option',l,filter);o.value=v;}
  query=make('input',null,controls);query.type='search';query.placeholder='Find member by name or ID';query.style.width='100%';
  const count=make('p','',controls,'sx-caption');
  const roster=make('div',null,content,'fs-attendance-roster');
  const strength=make('details',null,content,'sx-card');make('summary','Opening force strength and energy',strength);const stats=make('div',null,strength,'sx-grid');
  const method=make('details',null,content,'sx-card');make('summary','Data sources and limitations',method);const note=make('p','',method,'sx-caption');
  function drawReport(){
   summary.replaceChildren();attendanceChart.replaceChildren();roster.replaceChildren();timeline.replaceChildren();stats.replaceChildren();note.textContent='';controls.hidden=coverage.hidden=timeline.hidden=strength.hidden=method.hidden=!data?.report;if(!data?.report)return;
   const r=data.report,t=r.summary;
   fsVisualBars(attendanceChart,'Declared attendance',[['At war start',t.starting,'#4ade80'],['Joining later',t.later,'#38bdf8'],['Unavailable',t.unavailable,'#f87171'],['Unreported / stale',t.unknown,'#94a3b8']],String,t.members);
   response.textContent=t.reported+' / '+t.members+' responses';progress.hidden=!t.members;progress.value=t.members?t.reported/t.members:0;missing.textContent=t.unknown?t.unknown+' members still need to respond or reconfirm.':'All observed members have responded.';
   for(const [l,v] of [['At war start',t.starting],['Joining later',t.later],['Unavailable',t.unavailable],['Unreported / stale',t.unknown],['Opening Black Skulls',t.startingSkulls+' / '+t.skulls]]){
    const c=make('div',null,summary,'sx-card');make('small',l,c,'sx-caption');make('strong',String(v),c,'sx-number');
   }
   for(const [l,v] of [['Opening verified total',num(t.openingExact.total)+' ('+t.openingExact.known+' known)'],['Opening BSE',num(t.openingBSE.total)+' ('+t.openingBSE.known+' known)'],['Opening BSS',num(t.openingBSS.total)+' ('+t.openingBSS.known+' known)'],['Current opening-cohort energy',num(t.openingEnergy.total)+' ('+t.openingEnergy.known+' known)']]){const cell=make('div',null,stats,'sx-card');make('small',l,cell,'sx-caption');make('strong',v,cell,'sx-number');}
   const q=query.value.trim().toLowerCase(),f=filter.value;
   const filtered=r.rows.filter(p=>(!q||p.name.toLowerCase().includes(q)||String(p.id).includes(q))&&(f==='all'||f==='start'&&p.atStart||f==='later'&&p.choice==='later'&&!p.atStart||f==='unavailable'&&p.choice==='unavailable'||f==='unknown'&&!p.choice||f==='skulls'&&p.skull)) .sort((a,b)=>Number(b.atStart)-Number(a.atStart)||a.name.localeCompare(b.name));
   count.textContent=filtered.length+' of '+t.members+' members';
   for(const p of filtered){
    const c=make('div',null,roster,'fs-attendance-member fs-scan-flat'),row=make('div',null,c,'fs-scan-title');c.style.setProperty('--fs-scan-colour',p.stale||p.expired?'#94a3b8':p.atStart?'#4ade80':p.choice==='later'?'#38bdf8':p.choice==='unavailable'?'#f87171':'#94a3b8');link(p.name+(p.skull?' [Skull]':''),'profiles.php?XID='+p.id,row);
    const state=make('strong',label(p),row);state.style.color=p.stale||p.expired?'#94a3b8':p.atStart?'#4ade80':p.choice==='later'?'#38bdf8':p.choice==='unavailable'?'#f87171':'#94a3b8';
    if(p.windowKnown)make('p',time(p.from)+' to '+time(p.until)+' TCT',c,'sx-caption');
    const metrics=make('div',null,c,'fs-scan-metrics');for(const [key,value] of [['Energy',num(p.energy)],['BSE',num(p.bse)]]){const cell=make('div',null,metrics);make('small',key,cell,'sx-caption');make('strong',value,cell);}make('small','Response '+time(p.at),c,'sx-caption');
   }
   if(!filtered.length)make('p','No members match these filters.',roster,'sx-caption');
   make('h3','Declared reinforcements',timeline);
   for(const p of r.reinforcements){const row=make('div',null,timeline,'sx-row');make('strong',p.name+(p.skull?' [Skull]':''),row);make('span',time(p.from)+' to '+time(p.until)+(p.expired?' (elapsed)':''),row,'sx-caption');}
   if(!r.reinforcements.length)make('p','No dated later availability reported.',timeline,'sx-caption');
   note.textContent=r.method;meta.textContent='Updated '+time(data.asOf)+' | Scheduled start '+time(data.phase.startAt);
  }
  filter.onchange=query.oninput=()=>drawReport();drawReport();
  var draw=drawReport;
 }
 async function load(force=false){
  if(!visible()||mutating||busy||dirty&&!force)return;
  const token=++serial;busy=true;last=Date.now();refresh.disabled=true;if(save)save.disabled=true;
  try{
   const r=await v3('war-roll-call'+(leadership?'?scope=all':''),'GET',auth);
   if(!visible()||token!==serial)return;
   if(r?.phase?.warId!==warId||!r.mine||leadership&&!r.report)throw warProjectionError(r,warId);
   data=r;draw();
  }catch(e){if(visible()&&token===serial){data=null;meta.textContent=warLoadError(e);if(leadership)draw();}}
  finally{if(token===serial){busy=false;refresh.disabled=false;if(save)save.disabled=!data;}}
 }
 if(leadership)parent.ontoggle=()=>{if(parent.open)void load(true);else{serial++;busy=false;data=null;draw();}};
 else void load();
 return {tick:()=>{if(visible()&&Date.now()-last>=60000)void load();},refresh:()=>void load(true)};
}
