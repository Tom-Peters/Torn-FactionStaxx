function warWorkspaceSections(mode,personal,readiness,command,warCompetitions=false,medical=false){
 const active=mode==='war',sections=[{id:'mine',label:'My war',views:[['mine','My actions']]}];
 if(readiness||command||medical){
  const views=active?[...(command?[['live','Live command']]:[]),...(readiness?[['attendance','Attendance'],['tactical','Tactical windows'],['xanax','Xanax tracker']]:[])]:readiness?[['prepDashboard','Dashboard'],['stacking','Stacking readiness'],['attendance','Attendance'],['opening','Opening strategy'],['tactical','Tactical windows'],['xanax','Xanax tracker']]:[];
  if(medical)views.push(['medical','War supplies readiness']);
  if(views.length)sections.push({id:'command',label:active?'Command':'Preparation',views});
 }
 if(readiness)sections.push({id:'enemy',label:'Opposition',views:[['comparison','Comparison'],['enemies','Enemy roster'],['matchups','Matchups'],['activity','Activity'],['opponentHistory','Previous wars'],['scouting','Scouting']]},{id:'skulls',label:'Targets',views:[['factionTargets','Faction assignments'],['skulls','Black Skulls']]});
 if(active&&(personal||command&&readiness))sections.push({id:'contribution',label:'Contribution',views:[...(command&&readiness?[['factionContribution','Faction contribution']]:personal?[['memberContribution','Faction contribution']]:[]),...(personal?[['myContribution','My contribution']]:[])]});
 if(active&&warCompetitions)sections.push({id:'warCompetitions',label:'War competitions',views:[['warCompetitions','War competitions']]});
 return sections;
}
let warWorkspaceSelection=null;
function renderWarWorkspace(mode,route=null){
 featureHost.hidden=false;expandCircle.hidden=!innerCircleMember(verified);
 featureTabs.hidden=false;featureBody.replaceChildren();renderedWarMode=mode;renderedWarId=verified.war.warId;
 const personal=verified.permissions.includes('war');
 const readinessAllowed=canViewWarReadiness(verified),commandAllowed=mode==='war'&&canViewWarCommand(verified);
 const warCompetitionAccess=mode==='war'&&allowedFeature('competitions')&&verified.groups?.some(g=>g==='leadership'||g==='inner_circle');
 const medicalAllowed=canViewWarMedical(verified);
 const sections=warWorkspaceSections(mode,personal,readinessAllowed,commandAllowed,warCompetitionAccess,medicalAllowed);
 const key=[verified.id,verified.war.warId,mode].join(':');
 if(warWorkspaceSelection?.key!==key)warWorkspaceSelection={key,section:mode==='war'&&commandAllowed||mode!=='war'&&readinessAllowed?'command':'mine',views:{}};
 const nav=make('nav',null,featureBody,'fs-war-workspace-nav');nav.setAttribute('aria-label','War workspace');
 const phase=make('div',null,nav,'fs-war-workspace-phase');
 const phaseLabel=make('div',null,phase,'fs-war-phase-eyebrow');fsControlIcon(phaseLabel,'war');make('span','War room',phaseLabel);
 const title=make('h2',mode==='preparing'?'War preparation':mode==='stacking'?'War stacking':'Ranked war',phase,'sx-title');
 title.style.color=phaseColor(mode==='preparing'?'preparation':mode);
 const phaseInfo=make('p','vs '+(verified.war.opponentName||'Ranked war #'+verified.war.warId),phase,'fs-war-opponent');
 const main=make('div',null,nav,'fs-war-main-tabs');main.setAttribute('role','group');main.setAttribute('aria-label','War workspace sections');
 const sub=make('div',null,nav,'fs-war-sub-tabs');sub.setAttribute('role','group');sub.setAttribute('aria-label','Selected workspace views');
 const content=make('section',null,featureBody,'fs-war-view fs-workspace-surface');content.setAttribute('aria-label','War workspace content');
 const buttons=new Map();
 let currentSection=null,currentView=null,moreSummary=null;
 function mountLazy(host,fn){
  const wrapper=make('details',null,host,'fs-war-lazy-view');make('summary','Section content',wrapper);
  const controller=fn(wrapper);wrapper.open=true;
  return controller;
 }
 function show(sectionId,viewId,scroll=true,targetId=null){
  const section=sections.find(s=>s.id===sectionId)||sections[0];
  const view=section.views.find(v=>v[0]===(viewId||warWorkspaceSelection.views[section.id]))||section.views[0];
  if(currentSection===section.id&&currentView===view[0]&&targetId===null)return;
   if(scroll&&fsUiRoute?.key==='@war')fsUiRecord({key:'@war',tab:section.id+':'+view[0],id:targetId},false);
  currentSection=section.id;currentView=view[0];content.dataset.warView=view[0];content.setAttribute('aria-label',section.label+' / '+view[1]);
  warWorkspaceSelection.section=section.id;warWorkspaceSelection.views[section.id]=view[0];
  // Invalidate in-flight view results and stop timers before replacing its DOM.
  featureEpoch++;warReadinessView=null;warViewNodes={};content.replaceChildren();sub.replaceChildren();
  const activeNav=mode==='war'?section.id+':'+view[0]:section.id;
  const primaryNav=mode==='war'&&section.id==='contribution'?section.id+':'+section.views[0][0]:mode==='war'&&section.id==='skulls'?(view[0]==='factionTargets'&&buttons.has('skulls:factionTargets')?'skulls:factionTargets':'enemy:enemies'):activeNav;
  for(const [id,control] of buttons){control.setAttribute('aria-pressed',String(id===primaryNav));if(id===primaryNav)control.setAttribute('aria-current','page');else control.removeAttribute('aria-current');}
  if(moreSummary){const isMore=!buttons.has(activeNav)&&section.id!=='contribution'&&section.id!=='skulls';moreSummary.textContent=isMore?'More tools: '+view[1]:'More tools';moreSummary.setAttribute('aria-pressed',String(isMore));moreSummary.parentElement.open=false;}
  const subViews=mode!=='war'?section.views:section.id==='contribution'?section.views:section.id==='enemy'||section.id==='skulls'?[['enemies','Enemy roster','enemy'],...((sections.find(s=>s.id==='skulls')?.views||[]).map(([id,label])=>[id,label,'skulls']))]:[];
  sub.hidden=subViews.length<2;
  for(const [id,label,dest] of subViews){const control=button(label,sub,()=>show(dest||section.id,id));control.setAttribute('aria-pressed',String(id===view[0]));if(id===view[0])control.setAttribute('aria-current','page');}
  const n=warViewNodes;
  if(view[0]==='medical'&&medicalAllowed){
   const player=verified.id,warId=verified.war.warId,epoch=featureEpoch,auth=session.token;
   const live=()=>content.isConnected&&fsUiValid()&&!usualWarView&&session?.token===auth&&verified?.id===player&&verified?.war?.warId===warId&&featureEpoch===epoch&&canViewWarMedical(verified);
   fsRenderWarMedical(content,player,warId,live);
  }else if(view[0]==='mine'){
   n.warPrep=renderWarTemplateReadiness(content);
   const card=make('section',null,content,'sx-card fs-war-focus-card fs-war-phase-hero');
   content.insertBefore(card,content.firstElementChild);
   const heading=make('div',null,card,'sx-row fs-war-readiness-heading');make('h3',mode==='war'?'Energy and cooldown':'Your readiness',heading);
   const resourceAllowed=verified.permissions.includes('personal');
   if(resourceAllowed){n.resourceRefresh=button('Refresh',heading,()=>refreshWarResources(true));n.resourceRefresh.setAttribute('aria-label','Refresh personal energy and cooldown');}
   const grid=make('div',null,card,'sx-grid');
   const value=label=>fsMetricCard(grid,label,'\u2014',{labelTag:'span'}).value;
   n.countdown=value(mode==='war'?'War status':'War starts');n.energy=value('Current energy');n.drug=value('Drug cooldown');n.remaining=value('Energy remaining to target');
   n.track=make('progress',null,card);n.track.max=1000;n.track.style.cssText='width:100%;accent-color:#38bdf8';n.track.setAttribute('aria-label','Energy stacking progress');
   n.advice=make('p','',card,'fs-war-next-action');n.resourceStatus=make('p','',card,'sx-caption');
   const shortcuts=make('div',null,card,'sx-tabs fs-war-shortcuts');link('Faction war','factions.php?step=your&type=1',shortcuts);link('Items','item.php',shortcuts);link('Travel agency','travelagency.php',shortcuts);
   if(verified.war.opponentId)link('Opposing faction','factions.php?step=profile&ID='+verified.war.opponentId,shortcuts);
   if(mode==='war'&&personal){n.personalAdvice=renderPersonalWarAdvice(content);content.insertBefore(content.lastElementChild,card);}
   if(mode==='war'&&(commandAllowed||readinessAllowed)){const jump=make('section',null,content,'sx-card');make('h3','War command shortcuts',jump);const actions=make('div',null,jump,'sx-tabs fs-war-shortcuts');if(commandAllowed)button('Live command',actions,()=>show('command','live'),'sx-primary');if(readinessAllowed){button('Enemy roster',actions,()=>show('enemy','enemies'));button('Assign targets',actions,()=>show('skulls','factionTargets'));button('Black Skulls',actions,()=>show('skulls','skulls'));}content.insertBefore(jump,card);}
   if(personal)n.myTargets=renderMyFactionTargets(content);
   if(personal){n.rollCall=renderWarRollCall(content);button('Update my medical profile',content,()=>void fsUiGo({key:'@settings',tab:'medical'}));}
  }else if(view[0]==='prepDashboard'&&readinessAllowed)n.prepDashboard=renderPreparationDashboard(content,show);
  else if(view[0]==='live'&&commandAllowed)n.command=renderLiveWarCommand(content,show);
  else if(view[0]==='opening'&&readinessAllowed)n.opening=mountLazy(content,p=>renderOpeningStrategy(p,show));
  else if(view[0]==='stacking'&&readinessAllowed)renderStackingCommand(content);
  else if(view[0]==='xanax'&&readinessAllowed)renderFactionXanax(content);
  else if(view[0]==='attendance'&&readinessAllowed)n.rollReport=mountLazy(content,p=>renderWarRollCall(p,true));
  else if(view[0]==='tactical'&&readinessAllowed)n.tactical=mountLazy(content,renderTacticalWindows);
  else if(view[0]==='comparison'&&readinessAllowed)n.comparison=renderWarComparison(content,show);
  else if(view[0]==='enemies'&&readinessAllowed)n.enemies=mountLazy(content,p=>renderEnemyRoster(p,show));
  else if(view[0]==='matchups'&&readinessAllowed)n.matchups=mountLazy(content,p=>renderWarMatchups(p,targetId));
  else if(view[0]==='activity'&&readinessAllowed)n.activity=mountLazy(content,renderWarActivity);
  else if(view[0]==='opponentHistory'&&readinessAllowed)n.opponentHistory=renderOpponentHistory(content);
  else if(view[0]==='scouting'&&readinessAllowed)renderOpponentScouting(content,targetId);
  else if(view[0]==='factionTargets'&&readinessAllowed)n.factionTargets=renderFactionTargetBoard(content,show);
  else if(view[0]==='skulls'&&readinessAllowed)n.skulls=mountLazy(content,p=>renderSkullPlanning(p,targetId));
  else if(view[0]==='myContribution'&&personal&&mode==='war')n.contribution=mountLazy(content,renderWarContribution);
  else if(view[0]==='factionContribution'&&commandAllowed&&readinessAllowed)n.contributionAll=mountLazy(content,p=>renderWarContribution(p,true));
  else if(view[0]==='memberContribution'&&personal&&mode==='war')n.contributionAll=mountLazy(content,p=>renderWarContribution(p,true,true));
  else if(view[0]==='warCompetitions'&&warCompetitionAccess)n.warCompetitions=renderWarCompetitionWorkspace(content);
  ordersBox.open=mode==='war'&&view[0]==='mine';ordersBox.hidden=!ordersBox.open;
  if(scroll)panel.scrollTop=0;content.dataset.workspaceState='ready';
  tickWarWorkspace();
 }
 if(mode==='war'){
  const memberWar=!readinessAllowed&&!commandAllowed&&!warCompetitionAccess;
  if(memberWar)main.dataset.memberWar='true';
  const contributionView=sections.find(s=>s.id==='contribution')?.views[0]?.[0];
  const pinned=(memberWar?[['mine','mine','My War'],['contribution',contributionView,'Contribution']]:[['mine','mine','My war'],['command','live','Command'],['enemy','enemies','Enemies'],['contribution',contributionView,'Contribution'],...(warCompetitionAccess?[['warCompetitions','warCompetitions','War comps'],['skulls','factionTargets','Targets'],['command','attendance','Attendance'],['enemy','matchups','Matchups']]:[])]).filter(([id,v])=>sections.some(s=>s.id===id&&s.views.some(row=>row[0]===v)));
  const pinnedKeys=new Set(pinned.map(([id,v])=>id+':'+v));
  if(pinned.length===8){
   main.dataset.leadWar='true';
   main.style.setProperty('display','grid','important');
   main.style.setProperty('grid-template-columns','repeat(4,minmax(0,1fr))','important');
   main.style.setProperty('gap','5px','important');
  }
  for(const [id,v,label] of pinned){
   const control=button(label,main,()=>show(id,v));
   addNavigationIcon(control,({mine:'personal',command:'reports',enemy:'stats_all',skulls:'case_management',contribution:'leaderboard',warCompetitions:'competitions'})[id],label);
   if(pinned.length===8){control.style.setProperty('min-width','0','important');control.style.setProperty('width','100%','important');control.style.setProperty('min-height','46px','important');control.style.setProperty('white-space','normal','important');control.style.setProperty('overflow-wrap','anywhere');control.style.setProperty('flex','none','important');control.style.setProperty('padding','5px 3px','important');control.style.setProperty('font-size','11px','important');}
   buttons.set(id+':'+v,control);
  }
  const secondary=sections.filter(section=>section.id!=='contribution'&&section.id!=='skulls').flatMap(section=>section.views.filter(([view])=>!pinnedKeys.has(section.id+':'+view)).map(([view,label])=>({section,view,label})));
  if(secondary.length||!memberWar&&allowedFeature('reports')){
   const more=make('details',null,nav,'fs-war-more');nav.insertBefore(more,sub);moreSummary=make('summary','More tools',more);moreSummary.setAttribute('aria-label','More war tools');
   const menu=make('div',null,more,'fs-war-more-list');menu.style.cssText='display:grid;grid-template-columns:minmax(0,1fr);gap:8px;width:100%;min-width:0;padding:8px 0';
   const groups=new Map();
   function group(id,label){if(!groups.has(id)){const section=make('section',null,menu,'fs-war-more-group');make('strong',label,section,'sx-caption');const grid=make('div',null,section,'fs-war-more-grid');grid.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;min-width:0';groups.set(id,grid);}return groups.get(id);}
   function tool(label,host,action){const control=button(label,host,action);control.style.cssText='width:100%;min-width:0;max-width:none;white-space:normal;height:auto;min-height:40px';return control;}
   for(const {section,view,label} of secondary)tool(label,group(section.id,section.id==='enemy'?'Intelligence':section.label),()=>{more.open=false;show(section.id,view)});
   if(!memberWar&&allowedFeature('reports'))tool('Combat history',group('reports','Reports'),()=>{more.open=false;void fsUiGo({key:'reports'})});
  }
 }else{
  for(const section of sections){const control=button(section.label,main,()=>show(section.id));addNavigationIcon(control,({mine:'personal',command:'reports',enemy:'stats_all',skulls:'case_management',contribution:'leaderboard'})[section.id],section.label);buttons.set(section.id,control);}
  if(allowedFeature('reports')){const history=button('Combat history',main,()=>void fsUiGo({key:'reports'}));addNavigationIcon(history,'circle_summary','Combat history');}
 }
 const requested=typeof route?.tab==='string'?route.tab.split(':'):[];if(requested[0]==='medical'&&requested[1]==='medical')requested[0]='command';
 const section=sections.find(x=>x.id===requested[0]&&x.views.some(v=>v[0]===requested[1]));
 if(warWorkspaceSelection.section==='medical'){warWorkspaceSelection.section=medicalAllowed?'command':'mine';if(medicalAllowed)warWorkspaceSelection.views.command='medical';}
 show(section?.id||warWorkspaceSelection.section,section?requested[1]:null,false,section&&validId(Number(route?.id))?Number(route.id):null);
 if(fsUiRoute?.key==='@war'){fsUiRoute={...fsUiRoute,tab:currentSection+':'+currentView};}
}
let warResourceAttempt=0,warResourcePlayer=null,warResourceState='';
function refreshWarResources(force=false){
 const id=verified?.id,n=warViewNodes;
 if(!n?.energy||!verified?.permissions?.includes('personal')||panel.hidden||document.hidden||!session?.token||session.expires<=Date.now())return;
 if(warResourcePlayer!==id){warResourcePlayer=id;warResourceAttempt=0;warResourceState='';}
 if(!force&&Date.now()-warResourceAttempt<60000)return;
 warResourceAttempt=Date.now();warResourceState='loading';if(n.resourceRefresh)n.resourceRefresh.disabled=true;
 const epoch=connectionEpoch;
 void readLiveResources(id,force).then(()=>{if(epoch===connectionEpoch&&verified?.id===id)warResourceState='ready';}).catch(()=>{if(epoch===connectionEpoch&&verified?.id===id)warResourceState='failed';}).finally(()=>{if(warViewNodes===n&&n.resourceRefresh)n.resourceRefresh.disabled=false;});
}
function tickWarWorkspace(){
 if(panel.hidden||document.hidden||!session?.token||session.expires<=Date.now())return;
 const mode=warMode(verified?.war),active=warWorkspaceActive();
 if(fsUiTickPhase())return;
 if(active&&activeFeature==='seasonal'){void fsUiGo(fsUiLanding(null),true);return;}
 if(fsUiRoute?.key==='@war'&&active&&(!warViewNodes||mode!==renderedWarMode||verified.war.warId!==renderedWarId)){renderFeatureAccess();return;}
 if(fsUiRoute?.key==='@war'&&!active){void fsUiGo({key:'@home'},true);return;}
 if(!warViewNodes)return;
 if(warReadinessView)warReadinessView.tick();
 warViewNodes.personalAdvice?.draw();
 warViewNodes.warPrep?.tick();
 warViewNodes.prepDashboard?.tick();
 warViewNodes.factionTargets?.tick();
 warViewNodes.myTargets?.tick();
 warViewNodes.command?.tick();
 warViewNodes.comparison?.tick();
 warViewNodes.enemies?.tick();
 warViewNodes.matchups?.tick();
 warViewNodes.activity?.tick();
 warViewNodes.opponentHistory?.tick();
 warViewNodes.skulls?.tick();
 warViewNodes.opening?.tick();
 warViewNodes.tactical?.tick();
 warViewNodes.rollCall?.tick();
 warViewNodes.rollReport?.tick();
 warViewNodes.contribution?.tick();
 warViewNodes.contributionAll?.tick();
 const n=warViewNodes,w=verified.war,stack=warStackSummary(freshWarResources());
 if(!n.countdown)return;
 refreshWarResources();
 const resources=freshWarResources();
 n.resourceStatus.textContent=!verified.permissions.includes('personal')?'Personal resource access unavailable.':warResourceState==='loading'?'Reading personal resources from Torn...':warResourceState==='failed'?'Resource refresh failed. Check PDA API access and retry.':resources?(stack.energy===null||stack.drug==='Unknown'?'Partial Torn resource reading':'Torn resources updated')+' '+Math.max(0,Math.floor((Date.now()-resources.at)/1000))+'s ago.':'Waiting for personal resource data.';
 n.countdown.textContent=mode==='war'?'Active':warTime(w.startAt);
 n.energy.textContent=stack.energy===null?'Unknown':stack.energy+' E';n.drug.textContent=stack.drug;
 n.remaining.textContent=stack.remaining===null?'Unknown':stack.remaining+' E';n.remaining.parentElement.hidden=mode==='war';
 const target=fsSharedPrepCurrent()?.energyTarget??1000;n.track.hidden=mode==='war'||stack.energy===null;n.track.max=Math.max(1,target);if(stack.energy!==null)n.track.value=target===0?1:Math.min(target,stack.energy);
 n.advice.textContent=mode==='stacking'?(stack.remaining===null?'Waiting for live energy data.':stack.remaining===0?'Stack complete. Preserve energy and clear drug cooldown.':stack.drug==='Ready'?'Xanax cooldown is clear. Review your next stack action.':'Preserve energy while drug cooldown clears.'):mode==='preparing'?'Stacking starts in '+warTime(w.stackAt)+'. Check supplies and availability.':'';
}
