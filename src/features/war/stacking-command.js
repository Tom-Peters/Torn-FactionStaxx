function renderStackingCommand(parent){
 const box=make('section',null,parent,'fs-stacking-command fs-stacking-polish');
 const {bar:header,refresh}=fsToolbar(box,'Stacking readiness',()=>void load());
 const meta=make('p','Loading war readiness...',box,'sx-caption');
 const overview=make('div',null,box,'sx-card fs-prep-overview');
 const overviewTitle=make('h3','Faction readiness',overview);
 const grid=make('div',null,overview,'sx-grid');
 const fields={};
 for(const [key,label] of [['ready','Ready for war'],['risk','At risk / tight'],['stacked','Fully stacked'],['unknown','Readiness unknown']]){
  const c=make('div',null,grid,'sx-card');make('span',label,c,'sx-caption');fields[key]=make('strong','--',c,'sx-number');
 }
 const progress=make('progress',null,overview);progress.max=1;progress.value=0;progress.style.cssText='width:100%;accent-color:#38bdf8';progress.setAttribute('aria-label','Known faction stacking progress');
 const coverage=make('p','',overview,'sx-caption');
 const extra=make('div',null,overview,'sx-row fs-prep-extra');
 const energyLine=make('span','Live energy: --',extra),lastSeenLine=make('span','Last seen energy: --',extra),spentLine=make('span','Captured spent: --',extra);
 const coverageChart=make('div',null,overview,'fs-scan-coverage');overview.insertBefore(coverageChart,extra);const readinessChart=make('div',null,overview,'fs-war-chart-slot');overview.append(readinessChart);
 const attention=make('p','',overview,'fs-prep-attention');
 const controls=make('div',null,box,'fs-stacking-controls');controls.hidden=true;
 make('h3','Members',controls);
 const filters=make('div',null,controls,'sx-tabs');
 const prefs=fsViewState('war-stacking',()=>({filter:'all',query:'',expanded:new Set(),limit:25}));let filter=prefs.filter,query=prefs.query,data=null,last=0,busy=false,limit=prefs.limit;
 const expanded=prefs.expanded;
 const cooldownLabels=[];
 function paintCooldowns(){const now=Date.now();for(const c of cooldownLabels){const stale=c.stale||now-c.at>900000,expired=c.expires!==null&&now>c.expires;const label=expired?'Unknown':!Number.isFinite(c.ready)?'Unknown':c.ready<=now?(stale?'Expected ready':'Ready'):warTime(c.ready,now);const prefix=stale&&!expired&&Number.isFinite(c.ready)?'Last seen \u00b7 ':'';c.summary.textContent=c.energyPrefix+'Drug: '+prefix+label;c.summary.dataset.tone=expired||!Number.isFinite(c.ready)?'unknown':stale?'warn':c.ready<=now?'good':'warn';c.detail.textContent=prefix+label;}}
 const filterButtons=[];
 const filterLabels={all:'All',risk:'At risk',spent:'Spent E',ready:'Ready',unknown:'Readiness unknown',live:'Live energy',lastSeen:'Last seen',noEnergy:'No reading'};
 for(const [id,label] of Object.entries(filterLabels)){
  const b=button(label,filters,()=>{filter=id;limit=25;draw()});filterButtons.push([id,b]);
 }
 const search=make('input',null,controls);search.type='search';search.placeholder='Find member';search.setAttribute('aria-label','Find stacking member');search.style.width='100%';search.value=query;fsDebouncedSearch(search,()=>{query=search.value.toLowerCase().trim();limit=25;draw()},()=>live());
 const resultCount=make('p','',controls,'sx-caption');
 const list=make('div',null,box,'fs-stacking-members fs-scan-list');loadingState(list,'Reading stacking readiness',true);
 const auth=session.token,player=verified.id,warId=verified.war.warId,epoch=featureEpoch;
 const live=()=>box.isConnected&&!panel.hidden&&!document.hidden&&!usualWarView&&session?.token===auth&&session.expires>Date.now()&&verified?.id===player&&verified?.war?.warId===warId&&featureEpoch===epoch&&canViewWarReadiness(verified);
 function draw(){
  if(!live())return;
  for(const el of list.querySelectorAll('details[data-player]')){const id=Number(el.dataset.player);if(el.open)expanded.add(id);else expanded.delete(id);}
  list.replaceChildren();cooldownLabels.length=0;controls.hidden=!data?.summary;
  if(!data?.summary)return;
  const total=data.summary,target=data.energyTarget??1000;
  const hasLive=m=>Number.isFinite(m.energy)&&m.energy>=0;
  const hasLast=m=>!hasLive(m)&&Number.isFinite(m.lastSeenEnergy)&&m.lastSeenEnergy>=0&&Number.isFinite(m.lastSeenEnergyAt);
  const energyState=m=>hasLive(m)?'live':hasLast(m)?'lastSeen':'noEnergy';
  const lastMembers=data.members.filter(hasLast),liveCount=data.members.filter(hasLive).length,noEnergyCount=data.members.length-liveCount-lastMembers.length;
  const counts={all:total.members,risk:total.atRisk,spent:total.spenders,ready:total.ready,unknown:total.unknown,live:liveCount,lastSeen:lastMembers.length,noEnergy:noEnergyCount};
  for(const [id,b] of filterButtons){b.setAttribute('aria-pressed',String(id===filter));b.textContent=filterLabels[id]+' ('+counts[id]+')';}
  fields.ready.textContent=total.ready+' / '+total.members;fields.stacked.textContent=total.fullyStacked+' / '+total.members;
  fields.risk.textContent=String(total.atRisk);fields.unknown.textContent=String(total.unknown);
  energyLine.textContent='Live energy: '+(liveCount?fmt(data.members.filter(hasLive).reduce((n,m)=>n+m.energy,0))+' E':'\u2014')+' ('+liveCount+' members)';lastSeenLine.textContent='Last seen energy: '+(lastMembers.length?fmt(lastMembers.reduce((n,m)=>n+m.lastSeenEnergy,0))+' E':'\u2014')+' ('+lastMembers.length+' members; historical only)';spentLine.textContent='Captured spent: '+(total.spent===null?'Unknown':fmt(total.spent)+' E+');
  attention.textContent=total.atRisk?total.atRisk+' need stacking / cooldown review'+(total.unknown?' | '+total.unknown+' unknown':''):total.unknown?total.unknown+' unknown readiness | No known risk flagged':total.members&&total.ready===total.members?'All observed members ready':'Review readiness before war';
  attention.dataset.tone=total.atRisk?'warn':total.unknown?'warn':total.members&&total.ready===total.members?'good':'neutral';
  const observed=data.members.filter(m=>hasLive(m)||hasLast(m));
  progress.value=target===0&&observed.length?1:observed.length?observed.reduce((n,m)=>n+Math.min(target,hasLive(m)?m.energy:m.lastSeenEnergy),0)/(Math.max(1,target)*observed.length):0;
  progress.hidden=!observed.length;progress.style.accentColor=lastMembers.length?'#fbbf24':'#38bdf8';
  progress.setAttribute('aria-label','Observed faction stacking progress, including last seen energy');
  coverage.textContent='Stacking progress: '+liveCount+' live / '+lastMembers.length+' last seen. Amber includes historical readings; readiness totals remain live only.';
  readinessChart.replaceChildren();fsVisualBars(readinessChart,'Readiness indicators',[['Ready',total.ready,'#4ade80'],['Fully stacked',total.fullyStacked,'#38bdf8'],['At risk / tight',total.atRisk,'#fbbf24'],['Unknown',total.unknown,'#94a3b8']],String,total.members);make('small','Indicators may overlap; bars use the observed roster as denominator.',readinessChart,'sx-caption');coverageChart.replaceChildren();fsVisualBars(coverageChart,'Energy reading coverage',[['Live energy',liveCount,'#38bdf8'],['Last seen energy',lastMembers.length,'#fbbf24'],['No reading available',noEnergyCount,'#94a3b8']],String,total.members);make('small','These groups are separate. No reading may mean expired, not shared or never captured.',coverageChart,'sx-caption');
  const priorities={at_risk:0,tight:1,ready:2,stacked:3,on_track:4,unknown:5};
  const labels={at_risk:'At risk',tight:'Tight cooldown',unknown:'Unknown',on_track:'On track',stacked:'Stacked / cooldown',ready:'Ready'};
  const colors={at_risk:'#f87171',tight:'#fbbf24',unknown:'#94a3b8',on_track:'#60a5fa',stacked:'#38bdf8',ready:'#4ade80'};
  const rows=data.members.filter(m=>(!query||String(m.name).toLowerCase().includes(query)||String(m.id).includes(query))&&(filter==='all'||filter==='risk'&&['at_risk','tight'].includes(m.status)||filter==='spent'&&m.spent>0||filter==='ready'&&m.status==='ready'||filter==='unknown'&&m.status==='unknown'||energyState(m)===filter)).sort((a,b)=>(priorities[a.status]??9)-(priorities[b.status]??9)||(b.spent??-1)-(a.spent??-1)||String(a.name).localeCompare(String(b.name)));
  prefs.filter=filter;prefs.query=query;prefs.limit=limit;resultCount.textContent=rows.length+' of '+total.members+' members';
  for(const m of rows.slice(0,limit)){
   const card=make('details',null,list,'sx-card fs-stacking-member fs-scan-player');card.dataset.scanState=m.status||'unknown';card.style.setProperty('--fs-scan-colour',colors[m.status]||colors.unknown);fsRememberRow(card,m.id,expanded);
   const drugReady=Number.isFinite(m.drugReadyAt)?m.drugReadyAt:m.lastSeenDrugReadyAt,drugAt=m.lastSeenDrugAt??m.resourceAt,drugStale=!Number.isFinite(m.drugReadyAt),drug=Number.isFinite(drugReady)?(drugStale?'Last seen \u00b7 ':'')+(drugReady<=Date.now()?(drugStale?'Expected ready':'Ready'):warTime(drugReady)):'Unknown';
   card.classList.add('fs-player-card');
   const freshEnergy=hasLive(m),lastSeenEnergy=hasLast(m),energyLabel=freshEnergy?fmt(m.energy)+' / '+target+' E':lastSeenEnergy?'Last seen: '+fmt(m.lastSeenEnergy)+' / '+target+' E':'Energy unknown';
   const top=fsPlayerSummary(card,String(m.name||m.id),m.status==='unknown'&&lastSeenEnergy?'Needs refresh':labels[m.status]||'Unknown',energyLabel,(lastSeenEnergy?'Seen '+stamp(m.lastSeenEnergyAt)+' | ':'')+'Drug: '+drug,m.status==='at_risk'?'danger':m.status==='tight'?'warn':m.status==='ready'?'good':m.status==='unknown'?'unknown':'neutral');top.classList.add('fs-stacking-row');
   const state=top.querySelector('.fs-player-status');state.style.color=colors[m.status]||colors.unknown;
   const stat=top.querySelector('.fs-war-roster-stat');stat.querySelector('strong').dataset.known=String(freshEnergy||lastSeenEnergy);
   if(lastSeenEnergy)stat.querySelector('strong').style.color='#fbbf24';
   const drugLabel=stat.querySelector('small');drugLabel.dataset.tone=Number.isFinite(drugReady)?drugStale?'warn':drugReady<=Date.now()?'good':'warn':'unknown';
   if(Number.isFinite(m.spent)&&m.spent>0){const spent=make('small',fmt(m.spent)+' E+ spent',top.querySelector('.fs-war-roster-identity'),'fs-scan-spent');spent.style.color='#fbbf24';}
   const displayEnergy=freshEnergy?m.energy:lastSeenEnergy?m.lastSeenEnergy:null,barColor=lastSeenEnergy?'#fbbf24':colors[m.status]||colors.unknown;
   if(Number.isFinite(displayEnergy)){const line=make('span',null,stat,'fs-scan-mini-track');fsVisualTrack(line,displayEnergy,Math.max(1,target),barColor);}
   const bar=make('progress',null,card);bar.max=Math.max(1,target);bar.value=target===0?1:Math.min(target,displayEnergy??0);bar.hidden=!Number.isFinite(displayEnergy);bar.style.cssText='width:100%;accent-color:'+barColor;bar.setAttribute('aria-label',lastSeenEnergy?'Last seen stacking progress':'Member stacking progress');
   const tiles=make('div',null,card,'fs-stacking-grid');
   const tile=(label,value)=>{const t=make('div',null,tiles);make('small',label,t,'sx-caption');return make('strong',value,t);};
   tile(lastSeenEnergy?'Last seen energy':'Energy',freshEnergy?fmt(m.energy)+' / '+target:lastSeenEnergy?fmt(m.lastSeenEnergy)+' / '+target:'Unknown');if(lastSeenEnergy)tile('Energy observed',stamp(m.lastSeenEnergyAt));const drugDetail=tile('Drug CD',drug);if(Number.isFinite(drugReady)&&Number.isFinite(drugAt)){cooldownLabels.push({summary:drugLabel,detail:drugDetail,ready:drugReady,at:drugAt,stale:drugStale,expires:Number.isFinite(m.lastSeenDrugExpiresAt)?m.lastSeenDrugExpiresAt:drugAt+3600000,energyPrefix:lastSeenEnergy?'Seen '+stamp(m.lastSeenEnergyAt)+' | ':''});if(drugStale)tile('Cooldown observed',stamp(drugAt));}tile('Xanax needed',m.doses===null?'Unknown':String(m.doses));
   tile('Gym E',m.gym?.energy==null?'Unknown':fmt(m.gym.energy)+'+');tile('Attack E',m.attack?.energy==null?'Unknown':fmt(m.attack.energy)+'+');tile('Captured E',m.spent==null?'Unknown':fmt(m.spent)+'+');
   if(Number.isFinite(m.cooldownClearBy))make('p','Estimated cooldown clear: '+stamp(m.cooldownClearBy),card,'sx-caption');
   if(m.attack?.missing>0)make('p',m.attack.missing+' attack logs without recorded energy.',card,'sx-caption');
   make('p',(m.resourceState==='stale'?'Resource data stale':m.resourceState==='fresh'?'Resources observed '+stamp(m.resourceAt):'No shared resource data')+' | Activity: '+(m.activityAt?stamp(m.activityAt):'Unknown'),card,'sx-caption');
   link('Torn profile','profiles.php?XID='+m.id,card);
  }
  paintCooldowns();fsMoreRows(list,rows.length,limit,()=>{limit+=25;draw();});
  if(!rows.length)make('p','No members match this filter.',list,'sx-caption');
 }
 async function load(){
  if(busy||!live())return;busy=true;last=Date.now();refresh.disabled=true;
  try{
   const result=await v3('war-stacking','GET',auth);
   if(!live())return;
   if(result?.phase?.warId!==warId||!result.summary||!Array.isArray(result.members))throw Error('Readiness unavailable for this war');
   data=result;meta.textContent='Updated '+stamp(result.asOf)+(result.to>result.from?' | Captured spending from '+stamp(result.from):' | Stacking window has not started');
   draw();
  }catch(e){if(live()){if(data&&temporaryWorkerError(e)){meta.textContent='Cached readiness from '+stamp(data.asOf)+' \u00b7 refresh temporarily unavailable; figures may be stale.';return;}data=null;draw();for(const field of Object.values(fields))field.textContent='--';progress.hidden=true;coverage.textContent='';coverageChart.replaceChildren();readinessChart.replaceChildren();emptyState(list,'Readiness unavailable','Refresh to retry.');energyLine.textContent='Live energy: --';lastSeenLine.textContent='Last seen energy: --';spentLine.textContent='Captured spent: --';attention.textContent='';meta.textContent=warLoadError(e);}}
  finally{busy=false;refresh.disabled=false;}
 }
 const method=make('details',null,box,'sx-card');make('summary','How readiness is calculated',method);
 make('p','Amber stacking bars show historical energy and do not count as live readiness. Last seen cooldown counts down to its observed deadline; expected ready is not verified ready. Historical readings are excluded from live forecasts. Unknown does not mean zero. Captured gym and attack energy are minimums, not complete totals. Forecast assumes 250 E per Xanax, 6-8 hour cooldowns, no overdoses or passive gains.',method,'sx-caption');
 warReadinessView={tick:()=>{if(live()){paintCooldowns();if(Date.now()-last>=60000)void load();}}};
 void load();
}
function renderWarProtection(parent,data){
 const defence=data.defence,travel=data.travel;
 const local=freshWarResources();
 if(defence){
  const p=make('div',null,parent,'sx-card fs-war-target');make('strong','Defensive intelligence',p);
  const metrics=make('div',null,p,'fs-defence-metrics');for(const [label,value] of [['Incoming hits (5m)',data.recentIncoming],['Repeated attackers',data.repeatedAttackers?.length]]){const cell=make('div',null,metrics);make('small',label,cell,'sx-caption');const n=make('strong',String(value??'Unknown'),cell);if(value>0)n.style.color='#f87171';}
  for(const a of data.repeatedAttackers||[]){const row=make('div',null,p,'sx-row');link(a.name,'profiles.php?XID='+a.id,row);make('strong',a.hits+' hits',row).style.color='#f87171';}
  const settings=make('div',null,p,'fs-defence-metrics');for(const [label,value] of [['Revive setting',defence.reviveSetting||'Unknown'],['Revive status',defence.revivable===true?'Revivable':defence.revivable===false?'Not revivable at scan':'Unknown']]){const cell=make('div',null,settings);make('small',label,cell,'sx-caption');make('strong',value,cell);}
  make('p','Use the restrictive faction/friends revive setting available in Torn; arrange revives through faction members only. Check the native setting manually.',p,'sx-caption');
  make('p','Medical cooldown at local scan: '+(Number.isSafeInteger(local?.medicalCooldown)?Math.ceil(local.medicalCooldown/60)+' min':'Unknown')+' | This is recorded accumulated cooldown, not proof that a medical item can be used.',p,'sx-caption');
  if(defence.activeDuty)make('p','Active primary assignment or duty: coordinate with leadership before leaving or sheltering.',p,'sx-caption');
  for(const a of defence.incomingFlights||[]){const row=make('div',null,p,'sx-card');make('strong','Incoming enemy: '+a.name,row).style.color='#fbbf24';make('p',stamp(a.earliest)+' to '+stamp(a.latest)+' TCT | '+a.classification+' | Estimated landing; verify location.',row,'sx-caption');}
 }
 if(defence?.selfHospitalise&&data.order==='turtle'){
  const box=make('div',null,parent,'sx-card fs-war-target');
  const title=make('strong','In-game self-hospitalisation',box);title.style.color='#f87171';
  make('p','Repeated successful hits by the same enemy were captured within five minutes, with no supported immediate target. Review in-game Ipecac Syrup or an incompatible blood bag only after checking supplies and medical eligibility.',box,'sx-caption');
  make('p','Ipecac inventory, blood type, remaining medical allowance and current revive settings must be checked in Torn. Hospital duration is variable. No items are used automatically.',box,'sx-caption');
  link('Medical items','item.php',box,'sx-primary');
 }else if(data.order!=='attack'&&defence){
  make('p','No self-hospitalisation recommendation unless repeated successful hits by the same enemy, no immediate favourable target and no active primary assignment or duty.',parent,'sx-caption');
 }
 if(!travel||data.order==='attack'||defence?.activeDuty)return;
 const card=make('section',null,parent,'sx-card fs-war-target');
 make('h3','Travel options',card);
 if(!travel.complete||travel.unknownLocations>0){
  make('p','No confirmed-clear destinations: '+(!travel.complete?'opponent roster completeness is not verified.':travel.unknownLocations+' opponents have unresolved locations.'),card,'sx-caption');return;
 }
 const controls=make('div',null,card,'fs-stacking-grid');
 const method=make('select',null,controls);method.setAttribute('aria-label','Travel method');
 for(const [value,label] of [['','Select travel method'],['0','Standard'],['1','Airstrip'],['2','Private / WLT'],['3','Business']]){
  const o=make('option',label,method);o.value=value;
 }
 const bookLabel=make('label','',controls);const book=make('input',null,bookLabel);book.type='checkbox';make('span','Travel book active',bookLabel);
 const key='factionstaxx-travel-preference-v1:'+verified.id;
 try{const saved=JSON.parse(localStorage.getItem(key)||'null');if(saved&&['0','1','2','3'].includes(saved.method)){method.value=saved.method;book.checked=saved.book===true;}}catch{}
 const goal=make('select',null,controls);goal.setAttribute('aria-label','Preferred round-trip duration');
 for(const [v,l] of [['0','Any duration'],['60','About 1 hour'],['120','About 2 hours'],['240','About 4 hours'],['360','About 6 hours']]){const o=make('option',l,goal);o.value=v;}
 const list=make('div',null,card);
 const duration=m=>Math.floor(m/60)+'h '+m%60+'m';
 function draw(){
  list.replaceChildren();
  if(method.value===''){make('p','Select your actual travel method and book status for eligible flight durations.',list,'sx-caption');return;}
  const index=Number(method.value),minutes=r=>Number((book.checked?r.bookMinutes:r.minutes)?.[index]);
  const desired=Number(goal.value),rank=(a,b)=>desired?Math.abs(minutes(a)*2-desired)-Math.abs(minutes(b)*2-desired):minutes(a)-minutes(b);
  const now=Date.now(),state=fsOwnWarAvailability(now);
  if(fsOwnWarBlock(state)||state==='abroad'){make('p','Travel unavailable from your current status.',list,'sx-caption');return;}
  const projection=fsTravelProjection(data,now),eligible=fsEligibleTravelRoutes(projection,{method:index,book:book.checked});
  const defensive=eligible.defensive.sort(rank);
  const offensive=eligible.offensive.sort((a,b)=>minutes(a)-minutes(b));
  function route(r,attack){
   const m=minutes(r),row=make('div',null,list,'sx-card fs-war-target');
   const h=make('div',null,row,'sx-row');make('strong',r.name,h);const badge=make('strong',attack?'Offensive':'Clear at scan',h);badge.style.color=attack?'#60a5fa':'#4ade80';
   const times=make('div',null,row,'fs-defence-metrics');for(const [label,value] of [['One way',duration(m)],['Round trip',duration(m*2)]]){const cell=make('div',null,times);make('small',label,cell,'sx-caption');make('strong',value,cell);}const exposure=make('div',null,row,'fs-defence-metrics');for(const [label,value] of [['Present',r.present],['Incoming',r.incoming],['Other',r.other]]){const cell=make('div',null,exposure);make('small',label,cell,'sx-caption');const n=make('strong',String(value??'Unknown'),cell);if(value>0)n.style.color='#fbbf24';}make('small','Round trip excludes stopover.',row,'sx-caption');if(Number.isFinite(r.observedAt))make('small','Snapshot '+stamp(r.observedAt)+' | Future enemy movements unknown.',row,'sx-caption');
   if(attack)for(const t of r.targets||[]){if(Number.isSafeInteger(t.id)&&t.id>0){link(String(t.name||t.id),'profiles.php?XID='+t.id,row);make('p','Favourable at last scan; recheck on arrival.',row,'sx-caption');}}
  }
  const defensiveSection=()=>{make('h4','Defensive destinations (>30 min one way)',list);if(defensive.length)defensive.forEach(r=>route(r,false));else make('p','No eligible clear routes for your selected travel method.',list,'sx-caption');};const offensiveSection=()=>{make('h4','Offensive destinations',list);if(offensive.length)offensive.forEach(r=>route(r,true));else make('p','No verified favourable overseas opportunity.',list,'sx-caption');};if(data.order==='turtle'){defensiveSection();offensiveSection();}else{offensiveSection();defensiveSection();}
  if(offensive.length||defensive.length)link('Open Torn travel agency','travelagency.php',list,'sx-primary');
 }
 function change(){try{localStorage.setItem(key,JSON.stringify({method:method.value,book:book.checked}));}catch{}draw();fsQueueLiveTacticalRefresh();}
 method.onchange=change;book.onchange=change;goal.onchange=draw;draw();
 make('p','Flight times depend on your selected travel method and book. Clear at last scan does not guarantee safety on arrival; enemy movements can change. Travel remains manual.',card,'sx-caption');
}
