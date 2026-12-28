function renderCompetitions(parent,data,me,auth,fresh,options={}){
 if(!Array.isArray(data?.competitions)||!Array.isArray(data.history))throw Error('Invalid competition response');
 const canManage=data.manage===true&&['inner_circle','leadership'].some(r=>me.groups?.includes(r))&&['reports','targets'].every(p=>me.permissions?.includes(p));
 const warOnly=options.warOnly===true;
 const competitions=warOnly?data.competitions.filter(c=>fsWarCompetitionMetric(c.metric)):data.competitions;
 const competitionIds=new Set(competitions.map(c=>c.id));
 const host=make('section',null,parent,'fs-member-section fs-comp-workspace');
 if(warOnly)make('p','Ranked-war competitions only. Gym and regular competitions remain in the normal dashboard.',host,'sx-caption');
 const openLanes=openCompetitionLanes(competitions);
 const prefs=fsViewState(warOnly?'war-competition-tab':'competition-tab',()=>({tab:'overview',id:null}));let current=openLanes.find(c=>String(c.id)===String(prefs.id))||openLanes.find(c=>!c.awaitingResults)||null;
 const queue=competitions.filter(c=>c.status==='scheduled');
 const finished=competitions.filter(c=>c.status==='finished');
 const pendingHistory=competitions.filter(c=>c.awaitingResults).sort((a,b)=>(b.finishedAt??b.startAt)-(a.finishedAt??a.startAt));
 let standings=current?competitionStandingsFor(data,current.id,me.id):null;const career=data.career||{};
 const modeName=competitionScoringName;
 const scoreName=n=>Number.isFinite(n)?n.toLocaleString('en-GB',{maximumFractionDigits:2}):'Unranked';
 const statusName=c=>c.awaitingResults?'Awaiting verification':c.status==='paused'?'Paused':c.status==='active'?'Active':c.status==='scheduled'?'Scheduled':'Finished';
 const actionNotice=fsStatusNotice(host,'','sx-caption','p',true);
 let busy=false;
 async function save(body,control){
  if(!fresh()||!canManage||busy)return;
  const feedback=body?.type==='create'?host.querySelector('[data-competition-create-status]')||actionNotice:actionNotice;
  const report=(message,warning=false)=>{feedback.textContent=message;feedback.className=warning?'sx-warn':'sx-caption';};
  if(warOnly&&!fsWarCompetitionMutationAllowed(body,competitionIds)){report('Only ranked-war competitions can be managed here.',true);return;}
  busy=true;control.disabled=true;report(body?.type==='create'?'Creating competition on the faction server...':'Saving competition changes...');
  try{
   const r=await v3('competitions','PUT',auth,body);
   if(!fresh())return;
   if(!r?.competition&&!r?.saved&&!r?.payment)throw Error('Save not confirmed');
   report(body?.type==='create'?'Competition created. Refreshing the active leaderboard...':'Competition changes saved.');
   prefs.tab='overview';
   if(warOnly)options.onSaved?.();else void selectFeature('competitions',true);
  }catch(e){if(!fresh())return;report(e.message||'Could not save competition',true);}
  finally{busy=false;if(control.isConnected)control.disabled=false;}
 }
 // Manual requests recalculate only existing captured attack evidence; no
 // direct Torn API calls, invented winners, or modifications to prize records.
 async function requestWarLeaderboard(post,control){
  if(!fresh()||!warOnly||!canManage||!current||current.status!=='active'||busy)return;
  const requested=current.id;
  const active=()=>fresh()&&host.isConnected&&current?.id===requested&&current.status==='active';
  if(!active())return;
  busy=true;control.disabled=true;fsPaintStatusNotice(actionNotice,post?'Requesting a fresh leaderboard and Discord post...':'Recalculating from captured war attacks...','sx-caption');
  let outcome='';
  try{
   const response=await v3('competitions','PUT',auth,{type:'refresh_leaderboard',id:current.id,post});
   if(!active())return;
   const result=response?.leaderboardRefresh;
   if(!result)throw Error('Leaderboard refresh was not confirmed');
   if(result.status==='no-evidence'){fsPaintStatusNotice(actionNotice,'No captured war-attack standings yet. Check evidence collection.','sx-warn');return;}
   if(result.status!=='ok'||result.competitionId!==requested)throw Error('The active war competition changed. Refresh the page.');
   if(post)outcome=result.queued?'Discord leaderboard post queued.':result.postCooldownSeconds?'Already requested. Next Discord post in '+result.postCooldownSeconds+' seconds.':'Discord post could not be queued.';
   // The acknowledgement contains only announcement places. Read the complete
   // authorised board once and never retry a write when that read fails.
   const {data:latest,me:access}=await loadFeatureRead('competitions',auth);
   if(!active())return;
   const previous=competitionStandingsFor(data,requested,me.id),board=competitionStandingsFor(latest,requested,me.id);
   if(access?.id!==me.id||accessSignature(access)!==accessSignature(me)||latest?.manage!==true||
     !latest.competitions?.some(c=>c.id===requested&&c.status==='active'&&c.metric===current.metric)||
     !Array.isArray(board?.rankings)||!Number.isFinite(board.asOf)||!Number.isFinite(result.asOf)||
     board.asOf<result.asOf||board.asOf<previous?.asOf)throw Error('Complete standings could not be verified.');
   data.standingsByCompetition??={};data.standingsByCompetition[requested]=board;standings=board;
   const note=result.sourceIssue?'Recalculation unconfirmed. Showing the last verified scores.':result.refreshed?'Recalculated from captured evidence.':'Recent snapshot reused (2-minute cooldown).';
   fsPaintStatusNotice(actionNotice,(outcome||'Leaderboard loaded.')+' Snapshot '+stamp(board.asOf)+'. '+note+' Torn collection may lag.',result.sourceIssue||post&&!result.queued?'sx-warn':'sx-good');
   if(prefs.tab==='overview')show('overview');
  }catch(e){if(active())fsPaintStatusNotice(actionNotice,outcome?outcome+' Full standings unavailable. Refresh the view to check scores.':e.message||'Leaderboard request failed','sx-warn');}
  finally{busy=false;if(control.isConnected)control.disabled=false;}
 }
 const nav=fsSubnav(host,'Competition sections','sx-tabs fs-period'),body=make('div',null,host,'fs-workspace-surface');
 const seasonalVisible=!warOnly&&fsSeasonalContext().phase!=='off-season'&&!warWorkspaceActive();
 const tabs=[['overview','Overview',drawOverview],...(seasonalVisible?[['christmas','Christmas',drawChristmas]]:[]),...(canManage?[['create','Create',drawCreate],['queue','Queue',drawQueue],['prizes','Prizes',drawPrizes],['delivery','Discord',drawDelivery]]:[]),['history','History',drawHistory]];
 function show(key){if(!fresh())return;const tab=tabs.find(t=>t[0]===key)||tabs[0];prefs.tab=tab[0];prefs.id=current?.id??null;body.replaceChildren();syncPicker(tab[0]);tab[2](body);}
 function navigateCompetition(key){if(!fresh()||prefs.tab===key||!tabs.some(t=>t[0]===key))return;if(!warOnly&&fsUiRoute?.key==='competitions')fsUiRecord({key:'competitions',tab:key,id:key==='history'?prefs.archiveId??null:current?.id??null},false);show(key);}
 const syncPicker=fsUiWorkspacePicker(nav,'More competition views',[['overview','Overview'],['history','History']],[['Seasonal',tabs.filter(t=>t[0]==='christmas').map(t=>t.slice(0,2))],['Management',tabs.filter(t=>['create','queue','prizes','delivery'].includes(t[0])).map(t=>t.slice(0,2))]],navigateCompetition);
 function competitionSyncReminderButton(parent,competition,entry,feedbackParent=parent){
  if(!canManage||!competition.awaitingResults||competition.metric!=='gym_energy'||entry.reason!=='awaiting-logs')return;
  const status=fsStatusNotice(feedbackParent,'');
  const send=button('Send reminder',parent,async()=>{
   if(!fresh()||busy||!send.isConnected)return;
   send.disabled=true;status.textContent='Sending Discord reminder...';
   try{
    const r=await v3('competitions','PUT',auth,{type:'send_sync_reminder',id:competition.id,player:entry.id});
    if(!fresh()||!status.isConnected)return;
    const result=r?.reminder,notes={'sent':'Discord reminder sent.','not-linked':'Player has not linked Discord in FactionStaxx.','notifications-paused':'Member has paused private notifications or is within quiet hours.','identity-unverified':'Player\u2019s Discord identity could not be reverified.','dm-unavailable':'Discord could not deliver the private message.','rate-limited':'Discord rate limit reached. Try again later.','delivery-unconfirmed':'Delivery could not be confirmed.','not-pending':'Player or competition no longer awaiting verification.','not-due':'No current missing-log evidence. Refresh report.','roster-unavailable':'Faction roster is not current. Try again after refresh.','not-member':'Player is no longer in the faction.','changed-or-cooldown':'Evidence changed or another reminder was requested.','disabled':'Competition reminders are disabled.','configuration':'Discord reminder service unavailable.'};
    status.textContent=result?.status==='cooldown'?'Reminder cooldown: '+Math.max(1,Math.ceil((result.retryAfterSeconds||0)/60))+' min remaining.':notes[result?.status]||'Reminder not confirmed.';
    status.className=result?.status==='sent'?'sx-good':'sx-caption';
   }catch(e){if(fresh()&&status.isConnected)status.textContent=e.message||'Reminder failed.';}
   finally{if(send.isConnected)send.disabled=false;}
  });
  send.style.cssText='flex:0 0 auto;white-space:nowrap';send.setAttribute('aria-label','Send Discord sync reminder to '+entry.name);
 }
 function completionCard(parent,competition){
  if(!canManage)return;
  const host=fsSurfaceCard(parent);
  const controls=fsActionGroup(host);
  const result=make('div',null,host);
  const notice=fsStatusNotice(host,'');
  const refresh=button('View completion report',controls,()=>void loadReport(false));
  const retry=competition.awaitingResults?button('Retry verification',controls,()=>void loadReport(true),'sx-primary'):null;
  const playerRetries=[];
  async function loadReport(recover){
   if(!fresh()||!canManage||busy)return;
   busy=true;refresh.disabled=true;if(retry)retry.disabled=true;for(const b of playerRetries)b.disabled=true;playerRetries.length=0;result.replaceChildren();fsPaintStatusNotice(notice,recover?'Recovering missing evidence and recalculating...':'Checking final evidence...','sx-caption');
   try{
    const response=recover?await v3('competitions','PUT',auth,{type:'retry_verification',id:competition.id}):await v3('competitions','PUT',auth,{type:'completion_report',id:competition.id});
    if(!fresh()||!host.isConnected)return;
    const report=response?.completion;
    if(!report||report.id!==competition.id||!['ready','finished','awaiting-verification'].includes(report.status)||!Array.isArray(report.results))throw Error('Invalid completion response');
    const final=report.status==='finished',ready=report.status==='ready';
    const attempt=response?.verificationRetry;
    const recoveryNotes={covered:'A missing combat interval was verified.',incomplete:'The combat interval still has incomplete evidence.',concurrent:'Another collection is already running.','caught-up-or-retry':'No new interval is due yet; the collector will retry.','request-failed':'Combat log recovery failed; retry after cooldown.',unavailable:'Combat collector unavailable.',disabled:'Combat collection is disabled.','member-sync-required':'Gym-log recovery requires each affected member to sync their own logs.'};
    notice.textContent='Checked '+stamp(report.asOf)+(attempt?.status==='cooldown'?' / Retry already requested recently.':attempt?.status==='settlement-disabled'?' / Automatic finalisation is disabled.':attempt?.collection?' / '+(recoveryNotes[attempt.collection]||'Evidence checked.'):'');
    if(final&&retry){retry.hidden=true;}
    make('h3',final?'Final results':ready?'Verified settlement preview':'Awaiting final verification',result);
    if(report.practice===true)make('p','Practice result only \u2014 no payouts or career credit.',result,'sx-caption');
    const grid=make('div',null,result,'sx-grid');
    if(report.practice===true){}else if(report.itemPrizes?.length){competitionPrizeBreakdown(result,{prizes:[],itemPrizes:report.itemPrizes});if(report.unallocatedItems?.length)make('p','Unallocated items: '+competitionItemText(report.unallocatedItems),result,'sx-caption');}else{
    featureCard(grid,'Prize pool',competitionMoney(report.prizePool));
    featureCard(grid,final?'Allocated':'Proposed allocation',competitionMoney(report.allocated));
    featureCard(grid,'Unallocated',competitionMoney(report.unallocated));
    }
    if(final){
     if(!report.practice&&!report.itemPrizes?.length){featureCard(grid,'Outstanding',competitionMoney(report.outstanding));
     featureCard(grid,'Recorded paid (visible)',competitionMoney(report.visiblePaid));
     }
     if(report.erasedOutstandingCount>0)make('p','Outstanding includes '+fmt(report.erasedOutstandingCount)+' obligation(s) with erased history. Their identities are not shown here.',result,'sx-caption');
     make('p',report.practice===true?'Finalized '+stamp(report.finalizedAt)+'. Practice complete - nothing to transfer or mark as paid.':'Finalized '+stamp(report.finalizedAt)+'. Transfer prizes in Torn before marking them paid under Prizes.',result,'sx-caption');
    }else{
     featureCard(grid,'Verified scores',fmt(report.ranked)+' / '+fmt(report.eligible));
     make('p',report.cutoffRosterVerified?'Finish roster verified.':'Finish roster not verified.',result,report.cutoffRosterVerified?'sx-caption':'sx-warn');
     make('p',ready?'Preview only. No payment obligations exist until the server finalizes the competition.':'No prize allocations until all remaining scores and the finish roster are verified.',result,ready?'sx-caption':'sx-warn');
     const diagnostics=report.diagnostics;
     const waiting=Array.isArray(diagnostics?.members)?diagnostics.members:[];
     if(diagnostics&&Array.isArray(diagnostics.blockers)){
      const labels={'cutoff-roster-unverified':'Finish roster evidence is missing. Retry verification to recover matching saved roster observations.','phase-gap':'A gap in the verified competition phase prevents settlement.','war-end-unverified':'The exact war finish has not been verified.','no-eligible-members':'No eligible participants have a scoring window.','member-evidence-incomplete':waiting.length+' member(s) still require complete scoring evidence.'};
      const panel=fsSurfaceCard(result);make('h4','What is blocking completion?',panel);
      if(Number.isFinite(diagnostics.percent))make('strong',fmt(diagnostics.verified)+' of '+fmt(diagnostics.eligible)+' members verified ('+diagnostics.percent.toFixed(1)+'%)',panel);
      for(const reason of diagnostics.blockers)make('p',labels[reason]||'Additional server verification required.',panel,'sx-warn');
      if(!diagnostics.blockers.length)make('p','All evidence checks passed. Awaiting server finalisation.',panel,'sx-good');
     }
     const pending=new Map((report.capturedPending||[]).map(e=>[e.id,e.score]));
     if(report.phaseGap||report.closeReason==='war-ended-unverified')make('p','War timing evidence is incomplete. The server must verify the scoring cutoff.',result,'sx-warn');
     for(const entry of report.unranked||[]){
      const row=fsSurfaceCard(result),line=make('div',null,row,'sx-row');fsUiMemberLink(line,entry.id,entry.name,fresh);make('span',pending.has(entry.id)?scoreName(pending.get(entry.id))+' captured': 'No verified score',line,'sx-caption');
      const v=entry.verification;
      if(entry.reason==='baseline-unavailable')make('p','Required training baseline unavailable.',row,'sx-warn');
      else if(v&&Number.isFinite(v.requiredMs)&&v.requiredMs>0&&Number.isFinite(v.verifiedMs)){
       const pct=Math.min(100,Math.floor(v.verifiedMs/v.requiredMs*100));
       make('p',(fsWarCompetitionMetric(competition.metric)?'Combat':'Gym')+' log coverage: '+pct+'% verified',row,'sx-caption');
       fsVisualTrack(row,v.verifiedMs,v.requiredMs,pct===100?'#4ade80':'#fbbf24');
       const missingMs=Math.max(0,v.requiredMs-v.verifiedMs);
       if(missingMs>0){const seconds=Math.ceil(missingMs/1000);make('p','Missing verified coverage: '+Math.floor(seconds/3600)+'h '+Math.floor(seconds%3600/60)+'m '+seconds%60+'s.',row,'sx-warn');}
       if(v.missingRecords>0)make('p',fmt(v.missingRecords)+' captured record(s) have incomplete scoring details.',row,'sx-warn');
       if(!fsWarCompetitionMetric(competition.metric)&&v.verifiedMs<v.requiredMs)make('p','Member action: sync personal gym logs.',row,'sx-caption');
      }else make('p','Awaiting complete scoring evidence.',row,'sx-caption');
      if(fsCanRetryRankedEvidence(competition,report,entry)){
       const retryPlayer=button('Retry shared logs',line,()=>void loadReport(true));line.style.flexWrap='wrap';retryPlayer.style.cssText='flex:0 0 auto;white-space:nowrap';retryPlayer.title='Retry the shared faction combat evidence for all players';retryPlayer.setAttribute('aria-label','Retry shared combat evidence for all players');playerRetries.push(retryPlayer);
      }else competitionSyncReminderButton(line,competition,entry,row);
     }
     if(competition.metric==='gym_energy')make('p','Individual Discord reminders share a 30-minute cooldown per player.',result,'sx-caption');
     if(fsWarCompetitionMetric(competition.metric)&&report.unranked?.length)make('p','Combat coverage is shared across all players. Retry shared logs recovers faction evidence; no member Discord reminder is needed.',result,'sx-caption');
     if(retry)make('p','Retry is shared across leadership (2-minute cooldown). It cannot bypass verification or award unverified prizes.',result,'sx-caption');
    }
    for(const entry of report.results){
     const row=make('div',null,result,'sx-row'),left=make('div',null,row);
     fsUiMemberLink(left,entry.id,entry.name,fresh,'#'+entry.rank+' '+entry.name);
     make('p','Score '+scoreName(entry.score),left,'sx-caption');
     make('span',report.practice===true?(fsPracticeMockPrizes[entry.rank-1]?'SIMULATED '+competitionMoney(fsPracticeMockPrizes[entry.rank-1]):'No mock prize')+' - not payable':entry.items?.length?competitionItemText(entry.items)+(final?(entry.itemPaidAt!=null?' sent':' due'):''):competitionMoney(entry.prize)+(final&&entry.prize>0?(entry.paidAt!=null?' paid':' due'):''),row);
    }
    refresh.textContent='Refresh completion report';
   }catch(e){if(fresh()&&host.isConnected){fsPaintStatusNotice(notice,e.message||'Completion report unavailable','sx-warn');}}
   finally{busy=false;if(refresh.isConnected)refresh.disabled=false;if(retry?.isConnected)retry.disabled=false;}
  }
  if(competition.awaitingResults)void loadReport(false);
 }
 function drawOverview(out){
  if(warOnly&&canManage&&current?.status==='active'){
   const controls=fsActionGroup(out);
   button('Refresh leaderboard',controls,()=>void requestWarLeaderboard(false,controls.querySelector('button')),'sx-primary');
   make('p','Recalculates verified scores from collected attack logs. Shared 2-minute cooldown; no Torn API calls.',out,'sx-caption');
  }
  if(pendingHistory.length)button('Results pending ('+pendingHistory.length+')',out,()=>navigateCompetition('history'));
  const visibleLanes=openLanes.filter(c=>!c.awaitingResults||c.id===current?.id);
  if(visibleLanes.length>1){
   const laneTabs=fsActionGroup(out);laneTabs.setAttribute('aria-label','Select competition');
   for(const c of visibleLanes){
    const b=button((fsWarCompetitionMetric(c.metric)?'Ranked war':'Training')+(c.awaitingResults?' \u00b7 Results pending':c.status==='paused'?' \u00b7 Paused':''),laneTabs,()=>{if(!fresh())return;if(!warOnly&&fsUiRoute?.key==='competitions')fsUiRecord({key:'competitions',tab:'overview',id:c.id},false);current=c;prefs.id=c.id;standings=competitionStandingsFor(data,c.id,me.id);show('overview')});
    fsSetPressed(b,c.id===current?.id);
   }
  }
  if(!current){emptyState(out,warOnly?'No active war competition':'No active competition',queue.length?'Next scheduled: '+queue[0].title+' / '+stamp(queue[0].startAt):warOnly?'No ranked-war competition has been started.':'The Inner Circle has not scheduled a competition.');if(canManage)button(warOnly?'Create war competition':'Create competition',out,()=>navigateCompetition('create'),'sx-primary');}
  else{
   const card=make('section',null,out,'sx-action fs-competition-feature');make('span',competitionLaneName(current),card,'sx-caption');make('h3',current.title,card,'fs-competition-title');
   fsCompetitionChallenge(card,competitionChallengeName(current.metric),modeName(current.mode,current.metric));
   fsCompetitionTiming(card,current);
   if(current.pauseReason)make('p',current.pauseReason==='ranked-war'?'Ranked war matched. Training scoring is paused.':'Waiting for verified faction phase.',card,'sx-warn');
   if(current.awaitingResults)make('p',current.practice?'Scoring has ended. Waiting for verified logs before recording the practice result.':'Scoring has ended. Verified evidence is required before prizes are allocated.',card,'sx-warn');
   if(canManage&&current.awaitingResults&&current.cutoffRosterVerified===false)make('p','Finish roster requires review.',card,'sx-warn');
   if(canManage&&current.awaitingResults)completionCard(out,current);
   const grid=make('div',null,out,'sx-grid fs-comp-personal-summary');grid.setAttribute('role','group');grid.setAttribute('aria-label','Your competition standings and evidence');
   competitionPrizeBreakdown(card,current);
   const entryStatus=standings?.enrollment?.status;
   const entryBlocked=['excluded','not-enrolled'].includes(entryStatus);
   const pendingMine=(standings?.capturedPending||[]).find(e=>e.id===me.id);
   const capturedGym=competitionCapturedGymEnergy(current,standings),capturedMine=capturedGym.find(e=>e.id===me.id);
   featureCard(grid,current.awaitingResults?'Your current rank':'Your rank',entryStatus==='excluded'?'Excluded':entryStatus==='not-enrolled'?'Not enrolled':standings?.mine?.rank?'#'+standings.mine.rank:pendingMine?'Verification pending':'Unranked');
   const partial=new Set(standings?.provisionalIds||[]);
   featureCard(grid,pendingMine&&!entryBlocked?'Captured progress':'Your score',entryBlocked?'Not eligible':pendingMine?scoreName(pendingMine.score)+' (verification pending)':scoreName(standings?.mine?.score)+(partial.has(me.id)?' (provisional)':''));
   if(entryBlocked)make('p',entryStatus==='excluded'?'Your entry was excluded on '+(standings.enrollment.excludedAt?stamp(standings.enrollment.excludedAt):'an earlier update')+'. Syncing logs does not restore an excluded entry. Contact leadership before restarting the practice competition.':'No competition entry is recorded for you. Leadership must check enrollment and pilot eligibility.',out,'sx-warn');
   if(capturedMine&&!entryBlocked)featureCard(grid,'Captured gym energy',fmt(capturedMine.energy)+' E');
   featureCard(grid,'Awaiting evidence',String(standings?.unrankedCount??'--'));
   featureCard(grid,'Ranked members',Array.isArray(standings?.rankings)?fmt(standings.rankings.length):'Unknown');
   if(Array.isArray(standings?.rankings)&&Number.isSafeInteger(standings.unrankedCount)&&standings.unrankedCount>=0){
    const ranked=standings.rankings.length,awaiting=standings.unrankedCount;
    const evidence=fsVisualBars(out,'Reported standings coverage',[['Ranked',ranked,'#a78bfa'],['Awaiting evidence',awaiting,'#fbbf24']],fmt,ranked+awaiting);
    make('small','Reported entries only. Ranked scores may still be provisional.',evidence,'sx-caption');
   }
   if(partial.has(me.id))make('p','Your score may change as more logs arrive. Final prizes require complete evidence.',out,'sx-caption');
   if(standings?.mine?.reason)make('p',standings.mine.reason==='baseline-unavailable'?'Your locked pre-competition baseline is unavailable. Captured gym energy is not an adjusted score.':fsWarCompetitionMetric(current.metric)?'Your ranked attack coverage is awaiting verification.':'Your gym activity is awaiting verification.',out,'sx-caption');
   if(current.metric==='gym_energy'&&!entryBlocked&&(!standings?.mine?.rank||partial.has(me.id)||
      (verified?.gymStandingsPending===true&&gymConsentFor(me.id)))){
    const diag=fsSurfaceCard(out,'section'),health=verified?.gymSyncHealth,sharing=gymConsentFor(me.id);
    make('strong','Gym score synchronisation',diag);
    if(sharing&&verified?.gymStandingsPending===true)make('p','Score refresh unconfirmed. Check the last leaderboard update and retry after the sync cooldown.',diag,'sx-warn');
    const descriptions={disabled:'Server gym collection is disabled.',permission_disabled:'Your faction role does not permit gym-log collection.',not_attempted:'No gym-log sync has been recorded.',key_restricted:'Your Torn API key cannot read the required gym logs.',selection_denied:'Torn denied access to gym logs.',rate_limited:'Torn API rate limit reached; retry after cooldown.',timeout:'The last Torn request timed out.',request_failed:'The last gym-log request failed.',captured:'Gym logs captured. Scores still require an eligible baseline and verified scoring evidence.',history_pending:'Recent gym logs captured; older pages are still being checked.',pagination_blocked:'Torn log pagination blocked complete coverage.',partial:'Some logs or history are incomplete.'};
    make('p',!sharing?'Gym-log sharing is off. It is separate from general activity sharing.':descriptions[health?.status]||'Gym sync status not yet available from the server.',diag,'sx-caption');
    if(Number.isFinite(health?.at))make('small','Last sync attempt: '+stamp(health.at)+(health.unparsed?' \u00b7 '+health.unparsed+' unparsed records':''),diag,'sx-caption');
    const sync=button(sharing?'Sync my gym logs':'Enable gym-log sharing',diag,async()=>{
     if(!fresh()||connecting)return;sync.disabled=true;
     try{
      if(!sharing){await toggleGymConsent();}else{if(fsTornCooldownUntil()>Date.now()){make('p','Torn API cooldown is active.',diag,'sx-warn');return;}if(Date.now()-lastSessionAttempt<120000){make('p','A sync was requested recently. Try again after two minutes.',diag,'sx-caption');return;}await connect(true);}
      if(sync.isConnected&&fresh()&&identity?.id===me.id&&activeFeature==='competitions')void selectFeature('competitions',true);
     }finally{if(sync.isConnected)sync.disabled=false;}
    },'sx-primary');
    sync.disabled=sharing&&(verified?.collectionEnabled===false||!verified?.permissions?.includes('stats_sync')||!verified?.permissions?.includes('personal'));
   }
   make('h3','Leaderboard',out);
   if(capturedGym.length){const pending=fsSurfaceCard(out,'section');make('strong','Captured gym energy',pending);make('p','Recorded training only. Not an adjusted score or prize ranking.',pending,'sx-caption');for(const e of capturedGym){const line=fsHeadingRow(pending,e.name);make('span',fmt(e.energy)+' E',line);if(e.reason==='baseline-unavailable')make('small','Baseline unavailable',pending,'sx-caption');}}
   if(current.awaitingResults&&standings?.capturedPending?.length){const pending=fsSurfaceCard(out,'section');make('strong','Captured scores \u2014 verification pending',pending);make('p','Not final rankings or prize allocations.',pending,'sx-caption');for(const e of standings.capturedPending){const line=fsHeadingRow(pending,e.name);make('span',scoreName(e.score),line);}}
   if(!standings)emptyState(out,'Leaderboard unavailable','Refresh to try again.');
   else if(!standings.rankings.length){if(!standings.capturedPending?.length&&!capturedGym.length)emptyState(out,'Awaiting verified evidence',competitionLaneName(current)==='Ranked-war competition'?'Scores will appear when ranked-war combat evidence is collected. Missing evidence does not count as zero.':'Captured energy will appear after member gym log synchronisation. Missing logs do not count as zero.');}
   else{
    if(current.awaitingResults)make('p','Verified scores only - positions may change as more logs arrive.',out,'sx-warn');
    make('p','Updated '+stamp(standings.asOf),out,'sx-caption');
    const changes=new Map((standings.dailyTop10||[]).map(r=>[r.id,r.change]));
    const max=Math.max(0,...standings.rankings.filter(r=>Number.isFinite(r.score)&&r.score>=0).map(r=>r.score));
    const tools=make('div',null,out,'fs-comp-rank-tools'),search=fsInputControl(tools,'search');search.placeholder='Find member';search.setAttribute('aria-label','Search competition leaderboard');
    const mine=button('My position',tools,()=>{if(!fresh())return;search.value='';drawRanks();const target=list.querySelector('[data-mine=true]');if(target){target.scrollIntoView({block:'nearest'});target.focus({preventScroll:true});}});mine.disabled=!standings.rankings.some(r=>r.id===me.id);
    const count=fsStatusNotice(out,null,'sx-caption fs-comp-rank-count');const list=make('div',null,out,'fs-comp-rank-list');list.setAttribute('role','group');list.setAttribute('aria-label','Competition standings');
    function drawRanks(){list.replaceChildren();const q=search.value.trim().toLowerCase(),rows=standings.rankings.filter(r=>!q||String(r.name).toLowerCase().includes(q)||String(r.rank)===q);count.textContent=rows.length+' of '+standings.rankings.length+' ranked members';
     for(const row of rows){const card=make('div',null,list,'fs-visual-rank');card.dataset.mine=String(row.id===me.id);card.dataset.place=String(row.rank);card.tabIndex=-1;const line=make('div',null,card,'fs-visual-line'),identity=make('span',null,line,'fs-rank-name');const place=make('span','#'+row.rank,identity,'fs-rank-number fs-comp-place');place.dataset.place=String(row.rank);fsUiMemberLink(identity,row.id,row.name,fresh,row.name+(row.id===me.id?' (you)':''));
      make('strong',scoreName(row.score),line,'sx-accent');fsVisualTrack(line,row.score,max,row.rank===1?'#4ade80':row.id===me.id?'#38bdf8':'#64748b');
      const change=changes.get(row.id),note=[partial.has(row.id)?'Partial evidence':'',Number.isFinite(change)&&change!==0?(change>0?'Up '+change:'Down '+Math.abs(change))+' places':''].filter(Boolean).join(' / ');if(note)make('small',note,card,'sx-caption');}
     if(!rows.length)make('p','No matching ranked members',list,'sx-caption');
    }search.oninput=()=>{if(fresh())drawRanks()};drawRanks();
   }
   if(canManage){
    const unranked=standings?.unranked||[];
    const d=make('details',null,out,'sx-card');make('summary','Competition review ('+unranked.length+' awaiting evidence)',d);
    if(current.awaitingResults&&!current.reviewAvailable)make('p','Allow 48 hours after scoring closes for missing logs to recover.',d,'sx-caption');
    if(current.awaitingResults&&!current.cutoffRosterVerified)make('p','Finish roster evidence is pending. Use Retry verification in the completion report before considering cancellation.',d,'sx-warn');
    make('p','No manual scores. Review actions require an audit reason and cannot be undone here.',d,'sx-caption');
    const label=make('label','Review reason (10-300 characters)',d,'sx-field'),reason=make('textarea',null,label);reason.rows=3;reason.maxLength=300;reason.style.cssText='width:100%;background:var(--sx-card);color:inherit;padding:8px;border:1px solid var(--sx-border);border-radius:8px';
    const sendReview=(type,control,player)=>{
     if(!fresh()||busy)return;
     const why=reason.value.trim();
     if(why.length<10||why.length>300||/[\x00-\x1f\x7f]/.test(why)){fsPaintStatusNotice(actionNotice,'Enter a single-line review reason of 10-300 characters.','sx-warn');return;}
     const message=type==='cancel_open'?'Cancel this competition without awarding prizes?':'Exclude this unverified participant from the final ranking?';
     if(confirm(message))void save({type,id:current.id,expectedRevision:current.revision,reason:why,...(player?{player}:{})},control);
    };
    for(const r of unranked){
     const card=make('div',null,d,'sx-row'),info=make('div',null,card);make('strong',r.name,info);make('p',r.reason==='baseline-unavailable'?'Baseline unavailable':'Awaiting logs',info,'sx-caption');
     competitionSyncReminderButton(card,current,r,info);
     if(current.reviewAvailable&&current.cutoffRosterVerified&&standings?.rankings?.length){const b=button('Exclude',card,()=>sendReview('exclude_unverified',b,r.id));}
    }
    const cancel=button('Cancel competition without prizes',d,()=>sendReview('cancel_open',cancel));cancel.style.marginTop='8px';
   }
  }
  if(queue.length){make('h3','Upcoming',out);for(const c of queue.slice(0,3)){const row=fsHeadingRow(out,c.title);make('span',stamp(c.startAt),row,'sx-caption');competitionPrizeBreakdown(out,c);}}
 }
 function drawChristmas(out){
  if(!fresh()||!seasonalVisible||warWorkspaceActive())return;
  if(canManage)renderChristmasCompetitionPlanner(out,me,fresh,canManage);
  renderChristmasEnrolmentPreview(out,me,fresh,canManage);
 }
 function drawCreate(out){
  if(warOnly){const issue=fsWarCompetitionCreateIssue(data,verified?.war?.warId);if(issue){emptyState(out,'War competition not ready',issue);button('Recheck war verification',out,()=>options.onReload?.(),'sx-primary');return;}}
  if(!warOnly&&fsSeasonalContext().phase!=='off-season'&&!warWorkspaceActive())renderChristmasCompetitionPlanner(out,me,fresh,canManage);
  const card=fsSurfaceCard(out);const heading=make('h3',warOnly?'Create War Competition':'Schedule a competition',card);
  make('p',warOnly?'Only attacks in the current ranked war count. Gym and regular competitions are managed separately.':'Choose the challenge separately from how scores are calculated. Training challenges pause when ranked war is matched.',card,'sx-caption');
  const field=(label,type,value)=>{const l=make('label',label,card,'sx-field'),n=make('input',null,l);n.type=type;n.value=value;return n;};
  const kind=caseSelect(card,'Competition type',warOnly?[['practice','Practice - no cash prizes'],['regular','War competition with prizes']]:[['practice','Practice - no cash prizes'],['regular','Regular competition']],'practice');
  const title=field('Competition name','text','');title.maxLength=89;title.placeholder=warOnly?'Ranked War Challenge':'Weekly Training Challenge';
  if(warOnly)fsUiExplain(card,'Ranked war rules','Only verified ranked-war combat counts. Practice results do not count towards career totals.',['Discord announcements use the FactionStaxx bot, not gym competition webhooks.']);
  else fsUiExplain(card,'Practice competition rules','Practice uses the normal competition slot and does not count towards career totals.',['Uses actual member gym evidence.','May post labelled Discord announcements.']);
  const next=new Date(Math.ceil((Date.now()+60000)/3600000)*3600000).toISOString();
  const timingBox=make('section',null,card);timingBox.hidden=true;
  make('h4','When should the war competition run?',timingBox);
  const timingButtons=make('div',null,timingBox);timingButtons.style.cssText='display:grid;gap:8px';
  let timingPolicy='';
  const timingChoices=[['now-24h','Start now \u2014 24 hours','Ends after 24 hours, or sooner if the war ends.'],['now-war-end','Start now \u2014 until war ends','No fixed deadline. Ends at verified war completion.'],['scheduled','Custom schedule','Choose a future start and duration.']];
  const timingControls=timingChoices.map(([value,label,description])=>{const group=make('div',null,timingButtons);const b=button(label,group,()=>{timingPolicy=value;syncTiming();invalidatePreview();});b.style.cssText='width:100%;min-height:44px;font-weight:700';b.setAttribute('aria-pressed','false');make('p',description,group,'sx-caption');return {value,b};});
  const timingHint=make('p','',timingBox,'sx-caption');
  const date=field('Start date (TCT / UTC)','date',next.slice(0,10)),time=field('Start time (TCT / UTC)','time',next.slice(11,16));
  const duration=caseSelect(card,'Duration',[['1','Daily - 1 day'],['7','Weekly - 7 days'],['30','Monthly - 30 days'],['custom','Custom']], '7');
  const custom=field('Custom duration (days)','number','7');custom.min='1';custom.max='90';custom.parentElement.hidden=true;duration.onchange=()=>syncTiming();
  const rankedEnabled=data.launch?.ranked===true&&Number.isSafeInteger(data.rankedMatch?.warId);
  const metric=caseSelect(card,'Challenge',[...(warOnly?[]:[['gym_energy','Energy used at the gym']]),...(rankedEnabled?[['ranked_war','Successful ranked-war attacks'],['ranked_war_respect','Recorded ranked-war respect'],['ranked_war_energy','Ranked-war energy spent']]:[])],warOnly?'ranked_war':'gym_energy');
  const challengeHint=make('p','Counts energy actually spent on gym training from timestamped gym logs. Energy gained, attacking and refills do not count.',card,'sx-caption');
  const matchHint=make('p','',card,'sx-caption');matchHint.hidden=true;
  const mode=caseSelect(card,'Scoring method',warOnly?[['standard','Verified ranked-war activity']]:[['standard','Total energy trained (E)'],['handicap','Gym energy with automatic handicap'],['percentage','Percentage of expected gym energy'],['improvement','Improvement against gym baseline']], 'standard');
  const scoringHint=make('p','Adjusted modes require a verified 30-day baseline. Missing baselines remain unranked.',card,'sx-caption');
  const label=make('label','Prizes by finishing position (whole dollars, one per line)',card,'sx-field'),prizes=make('textarea',null,label);prizes.rows=4;prizes.placeholder='50000000\n30000000\n20000000';prizes.style.cssText='width:100%;background:var(--sx-card);color:inherit;padding:8px;border:1px solid var(--sx-border);border-radius:8px';
  const prizeType=caseSelect(card,'Prize type',data.itemPrizesEnabled===true?[['cash','Cash'],['items','Items']]:[['cash','Cash']],'cash');
  const itemLabel=make('label','Item prizes by finishing position (one line per place)',card,'sx-field'),itemInput=make('textarea',null,itemLabel);
  itemInput.rows=4;itemInput.placeholder='10 x Xanax\n1 x Drug Pack\n4 x Energy Drink';itemInput.style.cssText=prizes.style.cssText;
  const prizePreview=make('div',null,card);
  const syncPrizePreview=()=>{prizePreview.replaceChildren();const values=prizes.value.trim()?prizes.value.split(/[\n,]/).map(v=>v.trim()):[];if(kind.value==='practice'){competitionPrizeBreakdown(prizePreview,{practice:true,prizes:[]});return}if(prizeType.value==='items'){try{competitionPrizeBreakdown(prizePreview,{prizes:[],itemPrizes:parseCompetitionItemPrizes(itemInput.value)})}catch(e){make('p',e.message,prizePreview,'sx-warn')}return}if(values.length>20||values.some(v=>!/^\d+$/.test(v)||!Number.isSafeInteger(Number(v)))){make('p','Enter up to 20 whole-dollar amounts, one per position.',prizePreview,'sx-warn');return}competitionPrizeBreakdown(prizePreview,{prizes:values.map(Number)});};
  const isRanked=()=>metric.value!=='gym_energy';
  const syncKind=()=>{if(isRanked()&&!(data.launch?.rankedCoverage&&data.launch?.rankedSettlement))kind.value='practice';const practice=kind.value==='practice';const items=prizeType.value==='items';prizeType.disabled=practice;prizes.disabled=practice||items;label.hidden=practice||items;itemLabel.hidden=practice||!items;itemInput.disabled=practice||!items;title.maxLength=practice?89:100;syncPrizePreview();};
  prizes.addEventListener('input',syncPrizePreview);itemInput.addEventListener('input',syncPrizePreview);prizeType.addEventListener('change',syncKind);
  function syncTiming(){const enabled=isRanked()&&data.launch?.rankedImmediateTiming===true;const active=enabled&&data.rankedMatch?.phase==='war';timingBox.hidden=!enabled;heading.textContent=isRanked()?'Create War Competition':'Schedule a competition';for(const {value,b} of timingControls){b.disabled=value!=='scheduled'&&!active;fsSetPressed(b,timingPolicy===value);b.style.outline=timingPolicy===value?'2px solid #38bdf8':'';}timingHint.textContent=active?(timingPolicy?'Selected: '+timingChoices.find(x=>x[0]===timingPolicy)[1]:'Choose one timing option to continue.'):'Immediate starts require an active verified ranked war. Choose Custom schedule.';const show=!enabled||timingPolicy==='scheduled';for(const el of [date,time])el.parentElement.hidden=!show;const durationParent=duration.closest('label')||duration.parentElement;if(durationParent)durationParent.hidden=!show;custom.parentElement.hidden=!show||duration.value!=='custom';}
  const syncMetric=()=>{const ranked=isRanked();kind.disabled=ranked&&!(data.launch?.rankedCoverage&&data.launch?.rankedSettlement);mode.disabled=ranked;if(ranked){mode.value='standard';const earliest=Math.max(Date.now()+60000,data.rankedMatch.startAt);const chosen=Date.parse(date.value+'T'+time.value+':00Z');if(chosen<earliest){const iso=new Date(Math.ceil(earliest/60000)*60000).toISOString();date.value=iso.slice(0,10);time.value=iso.slice(11,16);}matchHint.textContent='Bound to '+(data.rankedMatch.opponentName||'opponent '+data.rankedMatch.opponentId)+' | war #'+data.rankedMatch.warId+' | Starts '+stamp(data.rankedMatch.startAt)+(kind.disabled?' | Practice only during verification':'');challengeHint.textContent=metric.value==='ranked_war'?'One point per successful attack against the matched opponent.':metric.value==='ranked_war_respect'?'Recorded respect earned from successful attacks, not official individual score.':'25 E per recognised ranked attack, including losses and stalemates.';scoringHint.textContent='Raw scoring only. Ends at the earlier of configured duration or war completion.';}else{challengeHint.textContent='Counts energy actually spent on gym training. Attacking and refills do not count.';scoringHint.textContent='Adjusted modes require a verified 30-day baseline.';}matchHint.hidden=!ranked;syncKind();syncTiming();};
  syncMetric();metric.addEventListener('change',syncMetric);kind.addEventListener('change',syncKind);
  let requestId=null,previewRevision=0;
  const notice=fsStatusNotice(card,'');
  const actions=fsActionGroup(card);
  const previewOutput=fsSurfaceCard(card);previewOutput.hidden=true;previewOutput.setAttribute('role','status');
  const draft=()=>{
   if(!requestId)requestId=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
   if(warOnly&&!fsWarCompetitionMetric(metric.value))throw Error('Only ranked-war competitions can be created in war mode.');
   return competitionCreateBody({id:requestId,title:title.value,date:date.value,time:time.value,duration:duration.value,customDays:custom.value,metric:metric.value,mode:mode.value,timingPolicy:isRanked()&&data.launch?.rankedImmediateTiming===true?timingPolicy:'scheduled',warId:isRanked()?data.rankedMatch.warId:null,practice:kind.value==='practice',prizes:kind.value==='practice'?'':(prizeType.value==='items'?'':prizes.value),itemText:kind.value==='regular'&&prizeType.value==='items'?itemInput.value:''});
  };
  function invalidatePreview(){previewRevision++;previewOutput.hidden=true;previewOutput.replaceChildren();notice.textContent='';}
  for(const control of [kind,title,date,time,duration,custom,metric,mode,prizes,prizeType,itemInput]){control.addEventListener('input',invalidatePreview);control.addEventListener('change',invalidatePreview);}
  const preview=button('Check readiness',actions,async()=>{
   if(!fresh()||!canManage||busy)return;
   let payload;try{payload=draft()}catch(e){fsPaintStatusNotice(notice,e.message,'sx-warn');return;}
   const revision=++previewRevision;busy=true;preview.disabled=true;create.disabled=true;previewOutput.hidden=true;
   fsPaintStatusNotice(notice,'Checking verified faction evidence...','sx-caption');
   try{
    const result=await v3('competitions','PUT',auth,{...payload,type:'preview'});
    if(!fresh()||revision!==previewRevision||!card.isConnected)return;
    const r=result?.readiness;
    if(!r||!Array.isArray(r.blockers)||!Array.isArray(r.warnings)||!r.prizes)throw Error('Invalid readiness response');
    notice.textContent='';previewOutput.replaceChildren();previewOutput.hidden=false;
    make('h3',r.blockers.length?'Not ready to start now':r.warnings.length?'Ready with warnings':'Current checks passed',previewOutput);
    if(payload.timingPolicy)make('p',(payload.timingPolicy==='now-24h'?'Start now \u2014 24 hours (or earlier war end)':'Start now \u2014 until war ends')+' | Only eligible attacks after confirmation count.',previewOutput);
    const grid=make('div',null,previewOutput,'sx-grid');
    const count=v=>Number.isInteger(v)&&v>=0?String(v):'Unknown';
    featureCard(grid,'Verified roster',count(r.rosterCount));
    featureCard(grid,r.ranked?'Combat coverage':'Recent gym evidence',r.ranked?'Verified after scoring':count(r.recentEvidenceCount)+' / '+count(r.rosterCount));
    featureCard(grid,'Baseline ready',r.baselineRequired?count(r.baselineReadyCount)+' / '+count(r.rosterCount):'Not required');
    featureCard(grid,'Current phase',r.phaseVerified?phaseName(r.phase):'Unknown');
    for(const code of r.blockers)make('p',code==='baseline-missing'?'No members have a usable baseline. This competition will remain scheduled; choose standard gym energy to start without a baseline.':competitionReadinessLabels[code]||'Readiness check unavailable',previewOutput,'sx-warn');
    for(const code of r.warnings)make('p',competitionReadinessLabels[code]||'Review required',previewOutput,'sx-caption');
    if(payload.practice){competitionPrizeBreakdown(previewOutput,{practice:true,prizes:[]});make('p','Actual prize funding and payments: $0.',previewOutput,'sx-caption');}else if(r.itemPrizes?.length)competitionPrizeBreakdown(previewOutput,{prizes:[],itemPrizes:r.itemPrizes});else make('p','Prize pool: '+competitionMoney(r.prizes.total)+' / '+count(r.prizes.positions)+' positions',previewOutput);
    if(r.prizes.twoWayFirstTie)make('p','Example: two tied first-place players receive '+competitionMoney(r.prizes.twoWayFirstTie.each)+' each; '+competitionMoney(r.prizes.twoWayFirstTie.unallocated)+' remains unallocated from the tied pool.',previewOutput,'sx-caption');
    make('p','Checked '+stamp(r.asOf)+'. '+(r.ranked?'Ranked contest is tied to the verified match; final coverage is checked separately.':'Recent evidence means verified gym coverage within 24 hours, not current consent or guaranteed eligibility. Baselines and roster are checked again at enrolment.')+' This preview does not allocate prizes.',previewOutput,'sx-caption');
   }catch(e){if(fresh()&&revision===previewRevision&&card.isConnected){fsPaintStatusNotice(notice,e.message||'Readiness check unavailable','sx-warn');}}
   finally{busy=false;if(preview.isConnected)preview.disabled=false;if(create.isConnected)create.disabled=false;}
  });
  const create=button('Review & confirm competition',actions,()=>{
   if(!fresh()||!canManage||busy)return;
   try{
    const payload=draft();
    const timing=payload.timingPolicy==='now-24h'?'Start now for 24 hours (ends earlier if the war ends)':payload.timingPolicy==='now-war-end'?'Start now until war ends':'Schedule for '+stamp(payload.startAt)+' / '+competitionDuration(payload.durationMs);
    const pool=payload.practice?'PRACTICE - SIMULATED $10,000,000 ($5m / $3m / $2m); actual prizes $0':payload.itemPrizes?.length?competitionItemText(payload.itemPrizes):competitionMoney(payload.prizes.reduce((a,b)=>a+b,0))+' in prizes';
    if(confirm(timing+'\n'+payload.title+'\n'+competitionChallengeName(payload.metric)+(payload.warId?' | War #'+payload.warId:'')+'\n'+pool+'\n'+(payload.timingPolicy?'Only qualifying attacks after confirmation count.\nStart competition?':'Schedule competition?')))void save(payload,create);
   }catch(e){fsPaintStatusNotice(notice,e.message,'sx-warn');}
  },'sx-primary');
  const createSaveStatus=make('p','',card,'sx-caption');createSaveStatus.dataset.competitionCreateStatus='1';createSaveStatus.setAttribute('role','status');
 }
 function drawQueue(out){
  make('h3','Scheduled competitions',out);
  if(!queue.length)emptyState(out,'Queue empty','Create a competition to schedule it.');
  for(const c of queue){const card=fsSurfaceCard(out);make('strong',c.title,card);make('p',stamp(c.startAt)+' / '+competitionDuration(c.durationMs)+' / '+competitionChallengeName(c.metric)+' / '+modeName(c.mode,c.metric),card,'sx-caption');competitionPrizeBreakdown(card,c);
   const b=button('Cancel scheduled competition',card,()=>{if(fresh()&&confirm('Cancel '+c.title+'?'))void save({type:'cancel',id:c.id,expectedRevision:c.revision},b);});}
 }
 function drawPrizes(out){
  make('h3','Outstanding prize payments',out);
  const pending=(Array.isArray(data.outstandingPrizes)?data.outstandingPrizes:[]).filter(p=>!warOnly||competitionIds.has(p.competition));
  featureCard(out,'Outstanding total (listed)',competitionMoney(pending.reduce((a,b)=>a+b.prize,0)));
  make('p','Send money in Torn separately. Mark paid only after confirming the transfer.',out,'sx-caption');
  if(!pending.length)emptyState(out,'No outstanding prizes','Verified prize obligations will appear here.');
  for(const p of pending){const card=fsSurfaceCard(out);make('strong',p.title+(p.rank===null?' / History erased':' / #'+p.rank),card);link('Player '+p.player,'profiles.php?XID='+p.player,card);make('p',competitionMoney(p.prize),card);
   const b=button('Mark paid',card,()=>{if(fresh()&&confirm('Confirm '+competitionMoney(p.prize)+' already paid to player '+p.player+'?'))void save({type:'mark_paid',id:p.competition,player:p.player},b);},'sx-primary');}
 }
 function drawDelivery(out){
  if(!canManage)return;
  if(warOnly){
   make('h3','Ranked-war Discord bot',out);
   make('p','Ranked-war announcements, leaderboards and final results use the FactionStaxx Discord bot. Gym competition webhooks remain separate.',out,'sx-caption');
   if(current?.status==='active'){
    const controls=fsActionGroup(out);
    const post=button('Refresh and post leaderboard',controls,()=>{if(fresh()&&confirm('Post the latest ranked-war leaderboard in the faction Discord channel?'))void requestWarLeaderboard(true,post);},'sx-primary');
    make('p','Posts a verified-evidence snapshot, not live Torn API scores. 2-minute shared cooldown; older manual posts are replaced.',out,'sx-caption');
   }
   const items=(Array.isArray(data.outstandingItems)?data.outstandingItems:[]).filter(p=>competitionIds.has(p.competition));
   if(items.length){make('h3','Outstanding war item prizes',out);for(const p of items){const card=fsSurfaceCard(out);make('strong',p.title,card);link('Player '+p.player,'profiles.php?XID='+p.player,card);make('p',competitionItemText(p.items),card);const b=button('Mark items sent',card,()=>{if(fresh()&&confirm('Confirm items sent to player '+p.player+'?'))void save({type:'mark_item_paid',id:p.competition,player:p.player},b);},'sx-primary');}}
   const issues=(Array.isArray(data.deliveryIssues)?data.deliveryIssues:[]).filter(i=>competitionIds.has(i.competition));
   make('h3','War competition delivery review',out);
   if(!issues.length)emptyState(out,'No unresolved bot deliveries','Uncertain sends are not retried automatically.');
   for(const issue of issues){const card=fsSurfaceCard(out);make('strong',issue.title,card);make('p',issue.eventKey+' / '+issue.state+' / '+stamp(issue.updatedAt),card,'sx-caption');const actions=fsActionGroup(card);for(const [decision,label,question] of [['retry','Retry','I checked Discord and confirmed this message was not posted. Retry?'],['skip','Skip','Close this delivery without sending another message?']]){const b=button(label,actions,()=>{if(fresh()&&confirm(question))void save({type:'resolve_delivery',id:issue.competition,eventKey:issue.eventKey,decision,confirmed:true,expectedUpdatedAt:issue.updatedAt},b);});}}
   return;
  }
  const launch=data.launch;
  const setup=fsSurfaceCard(out);make('h3','Competition launch controls',setup);
  if(!launch)make('p','Launch configuration is not reported by this Worker version.',setup,'sx-warn');
  else{
   for(const [key,label] of [['lifecycle','Automatic lifecycle'],['scoring','Verified scoring'],['collection','Gym evidence collection'],['settlement','Automatic settlement'],['discord','Discord announcements'],['destinationConfigured','Separate Discord destination']]){
    const row=fsHeadingRow(setup,label);
    fsStatusIndicator(row,launch[key]===true?(key==='destinationConfigured'?'Configured':'Enabled'):'Not enabled',launch[key]===true?'good':'warn');
   }
   if(!launch.destinationConfigured)make('p','Configure a dedicated competition webhook and channel in Cloudflare. The adoption report webhook is never used as a fallback.',setup,'sx-warn');
   make('p','Configuration status only: Discord verifies the actual destination before publishing. Settings are managed in Cloudflare; no credentials or channel IDs are displayed here.',setup,'sx-caption');
  }
  const itemPending=Array.isArray(data.outstandingItems)?data.outstandingItems:[];
  if(data.itemPrizesEnabled===true){make('h3','Outstanding item prizes',out);if(!itemPending.length)make('p','No outstanding item prizes.',out,'sx-caption');for(const p of itemPending){const card=fsSurfaceCard(out);make('strong',p.title+(p.rank===null?' / History erased':' / #'+p.rank),card);link('Player '+p.player,'profiles.php?XID='+p.player,card);make('p',competitionItemText(p.items),card);const b=button('Mark items sent',card,()=>{if(fresh()&&confirm('Confirm '+competitionItemText(p.items)+' already sent to player '+p.player+' in Torn?'))void save({type:'mark_item_paid',id:p.competition,player:p.player},b);},'sx-primary');}}
  make('h3','Discord delivery review',out);
  const issues=Array.isArray(data.deliveryIssues)?data.deliveryIssues:[];
  make('p','Check the configured Discord channel before retrying. An uncertain request may already have posted.',out,'sx-caption');
  if(!issues.length)emptyState(out,'No unresolved announcement deliveries','Rate limits are retried automatically; uncertain sends are not.');
  for(const issue of issues){
   const card=fsSurfaceCard(out);make('strong',issue.title,card);make('p',issue.eventKey+' / '+issue.state+' / '+stamp(issue.updatedAt),card,'sx-caption');
   const actions=fsActionGroup(card);
   for(const [decision,label,question] of [['retry','Retry','I checked Discord and confirmed this message was not posted. Retry?'],['skip','Skip','Close this delivery without sending another message?']]){
    const b=button(label,actions,()=>{if(fresh()&&confirm(question))void save({type:'resolve_delivery',id:issue.competition,eventKey:issue.eventKey,decision,confirmed:true,expectedUpdatedAt:issue.updatedAt},b);});
   }
  }
 }
 function drawHistory(out){
   function selectArchive(c){if(!fresh()||String(prefs.archiveId??'')===String(c.id))return;if(!warOnly&&fsUiRoute?.key==='competitions')fsUiRecord({key:'competitions',tab:'history',id:c.id},false);prefs.archiveId=c.id;}
   const search=fsInputControl(out,'search');search.placeholder='Search competition history';search.setAttribute('aria-label','Search competition history');search.value=prefs.historyQuery||'';const archive=make('div',null,out);out=archive;
   const apply=()=>{prefs.historyQuery=search.value;const q=search.value.trim().toLowerCase();for(const row of archive.querySelectorAll('[data-fs-archive-name]'))row.hidden=!!q&&!row.dataset.fsArchiveName.toLowerCase().includes(q);};search.oninput=apply;queueMicrotask(()=>{if(fresh()&&search.isConnected)apply()});
  if(pendingHistory.length){
   make('h3','Scoring complete \u2014 verification pending',out);
   for(const c of pendingHistory){
    const card=fsSurfaceCard(out,'section');card.dataset.fsArchiveName=c.title;make('strong',c.title,card);make('p',c.finishedAt?'Scoring closed '+stamp(c.finishedAt):'Scoring closed; exact finish unavailable',card,'sx-caption');
    if(c.closeReason==='war-ended-unverified')make('p','War ended; exact finish time is awaiting evidence.',card,'sx-warn');
    const snapshot=competitionStandingsFor(data,c.id,me.id),mine=snapshot?.capturedPending?.find(e=>e.id===me.id)||snapshot?.rankings?.find(e=>e.id===me.id);
    if(Number.isFinite(mine?.score))make('p','Your captured score: '+scoreName(mine.score),card,'sx-caption');
    make('p','Not final rankings or prize allocations.',card,'sx-caption');
    button('View captured scores'+(canManage?' / review':''),card,()=>{if(!fresh())return;if(!warOnly&&fsUiRoute?.key==='competitions')fsUiRecord({key:'competitions',tab:'overview',id:c.id},false);current=c;standings=snapshot;show('overview');});
   }
  }
  if(warOnly){
   make('h3','Completed war competitions',out);
   if(!finished.length&&!pendingHistory.length)emptyState(out,'No completed war competitions','Completed ranked-war competitions will be listed here.');
   for(const c of finished){const d=make('details',null,out,'sx-card');d.dataset.fsArchiveName=c.title;d.open=String(c.id)===String(prefs.archiveId);make('summary',c.title+' / '+(c.itemPrizes?.length?'Item prizes':competitionMoney(c.allocated)),d);d.addEventListener('toggle',()=>{if(fresh()&&d.open)selectArchive(c);});if(canManage)completionCard(d,c);}
   return;
  }
  make('h3','Your competition career',out);
  make('p','Practice results remain in history but are excluded from career totals.',out,'sx-caption');
  const grid=make('div',null,out,'sx-grid');
  for(const [label,value] of [['Entered',fmt(career.entered)],['Wins',fmt(career.wins)],['Podiums',fmt(career.podiums)],['Average rank',Number.isFinite(career.averageRank)?career.averageRank.toFixed(1):'--'],['Win rate',Number.isFinite(career.winRate)?career.winRate.toFixed(1)+'%':'--'],['Prize earnings',competitionMoney(career.earned)],['Paid',competitionMoney(career.paid)],['Outstanding',competitionMoney(career.outstanding)]])featureCard(grid,label,value);
  const valid=Number.isFinite(career.entered)&&career.entered>0&&Number.isFinite(career.wins)&&Number.isFinite(career.podiums)&&career.wins>=0&&career.wins<=career.podiums&&career.podiums<=career.entered;
  if(valid)fsVisualBars(out,'Career finishing positions',[['Wins',career.wins,'#4ade80'],['Other podiums',career.podiums-career.wins,'#38bdf8'],['Outside podium',career.entered-career.podiums,'#94a3b8']],fmt,career.entered);
  if(Number.isFinite(career.paid)&&Number.isFinite(career.outstanding)&&career.paid>=0&&career.outstanding>=0)fsVisualBars(out,'Cash prize payments',[['Paid',career.paid,'#4ade80'],['Outstanding',career.outstanding,'#fbbf24']],competitionMoney,career.paid+career.outstanding);
  const list=make('div',null,out,'fs-comp-rank-list');for(const r of data.history){const row=make('div',null,list,'sx-card fs-comp-history-row');row.dataset.fsArchiveName=r.title;const head=fsHeadingRow(row,r.title,'strong','fs-prize-heading');make('strong','#'+r.rank,head,'sx-accent');make('span',r.items?.length?competitionItemText(r.items)+(r.itemPaidAt?' sent':' due'):competitionMoney(r.prize)+(r.prize>0?(r.paidAt?' paid':' due'):''),row,'sx-caption');}
  if(!data.history.length)fsUiStatus(out,'empty','No ranked results yet','Completed verified results will appear here when available.');
  if(canManage&&finished.length){make('h3','Completed faction competitions',out);for(const c of finished){const d=make('details',null,out,'sx-card');d.dataset.fsArchiveName=c.title;d.open=String(c.id)===String(prefs.archiveId);make('summary',c.title+' / '+(c.itemPrizes?.length?'Item prizes':competitionMoney(c.allocated)),d);d.addEventListener('toggle',()=>{if(fresh()&&d.open)selectArchive(c);});completionCard(d,c);}}
 }
 show(prefs.tab);
 if(!warOnly&&competitionLeaderboardJump!==null){
  const wanted=competitionLeaderboardJump;competitionLeaderboardJump=null;
  const target=current?.id===wanted?host.querySelector('.fs-comp-rank-list')||host.querySelector('.fs-competition-feature'):null;
  if(target){target.setAttribute('tabindex','-1');target.scrollIntoView({block:'start'});}
 }
}
