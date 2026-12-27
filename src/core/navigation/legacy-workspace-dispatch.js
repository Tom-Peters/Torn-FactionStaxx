async function selectFeatureLegacy(k,force=false){
 if(!allowedFeature(k)){clearFeatureAccess();return}
 if(panel.hidden||document.hidden)return;
 const previousFeature=activeFeature,previousScroll=panel.scrollTop;activeFeature=k;if(!innerCircleMember(verified))lastMemberWorkspace={player:verified.id,key:k};ocReadinessView=null;clearTimeout(featurePrefetchTimer);featurePrefetchTimer=null;const epoch=++featureEpoch,auth=session.token,started=performance.now();
 const fresh=()=>epoch===featureEpoch&&activeFeature===k&&!panel.hidden&&!document.hidden&&allowedFeature(k)&&session.token===auth;
 for(const b of featureTabs.querySelectorAll('button[data-feature]')){const active=b.dataset.feature===k;b.setAttribute('aria-pressed',String(active));if(b.dataset.feature){if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')}}
 if(featureTabs.classList.contains('fs-grouped-nav'))syncCircleSectionNav(k);
 fsTaskStage(null,k);
 if(previousFeature!==k)panel.scrollTop=0;
 featureBody.replaceChildren();
 const circle=innerCircleMember(verified),title=sectionLabel(k,featureDefs.find(x=>x[0]===k)[1],circle);
 const {bar:heading,actions:headingActions,refresh:refreshControl}=fsToolbar(featureBody,title,()=>{if(fresh()){restoreWorkspaceRefreshFocus=document.activeElement===refreshControl;void selectFeature(k,true)}},{topLevel:true});
 const headingFocused=previousFeature===k&&restoreWorkspaceRefreshFocus;restoreWorkspaceRefreshFocus=false;
 if(headingFocused)refreshControl.focus({preventScroll:true});
 if(k==='seasonal'){renderSeasonalPreparation(featureBody,fresh);return}
 if(k==='war_history'){
  const mode=fsUiWarHistoryMode(fsUiRoute),tabs=fsSubnav(featureBody,'War report views','sx-tabs fs-ui-report-tabs');
  for(const [key,label] of [['comparison','Compare wars'],['archive','Single war']]){const b=button(label,tabs,()=>{if(fresh()&&key!==mode)void fsUiGo({key:'war_history',tab:key});});b.dataset.tab=key;}
  fsSelectTab(tabs,mode);
  if(mode==='archive')renderCompletedWarArchive(featureBody,auth,fresh,true);else renderHistoricalWarComparison(featureBody,auth,fresh,true);
  return;
 }
 syncChristmasDashboardHint();
 if(k==='circle_member'){
  const controls=make('details',null,featureBody,'sx-card fs-member-lookup fs-ui-member-picker');controls.open=!validId(circleMemberId);if(validId(circleMemberId))fsUiMemberFold(controls,fsUiMemberPrefs(circleMemberId),'picker');make('summary',validId(circleMemberId)?'Change member':'Find a member',controls);
  if(allowedFeature(circleMemberFrom)&&circleMemberFrom!=='circle_member')button('Back to '+(featureDefs.find(x=>x[0]===circleMemberFrom)?.[1]||'Members'),controls,()=>{if(fresh())void selectFeature(circleMemberFrom)});
  const label=make('label','Search member',controls,'sx-field'),input=make('input',null,label);
  input.type='search';input.placeholder='Name or player ID';input.autocomplete='off';input.style.width='100%';
  const pickLabel=make('label','Select member',controls,'sx-field'),pick=make('select',null,pickLabel);
  pick.style.cssText='width:100%;min-height:44px';pick.disabled=true;
  const note=make('p','Loading current faction members...',controls,'sx-caption');note.setAttribute('role','status');
  let members=[],matches=[],ready=false;
  function drawMemberChoices(){
   if(!fresh())return;
   const query=input.value.trim().toLowerCase();
   matches=members.filter(m=>m.name.toLowerCase().includes(query)||String(m.id).includes(query));
   pick.replaceChildren();const placeholder=make('option',ready?(matches.length?'Choose a member...':'No matching members'):'Loading members...',pick);placeholder.value='';
   for(const m of matches){const option=make('option',m.name+' ['+m.id+']',pick);option.value=String(m.id)}
   pick.value=matches.some(m=>m.id===circleMemberId)?String(circleMemberId):'';
   pick.disabled=!ready||!matches.length;
   if(ready)note.textContent=query?matches.length+' of '+members.length+' members match':members.length+' current faction members / sorted A-Z';
  }
  function chooseMember(id){
   if(fresh()&&ready&&matches.some(m=>m.id===id))openCircleMember(id,circleMemberFrom,fresh);
  }
  input.oninput=drawMemberChoices;
  input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();if(matches.length===1)chooseMember(matches[0].id);else if(!pick.disabled)pick.focus()}};
  pick.onchange=()=>{if(pick.value)chooseMember(Number(pick.value))};
  drawMemberChoices();
  void (async()=>{
   try{
    const route=featureRoute('circle_home'),cached=!force?readFeatureCache('circle_home',route,auth):null;
    const {me,data}=cached?{me:verified,data:cached.data}:await fetchFeatureCached('circle_home',route,auth);
    if(!fresh())return;
    if(me?.id!==identity?.id||accessSignature(me)!==accessSignature(verified)||!Array.isArray(data?.members))throw Error('Roster unavailable');
    const unique=new Map();
    for(const m of data.members){if(validId(m?.id))unique.set(m.id,{id:m.id,name:String(m.name||m.id)})}
    members=[...unique.values()].sort((a,b)=>a.name.localeCompare(b.name,undefined,{sensitivity:'base'})||a.id-b.id);
    ready=true;drawMemberChoices();
    if(cached)void backgroundFeatureCheck('circle_home',route,auth);
   }catch(e){if(fresh()){ready=false;pick.disabled=true;pick.replaceChildren();const unavailable=make('option','Roster unavailable',pick);unavailable.value='';note.textContent='Could not load the verified member list. Refresh to try again, or open Member intel from Members.'}}
  })();
  if(validId(circleMemberId))periodButtons(featureBody,[[7,'7d'],[14,'14d'],[30,'30d']],circleMemberDays,d=>{if(fresh()){circleMemberDays=d;void selectFeature(k)}});
  if(!validId(circleMemberId)){make('p','Search or select a current faction member to view their intelligence.',controls,'sx-caption');return}
 }
 if(k==='reports'){
  const lookup=make('div',null,featureBody,'fs-inline-lookup fs-combat-lookup');const label=make('label','Combat history / player ID (optional)',lookup,'sx-field');
  const input=make('input',null,label);input.type='text';input.inputMode='numeric';input.value=intelPlayer;input.placeholder='All players';
  const search=button('Search',lookup,()=>{if(!fresh())return;const v=input.value.trim();if(v&&!/^[1-9][0-9]{0,9}$/.test(v)){input.setCustomValidity('Enter a valid player ID');input.reportValidity();return}void fsUiGo({key:'reports',id:fsUiCombatId(v)})});input.oninput=()=>input.setCustomValidity('');input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();search.click()}};
  if(intelPlayer)button('All players',lookup,()=>{if(fresh())void fsUiGo({key:'reports'})});
 }
 if(k==='circle_summary')periodButtons(featureBody,[[1,'Today'],['yesterday','Yesterday'],[3,'3d'],[7,'7d'],[30,'30d']],circleSummaryPeriod,p=>{if(fresh()){circleSummaryPeriod=p;void selectFeature(k)}});
 if(k==='circle_oc')periodButtons(featureBody,[[7,'7d'],[30,'30d'],[90,'90d']],ocDays,p=>{if(fresh()){ocDays=p;void selectFeature(k)}});
 if(k==='circle_resources')periodButtons(featureBody,[[1,'Today'],['yesterday','Yesterday'],[3,'3d'],[7,'7d'],[30,'30d']],resourcePeriod,p=>{if(fresh()){resourcePeriod=p;void selectFeature(k)}});
 if(k==='personal')periodButtons(featureBody,[[1,'Today'],['yesterday','Yesterday'],[3,'3d'],[7,'7d'],[14,'14d'],[30,'30d'],[90,'90d']],historyYesterday?'yesterday':historyDays,d=>{historyYesterday=d==='yesterday';historyDays=historyYesterday?1:d;void selectFeature(k)});
 if(k==='objectives'||k==='leaderboard')periodButtons(featureBody,[['today','Today'],['yesterday','Yesterday']],k==='objectives'?objectivePeriod:rankPeriod,p=>{if(k==='objectives')objectivePeriod=p;else rankPeriod=p;void selectFeature(k)});
 const output=make('div',null,featureBody,'fs-workspace-content fs-workspace-surface');output.dataset.fsWorkspace=k;
 try{
  const route=featureRoute(k);
  const cached=!force?readFeatureCache(k,route,auth):null;
  if(force)clearPageCache();
  fsSetWorkspaceState(output,cached?'ready':'loading');if(!cached)loadingState(output,'Loading verified faction data',true);
  const {me,data:rawData}=cached?{me:verified,data:cached.data}:await fetchFeatureCached(k,route,auth);
  // Personal evidence is a view-local overlay, never a mutation of the verified cache.
  const data=k==='objectives'&&rawData?{...rawData,fields:Array.isArray(rawData.fields)?rawData.fields.map(field=>({...field})):[]}:rawData;
  if(!fresh())return;
  if(me?.id!==identity?.id||!Array.isArray(me.permissions))throw Error('Invalid faction access');
  const changed=accessSignature(me)!==accessSignature(verified),warChanged=fsNavWarChanged(verified?.war,me.war);if(changed)fsModulePilotTransportTransition();verified=fsAccessAfterRead(verified,me);updateBriefingNotice();if(changed||warChanged){saveResume(me);fsRestoreNavSnapshot(me);}
  if(changed){clearPageCache();clearProfile();if(!me.permissions.includes('status_bar'))hideBar();if(!me.permissions.includes('war')){clearOrders('War access changed.');metrics.hidden=true;refresh.hidden=true;}drawIdentity();renderFeatureAccess();return}
  
if(!fresh())return;
  output.replaceChildren();fsSetWorkspaceState(output,'ready');
  fsUiIndexData(k,data);fsUiActionRemember(k,data);
   const elapsed=Math.round(performance.now()-started);heading.title=(cached?'Recent snapshot':'Verified data')+' loaded in '+elapsed+' ms';console.debug('[FactionStaxx] '+k+' '+(cached?'cached':'verified')+' data '+elapsed+'ms');
  const sourceNote=make('p',cached?'Recent snapshot / '+Math.floor((Date.now()-cached.at)/1000)+'s old / Refresh for latest':'Access verified / '+new Date().toISOString().slice(11,16)+' TCT',output,'sx-caption fs-data-source');
  sourceNote.title=heading.title+(cached?' / Refresh for latest.':'');sourceNote.dataset.source=cached?'cached':'verified';
  if(cached)void backgroundFeatureCheck(k,route,auth);
  queueFeaturePrefetch(k,auth);
  if(k==='circle_member'){
   const player=circleMemberId;
   if(data?.id!==player||!Array.isArray(data.sections))throw Error('Invalid member intelligence response');
   make('h3',String(data.name||player)+' ['+player+']',output);
   make('p','Current faction member / '+(Number.isSafeInteger(data.days)?data.days+' days in faction':'Tenure unavailable'),output,'sx-caption');
   const actions=make('div',null,output,'sx-tabs fs-profile-actions');if(fsUiAllowed('war_history'))button('War comparisons',actions,()=>void fsUiGo({key:'war_history'}));if(fsUiAllowed('competitions'))button('Competitions',actions,()=>void fsUiGo({key:'competitions'}));if(fsUiAllowed('circle_oc'))button('OC intelligence',actions,()=>void fsUiGo({key:'circle_oc'}));link('Torn profile','profiles.php?XID='+player,actions);
   if(allowedFeature('reports'))button('Combat history',actions,()=>{if(fresh())void fsUiGo(fsUiContextRoute({key:'circle_member',id:player},'reports'))});
   if(allowedFeature('circle_development'))button('Growth review',actions,()=>{if(fresh())void fsUiGo(fsUiContextRoute({key:'circle_member',id:player},'circle_development'))});
   if(allowedFeature('case_management'))button('Cases',actions,()=>{if(fresh())void fsUiGo(fsUiContextRoute({key:'circle_member',id:player},'case_management'))});
   renderProfileSections(output,data,me,player,circleMemberDays,()=>{if(fresh())void fsUiGo(fsUiContextRoute({key:'circle_member',id:player},'case_management'))},true);
   return;
  }
  if(k==='circle_summary'){
   if(!Array.isArray(data?.members)||data.days!==(circleSummaryPeriod==='yesterday'?1:circleSummaryPeriod)||data.period!==(circleSummaryPeriod==='yesterday'?'yesterday':'current'))throw Error('Selected report period unavailable.');
   await renderCircleSummary(output,data.members,circleSummaryPeriod,auth,fresh);return;
  }
  if(k==='competitions'){renderCompetitions(output,data,me,auth,fresh);return}
  // Render primary workspace controls before optional competitions.
  if(k==='circle_home'){renderApiHealth(output,auth,fresh);renderCircleHome(output,data,me,auth,fresh);void renderCompetitionHome(output,auth,fresh);return}
  if(k==='circle_development'){renderCircleDevelopment(output,data,fresh);return}
  if(k==='circle_resources'){renderFactionResources(output,data,fresh);return}
  if(k==='circle_oc'){renderOCIntel(output,data,fresh);return}
  if(k==='my_oc'){renderPersonalOC(output,data,me.id,fresh);return}
  if(k==='manage_faction'){renderApiHealth(output,auth,fresh);renderLeadership(output,data,auth,fresh);if(!fsUiAllowed('competitions'))void renderCompetitionHome(output,auth,fresh);return}
  if(k==='development'){renderOwnDevelopment(output,data,me.id);return}
  if(k==='personal'){
   const activity=make('section',null,output,'fs-member-section');make('h3',historyYesterday?'Yesterday':historyDays===1?'Today':historyDays+' days',activity);
   const gains=historyYesterday?null:data.gymGains;
   const training=make('section',null,output,'fs-personal-detail-group');make('h3','Training & battle stats',training,'fs-personal-group-title');
   const activityDetails=renderActivityDashboard(activity,historyDays,historyYesterday,fresh,gains);
   void renderCompetitionHome(output,auth,fresh);
   const itemDetail=fsVisualDetails(activityDetails,'Items used');fsDecorateDisclosure(itemDetail,'storage');renderOwnItemUsage(itemDetail,historyDays,fresh,historyYesterday);
   const statsDetail=make('details',null,training,'sx-card fs-member-detail');make('summary','Current battle stats',statsDetail);fsDecorateDisclosure(statsDetail,'war');showStats(statsDetail,me.stats);
   const gymDetail=make('details',null,training,'sx-card fs-member-detail');make('summary','Gym log breakdown',gymDetail);fsDecorateDisclosure(gymDetail,'chart');gymDetail.hidden=historyYesterday;renderLoggedGains(gymDetail,gains);
   const c=make('details',null,training,'sx-card');
   make('summary','Snapshot comparison (net change only)',c);fsDecorateDisclosure(c,'chart');
   make('div','OBSERVED NET CHANGE',c,'sx-caption');
   make('strong',data.gain===null||!Number.isFinite(data.gain)?'Insufficient readings':(data.gain>0?'+':'')+fmt(data.gain),c,'sx-number');
   if(Number.isFinite(data.percent))make('p',(data.percent>0?'+':'')+data.percent.toFixed(2)+'%',c,'sx-caption');
   make('p',stamp(data.firstAt)+' \u2192 '+stamp(data.lastAt),c,'sx-caption');
   make('p','Observed interval only; missing readings are not zero gains.',c,'sx-caption');
   renderGrowth(c,data);c.hidden=historyYesterday;
   const privacy=make('section',null,output,'fs-personal-detail-group');make('h3','Data & privacy',privacy,'fs-personal-group-title');
   const sync=make('details',null,privacy,'sx-card fs-member-detail');
   make('summary','Data sharing & collection health',sync);fsDecorateDisclosure(sync,'shield');
   const labels={disabled:'Disabled by leadership',permission_disabled:'Your role does not allow collection',not_attempted:'Awaiting first collection',verified:'Verified',key_restricted:'API key does not allow this selection',selection_denied:'Torn denied the API selection',rate_limited:'Torn API rate limited',timeout:'Torn request timed out',request_failed:'Torn or storage request failed',invalid_response:'Unexpected or incomplete API response'};
   const h=me.syncHealth;
   make('p','Battle stats: '+(labels[h?.status]||(!me.collectionEnabled?labels.disabled:me.stats?'Snapshot available':'Awaiting collection diagnostics')),sync,h?.status==='verified'?'sx-good':'sx-caption');
   make('p','Refill flags: '+(labels[h?.refills]||'Not reported'),sync,'sx-caption');
   if(Number.isFinite(h?.at))make('p','Last attempted: '+stamp(h.at),sync,'sx-caption');
   button(gymConsentFor(identity.id)?'Disable gym log sharing':'Enable gym log sharing',sync,()=>void toggleGymConsent(),'sx-primary');
   fsReadableNotes(sync,'Gym log sharing & privacy',['Gym log sharing is enabled by default after acknowledgement.','Competition scores and ranks may appear on faction leaderboards and Discord.','Opting out stops collection and excludes your open competition entry when confirmed by the server.','Erase removes shared competition results; unpaid obligations retain only the player ID, competition and prize until paid.']);
   if(gymWithdrawalPending(identity.id)){make('p','Gym sharing is off locally. Server withdrawal is awaiting confirmation; reconnect to retry.',sync,'sx-warn');button('Retry withdrawal',sync,()=>{lastSessionAttempt=0;void recognize(true)},'sx-primary');}
   button('Erase shared stat history',sync,async()=>{
    if(!fresh()||!confirm('Erase your shared battle-stat history, gym gains, refill flags and competition results, and disconnect? Unpaid prizes remain recorded until paid. Known competition Discord messages will be queued for deletion; unknown or copied messages may remain.'))return;
    try{fsEventAutoSet(identity.id,fsSeasonalContext().event.year,false);await v3('erase','PUT',auth);if(!fresh())return;localStorage.setItem('factionstaxx-gym-consent-'+identity.id,'0');setGymWithdrawalPending(identity.id,false);localStorage.setItem('factionstaxx-resource-consent-'+identity.id,'0');localStorage.setItem('factionstaxx-activity-consent-'+identity.id,'0');await disconnect()}
    catch(e){if(fresh())make('p','Erase not confirmed: '+String(e.message||'request failed'),sync,'sx-warn')}
   });
   button('Sync now',sync,()=>void recognize(true),'sx-primary');
   make('p','While Torn is open, records refresh roughly every 15\u201320 minutes. Manual retries: every 2 minutes. The server does not store your API key.',sync,'sx-caption');
  }else if(k==='objectives'){
   if(objectivePeriod==='today'){barObjectives=data;barObjectiveAt=barObjectiveObservedAt=Date.now();paintStatusBar();renderMemberCoach(output,data,fresh);}
   const phaseRow=make('div',null,output,'sx-row');phaseRow.style.border='0';const phaseChip=make('span',phaseName(data.phase),phaseRow,'fs-phase');phaseChip.style.color=phaseColor(data.phase);make('span','Evidence '+fmt(data.coverage)+'%',phaseRow,'sx-caption');
   if(data.phase==='war'&&!data.absent){
    make('p','Ranked war \u00b7 training targets paused',output,'sx-accent');
    if(objectivePeriod==='today'&&allowedFeature('war'))button('View my current war orders',output,()=>{ordersBox.hidden=false;ordersBox.open=true;refresh.scrollIntoView({block:'center'});void load(true)},'sx-primary');
   }
   if(!['peace','training'].includes(data.phase)||data.absent)make('p',data.absent?(showAbsenceApprovals?'Approved absence \u00b7 objectives not ranked.':'Objectives paused \u00b7 not ranked.'):'Peacetime objectives are suspended; follow faction orders.',output,'sx-warn');
   const fields=Array.isArray(data.fields)?data.fields.filter(m=>Number.isFinite(m.target)&&m.target>0):[];
   const eligible=['peace','training'].includes(data.phase)&&!data.absent;
   const summary=make('div',null,output,'sx-card fs-member-summary fs-objective-overview');
   make('div',objectivePeriod==='today'?'TODAY\u2019S OBJECTIVES':'YESTERDAY\u2019S OBJECTIVES',summary,'sx-caption');
   const summaryValue=make('strong','',summary,'fs-summary-value'),summaryTrack=make('div',null,summary,'fs-objective-track'),summaryFill=make('span',null,summaryTrack),summaryNote=make('div','',summary,'sx-caption');
   const breakdown=make('div',null,summary,'fs-objective-breakdown');
    function refreshSummary(){
     const met=fields.filter(f=>f.met).length,unknown=fields.filter(f=>!f.met&&!f.known).length,remaining=fields.length-met-unknown;
     summaryValue.textContent=eligible?(fields.length?met+' / '+fields.length+' complete':'No active targets'):'Paused';
     summaryTrack.hidden=!eligible||!fields.length;breakdown.hidden=summaryTrack.hidden;
     summaryFill.style.width='100%';summaryFill.style.background=fields.length?`linear-gradient(to right,#4ade80 0% ${100*met/fields.length}%,#38bdf8 ${100*met/fields.length}% ${100*(met+remaining)/fields.length}%,#64748b ${100*(met+remaining)/fields.length}% 100%)`:'';
     summaryTrack.setAttribute('role','img');summaryTrack.setAttribute('aria-label',met+' complete, '+remaining+' known outstanding, '+unknown+' awaiting evidence');
     breakdown.replaceChildren();if(!breakdown.hidden)for(const [label,value,tone] of [['Complete',met,'good'],['Outstanding',remaining,'active'],['Awaiting evidence',unknown,'unknown']]){const cell=make('div',null,breakdown);cell.dataset.tone=tone;make('strong',fmt(value),cell);make('small',label,cell);}
     summaryNote.textContent=!eligible?'Follow current faction phase':!fields.length?'No active objectives':met===fields.length?'All daily targets reached':'Server and personal evidence / '+(fields.length-met)+' not yet complete';
    }refreshSummary();
   const objectiveGrid=make('div',null,output,'fs-objectives'),objectiveNodes=new Map();
   const icons={gym:'\u26a1',xanax:'\u25c8',energyRefill:'\u21bb',nerveRefill:'\u21bb',hits:'\u2694'};
   for(const m of fields){
    const c=make('div',null,objectiveGrid,'sx-card fs-objective');c.dataset.met=String(!!m.met);c.dataset.evidence=Number.isFinite(m.actual)?'captured':'unknown';
    const color=m.met?'#4ade80':m.actual===null?'#94a3b8':m.key==='xanax'?'#a78bfa':'#38bdf8';
    const label=make('div',(icons[m.key]||'\u2022')+' '+String(m.label),c,'fs-objective-label');label.style.color=color;
    const value=make('div',m.actual===null?'\u2014':fmt(m.actual)+' / '+fmt(m.target),c,'fs-objective-value');value.style.color=color;
    const track=make('div',null,c,'fs-objective-track');const fill=make('span',null,track);fill.style.width=Number.isFinite(m.actual)&&m.target>0?Math.max(0,Math.min(100,100*m.actual/m.target))+'%':'0%';
    if(!Number.isFinite(m.actual))track.hidden=true;
    const status=make('div',m.met?'\u2713 Target reached':m.actual===null?'Awaiting evidence':m.known?fmt(Math.max(0,m.target-m.actual))+' remaining':'Partial evidence',c,'sx-caption');
    objectiveNodes.set(m.key,{value,status,track,fill,c,m});
   }
   const contribution=make('div',null,output,'sx-card fs-contribution'),contributionLabel=make('div',null,contribution);make('strong','Contribution progress',contributionLabel);const contributionValue={note:make('div','Captured progress, not a ranking',contributionLabel,'sx-caption'),value:make('strong','--',contribution,'fs-member-value')};contributionValue.value.style.color='#38bdf8';
   if(objectivePeriod==='today'&&memberPref('resources')){const liveHost=make('div',null,output);output.insertBefore(liveHost,contribution);renderLiveResources(liveHost,fresh,data.tomorrow);}
   void renderCompetitionHome(output,auth,fresh);
   make('h3','Planning & activity',output,'fs-personal-group-title');
   const itemsHost=fsVisualDetails(output,'Item-use breakdown');fsDecorateDisclosure(itemsHost,'storage');
   function refreshContribution(totals){const p=contributionProgress(data.phase,fields,{...(totals||{}),rankedWins:data.rankedWins},data.targets,data.absent);contributionValue.value.textContent=Number.isFinite(p.score)?p.score+'%':'--';contributionValue.note.textContent=p.reason}
   refreshContribution(null);
   renderOwnItemUsage(itemsHost,1,fresh,objectivePeriod==='yesterday',logs=>{
    const t=logs.activity?.totals||{},mapping={gym:t.gymEnergy,xanax:t.xanax,energyRefill:t.energyRefill,nerveRefill:t.nerveRefill,hits:t.wins};
    for(const [key,n] of objectiveNodes){const amount=mapping[key];if(!Number.isFinite(amount)||Number.isFinite(n.m.actual)&&n.m.actual>=amount)continue;
     n.m.actual=amount;n.m.met=amount>=n.m.target;n.m.known=n.m.met;n.m.localEvidence=true;n.value.textContent=fmt(amount)+' / '+fmt(n.m.target);n.value.style.color=n.m.met?'#4ade80':'#38bdf8';n.status.textContent='Own log / '+(n.m.met?'Target reached':'Captured so far');n.track.hidden=false;n.fill.style.width=Math.min(100,100*amount/n.m.target)+'%';n.c.dataset.met=String(n.m.met);n.c.dataset.evidence='captured';n.fill.style.background=n.m.met?'#4ade80':'#38bdf8';
    }
    refreshSummary();refreshContribution(t);if(objectivePeriod==='today'){barObjectives={...data,fields};paintStatusBar();document.dispatchEvent(new CustomEvent('fs:member-evidence'))}
   });
   if(objectivePeriod==='today'&&memberPref('tomorrow')){const tomorrow=make('details',null,output,'sx-card fs-tomorrow');const plan=data.tomorrow||verified?.war?.tomorrow;make('summary','Tomorrow / '+(plan?phaseName(plan.phase):'Awaiting schedule'),tomorrow);fsDecorateDisclosure(tomorrow,'dashboard');renderTomorrowBrief(tomorrow,plan);output.insertBefore(tomorrow,itemsHost);}
   if(Number.isFinite(data.score))make('p','Faction-verified objective score: '+fmt(data.score)+'%',output,'sx-caption');
  }else if(k==='leaderboard'){
   make('p','Phase: '+phaseName(data.phase)+' \u00b7 '+fmt(data.eligible)+' / '+fmt(data.total)+' eligible',output,'sx-caption');
   const rows=Array.isArray(data.rows)?data.rows:[];
   if(!rows.length)make('p','No comparable completed peacetime results for this day.',output,'sx-caption');
   for(const m of rows){const own=m.id===me.id||(!m.id&&m.name===identity?.name);const row=make('div',null,output,'fs-rank-row'+(own?' fs-rank-own':''));make('strong','#'+fmt(m.rank),row,'fs-rank-number');make('span',String(m.name)+(own?' \u00b7 You':''),row);make('strong',fmt(m.score)+'%',row,'sx-good')}
  }else if(k==='reports'){
   renderWarIntel(output,data,auth,fresh);
  }else if(k==='case_management'){
   renderCases(output,data,auth,fresh);
  }else{
   const members=Array.isArray(data.members)?data.members:[];
   const now=Date.now(),evidence=new Map(members.map(m=>[m.id,statEvidence(m.stats,now)]));
   const counts={fresh:0,delayed:0,stale:0,unknown:0};
   for(const e of evidence.values())counts[e.key]++;
   const known=members.length-counts.unknown;
   const circle=innerCircleMember(me);
   const canReadRosterResources=circle&&me.permissions.includes('stats_all')&&me.permissions.includes('activity_all');
   const sharedResources=new Map();let resourcesLoading=false;
   if(circle&&allowedFeature('activity_all')){
    periodButtons(output,[[false,'Member details'],[true,'Daily activity']],rosterActivityView,value=>{rosterActivityView=value;void selectFeature('stats_all')});
    if(rosterActivityView){
     periodButtons(output,[[1,'Today'],['yesterday','Yesterday'],[3,'3 days'],[7,'7 days'],[30,'30 days']],rosterDays,d=>{rosterDays=d;void selectFeature('stats_all')});
     if(rosterDays==='yesterday'&&data.period!=='yesterday'){make('p','Yesterday unavailable on the faction server.',output);return}
     await renderRosterActivity(output,members,rosterDays,auth,fresh);return;
    }
   }
   const quick=circle?make('div',null,output,'sx-tabs fs-roster-quick'):null;
   const overviewHost=circle?make('details',null,output,'sx-card'):output;
   if(circle){make('summary','Faction totals and data coverage',overviewHost);fsDecorateDisclosure(overviewHost,'dashboard');}
   const overview=make('div',null,overviewHost,'sx-grid');
   featureCard(overview,'Verified readings',known+' / '+members.length);
   featureCard(overview,'Fresh (45m)',fmt(counts.fresh));
   featureCard(overview,'Delayed (up to 24h)',fmt(counts.delayed));
   featureCard(overview,'Stale / missing',fmt(counts.stale+counts.unknown));
   make('p','Current stats are verified readings. Training gains come separately from gym logs.',overviewHost,'sx-caption');
   periodButtons(output,[1,...(circle?['yesterday']:[]),3,7,14,30].map(d=>[d,d===1?'Today':d==='yesterday'?'Yesterday':d+'d']),rosterDays,d=>{rosterDays=d;void selectFeature('stats_all')});
   if(rosterDays==='yesterday'&&data.period!=='yesterday'){
    make('p','Yesterday is waiting for the faction server update.',output,'sx-caption');return;
   }
   const gainKnown=members.filter(m=>Number.isFinite(m.gymGains?.total));
   const gymHealth=new Map(members.map(m=>[m.id,gymHealthLabel(m.gymGains?.health,now)]));
   featureCard(overview,'Log sync needs review',fmt(members.filter(m=>gymHealth.get(m.id).key!=='captured').length));
   featureCard(overview,'Members with logged gains',gainKnown.length+' / '+members.length);
   featureCard(overview,'Captured faction gym gains',gainKnown.length?'+'+fmt(gainKnown.reduce((sum,m)=>sum+m.gymGains.total,0)):'Unknown');
   const filterPanel=make('div',null,output,'sx-card fs-filter-panel');const searchLabel=make('label','Find member',filterPanel,'sx-field'),search=make('input',null,searchLabel,'fs-table-search');search.type='search';search.placeholder='Name or player ID';search.autocomplete='off';if(circle)search.value=circleRosterQueries.details;
   const filterFields=make('div',null,filterPanel,'fs-filter-fields');const sortLabel=make('label','Sort by',filterFields,'sx-field'),sort=make('select',null,sortLabel);
   for(const [key,label] of [['total','Total stats'],['strength','Strength'],['defense','Defense'],['speed','Speed'],['dexterity','Dexterity'],['at','Latest reading'],['gymGain','Actual gym gains'],['name','Name A-Z']]){const o=make('option',label,sort);o.value=key}
   if(canReadRosterResources)for(const [key,label] of ROSTER_LIVE_COLUMNS.filter(([key])=>key!=='status')){const o=make('option',label,sort);o.value=key}
   const rosterPrefs=fsUiRosterPrefs();const expanded=rosterPrefs.expanded,activityReads=new Map();let rosterLimit=rosterPrefs.limit;let reversed=rosterPrefs.reversed,rosterLayout=rosterPrefs.layout,compareView=rosterPrefs.compareView;const filterTools=make('div',null,filterPanel,'fs-filter-tools');
   const direction=button('Highest first',filterTools,()=>{reversed=!reversed;rememberView()});
   const filterLabel=make('label','Evidence',filterFields,'sx-field'),filter=make('select',null,filterLabel);
   for(const [key,label] of [['all','All members'],['known','Any verified stats'],['fresh','Fresh (45 minutes)'],['delayed','Delayed (45m to 24h)'],['stale','Stale (over 24h)'],['unknown','No verified stats'],['gym-known','Captured gym gains'],['gym-missing','No gym log gains'],['gym-review','Log sync needs review']]){const o=make('option',label,filter);o.value=key}
   const prefKey='factionstaxx-roster-view-'+me.id;
   if(circle&&!rosterPrefs.initialised){
    try{
     const saved=JSON.parse(localStorage.getItem(prefKey));
     if(saved){
      if([...sort.options].some(o=>o.value===saved.sort))sort.value=saved.sort;
      if([...filter.options].some(o=>o.value===saved.filter))filter.value=saved.filter;
      reversed=saved.reversed===true;
      if(['comparison','cards'].includes(saved.layout))rosterLayout=saved.layout;if(['overview','attributes','evidence','all',...(canReadRosterResources?['live']:[])].includes(saved.compareView))compareView=saved.compareView;
     }
    }catch{}
   }
   if(!circle||rosterPrefs.initialised){search.value=rosterPrefs.query;fsRestoreSelect(sort,rosterPrefs.sort);fsRestoreSelect(filter,rosterPrefs.filter);}else if(!search.value)search.value=rosterPrefs.query;rosterPrefs.initialised=true;
   const layouts=[];
   if(circle){const bar=make('div',null,filterPanel,'sx-tabs fs-roster-quick');for(const [key,label] of [['comparison','Compare table'],['cards','Member cards']])layouts.push([key,button(label,bar,()=>{if(fresh()){rosterLayout=key;rememberView()}})]);}
   const compareModes=circle?make('div',null,output,'sx-tabs fs-roster-quick'):null,compareButtons=[];if(compareModes)for(const [key,label] of [['overview','Overview'],...(canReadRosterResources?[['live','Live resources']]:[]),['attributes','Battle stats'],['evidence','Evidence'],['all','All columns']])compareButtons.push([key,button(label,compareModes,()=>{if(fresh()){compareView=key;rememberView()}})]);
   function rememberView(){
    if(circle&&fresh())try{localStorage.setItem(prefKey,JSON.stringify({sort:sort.value,filter:filter.value,reversed,layout:rosterLayout,compareView}))}catch{}
    drawRoster();
   }
   const quickFilters=[];
   if(circle){
    const missing=members.filter(m=>gymHealth.get(m.id).key!=='captured').length;
    for(const [key,label] of [['all','Everyone \u00b7 '+members.length],['fresh','Fresh \u00b7 '+counts.fresh],['stale','Stale \u00b7 '+counts.stale],['unknown','No stats \u00b7 '+counts.unknown],['gym-review','Check log sync \u00b7 '+missing]]){
     const control=button(label,quick,()=>{filter.value=key;search.value='';rememberView()});
     quickFilters.push([key,control]);
    }
   }
   const resetFilters=circle?button('Clear filters',filterTools,()=>{if(!fresh())return;search.value='';filter.value='all';sort.value='total';reversed=false;rememberView()}):null;
   const count=make('p','',output,'sx-caption'),rows=make('div',null,output);
   if(circle)count.setAttribute('role','status');
   function liveResourceLine(parent,m){if(!canReadRosterResources)return;const row=make('div',null,parent,'fs-roster-live-line');for(const [key,label] of [['energy','E'],['drug','CD']]){const v=rosterLiveCell(m,key,sharedResources);const item=make('span',label+' '+(v.value===null&&resourcesLoading?'...':v.text),row);item.dataset.tone=v.tone;item.title=v.title;}}
   function drawRoster(){
    if(!fresh())return;
    Object.assign(rosterPrefs,{query:search.value,sort:sort.value,filter:filter.value,reversed,layout:rosterLayout,compareView,limit:rosterLimit});
    if(circle){circleRosterQueries.details=search.value;resetFilters.disabled=!search.value&&filter.value==='all'&&sort.value==='total'&&!reversed;}
    for(const [key,control] of quickFilters)control.setAttribute('aria-pressed',String(filter.value===key));
    for(const [key,control] of layouts)control.setAttribute('aria-pressed',String(rosterLayout===key));if(compareModes)compareModes.hidden=rosterLayout!=='comparison';for(const [key,control] of compareButtons)control.setAttribute('aria-pressed',String(compareView===key));
    const q=search.value.trim().toLowerCase(),metric=sort.value;
    const filtered=members.filter(m=>{
     if(q&&!String(m.name).toLowerCase().includes(q)&&!String(m.id).includes(q))return false;
     const v=filter.value,k=evidence.get(m.id)?.key;
     if(v==='gym-known')return Number.isFinite(m.gymGains?.total);
     if(v==='gym-missing')return !Number.isFinite(m.gymGains?.total);
     if(v==='gym-review')return gymHealth.get(m.id)?.key!=='captured';
     return v==='all'||(v==='known'?k!=='unknown':k===v);
    });
    direction.textContent=metric==='name'?(reversed?'Z to A':'A to Z'):metric==='at'?(reversed?'Oldest first':'Newest first'):(reversed?'Lowest first':'Highest first');
    direction.setAttribute('aria-pressed',String(reversed));
    filtered.sort((a,b)=>{
     if(circle&&canReadRosterResources&&ROSTER_LIVE_COLUMNS.some(([key])=>key===metric)){
      const av=rosterLiveCell(a,metric,sharedResources).value,bv=rosterLiveCell(b,metric,sharedResources).value;
      if((av===null)!==(bv===null))return av===null?1:-1;
      return av!==null&&av!==bv?(reversed?av-bv:bv-av):String(a.name).localeCompare(String(b.name));
     }
     if(circle)return compareCircleRoster(a,b,metric,reversed,evidence);
     if(metric==='name')return (reversed?-1:1)*String(a.name).localeCompare(String(b.name));
     const av=metric==='gymGain'?a.gymGains?.total:a.stats?.[metric],bv=metric==='gymGain'?b.gymGains?.total:b.stats?.[metric],ak=Number.isFinite(av),bk=Number.isFinite(bv);
     return ak!==bk?(ak?-1:1):ak&&av!==bv?(reversed?av-bv:bv-av):String(a.name).localeCompare(String(b.name));
    });
    count.textContent=filtered.length+' of '+members.length+' members';fsCaptureRows(rows,expanded);const oldWrap=rows.querySelector('.fs-table-scroll');if(oldWrap)rosterPrefs.tableScroll=oldWrap.scrollLeft;rows.replaceChildren();
    if(!filtered.length){emptyState(rows,'No matching members','Change your search or evidence filters.');return;}
    if(circle&&rosterLayout==='comparison'){
     make('p',compareView==='live'?'Latest shared resources. * = over 15m old; Ready~ = estimated cooldown elapsed. Missing is unknown.':'Tap a column to sort. Missing values sort last.'+(canReadRosterResources?' E / CD are shared snapshots; * older than 15m. Ready~ is estimated.':''),rows,'sx-caption');
     const wrap=mobileTableWrap(rows,'Faction battle stats and gym gain comparison');
     const table=fsWorkspaceTable(wrap,'fs-roster-table fs-wide-table fs-roster-compare'),header=fsTableHead(table);
     const visibleColumns=compareView==='live'&&canReadRosterResources?[['name','Member'],...ROSTER_LIVE_COLUMNS]:[...circleCompareColumns(compareView),...(compareView==='all'&&canReadRosterResources?ROSTER_LIVE_COLUMNS:[])];for(const [key,label] of visibleColumns){const th=fsColumnHeader(header,null);if(key==='sync'||key==='status'){th.textContent=label;continue;}const b=button(label,th,()=>{if(!fresh())return;reversed=metric===key?!reversed:false;sort.value=key;rememberView()});fsPaintTableSort(th,b,label,metric===key,key==='name'?!reversed:reversed);}
     const body=make('tbody',null,table),frag=document.createDocumentFragment();
     for(const m of filtered.slice(0,rosterLimit)){const tr=make('tr',null,frag),name=make('td',null,tr),ev=evidence.get(m.id),health=gymHealth.get(m.id);name.classList.add('fs-roster-identity');const line=make('div',null,name,'fs-roster-name-line');link(String(m.name),'profiles.php?XID='+m.id,line);circleMemberButton(line,m.id,'stats_all',fresh,'Intel');if(compareView!=='live')liveResourceLine(name,m);
      for(const [key] of visibleColumns.slice(1)){if(ROSTER_LIVE_COLUMNS.some(([k])=>k===key)){const v=rosterLiveCell(m,key,sharedResources);const td=make('td',v.value===null&&resourcesLoading&&!['status','last'].includes(key)?'...':v.text,tr);td.dataset.tone=v.tone;td.title=v.title;continue;}let value,tone='normal';const n=circleRosterMetric(m,key,ev);
       if(key==='at'){value=ev.key==='unknown'?'Unknown':ev.label;tone=ev.key==='fresh'?'good':ev.key==='unknown'?'unknown':'warn';}
       else if(key==='sync'){value=health.label;tone=health.key==='captured'?'good':health.key==='missing'?'unknown':'warn';}
       else if(key==='gymGain'){value=n===null?fmt(null):'+'+fmt(n);tone=n===null?'unknown':health.key==='captured'?'good':'warn';}
       else{value=fmt(n);tone=n===null?'unknown':ev.key==='fresh'?'normal':'warn';}
       const td=make('td',value,tr);td.dataset.tone=tone;td.title=key==='gymGain'||key==='sync'?health.label:ev.label;
      }
     }body.append(frag);wrap.scrollLeft=rosterPrefs.tableScroll;wrap.addEventListener('scroll',()=>{rosterPrefs.tableScroll=wrap.scrollLeft;},{passive:true});fsMoreRows(rows,filtered.length,rosterLimit,()=>{rosterLimit+=25;drawRoster();});return;
    }
    for(const m of filtered.slice(0,rosterLimit)){
     const c=make('details',null,rows,'sx-card fs-roster-member-card fs-player-card fs-scan-growth');const scanEvidence=evidence.get(m.id);c.style.setProperty('--fs-scan-colour',scanEvidence?.key==='fresh'?'#4ade80':scanEvidence?.key==='unknown'?'#94a3b8':'#fbbf24');fsRememberRow(c,m.id,expanded);
     const summary=make('summary',null,c,'fs-roster-card-summary'),value=metric==='gymGain'?m.gymGains?.total:metric==='name'?m.stats?.total:m.stats?.[metric];
     summary.style.cursor='pointer';const top=make('div',null,summary,'fs-roster-card-top');make('strong',String(m.name),top);make('span',null,top,'fs-disclosure-chevron').setAttribute('aria-hidden','true');
     if(circle){const metricGrid=make('div',null,summary,'fs-roster-card-metrics');for(const [label,n,color] of [['Total stats',circleRosterMetric(m,'total',evidence.get(m.id)),'#38bdf8'],['Gym log gains',circleRosterMetric(m,'gymGain',evidence.get(m.id)),'#4ade80']]){const tile=make('div',null,metricGrid);make('span',label,tile,'sx-caption');const v=make('strong',n===null?fmt(null):(label==='Gym log gains'?'+':'')+fmt(n),tile);v.style.color=n===null?'#a6b9cb':color;}const state=m.status&&m.status!=='Okay'?m.status:m.actionStatus;if(state){const indicator=make('span',state,summary,'fs-roster-status');indicator.dataset.tone=state==='Online'?'good':/Hospital|Jail|Travel/i.test(state)?'warn':'unknown';indicator.title='Last collected roster status'}}
     if(circle&&canReadRosterResources)liveResourceLine(summary,m);
      if(circle&&!['total','name'].includes(metric))make('div',sort.selectedOptions[0].textContent+' '+(ROSTER_LIVE_COLUMNS.some(([key])=>key===metric)?rosterLiveCell(m,metric,sharedResources).text:metric==='at'?stamp(value):fmt(value)),summary,'sx-caption');
     if(!circle)
     make('span',' \u00b7 '+(Number.isFinite(value)?metric==='at'?stamp(value):fmt(value):'Not verified'),summary,Number.isFinite(value)?'sx-accent':'sx-warn');
     const ev=evidence.get(m.id);
     const evidenceLine=make('div',null,summary,'fs-roster-evidence');const evidenceTag=make('span',({fresh:'Fresh stats',delayed:'Delayed',stale:'Stale',unknown:'No stats'})[ev.key]||'Unknown',evidenceLine,'fs-evidence-tag');evidenceTag.dataset.tone=ev.key==='fresh'?'good':ev.key==='unknown'?'unknown':'warn';make('span',ev.label,evidenceLine,'sx-caption');
     if(!circle&&ev.key!=='unknown'){
      const compact=make('div',null,c,'sx-caption');compact.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:2px 8px;margin-top:4px;';
      for(const [k,l] of [['strength','STR'],['defense','DEF'],['speed','SPD'],['dexterity','DEX']])make('span',l+' '+fmt(m.stats[k]),compact);
     }
     if(!circle)make('div','Gym log gains: '+(Number.isFinite(m.gymGains?.total)?'+'+fmt(m.gymGains.total):'Unknown'),summary,Number.isFinite(m.gymGains?.total)?'sx-good':'sx-caption');
     const h=gymHealth.get(m.id);const syncLabel=make('div',circle?'Gym log sync: '+h.label:h.label,circle?c:summary,'fs-roster-sync');syncLabel.dataset.tone=h.key==='captured'?'good':h.key==='missing'?'unknown':'warn';
     if(circle&&allowedFeature('activity_all')){
      const activity=make('div',null,c);activity.style.cssText='display:grid;gap:6px;margin:10px 0;padding:8px 0;border-top:1px solid #2a4964;line-height:1.4';let loaded=false;
      c.ontoggle=async()=>{
       if(!c.open||loaded||!fresh())return;
       loaded=true;activity.textContent='Loading member activity...';
       try{
        const period=rosterDays==='yesterday'?'1&period=yesterday':rosterDays;
        const key=m.id+'|'+period;let task=activityReads.get(key);if(!task){task=v3('activity?player='+m.id+'&days='+period,'GET',auth);activityReads.set(key,task);task.catch(()=>{if(activityReads.get(key)===task)activityReads.delete(key);});}
        const report=await task;
        if(!fresh()||!c.isConnected)return;
        activity.replaceChildren();make('strong','Captured activity',activity);
        const combat=[];
        for(const [key,label] of [['attacks','Attacks'],['mugs','Mugs']]){
         const counts=[report.combat?.[key],report.totals?.[key]].filter(Number.isFinite);
         if(counts.length)combat.push(label+' '+fmt(Math.max(...counts)));
        }
        make('div',combat.length?combat.join(' / '):'No attack or mug counts captured for this period.',activity,combat.length?'sx-accent':'sx-caption');
        make('strong','Items used',activity);
        for(const item of report.items||[]){
         const sources=[['personal','Own'],['faction','Faction'],['unknown','Source unknown']].filter(([k])=>item[k]>0);
         make('div',item.label+' / '+sources.map(([k,label])=>label+' '+fmt(item[k])).join(' / '),activity,'sx-caption');
        }
        for(const item of report.armory?.items||[])if(item.faction>0)make('div',item.name+' / Armory use '+fmt(item.faction),activity,'sx-caption');
        if(!report.items?.length&&!report.armory?.items?.some(i=>i.faction>0))make('p','No item use recorded for this period.',activity,'sx-caption');
       }catch{
        if(fresh()&&c.isConnected){activity.textContent='Member activity unavailable. Reopen to retry.';loaded=false}
       }
      };
     }
     const breakdown=circle?make('details',null,c,'fs-member-detail'):c;
     if(circle){make('summary','Gym gains and battle-stat breakdown',breakdown);fsLazyDetails(breakdown,fresh,()=>{renderLoggedGains(breakdown,m.gymGains,false);showStats(breakdown,m.stats);});}
     else{renderLoggedGains(breakdown,m.gymGains,false);showStats(breakdown,m.stats);}
     if(validId(m.id)){circleMemberButton(c,m.id,'stats_all',fresh);link('Open profile','profiles.php?XID='+m.id,c);}
    }
    fsMoreRows(rows,filtered.length,rosterLimit,()=>{rosterLimit+=25;drawRoster();});
   }
   search.addEventListener('input',()=>{if(fresh()){rosterPrefs.query=search.value;if(circle)circleRosterQueries.details=search.value;}});fsDebouncedSearch(search,()=>{rosterLimit=25;drawRoster();},fresh);sort.onchange=filter.onchange=()=>{rosterLimit=25;rememberView();};
   resourcesLoading=canReadRosterResources&&members.length>0;drawRoster();
   if(resourcesLoading){
    // Bounded background reads use the existing permission-checked endpoint. No persistent cache.
    const queue=members.map(m=>m.id).filter(validId);let next=0;
    const read=async()=>{while(fresh()&&rows.isConnected&&next<queue.length){const id=queue[next++];try{const response=await v3('resources?player='+id,'GET',auth);if(fresh()&&rows.isConnected&&response?.player===id)sharedResources.set(id,response.resources||null);}catch(e){if(e.status===401)return;}}};
    void Promise.allSettled(Array.from({length:Math.min(3,queue.length)},()=>read())).then(()=>{if(fresh()&&rows.isConnected){resourcesLoading=false;drawRoster()}});
   }
  }
 }catch(e){
  if(!fresh())return;
  if(e.status===401||e.status===403){invalidateConnection();drawIdentity();identityNote.textContent='Faction access changed. Check your account to reconnect.';return}
  output.replaceChildren();fsSetWorkspaceState(output,'error');fsWorkspaceError(output,k==='circle_member'&&e.status===404?'Not a current faction member, or profile service unavailable.':e.message||'Faction data unavailable.',()=>{if(fresh())void selectFeature(k,true)},title);
 }finally{if(previousFeature===k&&fresh()&&output.dataset.workspaceState==='ready')fsUiRestoreScroll(previousScroll,fresh);}
}
