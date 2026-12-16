function renderWarIntel(output,data,auth,fresh){
 const clock=n=>Number.isFinite(n)?new Date(n*1000).toISOString().slice(11,16)+' TCT':'Unknown';
 const time=n=>Number.isFinite(n)?new Date(n*1000).toISOString().slice(0,16).replace('T',' ')+' TCT':'Unknown';
 const windowText=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)?clock(a)+' \u2013 '+clock(b):'Not observed';
 if(data.unavailable?.length)make('p','Temporarily unavailable: '+data.unavailable.join(', '),output,'sx-warn');
 const brief=data.briefing?.briefing,split=data.section==='summary',player=intelPlayer,strategic=innerCircleMember(verified);
 const lazy=(label,part,key,draw,auto=false)=>{
  const panel=make('details',null,output,'sx-card fs-member-detail');
  make('summary',label,panel);const body=make('div',null,panel);
  let loaded=false,loading=false;
  async function load(){
   if(!panel.open||loaded||loading||!fresh()||!panel.isConnected)return;
   loading=true;body.replaceChildren();loadingState(body,'Loading '+label.toLowerCase());
   try{
    let result=data;
    if(split){
     const route='war-intel?section='+part+'&withAccess=1'+(strategic?'&strategic=1':'')+(player?'&player='+encodeURIComponent(player):'');
     const payload=await v3(route,'GET',auth);
     if(!fresh()||!panel.isConnected)return;
     const access=payload?.accessVersion===1?payload.access:await v3('me','GET',auth);
     if(!fresh()||!panel.isConnected)return;
     if(access?.id!==identity?.id||!Array.isArray(access.permissions)||!Array.isArray(access.groups)||innerCircleMember(access)!==innerCircleMember(verified)||JSON.stringify([...access.permissions].sort())!==JSON.stringify([...verified.permissions].sort())){
      invalidateConnection();drawIdentity();return;
     }
     result=payload?.accessVersion===1?payload.data:payload;
    }
    if(!fresh()||!panel.isConnected)return;
    body.replaceChildren();
    if(!result?.[key]){
     make('p',result?.unavailable?.length?'Section temporarily unavailable.':'No recorded evidence for this section.',body,'sx-caption');
     if(result?.unavailable?.length&&split)button('Retry',body,()=>void load());
     else loaded=true;
    }else{draw(body,result[key]);loaded=true}
   }catch(e){
    if(!fresh()||!panel.isConnected)return;
    if(e.status===401||e.status===403){invalidateConnection();drawIdentity();return}
    body.replaceChildren();make('p','Section unavailable.',body,'sx-warn');button('Retry',body,()=>void load());
   }finally{loading=false}
  }
  panel.ontoggle=()=>void load();
  if(auto){panel.open=true;void load()}
 };
 if(strategic){
  const phase=make('div',null,output,'sx-card fs-circle-phase'),main=make('div',null,phase);phase.style.setProperty('--fs-tile-accent',phaseColor(data.phase?.phase));make('p','Current faction phase',main,'sx-caption');const state=make('strong',phaseName(data.phase?.phase),main,'sx-number');state.style.color=phaseColor(data.phase?.phase);make('div',data.phase?.warId?'Ranked war #'+data.phase.warId:'No verified active ranked war',phase,'sx-caption');
  renderStrategicWar(output,auth,fresh);
 }
 make('h3','Leadership briefing',output);
 const week=data.briefing?.week;
 if(brief){
  markBriefingSeen(brief);
  make('p','Daily: '+time(brief.day).slice(0,10)+' TCT \u00b7 refreshed '+time(brief.asOf),output,'sx-caption');
 }else make('p','Daily: awaiting scheduled briefing.',output,'sx-caption');
 if(week)make('p','Weekly: '+time(week.start).slice(0,10)+' to '+time(week.end).slice(0,10)+' TCT \u00b7 '+fmt(week.days)+' / 7 days recorded',output,'sx-caption');
 else make('p','Weekly: awaiting recorded briefing history.',output,'sx-caption');
 if(brief||week)renderBriefingComparison(output,brief,week);
 if(brief){
  make('p','Members with observed gym energy: '+fmt(brief.trained)+' / '+fmt(brief.players),output,'sx-caption');
  make('p','Attack log: '+(brief.attacksComplete?'Complete':'Partial')+' \u00b7 Armoury log: '+(brief.armoryComplete?'Complete':'Partial')+' \u00b7 Roster samples: '+fmt(brief.rosterSamples),output,'sx-caption');
 }
 make('p','Observed totals only. Missing readings are not zero. Weekly totals cover the previous completed TCT week.',output,'sx-caption');
 if((allowedFeature('stats_all')&&allowedFeature('review'))||data.development)lazy('Daily development review','development','development',(body,report)=>renderDevelopment(body,report));
 if(!strategic&&(allowedFeature('orders')||data.assignmentHistory))lazy('Assignment history - last 90 days','assignments','assignmentHistory',(card,a)=>{
  const grid=make('div',null,card,'sx-grid');
  for(const [label,value] of [['Manual assignments',a.assigned],['Reassigned',a.reassigned],['Primary restored',a.returned],['Verified claims',a.verified],['Claims',a.claims],['Released claims',a.released]])featureCard(grid,label,fmt(value));
  for(const [reason,count] of Object.entries(a.reasons||{})){const row=make('div',null,card,'sx-row');make('span',reason,row);make('strong',fmt(count),row)}
  make('p',fmt(a.sampled)+' recorded audit events'+(a.truncated?' \u00b7 capped at latest 500':'')+'. These are coordination counts, not win rates.',card,'sx-caption');
  for(const w of (a.wars||[]).slice(0,10)){const row=make('div',null,card,'sx-row');make('span','War '+w.war,row);make('span',fmt(w.reassigned)+' switches \u00b7 '+fmt(w.verified)+' verified claims',row,'sx-caption')}
 });
 if(!strategic&&data.command){
  make('h3','Black Skull assignment coverage',output);
  const plan=data.command,now=Date.now(),names=new Map((data.travel?.groups||[]).flatMap(g=>(g.active||[]).map(p=>[p.id,p.name])));
  make('p','War '+plan.warId+' \u00b7 revision '+plan.revision+' \u00b7 plan updated '+stamp(plan.updated),output,'sx-caption');
  const assignments=Array.isArray(plan.assignments)?plan.assignments:[];
  for(const a of assignments.sort((a,b)=>(b.priority||0)-(a.priority||0))){
   const c=make('div',null,output,'sx-card');c.style.marginBottom='6px';
   link(names.get(a.target)||'Target #'+a.target,'/profiles.php?XID='+a.target,c);
   make('p','Primary #'+a.primary+' \u00b7 Backups '+(a.backups?.length?a.backups.map(x=>'#'+x).join(' \u2192 '):'None')+(a.locked?' \u00b7 Locked':''),c,'sx-caption');
   make('p',Number.isFinite(a.stateObserved)&&now-a.stateObserved>=0&&now-a.stateObserved<=300000?'Recorded state: '+a.state:'Current availability not verified',c,'sx-caption');
   if(a.activeClaim&&a.activeClaim.expires>now)make('p','Claimed by #'+a.activeClaim.hitter+' until '+stamp(a.activeClaim.expires),c,'sx-good');
  }
  if(!assignments.length)make('p','No shared assignments recorded.',output,'sx-caption');
 }
 lazy('Travel monitoring','travel','travel',(travelPanel,travel)=>{
 make('p','Five-minute roster observations \u00b7 last two hours. These are observed transition windows, not predicted arrival times.',travelPanel,'sx-caption');
 if(!travel.groups?.length)make('p','No recent roster observations.',travelPanel,'sx-caption');
 const travelGroups=Array.isArray(travel.groups)?travel.groups:[];
 const travelGrid=make('div',null,travelPanel,'sx-grid');
 for(const [side,label] of [['ours','Our travellers'],['opponent','Enemy travellers']]){
  const groups=travelGroups.filter(g=>g.side===side),recent=groups.filter(g=>g.fresh);
  const card=featureCard(travelGrid,label,recent.length?fmt(recent.reduce((n,g)=>n+(g.active?.length||0),0)):'Unknown');
  make('p',!recent.length?'No fresh roster':recent.length<groups.length?'Some rosters stale':'Fresh observations',card,'sx-caption');
 }
 const travelControls=make('div',null,travelPanel,'fs-operation-filters');
 const sideSelect=caseSelect(travelControls,'Faction',[['all','All'],['ours','Ours'],['opponent','Opposition']],'all');
 const viewSelect=caseSelect(travelControls,'Show',[['all','All activity'],['active','Airborne only'],['landing','Recent landings']],'all');
 const travelRows=make('div',null,travelPanel);
 function drawTravel(){
 travelRows.replaceChildren();
 for(const g of travelGroups.filter(g=>sideSelect.value==='all'||g.side===sideSelect.value)){
  const section=make('details',null,travelRows,'sx-card fs-member-detail fs-travel-group');section.open=true;section.dataset.fresh=String(!!g.fresh);section.style.marginBottom='6px';
  make('summary',(g.side==='ours'?'Our faction':'Opposition '+g.faction)+' \u00b7 '+(g.fresh?g.active.length+' travelling':'Stale roster'),section);
  make('p','Last observed: '+time(g.sampleAt),section,'sx-caption');
  for(const p of viewSelect.value==='landing'?[]:(g.active||[]).slice().sort((a,b)=>(a.departureTo??Infinity)-(b.departureTo??Infinity))){const row=make('div',null,section,'sx-row fs-travel-row'),col=make('div',null,row);link(p.name,'/profiles.php?XID='+p.id,col);make('p',p.description,col,'sx-caption');const timing=make('div',null,row,'fs-travel-time');make('span','Departure observed',timing,'sx-caption');make('strong',windowText(p.departureFrom,p.departureTo),timing)}
  for(const t of (viewSelect.value==='active'?[]:(g.transitions||[]).filter(t=>viewSelect.value!=='landing'||t.kind==='landing').slice(0,25))){const row=make('div',null,section,'sx-row'),col=make('div',null,row);link(t.name,'/profiles.php?XID='+t.id,col);make('p',t.kind+' \u00b7 '+windowText(t.from,t.to),col,t.kind==='landing'?'sx-good':'sx-caption')}
 }
 if(!travelRows.childElementCount)make('p','No matching recent roster observations.',travelRows,'sx-caption');
 }
 sideSelect.onchange=drawTravel;viewSelect.onchange=drawTravel;drawTravel();
 });
 lazy('Shared combat archive','combat','combat',(archivePanel,combat)=>{
 const coverage=combat.coverage||{};featureCard(archivePanel,'Archived encounters',fmt(coverage.count));
 make('p','Archive coverage: '+time(coverage.earliest)+' to '+time(coverage.latest)+'. Identified faction attacks collected since deployment; unknown attackers and incomplete logs are excluded.',archivePanel,'sx-caption');
 const hits=Array.isArray(combat.encounters)?combat.encounters:[];
 if(!hits.length)make('p','No matching archived encounters yet.',archivePanel,'sx-caption');
 if(combat.more)make('p','Showing latest 100 matching encounters. Search by player ID to narrow results.',archivePanel,'sx-caption');
 const filters=make('div',null,archivePanel,'sx-tabs');
 const ranked=caseSelect(filters,'War status',[['all','All encounters'],['ranked','Ranked war'],['other','Non-ranked'],['unknown','Unknown']],'all');
 const outcomes=Array.from(new Set(hits.map(a=>String(a.result||'Unknown')))).sort();
 const outcome=caseSelect(filters,'Outcome',[['all','All outcomes'],...outcomes.map(x=>['result:'+x,x])],'all');
 const combatCount=make('p','',archivePanel,'sx-caption'),combatCharts=make('div',null,archivePanel),combatRows=make('div',null,archivePanel,'fs-scan-list');combatCount.setAttribute('role','status');let limit=25;
 function drawCombat(){
 if(!fresh())return;
 combatRows.replaceChildren();combatCharts.replaceChildren();
 const filtered=hits.filter(a=>(ranked.value==='all'||ranked.value==='ranked'&&a.ranked===true||ranked.value==='other'&&a.ranked===false||ranked.value==='unknown'&&typeof a.ranked!=='boolean')&&(outcome.value==='all'||outcome.value==='result:'+String(a.result||'Unknown')));
 combatCount.textContent='Showing '+Math.min(limit,filtered.length)+' of '+filtered.length+' matching / '+hits.length+' returned encounters';
 if(filtered.length){const counts=new Map();for(const a of filtered){const result=String(a.result||'Unknown');counts.set(result,(counts.get(result)||0)+1);}
 const colours=result=>/^(lost|loss|lose)$/i.test(result)?'#f87171':/stalemate|escape/i.test(result)?'#fbbf24':result==='Unknown'?'#94a3b8':'#38bdf8';
 fsVisualBars(combatCharts,'Captured outcomes (filtered sample)',[...counts].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).map(([label,value])=>[label,value,colours(label)]),fmt);
 fsVisualBars(combatCharts,'War classification',[['Ranked',filtered.filter(a=>a.ranked===true).length,'#38bdf8'],['Non-ranked',filtered.filter(a=>a.ranked===false).length,'#a78bfa'],['Unknown',filtered.filter(a=>typeof a.ranked!=='boolean').length,'#94a3b8']],fmt);
 make('small','Returned encounters only; not a full war win rate.',combatCharts,'sx-caption');}
 for(const a of filtered.slice(0,limit)){
  const c=make('div',null,combatRows,'sx-card fs-combat-card fs-scan-player');c.style.setProperty('--fs-scan-colour',/^(lost|loss|lose)$/i.test(a.result)?'#f87171':/stalemate|escape/i.test(a.result)?'#fbbf24':a.ranked===true?'#38bdf8':a.ranked===false?'#a78bfa':'#94a3b8');
  const pair=make('div',null,c,'fs-combat-pair');link(a.attackerName||'#'+a.attacker,'/profiles.php?XID='+a.attacker,pair);make('span',' \u2192 ',pair,'sx-caption');link(a.defenderName||'#'+a.defender,'/profiles.php?XID='+a.defender,pair);
  const meta=make('div',null,c,'fs-combat-meta');make('strong',String(a.result||'Unknown'),meta);const kind=make('span',a.ranked===true?'Ranked war':a.ranked===false?'Non-ranked':'War status unknown',meta,'fs-combat-kind');kind.dataset.ranked=String(a.ranked);make('span','FF '+(Number.isFinite(a.fairFight)?a.fairFight.toFixed(2):'Unknown'),meta,'sx-caption');
  make('small',time(a.at),c,'sx-caption');
 }
 if(filtered.length>limit)button('Show more encounters',combatRows,()=>{if(fresh()){limit+=25;drawCombat()}},'fs-timeline-more');
 if(!filtered.length)make('p','No encounters match these filters.',combatRows,'sx-caption');
 }
 ranked.onchange=outcome.onchange=()=>{limit=25;drawCombat()};drawCombat();
 },!!player);
}
