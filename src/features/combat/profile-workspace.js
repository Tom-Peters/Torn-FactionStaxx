function renderProfileSections(output,data,me,player,daysRange,openCases,workspace=false){
   const sections=new Set(data.sections),perm=me.permissions,own=me.id===player,compact=innerCircleMember(me);
   output=make('div',null,output,'fs-profile-sections'+(compact?' fs-profile-compact':''));
   const views=workspace&&compact?fsIntelViews(output,data,me,player,daysRange,sections):null,base=output,prefs=views?fsUiMemberPrefs(player):null;
   if(views?.training)output=views.training;
   if(sections.has('stats')&&(own?perm.includes('personal'):perm.includes('stats_all'))){
    if(compact)compactProfileStats(output,data,daysRange,prefs);
    else{make('h3','Verified battle stats',output);showStats(output,data.stats);renderLoggedGains(output,data.gymGains);}
    if(views&&Number.isFinite(data.scouter?.bse))featureCard(output,'FFScouter estimate (not verified)','~'+fmt(data.scouter.bse));
    const growth=data.growth,comparison=make('details',null,output,compact?'fs-profile-fold':'sx-card');
    if(prefs)fsUiMemberFold(comparison,prefs,'snapshot');make('summary','Net snapshot comparison',comparison);
    if(Number.isFinite(growth?.gain)){const c=featureCard(comparison,'Observed '+daysRange+'d net change',(growth.gain>0?'+':'')+fmt(growth.gain));make('p',stamp(growth.firstAt)+' \u2192 '+stamp(growth.lastAt),c,'sx-caption')}
    else make('p','Not enough verified readings to compare stat changes.',comparison,'sx-caption');
   }
   output=views?.today||base;
   if(sections.has('objectives')&&(own?perm.includes('objectives'):perm.includes('review'))){
    make('h3','Today\u2019s objectives',output);const o=data.objectives||{};
    fsProfileFacts(output,[['Phase',phaseName(o.phase)],...(o.absent&&showAbsenceApprovals?[['Absence','Approved']]:[])]);
    if(o.phase==='war')make('p','Training targets paused for ranked war.',output,'sx-accent fs-profile-phase-notice');
    const activeFields=o.phase!=='war'&&Array.isArray(o.fields)?o.fields:[];const assessed=activeFields.filter(f=>Number.isFinite(f.target)&&f.target>0);
    if(assessed.length){const board=make('div',null,output,'fs-profile-objective-overview fs-visual-line');const met=assessed.filter(f=>f.met===true).length;make('span','Targets recorded met',board);make('strong',met+' / '+assessed.length,board);fsVisualTrack(board,met,assessed.length,'#4ade80');make('small','Unconfirmed targets are not necessarily missed.',board,'sx-caption');}
    for(const f of activeFields){
     const row=make('div',null,output,'fs-profile-objective fs-profile-objective-visual');row.dataset.met=String(!!f.met);const left=make('div',null,row);make('strong',String(f.label||f.key),left);make('div',f.met?'Met':f.known?'Observed':'Partial / unknown',left,'sx-caption');
     make('strong',fmt(f.actual)+' / '+fmt(f.target),row,f.met?'sx-good':'');
     if(Number.isFinite(f.target)&&f.target>0)fsVisualTrack(row,f.actual,f.target,f.met?'#4ade80':'#38bdf8');
    }
   }
   output=views?.activity||base;
   if(sections.has('activity')&&perm.includes('activity_all')){
    if(views?.activity){
     fsIntelActivityHeatmap(output,data,daysRange);
     const activityHost=output,auth=session?.token,epoch=featureEpoch;
     renderFFActivity(output,'player',player,data.name||'Player #'+player,()=>activityHost.isConnected&&fsUiValid()&&session.token===auth&&verified.id===me.id&&featureEpoch===epoch&&fsUiRoute?.key==='circle_member'&&fsUiRoute.id===player&&allowedFeature('circle_member')&&verified.permissions.includes('activity_all'));
    }
    make('h3','Faction contribution',output);
    const days=Array.isArray(data.activity)?data.activity.slice().sort((a,b)=>b.day-a.day):[];
    const nowDay=Math.floor(Date.now()/86400000)*86400,today=days.find(d=>d.day===nowDay),grid=make('div',null,output,compact?'fs-profile-activity-grid':'sx-grid');
    for(const [key,label] of [['gym','Today \u00b7 Gym E'],['hits','Today \u00b7 Hits'],['hitE','Today \u00b7 Attack E'],['xanax','Today \u00b7 Xanax']])featureCard(grid,label,fmt(today?.recorded?today[key]:null));
    fsProfileContributionChart(output,days,nowDay,daysRange);
    const pattern=trainingPattern(days,nowDay,daysRange);
    const coverage=trainingCoverage(days,nowDay,daysRange);
    output=views?.training||base;
    const summary=make('details',null,output,compact?'fs-profile-fold':'sx-card');
    summary.open=!compact;if(prefs)fsUiMemberFold(summary,prefs,'training',true);
    make('summary','Training \u00b7 '+pattern.trained+' of '+pattern.observed+' observed days'+(compact?' / '+pattern.streak+'d streak':''),summary);
    const trainingGrid=make('div',null,summary,'fs-profile-training');
    fsProfileFacts(trainingGrid,[['Training streak',pattern.streak+'d','sx-good'],['No increase observed',coverage.zeroRun+'d',coverage.zeroRun>=2?'sx-warn':''],['Unchanged days',fmt(coverage.zero)],['Insufficient evidence',coverage.unknown+' / '+coverage.completed],['Last recorded training',pattern.last?new Date(pattern.last*1000).toISOString().slice(0,10):'None in this period']]);
    const coverageLine=make('div',null,trainingGrid,'fs-visual-line');make('span','Completed days with evidence',coverageLine);make('strong',(coverage.completed-coverage.unknown)+' / '+coverage.completed,coverageLine);fsVisualTrack(coverageLine,coverage.completed-coverage.unknown,coverage.completed,'#38bdf8');
    fsProfileEvidenceNotes(summary,['Unchanged days count completed days with both gym counters unchanged; they do not prove inactivity.','Today is excluded from inactivity checks.','The confirmed streak counts consecutive TCT days; missing days interrupt confirmation.']);
    output=views?.activity||base;
    const history=compact?make('details',null,output,'fs-profile-fold'):output;
    if(prefs)fsUiMemberFold(history,prefs,'dailyHistory');if(compact)make('summary','Daily contribution history / '+daysRange+'d',history);else make('h4','Daily contribution history / '+daysRange+'d',history);
    const wrap=mobileTableWrap(history,'Recorded member contribution history');
    const table=make('table',null,wrap,'fs-wide-table');table.style.cssText='width:100%;border-collapse:collapse;white-space:nowrap;font-size:12px';
    table.classList.add('fs-profile-history-table');const tr=make('tr',null,make('thead',null,table));
    for(const h of ['TCT day','Gym E','Hits','War E','Friendly E','Xanax','Refills']){const th=make('th',h,tr);th.scope='col';th.style.padding='5px'}
    const historyBody=make('tbody',null,table);for(const d of days){
     const row=make('tr',null,historyBody);
     for(const value of [new Date(d.day*1000).toISOString().slice(5,10),...['gym','hits','warE','friendlyE','xanax','refills'].map(k=>fmt(d.recorded?d[k]:null))]){
      const td=make('td',value,row);td.style.cssText='padding:5px;border-top:1px solid #26374e';
     }
    }
    if(!days.length)make('p','No observed activity history in this range.',history,'sx-caption');
    make('p','Recorded contributions only. Totals may be incomplete; \u2014 means unavailable.',output,'sx-caption');
   }
   output=views?.cases||base;
   if(sections.has('cases')&&perm.includes('case_management')){
    const caseHost=compact?make('details',null,output,'fs-profile-fold'):output;
    if(prefs&&compact)fsUiMemberFold(caseHost,prefs,'cases',true);
    make(compact?'summary':'h3','Leadership cases \u00b7 latest 3 entries',caseHost);
    for(const e of Array.isArray(data.cases)?data.cases:[]){
     const c=make('article',null,caseHost,'sx-card fs-profile-case');
     const h=make('div',null,c,'fs-profile-case-head');make('strong',caseLabel(caseKinds,e.kind),h);make('span',caseLabel(caseStates,e.state),h,'fs-profile-case-state');
     fsProfileFacts(c,[['Revision','#'+e.revision],['Author','['+e.actor+']'],['Recorded',stamp(e.at)],...(Number.isFinite(e.due)?[['Follow-up',tctDate(e.due)]]:[])]);
     const note=make('div',null,c,'fs-profile-case-note');make('h4','Case note',note);make('p',String(e.note||''),note);
    }
    if(!data.cases?.length)make('p','No case records.',caseHost,'sx-caption');
    button('Open leadership cases',caseHost,openCases);
   }
   if(!sections.size)make('p','No authorised intelligence sections are available.',views?.overview||base,'sx-caption');
}
