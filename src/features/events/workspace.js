function renderSeasonalPreparation(parent,fresh){
 const context=fsSeasonalContext(),member=verified.id,year=context.event.year;
 const pref=fsViewState('christmas-workspace',()=>({view:'overview',year,toolsOpen:[]}));
 if(pref.year!==year){pref.year=year;pref.view='overview';pref.toolsOpen=[]}
 const host=make('section',null,parent,'fs-christmas-workspace');host.dataset.ctWorkspaceYear=String(year);host.dataset.ctWorkspacePhase=context.phase;host.dataset.ctWorkspaceDay=fsCtDay();
 const hero=make('div',null,host,'sx-card fs-seasonal-hero');hero.style.cssText='border:1px solid #477e70;border-radius:12px;padding:12px;margin:0 0 8px';
 make('h3','Christmas Town '+year,hero).style.cssText='margin:0;color:#a7f3d0';
 const timer=make('strong',fsChristmasPersonalCountdown(context),hero,'sx-number');timer.dataset.seasonalTiming='1';
 make('p',context.event.confirmed?'Confirmed general event calendar (TCT).':'Provisional calendar: 19-31 December TCT.',hero,'sx-caption');
 renderChristmasPersonalWindow(hero,member,year,fresh);
 renderPersonalTornCalendar(hero,fresh);
 const nav=fsSubnav(host,'Christmas Town sections');nav.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,120px),1fr));gap:6px;min-width:0;padding-bottom:4px';
 const body=make('div',null,host,'fs-workspace-surface');
 let selected=null;const views=new Map();
 const current=()=>fresh()&&fsSeasonalContext().event.year===year&&verified?.id===member&&host.isConnected;
 function show(key){
  if(!current())return;
  key=fsChristmasWorkspaceView(key);if(key==='leadership'&&!fsEventLeadership(verified))key='overview';const previous=selected;if(previous==='tools'&&previous!==key)pref.toolsOpen=fsCtToolDisclosureState(views.get(previous));if(previous!==null&&previous!==key&&fsUiRoute?.key==='seasonal')fsUiRecord({key:'seasonal',tab:key},false);selected=key;pref.view=key;fsSelectTab(nav,key);
  // Rebuild manual tools on entry to reflect any changes made in the overlay.
  if(['tools','goals','sharing','leadership'].includes(key)&&previous!==key&&views.has(key)){views.get(key).remove();views.delete(key)}
  for(const [id,node] of views)node.hidden=id!==key;
  let section=views.get(key);
  if(!section){section=make('section',null,body);section.dataset.ctView=key;views.set(key,section);
   const active=()=>current()&&selected===key&&section.isConnected&&!section.hidden;
   if(key==='collection'){
    renderSeasonalGlobes(section,active);renderSeasonalOrnaments(section,active);
    const ornaments=section.querySelector('.fs-seasonal-ornaments');if(ornaments)ornaments.open=true;
   }else if(key==='rewards')renderSeasonalSessions(section,active);
   else if(key==='tools'){renderChristmasReadiness(section,active);renderChristmasVisibleRadar(section,active,true);renderChristmasManualAssistant(section,active);fsCtRestoreToolDisclosures(section,pref.toolsOpen);}
   else if(key==='sharing')renderChristmasParticipation(section,member,year,active);
   else if(key==='leadership'&&fsEventLeadership(verified))renderChristmasLeadership(section,year,active);
   else if(key==='goals')renderChristmasGoals(section,member,year,active,()=>{if(current())void selectFeature('seasonal',true)});
  }
  section.hidden=false;
  if(key==='rewards')section.querySelector('[data-ct-daily-day]')?.dispatchEvent(new Event('fs:ct-day-change'));
  if(key==='overview'){
   section.replaceChildren();const m=fsChristmasOverviewData(member,year);
   const overviewFresh=()=>current()&&selected==='overview';
   renderChristmasDashboardShortcuts(section,fsSeasonalContext(),m,overviewFresh,(view,target)=>{
    if(!overviewFresh())return;
    show(view);
    if(selected===view&&current())fsCtRevealDashboardDestination(views.get(view),target);
   });
   renderChristmasDailyGuide(section,m,fsSeasonalContext(),overviewFresh,show,member,year,()=>{if(overviewFresh()){prep.open=true;prep.scrollIntoView({block:'nearest'})}},()=>{if(overviewFresh()){show('rewards');views.get('rewards')?.dispatchEvent(new Event('fs:ct-open-session'))}});
   const priorities=make('section',null,section,'sx-card fs-seasonal-priorities');priorities.style.cssText='display:grid;gap:6px;padding:10px';
   function drawPriorities(){
   priorities.replaceChildren();make('h4','Quick priorities',priorities).style.margin='0';
   for(const p of fsChristmasQuickPriorities(context.phase,m)){
    const line=make('div',null,priorities);line.style.cssText='display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:8px;border-top:1px solid #334155;padding:6px 0';
    const info=make('div',null,line);make('strong',p.label,info);make('div',p.detail,info,'sx-caption');
    if(p.view==='guide'){const a=make('a','Calendar',line);a.href='https://wiki.torn.com/wiki/Calendar';a.target='_blank';a.rel='noopener noreferrer';}
    else button(p.view==='prep'?'Checklist':'Open',line,()=>{if(!current()||selected!=='overview')return;if(p.view==='prep'){prep.open=true;prep.scrollIntoView({block:'nearest'});}else{show(p.view);if(current()&&selected===p.view&&p.view==='rewards'&&['active','ending'].includes(fsSeasonalContext().phase))views.get('rewards')?.dispatchEvent(new Event(p.target==='session'?'fs:ct-open-session':'fs:ct-open-daily-rewards'));}}).style.cssText='min-height:44px;white-space:nowrap';
   }
   }
   const grid=make('div',null,section,'sx-grid fs-seasonal-overview-metrics');grid.setAttribute('role','group');grid.setAttribute('aria-label','Tracked seasonal bonuses and currency');
   for(const [label,value] of [['Tracked spawn bonus','+'+(m.ornaments.spawnBonus+m.globes.bonus)+'%'],['Tracked speed','+'+m.ornaments.speedBonus+'%'],['Christmas Bucks',m.ornaments.bucks===null?'Unknown':String(m.ornaments.bucks)]]){
    const tile=make('div',null,grid,'sx-card');make('small',label,tile,'sx-caption');make('strong',value,tile,'sx-number');
   }
   const next=make('div',null,section,'sx-card');make('h4',context.phase==='preparation'?'Prepare for opening':context.phase==='awaiting-confirmation'?'Opening not confirmed':context.phase==='review'?'Event review':'Daily reward progress',next).style.margin='0';next.hidden=context.phase==='preparation';
   if(['active','ending'].includes(context.phase)){
    make('strong',m.done+'/8 recorded rewards',next);
    const track=make('progress',null,next);track.max=8;track.value=m.done;track.style.cssText='width:100%;accent-color:#4ade80';track.setAttribute('aria-label','Daily rewards progress');
    button('Daily rewards & loot',next,()=>show('rewards'));
   }else{
    make('p',context.phase==='awaiting-confirmation'?'Check the official event announcement before playing.':context.phase==='review'?'Review your saved collection and loot history.':m.globes.next?'Review '+m.globes.next.map+' and your collection.':'Review your saved collection.',next,'sx-caption');
    button('Review collection',next,()=>show('collection'));
   }
   const collection=make('section',null,section,'sx-card');make('h4','Collection progress',collection).style.margin='0';
   for(const [label,done,total] of [['Snow globes',m.globes.owned,m.globes.total],['Spawn ornaments',m.ornaments.spawn.filter(o=>o.owned).length,m.ornaments.spawn.length],['Speed upgrades',m.ornaments.speed.filter(o=>o.owned).length,m.ornaments.speed.length]]){
    const line=make('div',null,collection,'sx-row');make('span',label,line);make('strong',done+'/'+total,line);
    const bar=make('progress',null,collection);bar.max=total;bar.value=done;bar.setAttribute('aria-label',label+' progress');bar.style.cssText='width:100%;height:9px;accent-color:#4ade80';
   }
   make('p','Tracked historical items only; availability may change.',collection,'sx-caption');
   const shortcuts=make('div',null,collection,'sx-grid');
   button('Snow globes',shortcuts,()=>{if(!current())return;show('collection');views.get('collection')?.querySelector('.fs-seasonal-globes')?.scrollIntoView({block:'nearest'})});
   button('Ornaments & Bucks',shortcuts,()=>{if(!current())return;show('collection');const o=views.get('collection')?.querySelector('.fs-seasonal-ornaments');if(o){o.open=true;o.scrollIntoView({block:'nearest'})}});
   const summary=make('section',null,section,'sx-card fs-ct-personal-dashboard');make('h4','Personal loot journal',summary).style.margin='0';
   const personal=m.dashboard,format=n=>n===null?'Unknown':(n<0?'-$':'$')+Math.abs(n).toLocaleString('en-GB');
   const periods=make('div',null,summary);periods.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr));gap:6px';
   for(const [label,reading] of [['Today (TCT)',personal.today],['Recorded season',personal.season]]){
    const tile=make('div',null,periods,'sx-card');tile.style.minWidth='0';make('strong',label,tile);
    make('small','Estimated loot',tile,'sx-caption');make('div',format(reading.gross),tile,'sx-number').style.overflowWrap='anywhere';
    make('small','Estimated net',tile,'sx-caption');const net=make('div',format(reading.net),tile,'sx-number');net.style.overflowWrap='anywhere';if(reading.net!==null)net.style.color=reading.net<0?'var(--sx-danger)':'var(--sx-good)';
    make('p',reading.sessions+' sessions | '+reading.minutes+' min',tile,'sx-caption');
    make('small',reading.valued+'/'+reading.sessions+' valued | '+reading.costed+'/'+reading.sessions+' with value and cost',tile,'sx-caption');
   }
   make('p','Manual journal estimates only. Missing values are unknown; not realised profit or competition evidence.',summary,'sx-caption');
   if(['active','ending'].includes(context.phase)&&context.event.confirmed===true)make('p',personal.daily===null?'Today: no daily reward record yet':'Today: '+personal.daily+'/8 rewards recorded',summary,'sx-caption');
   make('p','Full reward days: '+personal.fullDays+'/'+personal.recordedDays+' recorded days (missing days unknown)',summary,'sx-caption');
   button('Quick log session',summary,()=>{if(!current())return;show('rewards');views.get('rewards')?.dispatchEvent(new Event('fs:ct-open-session'))}).style.cssText='width:100%;min-height:44px';
   const mapShortcut=make('div',null,summary,'sx-card');make('strong','Recorded map performance',mapShortcut);
   if(personal.best){make('p',personal.best.map+' | '+format(personal.best.hourly)+'/valued hour',mapShortcut);make('small','Highest recorded gross rate among maps with at least 3 valued sessions; '+personal.best.valued+'/'+personal.best.sessions+' valued. Not a prediction.',mapShortcut,'sx-caption');}
   else make('p',personal.mapCount?personal.mapCount+' recorded maps; at least 3 valued sessions on one map needed for a rate highlight.':'No recorded maps yet.',mapShortcut,'sx-caption');
   button('Compare maps',mapShortcut,()=>{if(!overviewFresh())return;show('rewards');if(current()&&selected==='rewards')views.get('rewards')?.dispatchEvent(new Event('fs:ct-open-map-performance'))}).style.cssText='width:100%;min-height:44px';
   const goalShortcut=make('div',null,section,'sx-card');make('h4','Personal targets & season review',goalShortcut).style.margin='0';
   make('p',personal.targets.length?personal.met+'/'+personal.targets.length+' targets reached':'No personal targets configured',goalShortcut,'sx-caption');
   for(const target of personal.targets.filter(row=>!row.met)){
    const line=make('div',null,goalShortcut,'sx-row');make('span',target.label,line);make('strong',(target.target-target.done)+' remaining',line);
    const progress=make('progress',null,goalShortcut);progress.max=100;progress.value=target.percent;progress.setAttribute('aria-label',target.label+' goal progress');progress.style.cssText='width:100%;accent-color:#4ade80';
   }
   button('Open goals & review',goalShortcut,()=>{if(overviewFresh())show('goals')}).style.cssText='width:100%;min-height:44px';
   const prep=make('details',null,section,'sx-card');const prepTitle=make('summary','Preparation checklist & guide | '+m.prep.done+'/'+m.prep.total,prep);prep.open=false;
   drawPriorities();
   renderChristmasChecklist(prep,()=>current()&&selected==='overview'&&prep.isConnected,()=>{m.prep=fsChristmasOverviewData(member,year).prep;prepTitle.textContent='Preparation checklist & guide | '+m.prep.done+'/'+m.prep.total;drawPriorities()});
   const extras=make('details',null,section,'sx-card');make('summary','Advent, challenges, achievements & prizes',extras);
   renderChristmasAdvent(extras,year,overviewFresh,show);
   renderChristmasFactionChallenge(extras,member,fsSeasonalContext(),overviewFresh,show);
   renderChristmasAchievements(extras,m,member,year);
   renderChristmasPrizeDraft(extras,year,member,overviewFresh);
   make('p','Personal records stay local unless you explicitly share event progress. Live competition scoring is not enabled. Visible-loot radar is a manual preview; 2026 compatibility is unverified.',section,'sx-caption');
  }
 }
 for(const [key,label] of fsChristmasViews){if(key==='leadership'&&!fsEventLeadership(verified))continue;const b=button(label,nav,()=>show(key));b.dataset.tab=key;b.style.cssText='min-height:44px;min-width:0;white-space:normal;overflow-wrap:anywhere;padding:6px'}
 host.addEventListener('fs:ct-overview-refresh',()=>{if(selected==='overview'&&current())show('overview')});
 show(pref.view);
}
// END CHRISTMAS WORKSPACE
function tickSeasonalWorkspace(){
 syncChristmasFestive();
 syncChristmasManualOverlay();
 if(panel.hidden||document.hidden||!verified||!session?.token||session.expires<=Date.now())return;
 syncChristmasDashboardHint();
 if(warWorkspaceActive()){
  if(activeFeature==='seasonal'||fsUiRoute?.key==='@event_archive'){void fsUiGo({key:fsUiAllowed('@war')?'@war':'@home'});}
  return;
 }
 const allowed=allowedFeature('seasonal');
 if(allowed!==(featureTabs.dataset.fsUiSeasonal==='true')){renderFeatureAccess();return}
 if(activeFeature==='seasonal'){
  const workspace=featureBody.querySelector('[data-ct-workspace-year]');if(workspace){const context=fsSeasonalContext();if(workspace.dataset.ctWorkspaceYear!==String(context.event.year)||workspace.dataset.ctWorkspacePhase!==context.phase){void selectFeature('seasonal',true);return;}if(workspace.dataset.ctWorkspaceDay!==fsCtDay()){workspace.dataset.ctWorkspaceDay=fsCtDay();workspace.dispatchEvent(new Event('fs:ct-overview-refresh'));}}
  const daily=featureBody.querySelector('[data-ct-daily-day]');if(daily&&daily.dataset.ctDailyDay!==fsCtDay())daily.dispatchEvent(new Event('fs:ct-day-change'));
  const personal=featureBody.querySelector('[data-ct-personal-window]');if(personal){const year=Number(personal.dataset.ctPersonalWindow),text=fsChristmasPersonalText(fsChristmasPersonalRead(verified.id,year));if(personal.textContent!==text)personal.textContent=text;}
  const status=featureBody.querySelector('[data-seasonal-timing]');
  if(status){const text=fsChristmasPersonalCountdown(fsSeasonalContext());if(status.textContent!==text)status.textContent=text;}
 }
}
