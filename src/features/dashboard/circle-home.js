function renderCircleHome(parent,data,me,auth,live){
 parent=make('section',null,parent,'fs-home-dashboard fs-home-circle');
 const rosterAvailable=Array.isArray(data?.members),members=rosterAvailable?data.members:[],now=Date.now();
 const phase=make('div',null,parent,'sx-card fs-circle-phase'),phaseMain=make('div',null,phase);phase.style.setProperty('--fs-tile-accent',phaseColor(me.war?.phase));
 make('p','Current faction phase',phaseMain,'sx-caption');
 const status=make('strong',phaseName(me.war?.phase),phaseMain,'sx-number');status.style.color=phaseColor(me.war?.phase);
 make('div',phaseCountdown(me.war?.next)||'No scheduled change verified',phase,'sx-caption');
 if(fsWatchlistAllowed(me)&&fsWatchlistAllowed(verified)){
  const watch=fsDetailPanel(parent,'Faction watchlist','sx-card');fsDecorateDisclosure(watch,'shield');
  const workspace=make('div',null,watch);
  watch.ontoggle=()=>{workspace.replaceChildren();if(watch.open&&live())renderFactionWatchlist(workspace,auth,()=>live()&&watch.open)};
 }
 make('h3','Faction at a glance',parent,'fs-home-heading');
 const overview=make('div',null,parent,'fs-responsive-chart-pair fs-circle-home-overview');const grid=make('div',null,overview,'fs-overview-grid');
 const rows=circleEvidenceRows(members,now);
 const known=rows.filter(r=>r.stats.key!=='unknown');
 const fresh=circleEvidenceFilter(rows,'fresh'),aged=circleEvidenceFilter(rows,'aged'),missing=circleEvidenceFilter(rows,'unknown'),needsSync=circleEvidenceFilter(rows,'sync');
 const gym=members.filter(m=>Number.isFinite(m.gymGains?.total));
 const goMembers=activity=>{if(!live()||!allowedFeature('stats_all'))return;rosterActivityView=activity;void selectFeature('stats_all')};
 const count=n=>rosterAvailable?fmt(n):'--';
 const tile=(label,value,color,note,action)=>{const c=action?button(null,grid,()=>{if(live())action()},'fs-overview-tile'):make('div',null,grid,'fs-overview-tile');c.style.setProperty('--fs-tile-accent',color);make('div',label,c,'fs-objective-label');const v=make('strong',value,c,'fs-member-value');v.style.color=color;make('div',note,c,'sx-caption');if(action)make('span','View details \u203a',c,'fs-tile-link');};
 const showEvidence=key=>{
  if(!live()||!rosterAvailable)return;
  evidence.open=true;filter.value=key;drawEvidence();
  evidence.scrollIntoView({block:'nearest'});
 };
 tile('Current members',count(members.length),'#38bdf8','Verified roster',()=>goMembers(false));
 tile('Verified stat subtotal',known.length?fmt(known.reduce((n,r)=>n+r.member.stats.total,0)):'--','#38bdf8',known.length+' / '+count(members.length)+' members',()=>showEvidence('all'));
 tile('7-day logged gains',gym.length?'+'+fmt(gym.reduce((n,m)=>n+m.gymGains.total,0)):'--','#4ade80',gym.length+' / '+count(members.length)+' members',()=>{if(live()&&allowedFeature('circle_development')){circleReviewMode='all';void selectFeature('circle_development')}else goMembers(false)});
 const coverage=make('div',null,overview,'sx-card fs-coverage-card');make('h3','Data coverage',coverage);
 const readingGroups=[['fresh','Fresh',fresh.length,'#4ade80'],['aged','Delayed / stale',aged.length,'#fbbf24'],['unknown','Missing stats',missing.length,'#94a3b8']];
 const bar=make('div',null,coverage,'fs-coverage-bar');bar.setAttribute('role','img');bar.setAttribute('aria-label',rosterAvailable?readingGroups.map(([,label,n])=>label+': '+n).join(', '):'Coverage unavailable');
 if(rosterAvailable&&members.length)for(const [,label,n,color] of readingGroups){const segment=make('span',null,bar);segment.style.width=(100*n/members.length)+'%';segment.style.background=color;segment.title=label+': '+n;}
 const coverageGrid=make('div',null,coverage,'fs-coverage-grid');
 for(const [key,label,n,color] of [...readingGroups,['sync','Gym sync review',needsSync.length,'#a78bfa']]){const b=button(null,coverageGrid,()=>showEvidence(key));make('span',label,b);const v=make('strong',count(n),b);v.style.color=color;b.disabled=!rosterAvailable;}
 make('p','Fresh: within 45m. Missing data is not zero contribution.',coverage,'sx-caption');
 if(!rosterAvailable)make('p','Roster data unavailable. Member totals and coverage are unknown.',parent,'sx-warn');
 const evidence=fsDetailPanel(parent,'Data coverage & sync diagnostics','sx-card fs-home-evidence');fsDecorateDisclosure(evidence,'shield');

 make('p','Collection problems and missing evidence are not member performance flags.',evidence,'sx-caption');
 const filter=caseSelect(evidence,'Show',[['all','All members'],['fresh','Fresh stats'],['aged','Delayed / stale stats'],['unknown','Missing stats'],['sync','Gym sync review']],'all');
 const query=fsInputControl(evidence,'search');query.setAttribute('aria-label','Find member or ID');query.placeholder='Find member or ID';query.style.width='100%';
 const results=make('div',null,evidence);
 function drawEvidence(){
  if(!live())return;
  results.replaceChildren();
  if(!rosterAvailable){make('p','Roster unavailable.',results,'sx-caption');return}
  const q=query.value.trim().toLowerCase(),shown=circleEvidenceFilter(rows,filter.value).filter(r=>!q||String(r.member.name||'').toLowerCase().includes(q)||String(r.member.id).includes(q));
  shown.sort((a,b)=>String(a.member.name||'').localeCompare(String(b.member.name||'')));
  make('p',shown.length+' / '+members.length+' members',results,'sx-caption');
  const fragment=document.createDocumentFragment();
  for(const r of shown){
   const row=fsScanSurface(fragment,'sx-card fs-scan-flat');row.style.setProperty('--fs-scan-colour',r.stats.key==='fresh'?'#4ade80':r.stats.key==='unknown'?'#94a3b8':'#fbbf24');
   const title=fsScanSurface(row,'fs-scan-title');link(r.member.name||String(r.member.id),'profiles.php?XID='+r.member.id,title);circleMemberButton(row,r.member.id,'circle_home',live);
   fsStatusIndicator(title,r.stats.key==='unknown'?'Unknown':r.stats.key[0].toUpperCase()+r.stats.key.slice(1),r.stats.key==='fresh'?'good':r.stats.key==='unknown'?'caption':'warn');
   fsReadableMetrics(row,[['Stat snapshot',r.stats.label],['Gym sync',r.gym.label]]);
  }
  results.append(fragment);
  if(!shown.length)fsUiStatus(results,'empty','No matching members','Try changing the search or review filters.');
 }
 filter.onchange=drawEvidence;query.oninput=drawEvidence;evidence.ontoggle=()=>{if(evidence.open)drawEvidence()};
 const reviewCard=make('section',null,parent,'fs-compact-shortcuts fs-home-shortcuts');parent.insertBefore(reviewCard,evidence);make('h3','Quick review',reviewCard,'fs-home-heading');const review=make('div',null,reviewCard,'fs-quick-review');
 button('Daily activity',review,()=>{rosterDays=1;goMembers(true)},'sx-primary');
 if(allowedFeature('circle_summary'))button('Faction reports',review,()=>{if(live())void selectFeature('circle_summary')});
 if(allowedFeature('circle_development'))button('Growth & attention',review,()=>void selectFeature('circle_development'));
 if(allowedFeature('circle_resources'))button('Resource usage',review,()=>void selectFeature('circle_resources'));
 if(allowedFeature('circle_oc'))button('OC readiness',review,()=>void selectFeature('circle_oc'));
 if(allowedFeature('reports'))button('War intelligence',review,()=>void selectFeature('reports'));
 if(allowedFeature('case_management'))button('Member cases',review,()=>void selectFeature('case_management'));
 if(allowedFeature('reports')&&allowedFeature('review')){
  const card=make('div',null,parent,'sx-card fs-circle-health');make('h3','Faction health',card);
  const content=make('div',null,card);make('p','Checking completed-day evidence...',content,'sx-caption');
  const load=async()=>{
   try{
    const payload=await v3('war-intel?section=development&withAccess=1','GET',auth);
    if(!live()||!content.isConnected)return;
    const access=payload?.accessVersion===1?payload.access:await v3('me','GET',auth);
    if(!live()||!content.isConnected)return;
    if(accessSignature(access)!==accessSignature(verified)){invalidateConnection();drawIdentity();return}
    const report=(payload?.accessVersion===1?payload.data:payload)?.development,h=report?.health;
    content.replaceChildren();
    if(!h||!Array.isArray(h.components)){make('p','Health scoring requires a server update.',content,'sx-caption');return}
    const scoreColour=!Number.isFinite(h.score)?'#94a3b8':h.score>=80?'#4ade80':h.score>=60?'#fbbf24':'#f87171';
    const score=make('div',null,content,'fs-home-health-score');const ring=warVisualMeasure(score,'Completed-day health',h.score,100,Number.isFinite(h.score)?h.score+'/100':'Unscored',scoreColour);ring.querySelector('strong').style.color=scoreColour;
    fsReadableMetrics(score,[['Report date',tctDate(report.day)+' TCT'],['Phase',phaseName(report.phase)],['Eligible members',fmt(h.eligible)]]);
    const g=make('div',null,content,'fs-health-components');make('h3','Health breakdown',g);
    for(const c of h.components){const line=make('div',null,g,'fs-health-line');const label=c.key[0].toUpperCase()+c.key.slice(1);make('strong',label,line);make('strong',Number.isFinite(c.score)?c.score+'%':c.eligible?'Unknown':'Not targeted',line);fsVisualTrack(line,c.score,100,Number.isFinite(c.score)&&c.score<60?'#f87171':Number.isFinite(c.score)&&c.score<80?'#fbbf24':'#4ade80');make('small',c.known+'/'+c.eligible+' evidenced',line,'sx-caption');line.title=c.label;}
    const method=fsVisualDetails(content,'How faction health is calculated');fsDecorateDisclosure(method,'chart');make('p',h.method,method,'sx-caption');
    const hasReview=Array.isArray(report.members),flagged=hasReview?report.members.filter(m=>Array.isArray(m.actions)&&m.actions.length).sort((a,b)=>b.actions.length-a.actions.length||String(a.name).localeCompare(String(b.name))):[];
    make('h3','Attention required / '+(hasReview?flagged.length:'Unknown'),content);
    for(const m of flagged.slice(0,5)){const row=make('article',null,content,'fs-home-attention-row');const header=fsScanSurface(row,'fs-scan-title');link(m.name,'profiles.php?XID='+m.id,header);make('small',m.actions.length+' flags',header,'sx-warn');const list=make('ul',null,row,'fs-readable-list');for(const a of m.actions)make('li',a.text,list);circleMemberButton(row,m.id,'circle_home',live)}
    if(flagged.length>5)make('small','Showing 5 of '+flagged.length+' members. Full review below.',content,'sx-caption');
    if(!hasReview)make('p','Member review evidence unavailable.',content,'sx-caption');
    else if(!flagged.length)make('p','No evidence-backed flags. Missing data is not proof of compliance.',content,'sx-caption');
    if(allowedFeature('circle_development'))button('Open member review',content,()=>{if(!live())return;circleReviewMode='attention';circleReviewQuery='';void selectFeature('circle_development')},'sx-primary');
    const details=fsDetailPanel(content,'Full development review','sx-card');fsDecorateDisclosure(details,'chart');details.ontoggle=()=>{if(details.open&&live()&&details.childElementCount===1)renderDevelopment(details,report)};
   }catch(e){if(!live())return;if(e.status===401||e.status===403){invalidateConnection();drawIdentity();return}content.replaceChildren();make('p','Health report unavailable.',content,'sx-caption');button('Retry',content,()=>void load())}
  };
  setTimeout(()=>{if(live())void load()},250);
 }
 parent.append(evidence);make('p','Missing evidence is not zero contribution. Historical health uses eligible training days.',parent,'sx-caption');
}
