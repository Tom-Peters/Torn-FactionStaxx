function fsPreferredActivityMetric(groups,scope){
 const enemy=groups.find(g=>g.key==='enemy'),ours=groups.find(g=>g.key==='friendly');
 const has=(g,k)=>g?.series?.some(c=>Number.isFinite(c[k]));
 const metrics=scope==='all'?['scannerActive','scannerScore','online','recent','attacks']:['online','recent','attacks'];
 // Prefer the enemy's historical scanner, even if Torn has not sampled it yet.
 // A shared chart always uses one source; missing observations stay unknown.
 return metrics.find(k=>has(enemy||ours,k))||metrics.find(k=>has(ours,k))||'online';
}
// Rank observed TCT hours, preserving unknown and zero readings.
function fsPeakActivityHours(series,metric,period='all'){
 const buckets=Array.from({length:24},()=>({sum:0,n:0}));
 for(const c of series||[]){if(!Number.isFinite(c?.hour)||!Number.isFinite(c[metric])||c[metric]<0||period!=='all'&&c.period!==period)continue;const h=Math.floor(c.hour/3600)%24;if(h<0)continue;buckets[h].sum+=c[metric];buckets[h].n++;}
 return buckets.map((b,h)=>({hour:h,value:b.n?b.sum/b.n:null,samples:b.n})).filter(b=>b.samples>=2).sort((a,b)=>b.value-a.value||b.samples-a.samples||a.hour-b.hour).slice(0,3);
}
// Compare only matching sampled hours. Missing observations remain unknown.
function fsHourlyPairedActivity(groups,metric,period='all'){
 const left=groups.find(g=>g.key==='friendly'),right=groups.find(g=>g.key==='enemy');
 if(!left||!right)return null;
 const buckets=series=>{const out=Array.from({length:24},()=>[]);for(const c of series||[]){if(!Number.isFinite(c.hour)||period!=='all'&&c.period!==period)continue;const h=new Date(c.hour*1000).getUTCHours();if(Number.isInteger(h))out[h].push(c);}return out;};
 const a=buckets(left.series),b=buckets(right.series);
 return a.map((cells,h)=>({hour:h,pair:fsPairedActivity(cells,b[h],metric)}));
}
// Visible segmented choices replace duplicate selects without changing their existing value/handlers.
function fsWarSegmented(select,options,label){
 const host=select.parentElement,bar=make('div',null,host,'fs-war-segments');host.insertBefore(bar,select);bar.setAttribute('role','group');bar.setAttribute('aria-label',label);select.hidden=true;
 const controls=options.map(([value,text])=>[value,button(text,bar,()=>{if(select.value===value)return;select.value=value;select.dispatchEvent(new Event('change',{bubbles:true}));sync();})]);
 function sync(){for(const [value,b] of controls)b.setAttribute('aria-pressed',String(select.value===value));}
 select.addEventListener('change',sync);sync();return sync;
}
function renderWarActivity(parent){
 const box=make('section',null,parent,'sx-card fs-war-activity');
 const {bar:head,refresh}=fsToolbar(box,'Comparative activity',()=>void load(true));
 const meta=make('p','Loading activity history...',box,'sx-caption');
 const filters=make('div',null,box,'sx-grid fs-activity-filters');
 function select(host,label,options,value){const el=make('select',null,host);el.setAttribute('aria-label',label);for(const [v,t] of options){const o=make('option',t,el);o.value=v;}el.value=value;return el;}
 const days=select(filters,'Activity history range',[['3','3 days'],['7','7 days'],['14','14 days'],['30','30 days']],'7');
 const view=select(filters,'Activity layout',[['daily','Daily heatmaps'],['weekday','Weekday averages'],['hour','Hourly averages']],'hour');
 const metric=select(filters,'Activity source',[['online','Torn online %'],['recent','Recent action %'],['scannerScore','FFScouter scanner score'],['scannerActive','FFScouter players observed'],['attacks','Captured attacks']],'online');
 const advanced=make('details',null,box,'sx-card fs-activity-options');const advancedTitle=make('summary','More filters',advanced);fsControlIcon(advancedTitle,'filter');const advancedGrid=make('div',null,advanced,'sx-grid');
 const period=select(advancedGrid,'War period',[['all','All periods'],['war','Verified war hours'],['peace','Verified peace hours']],'all');
 const scope=select(advancedGrid,'Activity group',[['all','Both factions'],['heavy','Black Skulls / assigned enemy targets'],['friendly','Our individual member'],['enemy','Enemy individual']],'all');
 const player=select(advancedGrid,'Select player',[],'');player.hidden=true;
 const chart=make('div',null,box,'fs-activity-chart'),detail=make('div',null,box,'sx-card fs-activity-detail');detail.hidden=true;loadingState(chart,'Reading comparative activity');
 const methodology=make('details',null,box,'sx-card');make('summary','Data sources and limitations',methodology);const note=make('p','',methodology,'sx-caption');
 const auth=session.token,id=verified.id,warId=verified.war.warId,epoch=featureEpoch;
 const prefs=fsViewState('war-activity',()=>({days:'7',view:'hour',metric:'online',period:'all',manualMetric:false}));fsBindSelects(prefs,{days,view,metric,period});let data=null,busy=false,serial=0,last=0,selectedCell=null,manualMetric=prefs.manualMetric;
 fsWarSegmented(days,[['3','3d'],['7','7d'],['14','14d'],['30','30d']],'Activity period');fsWarSegmented(view,[['hour','Hourly'],['daily','Daily'],['weekday','Weekday']],'Activity layout');
 const live=()=>box.isConnected&&!panel.hidden&&!document.hidden&&!usualWarView&&session?.token===auth&&session.expires>Date.now()&&verified?.id===id&&verified?.war?.warId===warId&&featureEpoch===epoch&&canViewWarReadiness(verified)&&['preparing','stacking','war'].includes(warMode(verified.war));
 const fmt=n=>Number.isFinite(n)?n.toFixed(n%1===0?0:1):'Unknown';
 const utc=t=>new Date(t*1000).toISOString(),H=3600,D=86400;
 const selectedPlayer=()=>['friendly','enemy'].includes(scope.value)?Number(player.value)||null:null;
 function populatePlayers(){
  player.hidden=!['friendly','enemy'].includes(scope.value);const old=player.value;
  player.replaceChildren();if(player.hidden)return;
  for(const p of [...(data?.players?.[scope.value==='enemy'?'enemies':'friendly']||[])].sort((a,b)=>a.name.localeCompare(b.name))){const o=make('option',p.name+' ['+p.id+']',player);o.value=String(p.id);}
  if([...player.options].some(o=>o.value===old))player.value=old;
 }
 function summarise(cells){
  const k=metric.value,known=cells.filter(c=>Number.isFinite(c?.[k])&&(period.value==='all'||c.period===period.value));
  if(!known.length)return null;
  const value=known.reduce((n,c)=>n+c[k],0)/known.length;
  return {value,n:known.length,cells:known,partial:known.some(c=>k.startsWith('scanner')?c.scannerPartial:k==='online'?c.known<c.observed:k==='recent'?c.recentKnown<c.observed:k==='attacks')};
 }
 function rows(){
  const dates=Array.from({length:data.days},(_,i)=>data.start+i*D);
  if(view.value==='hour')return [{name:'All days',dates}];
  if(view.value==='weekday')return [1,2,3,4,5,6,0].map((d,i)=>({name:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i],dates:dates.filter(t=>new Date(t*1000).getUTCDay()===d)}));
  return dates.map(t=>({name:utc(t).slice(5,10),dates:[t]})).reverse();
 }
 function cellDetail(group,row,h,cell,tables){
  detail.hidden=false;detail.replaceChildren();make('strong',(group.key==='friendly'?'Our faction':'Opposition')+' | '+row.name+' '+String(h).padStart(2,'0')+':00 TCT',detail);
  if(!cell){make('p','No matching observations. This is not zero activity.',detail,'sx-caption');return;}
  make('p',metric.options[metric.selectedIndex].textContent+': '+fmt(cell.value)+' | '+cell.n+' observed hour(s)'+(cell.partial?' | partial':''),detail);
  const latest=cell.cells.at(-1);
  if(metric.value==='online'||metric.value==='recent')make('p','Latest sample: '+(latest.rosterAt?utc(latest.rosterAt):'Unknown')+' | Known status '+latest.known+' / '+latest.observed+' | Dated last actions '+latest.recentKnown+' / '+latest.observed,detail,'sx-caption');
  if(metric.value.startsWith('scanner'))make('p','Based on scanner observations, not continuous online tracking.',detail,'sx-caption');
  if(metric.value==='attacks')make('p','Recorded attacks only. Other fights may be missing.',detail,'sx-caption');
  make('p','Latest observed period: '+latest.period,detail,'sx-caption');
  const ours=tables.find(t=>t.g.key==='friendly')?.rows.find(r=>r.row.name===row.name)?.cells[h];const enemy=tables.find(t=>t.g.key!=='friendly')?.rows.find(r=>r.row.name===row.name)?.cells[h];
  const paired=fsPairedActivity(ours?.cells,enemy?.cells,metric.value);
  if(paired){const suffix=['online','recent'].includes(metric.value)?'%':'';fsVisualBars(detail,'Same-hour comparison',[['Our faction',paired.left,'#38bdf8'],['Opposition',paired.right,'#f87171']],n=>fmt(n)+suffix,['online','recent'].includes(metric.value)?100:null);make('p',paired.count+' matching sampled hour(s); coverage may differ by faction.',detail,'sx-caption');}
 }
 function draw(){
  if(!live())return;box.insertBefore(detail,methodology);chart.replaceChildren();detail.replaceChildren();detail.hidden=true;
  if(!data)return;
  const source=make('div',null,chart,'fs-war-chart-context');make('strong',metric.options[metric.selectedIndex].textContent,source);make('small',days.value+' days | '+period.options[period.selectedIndex].textContent+' | TCT',source,'sx-caption');
  const peaks=make('div',null,chart,'fs-activity-peaks');
  for(const g of data.groups){
   const top=fsPeakActivityHours(g.series,metric.value,period.value),card=make('div',null,peaks,'fs-activity-peak-card');
   card.dataset.side=g.key==='friendly'?'friendly':'enemy';
   make('strong',g.key==='friendly'?'Our peak hours':'Enemy peak hours',card);
   const suffix=['online','recent'].includes(metric.value)?'%':'';
   const slots=make('div',null,card,'fs-activity-peak-slots');
   if(!top.length)make('small','Insufficient repeat observations',slots,'sx-caption');
   for(const p of top){const slot=make('div',null,slots,'fs-activity-peak-slot');make('strong',String(p.hour).padStart(2,'0')+':00',slot);make('small',fmt(p.value)+suffix,slot);slot.title=p.samples+' sampled hours (TCT)';slot.setAttribute('aria-label',String(p.hour).padStart(2,'0')+':00 TCT, '+fmt(p.value)+suffix+', '+p.samples+' samples');}
  }
  make('small','- = unknown | 0 = observed | Select a cell for details',chart,'sx-caption');
  const rr=rows(),tables=data.groups.map(g=>{const map=new Map(g.series.map(c=>[c.hour,c]));return {g,rows:rr.map(row=>({row,cells:Array.from({length:24},(_,h)=>summarise(row.dates.map(t=>map.get(t+h*H))))}))};});
  const peak=['online','recent'].includes(metric.value)?100:Math.max(1,...tables.flatMap(t=>t.rows.flatMap(r=>r.cells.map(c=>c?.value||0))));
  const legend=make('div',null,chart,'fs-heatmap-legend');chartKey(legend,[['Our faction','#38bdf8'],['Opposition','#f87171'],['Unknown','#526176']]);make('span','Shared scale: 0 to '+fmt(peak)+(['online','recent'].includes(metric.value)?'%':''),legend,'sx-caption');
  const pairedHours=fsHourlyPairedActivity(data.groups,metric.value,period.value);
  const left=data.groups.find(g=>g.key==='friendly'),right=data.groups.find(g=>g.key==='enemy');const filtered=g=>(g?.series||[]).filter(c=>period.value==='all'||c.period===period.value);const paired=left&&right?fsPairedActivity(filtered(left),filtered(right),metric.value):null;
  if(left&&right){const overview=make('section',null,chart,'fs-visual-board fs-war-matched-overview');chart.insertBefore(overview,peaks);make('h3','Matched activity overview',overview);if(paired){const isPct=['online','recent'].includes(metric.value),suffix=isPct?'%':'';const metrics=make('div',null,overview,'sx-grid');fsMetricCard(metrics,'Our average',fmt(paired.left)+suffix,{color:'#38bdf8',labelTag:'small'});fsMetricCard(metrics,'Enemy average',fmt(paired.right)+suffix,{color:'#f87171',labelTag:'small'});fsMetricCard(metrics,'Matched hours',String(paired.count),{labelTag:'small'});const gap=paired.left-paired.right;fsMetricCard(metrics,'Our minus enemy',(gap>0?'+':'')+fmt(gap)+(isPct?' pp':''),{labelTag:'small'});make('small','Only hours with observations from both factions; not a prediction.',overview,'sx-caption');}else make('small','No comparable sampled hours for this source and period.',overview,'sx-caption');}
  if(view.value==='hour'&&pairedHours?.some(x=>x.pair)){
   const overview=make('section',null,chart,'fs-visual-board fs-hour-compare');make('h3','24-hour activity comparison',overview);
   const isPct=['online','recent'].includes(metric.value),max=isPct?100:Math.max(1,...pairedHours.flatMap(x=>x.pair?[x.pair.left,x.pair.right]:[]));
   chartKey(overview,[['Our faction','#38bdf8'],['Opposition','#f87171'],['No paired sample','#526176']]);
   make('small','Blue: ours | Red: enemy | Numeric values below each bar | Scale 0 - '+fmt(max)+(isPct?'%':''),overview,'sx-caption');
   const graph=make('div',null,overview,'fs-hour-pairs');graph.tabIndex=0;graph.setAttribute('role','region');graph.setAttribute('aria-label','24-hour matched activity values');
   for(const {hour,pair} of pairedHours){const column=make('div',null,graph,'fs-hour-column');const plot=make('button',null,column,'fs-hour-pair');plot.type='button';const label=String(hour).padStart(2,'0')+':00 TCT';plot.setAttribute('aria-label',label+(pair?' | Ours '+fmt(pair.left)+' | Enemy '+fmt(pair.right)+' | '+pair.count+' paired samples':' | No paired sample'));plot.title=plot.getAttribute('aria-label');
    for(const [v,colour] of [[pair?.left,'#38bdf8'],[pair?.right,'#f87171']]){const bar=make('span',null,plot);evidenceBar(bar,v,max,colour);}
    plot.onclick=()=>{if(!live())return;for(const el of graph.querySelectorAll('button'))el.setAttribute('aria-pressed',String(el===plot));readout.replaceChildren();make('strong',label,readout);if(pair){fsVisualBars(readout,'Matched sample averages',[['Our faction',pair.left,'#38bdf8'],['Opposition',pair.right,'#f87171']],v=>fmt(v)+(isPct?'%':''),max);make('small',pair.count+' paired samples',readout,'sx-caption');}else make('small','No paired observations',readout,'sx-caption');};
    make('small',String(hour).padStart(2,'0'),column,'sx-caption');
    const oursValue=make('span',pair?fmt(pair.left)+(isPct?'%':''):'-',column,'fs-hour-value');oursValue.dataset.side='friendly';
    const enemyValue=make('span',pair?fmt(pair.right)+(isPct?'%':''):'-',column,'fs-hour-value');enemyValue.dataset.side='enemy';
   }
   const readout=make('div',null,overview,'fs-hour-readout');make('small','Select an hour for exact values and coverage.',readout,'sx-caption');
  }
  make('small','Full day (00:00-23:00 TCT). Numbers are hourly averages for the selected source. Swipe across on narrow screens; tap for evidence.',chart,'sx-caption');
   const blocks=[0];
  for(const start of blocks){
   const block=make('div',null,chart,'fs-activity-block fs-full-day');block.tabIndex=0;block.setAttribute('role','region');block.setAttribute('aria-label','All 24 hourly activity values, TCT');
   const header=make('div',null,block,'fs-activity-grid fs-activity-axis');make('small','TCT',header,'sx-caption');
   for(let h=0;h<24;h++)make('small',String(h).padStart(2,'0'),header,'sx-caption');
   for(const {g,rows:rs} of tables){
    const colour=g.key==='friendly'?'56,189,248':'248,113,113',name=g.key==='friendly'?'Ours':'Enemy';
    if(view.value!=='hour')make('h4',name+(g.groupCount!==null?' | '+g.groupCount+' selected members':''),block);
    for(const {row,cells} of rs){
     const line=make('div',null,block,'fs-activity-grid');line.dataset.side=g.key==='friendly'?'friendly':'enemy';make('small',view.value==='hour'?name:row.name,line,'sx-caption');
     for(let h=0;h<24;h++){
      const c=cells[h],key=[g.key,row.name,h].join('|'),b=button(c?fmt(c.value):'-',line,()=>{selectedCell=key;for(const el of chart.querySelectorAll('button[data-activity-cell]'))el.setAttribute('aria-pressed',String(el.dataset.activityCell===key));block.after(detail);cellDetail(g,row,h,c,tables);});b.dataset.activityCell=key;b.dataset.known=String(!!c);b.dataset.partial=String(!!c?.partial);
      const alpha=c?Math.max(.09,Math.min(.85,c.value/peak*.8)):.04;
      b.style.cssText='background:rgba('+colour+','+alpha+');border-color:'+(c?.partial?'#64748b':'#24364d')+';color:'+(c?'#f1f5f9':'#94a3b8');
      b.title=name+' '+row.name+' '+h+':00 TCT | '+(c?fmt(c.value)+' / '+c.n+' sampled hour(s)':'Unknown');b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',String(selectedCell===key));
      if(selectedCell===key){block.after(detail);cellDetail(g,row,h,c,tables);}
     }
    }
   }
  }
  const evidence=make('section',null,chart,'fs-activity-coverage sx-card');make('h3','Source coverage',evidence);
  for(const {g,rows:rs} of tables){
   const known=rs.reduce((n,r)=>n+r.cells.filter(Boolean).length,0),total=rs.length*24;
   const coverage=make('div',null,evidence,'fs-activity-coverage-row');make('strong',(g.key==='friendly'?'Our faction':'Opposition')+' evidence',coverage);make('span',known+' / '+total+' cells'+(g.groupCount!==null?' | '+g.groupCount+' members':''),coverage,'sx-caption');fsVisualTrack(coverage,known,total,g.key==='friendly'?'#38bdf8':'#f87171');
   make('p',(g.scannerAt?'Scanner last fetched '+utc(g.scannerAt):'Faction scanner unavailable for this scope')+(!g.archiveAvailable?' | Combat archive unavailable':''),evidence,'sx-caption');
  }
  note.textContent=data.method;
 }
 async function load(force=false){
  if(!live()||!parent.open||busy&&!force)return;
  const token=++serial;busy=true;last=Date.now();refresh.disabled=true;
  const selected=selectedPlayer(),side=selected?scope.value:'all',group=scope.value==='heavy'?'heavy':'all';
  try{
   const query='?days='+days.value+'&side='+side+'&group='+group+(selected?'&player='+selected:'');
   const r=await v3('war-activity'+query,'GET',auth);
   if(!live()||!parent.open||token!==serial)return;
   if(r?.phase?.warId!==warId||!r.activity||!Array.isArray(r.activity.groups))throw warProjectionError(r,warId);
   data=r.activity;populatePlayers();
   if(!manualMetric){metric.value=fsPreferredActivityMetric(data.groups,scope.value);prefs.metric=metric.value;}
   if(['friendly','enemy'].includes(scope.value)&&selectedPlayer()!==selected){void load(true);return;}
   if(['friendly','enemy'].includes(scope.value)&&!selectedPlayer()){data=null;draw();meta.textContent='No observed players available for this scope.';emptyState(chart,'No observed players','Choose another activity scope.');return;}
   draw();meta.textContent='Updated '+stamp(r.asOf)+' | TCT';note.textContent=(data.method||'')+warEvidenceNote(r);
  }catch(e){if(live()&&token===serial){data=null;draw();note.textContent='';meta.textContent=warLoadError(e);emptyState(chart,'Activity unavailable','Refresh to retry. Missing observations are not zero activity.');}}
  finally{if(token===serial){busy=false;refresh.disabled=false;}}
 }
 const reload=()=>{selectedCell=null;data=null;draw();loadingState(chart,'Reading comparative activity');meta.textContent='Loading activity history...';void load(true);};
 days.onchange=reload;scope.onchange=()=>{manualMetric=false;prefs.manualMetric=false;populatePlayers();reload();};player.onchange=reload;
 view.onchange=period.onchange=()=>{selectedCell=null;draw();};metric.onchange=()=>{manualMetric=true;prefs.manualMetric=true;selectedCell=null;draw();};
 parent.ontoggle=()=>{if(parent.open)void load(true);else{serial++;busy=false;data=null;selectedCell=null;chart.replaceChildren();detail.replaceChildren();detail.hidden=true;player.replaceChildren();note.textContent='';}};
 return {tick:()=>{if(live()&&parent.open&&Date.now()-last>=300000)void load();}};
}
