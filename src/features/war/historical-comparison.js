function renderHistoricalWarComparison(parent,auth,fresh,auto=false){
 const panel=make('details',null,parent,'sx-card fs-war-comparison fs-history-report');
 make('summary','War comparison report',panel);
 const header=make('div',null,panel,'sx-row fs-history-toolbar'),range=make('select',null,header);
 range.setAttribute('aria-label','Compare wars');for(const [v,l] of [['5','Last 5 wars'],['6','Last 6 wars'],['10','Last 10 wars'],['all','All archived wars']]){const o=make('option',l,range);o.value=v;}const prefs=fsUiWarReportPrefs();range.value=prefs.range;
 const refresh=button('Refresh',header,()=>void load(true));if(auto){refresh.hidden=true;panel.classList.add('fs-ui-single-report');}
 const status=make('p','Open to load the completed war comparison.',panel,'sx-caption'),syncInfo=make('div',null,panel),body=make('div',null,panel);
 const id=verified.id,live=()=>fresh()&&panel.isConnected&&panel.open&&session?.token===auth&&verified?.id===id&&canViewWarReadiness(verified);
 let wars=[],cursor=null,started=false,serial=0,loading=false,selected=prefs.selected?{...prefs.selected}:null,{sortKey,query,metric,view,timelinePage,trendFilter}=prefs;
 const remember=()=>Object.assign(prefs,{range:range.value,sortKey,query,metric,view,timelinePage,trendFilter,selected:selected?{...selected}:null});
 const finite=Number.isFinite,num=v=>finite(v)?new Intl.NumberFormat('en-GB',{maximumFractionDigits:1}).format(v):'\u2014';
 const signed=v=>finite(v)?(v>0?'+':'')+num(v):'\u2014';
 const day=t=>finite(t)?new Date(t*1000).toISOString().slice(0,10):'Unknown';
 function drawSync(sync){
  syncInfo.replaceChildren();if(!sync||!finite(sync.discovered))return;
  const box=make('details',null,syncInfo,'fs-history-import');const summary=make('summary',null,box);make('strong','Historical data',summary);make('span',num(sync.officialReports)+'/'+num(sync.discovered)+' reports ready',summary,'fs-history-import-count');
  const tiles=make('div',null,box,'sx-grid fs-ui-evidence-grid');tiles.setAttribute('role','group');tiles.setAttribute('aria-label','Historical report coverage');fsMetricCard(tiles,'Wars discovered',num(sync.discovered),{labelTag:'small'});fsMetricCard(tiles,'Official reports',num(sync.officialReports)+' / '+num(sync.discovered),{labelTag:'small'});fsMetricCard(tiles,'Wars with attack evidence',num(sync.capturedWars)+' / '+num(sync.discovered),{labelTag:'small'});
  if(sync.discovered>0&&finite(sync.officialReports))fsVisualTrack(box,sync.officialReports,sync.discovered, '#38bdf8');
  make('p',sync.discoveryComplete?'History list scanned; new wars checked regularly.':'Discovering older wars'+(sync.nextOffset?' / '+num(sync.nextOffset)+' list entries checked':'')+'.',box,'sx-caption');
  make('p',num(sync.checkedWars)+' war windows independently checked. Attack-feed checks do not guarantee complete historical records.',box,'sx-caption');
  if(finite(sync.lastDiscoveryAt))make('small','Last list update '+new Date(sync.lastDiscoveryAt*1000).toISOString().slice(0,16).replace('T',' ')+' TCT',box,'sx-caption');
  if(sync.lastError&&finite(sync.lastErrorAt)){const d=make('details',null,box);make('summary','Last import issue',d);make('p',String(sync.lastError)+' / '+new Date(sync.lastErrorAt*1000).toISOString().slice(0,16).replace('T',' ')+' TCT. Automatic retry enabled.',d,'sx-caption');}
 }
 const opponent=w=>w.opponentName||'Faction #'+w.opponent;
 const visible=()=>[...wars].sort((a,b)=>(b.start||0)-(a.start||0)||b.warId-a.warId).slice(0,range.value==='all'?undefined:Number(range.value));
 const sums=(rows,key)=>{const known=rows.map(p=>p[key]).filter(finite);return {value:known.length?known.reduce((a,b)=>a+b,0):null,known:known.length};};
 const tone=(el,value)=>{if(finite(value))el.dataset.tone=value>0?'positive':value<0?'negative':'neutral';};
 function scroll(host){const box=make('div',null,host,'fs-history-scroll');box.tabIndex=0;box.setAttribute('role','region');box.setAttribute('aria-label','Scrollable war report table');return box;}
 function table(host,labels){const t=make('table',null,scroll(host),'fs-history-table');const tr=make('tr',null,make('thead',null,t));for(const label of labels){const th=make('th',label,tr);th.scope='col';}return make('tbody',null,t);}
 function cell(tr,value){const td=make('td',String(value),tr);if(value==='\u2014')td.dataset.tone='unknown';return td;}
 function draw(){
  if(!live())return;body.replaceChildren();const list=visible();
  if(!list.length){fsUiStatus(body,'empty','No completed war archives','Only retained completed wars can be compared.');return;}
  const ready=list.filter(w=>w.reportReady&&finite(w.coverage?.count)&&w.coverage.count>0),official=list.filter(w=>w.finalScore&&finite(w.finalScore.ours)&&finite(w.finalScore.theirs));
  const victories=list.filter(w=>w.officialResult==='win'||!w.officialResult&&w.finalScore&&finite(w.finalScore.ours)&&finite(w.finalScore.theirs)&&w.finalScore.ours>w.finalScore.theirs).length;
  const defeats=list.filter(w=>w.officialResult==='loss'||!w.officialResult&&w.finalScore&&finite(w.finalScore.ours)&&finite(w.finalScore.theirs)&&w.finalScore.ours<w.finalScore.theirs).length;
  const people=new Map();
  for(const w of list){for(const row of w.rows||[]){if(!people.has(row.id))people.set(row.id,{id:row.id,name:row.name,skull:row.skull,byWar:new Map()});people.get(row.id).byWar.set(w.warId,row);}}
  const members=[...people.values()].map(p=>({...p,stats:fsHistoricalWarMetrics(p.byWar,list),trends:fsHistoricalWarTrends(p.byWar,list)}));
  const grid=make('div',null,body,'fs-history-kpis');grid.setAttribute('role','group');grid.setAttribute('aria-label','War comparison summary');
  const tile=(label,value,color)=>fsMetricCard(grid,label,String(value),{labelTag:'small',color});
  tile('Wars',list.length,'#7dd3fc');tile('Won / lost',victories+' / '+defeats,'#86efac');tile('Reports',list.filter(w=>w.officialReportReady).length+'/'+list.length,'#7dd3fc');
  const coverage=make('details',null,body,'fs-history-method');make('summary','Data coverage & calculation notes',coverage);
  const extra=make('div',null,coverage,'sx-grid fs-ui-evidence-grid');extra.setAttribute('role','group');extra.setAttribute('aria-label','War comparison evidence');
  for(const [label,value] of [['Captured wars',ready.length+'/'+list.length],['Final scores',official.length+'/'+list.length],['Traced earned',num(sums(ready.map(w=>({v:w.trace?.earned})),'v').value)],['Traced conceded',num(sums(ready.map(w=>({v:w.trace?.conceded})),'v').value)]])fsMetricCard(extra,label,String(value),{labelTag:'small'});
  fsUiExplain(coverage,'How war scores are calculated','Official scores and attack-log values are separate. Missing values are unknown.',['Given and net use recorded attack logs.','Averages use known observations only.','Per 24h measures war duration, not online time.']);
  const views=make('div',null,body,'fs-history-tabs');const controls=make('div',null,body,'fs-history-controls'),search=make('input',null,controls);search.type='search';search.placeholder='Search member';search.setAttribute('aria-label','Search war comparison members');search.value=query;search.style.minWidth='0';search.style.flex='1';
  controls.setAttribute('role','group');controls.setAttribute('aria-label','War comparison filters');const order=make('select',null,controls);order.setAttribute('aria-label','Sort war comparison');
  for(const [v,l] of [['officialScore','Official score'],['officialHits','Official attacks'],['hitsPerWar','Attacks / war'],['scorePerWar','Score / war'],['hitsPerDay','Attacks / 24h'],['scorePerDay','Score / 24h'],['zeroHits','Official zero-hit wars'],['givenPerWar','Given / known war'],['netPerWar','Net / known war'],['negativeRate','Negative wars %'],['concededRate','Conceded wars %'],['net','Captured net'],['hits','Captured attacks'],['wins','Captured wins'],['earned','Traced respect earned'],['given','Points conceded'],['negative','Negative wars'],['concededWars','Wars conceding'],['defeats','Defensive losses'],['losses','Failed attacks'],['active','Wars with attacks'],['name','Name']]){const o=make('option',l,order);o.value=v;}order.value=sortKey;
  const detail=make('div',null,body,'fs-history-detail'),results=make('div',null,body,'fs-history-results');const viewButtons=[];
  const ranked=()=>members.filter(p=>!query||p.name.toLowerCase().includes(query)||String(p.id).includes(query)).sort((a,b)=>{
   if(sortKey==='name')return a.name.localeCompare(b.name);
   const v=p=>p.stats[sortKey]?.value??null,x=v(a),y=v(b);
   return Number(finite(y))-Number(finite(x))||(finite(x)&&finite(y)?y-x:0)||a.name.localeCompare(b.name);
  });
  function showMember(p,warId=null){
   selected={id:p.id,warId};remember();detail.replaceChildren();const card=make('section',null,detail,'sx-card');
   const top=make('div',null,card,'fs-history-detail-head');make('h4',p.name+' \u2014 war history',top);button('Close',top,()=>{selected=null;remember();detail.replaceChildren()});const hdr=make('div',null,card,'sx-row');make('span',num(p.stats.active.value)+' / '+p.stats.active.known+' official attack observations; '+p.byWar.size+' roster observations',hdr,'sx-caption');make('p','Official score coverage '+p.stats.officialScore.known+'/'+p.byWar.size+' | Net coverage '+p.stats.net.known+'/'+p.byWar.size,card,'sx-caption');
   make('p',num(p.stats.negative.value)+' negative wars / '+p.stats.net.known+' with known net; '+num(p.stats.concededWars.value)+' wars with traced conceded points.',card,'sx-caption');
   const g=make('div',null,card,'sx-grid');for(const [l,k] of [['Attacks / war','hitsPerWar'],['Score / war','scorePerWar'],['Attacks / 24h','hitsPerDay'],['Score / 24h','scorePerDay'],['Given / known war','givenPerWar'],['Net / known war','netPerWar']])fsMetricCard(g,l,num(p.stats[k].value),{labelTag:'small'});
   const flags=p.trends.flags;make('p',flags.length?'Recent patterns: '+flags.join(' / '):'No qualifying recent pattern or insufficient evidence.',card,'sx-caption');
   const t=table(card,['War','Official attacks','Official score','Captured attacks','Wins','Earned','Given','Net','Defeats']);
   for(const w of [...list].reverse()){
    const r=p.byWar.get(w.warId),tr=make('tr',null,t);
    if(w.warId===warId)tr.style.background='rgba(56,189,248,.12)';
    const dest=cell(tr,'');button(day(w.start)+' '+opponent(w),dest,()=>{if(fresh())void fsUiGo({key:'war_history',id:w.warId})},'fs-ui-member-link');cell(tr,num(r?.officialHits));cell(tr,num(r?.officialScore));cell(tr,num(r?.hits));cell(tr,num(r?.wins));cell(tr,num(r?.earned));cell(tr,num(r?.given));tone(cell(tr,signed(r?.net)),r?.net);cell(tr,num(r?.defeats));
   }
   make('p','Missing roster observation or combat evidence is shown as \u2014. Conceded points alone do not establish avoidable exposure.',card,'sx-caption');
   fsUiMemberLink(card,p.id,p.name,fresh,'Member preview');link('Torn profile','profiles.php?XID='+p.id,card);detail.scrollIntoView({block:'nearest'});
  }
  function drawRankings(){
   results.replaceChildren();const rows=ranked();
   if(view==='trends'){
    make('h3','Performance trends',results);
    fsUiExplain(results,'How trends are calculated','Last 3 wars compared with the previous 3. Six known observations required.',['Change must exceed 20% or the absolute minimum, whichever is greater.','Minimum: 2 attacks per 24h or 10 score per 24h.','The threshold must be met in the group average and at least 2 recent wars.']);
    const bar=make('div',null,results,'sx-row'),filter=make('select',null,bar);filter.setAttribute('aria-label','Filter performance trends');
    for(const [key,label] of [['all','All members'],['improving','Improving'],['declining','Declining'],['consistent','Consistent contributors'],['defence','Defence review'],['inactive','Repeated zero hits'],['unknown','Insufficient evidence']]){const o=make('option',label,filter);o.value=key;}filter.value=trendFilter;
    const counts=make('div',null,results,'sx-grid');
    const matches=(p,key)=>{const t=p.trends,g=t.flags;
     return key==='all'||key==='improving'&&[t.attackTrend,t.scoreTrend].some(x=>x.state==='up')||key==='declining'&&[t.attackTrend,t.scoreTrend].some(x=>x.state==='down')||key==='consistent'&&g.includes('Consistent contributor')||key==='defence'&&g.some(x=>x==='Repeated negative captured net'||x==='Repeated captured concessions')||key==='inactive'&&g.includes('Repeated zero hits')||key==='unknown'&&[t.attackTrend,t.scoreTrend].some(x=>x.state==='unknown');
    };
    for(const [key,label] of [['improving','Improving'],['consistent','Consistent'],['declining','Declining'],['defence','Defence review']])fsMetricCard(counts,label,num(rows.filter(p=>matches(p,key)).length),{labelTag:'small'});
    const host=make('div',null,results);
    function drawTrends(){
     host.replaceChildren();const selectedRows=rows.filter(p=>matches(p,trendFilter));
     const t=table(host,['Member','Attacks / 24h','Score / 24h','Recent patterns','Checked defence']);
     function trendCell(tr,x){
      const c=cell(tr,x.state==='unknown'?'Insufficient':num(x.before)+' > '+num(x.after)+' ('+signed(x.delta)+')');
      if(x.state==='up')c.dataset.tone='positive';if(x.state==='down')c.dataset.tone='negative';if(x.state==='unknown')c.dataset.tone='unknown';
      c.title=x.state==='unknown'?'Needs six known match-duration observations':x.state+' / '+(finite(x.percent)?signed(x.percent)+'%':'zero baseline; absolute change shown');
     }
     for(const p of selectedRows){const tr=make('tr',null,t),td=cell(tr,'');button(p.name,td,()=>showMember(p)).classList.add('fs-history-name');trendCell(tr,p.trends.attackTrend);trendCell(tr,p.trends.scoreTrend);
      const flags=cell(tr,p.trends.flags.join(' / ')||'No qualifying pattern');flags.style.whiteSpace='normal';flags.style.minWidth='160px';
      cell(tr,p.trends.netKnown+'/'+p.trends.recentCount+' net; '+p.trends.givenKnown+'/'+p.trends.recentCount+' given');
     }
     if(!selectedRows.length)make('p','No matching members.',host,'sx-caption');
    }
    filter.onchange=()=>{trendFilter=filter.value;remember();drawTrends()};drawTrends();
    make('p','Recognition requires three known recent official attack and score records. Defence flags require three known values from independently checked war windows, which still may not reflect the full Torn attack history. A flag is a review prompt, not a disciplinary recommendation. Full match duration is not member online time.',results,'sx-caption');
    return;
   }
   if(view==='wars'){drawWarHistory(results);return;}
   if(view!=='timeline'){
   if(view==='overview'&&!query){
    make('h3','Performance at a glance',results);
    const focus=make('div',null,results,'fs-history-war-list');
    for(const row of fsUiWarFocus(members)){
     const card=make('div',null,focus,'fs-history-war-row');
     const heading=make('div',null,card,'fs-history-war-head');make('strong',row.label,heading);make('small',row.known+'/'+row.total+' members with data',heading,'sx-caption');
     if(row.member){
      const p=row.member,metric=p.stats[row.key],b=button(null,card,()=>{if(live())showMember(p);},'fs-ui-action-row');
      const left=make('span',null,b);make('strong',p.name+(row.ties>1?' (+'+(row.ties-1)+' tied)':''),left);make('small',metric.known+'/'+list.length+' wars with evidence',left,'sx-caption');
      make('strong',num(row.value),b,row.key==='given'?'sx-warn':'');
      b.setAttribute('aria-label','Open '+p.name+' war history');
     }else make('p',row.known?'No positive recorded total':'Evidence unavailable',card,'sx-caption');
    }
    make('p','Ranked by known totals in the selected wars, not equal coverage. Captured concessions are a review prompt, not proof of avoidable exposure.',results,'sx-caption');
   }
   make('h3','Member rankings',results);
   const columns={
    overview:[['officialHits','Hits'],['officialScore','Score'],['given','Given'],['net','Net']],
    activity:[['active','Active','count'],['zeroHits','Zero hits','count'],['officialHits','Hits'],['hitsPerWar','Hits / war'],['hitsPerDay','Hits / 24h']],
    defence:[['given','Given'],['givenPerWar','Given / war'],['concededWars','Conceded wars','count'],['negative','Negative wars','count'],['defeats','Defeats'],['net','Net']],
    efficiency:[['scorePerWar','Score / war'],['scorePerDay','Score / 24h'],['netPerWar','Net / war'],['negativeRate','Negative %','percent'],['concededRate','Conceded %','percent'],['officialScore','Official data','coverage']]
   }[view];
   const t=table(results,['Member',...columns.map(c=>c[1])]);
   for(const p of rows){
    const tr=make('tr',null,t),td=cell(tr,'');const b=button(p.name+(p.skull?' [Skull]':''),td,()=>showMember(p));b.classList.add('fs-history-name');
    for(const [k,label,type] of columns){const st=p.stats[k],v=st.value;
     const value=type==='coverage'?st.known+'/'+p.byWar.size:type==='count'&&st.known?num(v)+'/'+st.known:type==='percent'&&finite(v)?num(v)+'%':k==='net'||k==='netPerWar'?signed(v):num(v);
     const c=cell(tr,value);c.title=label+' / '+st.known+' known war observations'+(finite(st.hours)?' / '+num(st.hours)+' war hours':'');
     if(k==='net'||k==='netPerWar')tone(c,v);else if(['given','givenPerWar','negative','concededWars','defeats','negativeRate','concededRate'].includes(k)&&v>0)c.dataset.tone='negative';
    }
   }
   if(!rows.length)make('p','No matching members.',results,'sx-caption');
   make('p','Tap a member for coverage and full history. Given and net are captured values; \u2014 means unknown.',results,'sx-caption');return;
   }
   const line=make('div',null,results,'sx-row');make('h3','Member timeline',line);const mode=make('select',null,line);mode.setAttribute('aria-label','Timeline metric');
   for(const [v,l] of [['officialScore','Official score'],['officialHits','Official attacks'],['net','Captured net'],['hits','Captured attacks'],['given','Points conceded'],['earned','Points earned']]){const o=make('option',l,mode);o.value=v;}mode.value=metric;
   const chart=make('div',null,results);
   function drawTimeline(){
    chart.replaceChildren();const all=[...list].reverse(),pageSize=10,pages=Math.max(1,Math.ceil(all.length/pageSize));timelinePage=Math.max(0,Math.min(timelinePage,pages-1));const chronological=all.slice(timelinePage*pageSize,(timelinePage+1)*pageSize);const nav=make('div',null,chart,'sx-row');const prev=button('Earlier',nav,()=>{timelinePage--;remember();drawTimeline()});prev.disabled=timelinePage===0;make('span','Wars '+(timelinePage*pageSize+1)+'-'+Math.min(all.length,(timelinePage+1)*pageSize)+' of '+all.length,nav,'sx-caption');const next=button('Later',nav,()=>{timelinePage++;remember();drawTimeline()});next.disabled=timelinePage>=pages-1;const t=table(chart,['Member',...chronological.map(w=>day(w.start).slice(5))]);const th=t.previousElementSibling?.querySelectorAll('th');chronological.forEach((w,i)=>{if(th?.[i+1])th[i+1].title=opponent(w)+' #'+w.warId+' / '+day(w.start)});
    for(const p of rows){const tr=make('tr',null,t),name=cell(tr,p.name);name.style.fontWeight='600';
     for(const w of chronological){const r=p.byWar.get(w.warId),v=r?.[metric],td=cell(tr,'');const b=button(metric==='net'?signed(v):num(v),td,()=>showMember(p,w.warId));b.classList.add('fs-history-timeline-cell');
      b.title=opponent(w)+' | '+day(w.start)+' | '+(!r?'Roster not observed':!finite(v)?'Evidence unavailable':metric+': '+num(v));
      if(finite(v)){const good=metric==='net'?v>0:metric==='given'?false:v>0,bad=metric==='net'?v<0:metric==='given'?v>0:false;
       if(good||bad){b.style.background=good?'#17653d':'#8a3030';b.style.color='#fff';}}
      else{b.dataset.tone='unknown';b.classList.add('fs-history-timeline-unknown');}
     }
    }
   }
   mode.onchange=()=>{metric=mode.value;remember();drawTimeline();};drawTimeline();
   make('p','Oldest \u2192 newest. Select a timeline cell to inspect that member and war. \u2014 = missing evidence; it does not mean inactive.',results,'sx-caption');
  }
  for(const [key,label,sort] of [['overview','Overview','officialScore'],['activity','Activity','hitsPerWar'],['defence','Defence','givenPerWar'],['efficiency','Efficiency','scorePerDay'],['trends','Trends','officialScore'],['timeline','Timeline','officialScore'],['wars','Wars','officialScore']]){const b=button(label,views,()=>{view=key;sortKey=sort;order.value=sort;controls.hidden=key==='wars';selected=null;remember();detail.replaceChildren();for(const [id,control] of viewButtons)control.setAttribute('aria-pressed',String(id===view));drawRankings()});b.setAttribute('aria-pressed',String(key===view));viewButtons.push([key,b]);}
  controls.hidden=view==='wars';search.oninput=()=>{query=search.value.trim().toLowerCase();remember();drawRankings();};order.onchange=()=>{sortKey=order.value;remember();drawRankings();};drawRankings();
  const chosen=members.find(p=>p.id===selected?.id);if(chosen)showMember(chosen,selected.warId);
  function drawWarHistory(host){const history=make('section',null,host,'fs-history-war-list');make('h3','Completed wars',history);
  for(const w of list){const row=make('article',null,history,'fs-history-war-row');const top=make('div',null,row,'fs-history-war-head');make('strong',opponent(w),top);make('small',day(w.start),top,'sx-caption');
   const score=w.finalScore;const scoreLine=make('div',score?num(score.ours)+' \u2013 '+num(score.theirs):'Final score unknown',row,'fs-history-war-score');const won=w.officialResult==='win'||!w.officialResult&&score&&score.ours>score.theirs,lost=w.officialResult==='loss'||!w.officialResult&&score&&score.ours<score.theirs;if(won||lost)make('span',won?'WIN':'LOSS',scoreLine,won?'fs-history-win':'fs-history-loss');make('span',w.officialReportReady?'Official member report ready':'Official member report pending',row,'sx-caption');make('span',w.reportReady&&w.coverage?.count>0?num(w.coverage.count)+' captured encounters':w.reportReady?'No retained encounters':'Captured report pending',row,'sx-caption');if(w.combatBackfillComplete)make('span','Attack-feed windows checked',row,'sx-caption');
   if(finite(w.end)&&finite(w.start))make('span',num((w.end-w.start)/3600)+'h',row,'sx-caption');
  }}
 }
 async function load(reset=false){
  if(!live()||loading)return;loading=true;refresh.disabled=true;range.disabled=true;const token=++serial;
  if(reset){wars=[];cursor=null;started=false;selected=null;body.replaceChildren();syncInfo.replaceChildren();}
  status.textContent='Loading archived war comparisons\u2026';status.setAttribute('role','status');if(!wars.length){body.replaceChildren();fsUiStatus(body,'loading','Loading war comparisons','Reading retained archive records.');}
  try{
   const need=range.value==='all'?Infinity:Number(range.value);
   while((!started||cursor!==null&&wars.length<need)&&live()&&token===serial){
    const response=await v3('war-archive?compare=1'+(cursor!==null?'&before='+encodeURIComponent(cursor):''),'GET',auth);
    if(!live()||token!==serial)return;
    const data=response?.comparison;if(!Array.isArray(data?.wars))throw Error('Updated comparison worker required');if(data.sync)drawSync(data.sync);
    const previous=cursor,seen=new Set(wars.map(w=>w.warId));for(const w of data.wars)if(!seen.has(w.warId)){wars.push(w);seen.add(w.warId);}
    cursor=data.nextBefore??null;started=true;
    if(cursor!==null&&(!Number.isSafeInteger(cursor)||cursor<=0||previous!==null&&cursor>=previous||!data.wars.length))throw Error('Invalid archive cursor');
    status.textContent=wars.length+' archived wars loaded'+(cursor!==null?' \u00b7 more available':'');
   }
   if(live()&&token===serial){draw();status.textContent=visible().length+' wars shown'+(cursor!==null?' \u00b7 older wars available via All':'')+' \u00b7 archived evidence only';}
  }catch(e){if(live()&&token===serial){if(e.status===401||e.status===403){wars=[];body.replaceChildren();syncInfo.replaceChildren();invalidateConnection();drawIdentity();return;}if(wars.length)draw();else body.replaceChildren();fsUiStatus(body,'error','War comparison unavailable',wars.length?'Showing previously loaded records. Retry to check for more.':'Could not load retained war comparisons.',()=>{if(live())void load(!wars.length)});status.textContent='Archive request incomplete.';}}
  finally{if(token===serial){loading=false;refresh.disabled=false;range.disabled=false;}}
 }
 range.onchange=()=>{timelinePage=0;remember();void load()};panel.ontoggle=()=>{if(panel.open)void load();else{serial++;loading=false;refresh.disabled=false;range.disabled=false;wars=[];cursor=null;started=false;selected=null;body.replaceChildren();syncInfo.replaceChildren();status.textContent='Open to load the completed war comparison.';}};
 if(auto){panel.open=true;void load();}
}
