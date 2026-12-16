function fsOpponentResults(wars){
 const wins=wars.filter(w=>w.result==='win').length,losses=wars.filter(w=>w.result==='loss').length;
 const decided=wins+losses;
 return {wins,losses,unknown:wars.length-decided,rate:decided?Math.round(100*wins/decided):null};
}
function renderOpponentHistory(parent){
 const box=make('section',null,parent,'sx-card fs-opponent-history');
 const {refresh}=fsToolbar(box,'Previous ranked wars',()=>void load());
 const meta=make('small','Loading official war history...',box,'sx-caption'),body=make('div',null,box);
 const auth=session.token,player=verified.id,warId=verified.war.warId,opponentId=verified.war.opponentId,epoch=featureEpoch;
 const prefs=fsViewState('war-opponent-history',()=>({result:'all',limit:6}));let busy=false,last=0,limit=prefs.limit,history=null;
 const live=()=>box.isConnected&&!panel.hidden&&!document.hidden&&!usualWarView&&session?.token===auth&&session.expires>Date.now()&&verified?.id===player&&verified?.war?.warId===warId&&verified?.war?.opponentId===opponentId&&featureEpoch===epoch&&canViewWarReadiness(verified)&&['preparing','stacking','war'].includes(warMode(verified.war));
 const fmt=n=>Number.isFinite(n)?new Intl.NumberFormat('en-GB',{maximumFractionDigits:1}).format(n):'Unknown';
 const date=n=>Number.isFinite(n)?new Date(n*1000).toISOString().slice(0,10):'Unknown';
 function draw(){
  body.replaceChildren();if(!history)return;
  const wars=history.wars,{wins,losses,rate}=fsOpponentResults(wars);
  if(!wars.length){emptyState(body,'No completed ranked wars returned','Official history may be limited to the latest records.');return;}
  const grid=make('div',null,body,'sx-grid');
  for(const [label,value] of [['Wars returned',wars.length],['Wins / losses',wins+' / '+losses],['Win rate',rate===null?'Unknown':rate+'%'],['Latest score',fmt(wars[0].score)]])fsMetricCard(grid,label,String(value),{labelTag:'small'});
  const overview=make('section',null,body,'sx-card fs-history-overview');make('h3','Recent ranked-war results',overview);
  const form=make('div',null,overview,'fs-war-form');form.setAttribute('aria-label','Recent results, newest first');
  for(const w of wars.slice(0,10)){const mark=make('span',w.result==='win'?'W':w.result==='loss'?'L':'?',form);mark.dataset.result=w.result||'unknown';mark.title=(w.opponentName||'Faction #'+w.opponentId)+' | '+date(w.end);}
  make('small','Newest first | W win, L loss, ? unverified',overview,'sx-caption');
  const results=fsVisualBars(overview,'Results breakdown',[['Wins',wins,'#4ade80'],['Losses',losses,'#f87171'],['Unverified',wars.length-wins-losses,'#94a3b8']],String,wars.length);results.classList.add('fs-history-results-chart');
  const recent=wars.slice(0,6).reverse(),peak=Math.max(1,...recent.flatMap(w=>[w.score,w.against]).filter(v=>Number.isFinite(v)&&v>=0));
  const scores=make('div',null,overview,'fs-history-series');make('h4','Score comparison across recent wars',scores);chartKey(scores,[['Opposition','#f87171'],['Their opponent','#94a3b8']]);
  for(const w of recent){const row=make('div',null,scores,'fs-history-series-row');const h=make('div',null,row,'fs-scan-title');make('strong',w.opponentName||'Faction #'+w.opponentId,h);make('small',date(w.end),h,'sx-caption');for(const [label,v,col] of [['Opposition',w.score,'#f87171'],['Other faction',w.against,'#94a3b8']]){const line=make('div',null,row,'fs-visual-line');make('span',label,line);make('strong',fmt(v),line);fsVisualTrack(line,v,peak,col);}}
  make('small','Shared scale: 0 - '+fmt(peak)+' points | oldest first',scores,'sx-caption');
  const list=make('div',null,body,'fs-scan-list');make('h3','Individual war reports',list);
  const filter=make('select',null,list);filter.setAttribute('aria-label','Filter historical results');for(const [v,label] of [['all','All '+wars.length],['win','Wins '+wins],['loss','Losses '+losses],['unknown','Unknown '+(wars.length-wins-losses)]]){const o=make('option',label,filter);o.value=v;}fsRestoreSelect(filter,prefs.result);fsWarSegmented(filter,[...filter.options].map(o=>[o.value,o.textContent]),'Filter historical results');filter.onchange=()=>{prefs.result=filter.value;limit=prefs.limit=6;draw();};
  const shown=wars.filter(w=>prefs.result==='all'||prefs.result==='unknown'&&!['win','loss'].includes(w.result)||w.result===prefs.result);make('small','Showing '+Math.min(limit,shown.length)+' of '+shown.length+' matching wars',list,'sx-caption');
  for(const w of shown.slice(0,limit)){
   const card=make('div',null,list,'sx-card fs-history-scorecard');
   const row=make('div',null,card,'fs-history-heading'),identity=make('div',null,row,'fs-history-identity');link(w.opponentName||'Faction #'+w.opponentId,'factions.php?step=profile&ID='+w.opponentId,identity);
   make('small',date(w.end)+' | #'+w.warId,identity,'sx-caption');
   const result=make('strong',w.result==='win'?'WIN':w.result==='loss'?'LOSS':'UNKNOWN',row,'fs-history-result');result.dataset.result=w.result;
   const scoreGrid=make('div',null,card,'fs-war-history-scoreline');for(const [label,value,color] of [['Enemy',w.score,'#f87171'],['Other faction',w.against,'#94a3b8']]){const cell=make('div',null,scoreGrid);make('small',label,cell,'sx-caption');const val=make('strong',fmt(value),cell);val.style.color=color;}const gap=Number.isFinite(w.score)&&Number.isFinite(w.against)?w.score-w.against:null;const margin=make('div',null,card,'fs-war-history-margin');make('small','Score difference',margin,'sx-caption');const value=make('strong',Number.isFinite(gap)?(gap>0?'+':'')+fmt(gap):'Unknown',margin);value.style.color=gap===null?'#94a3b8':gap>0?'#4ade80':gap<0?'#f87171':'#e8f6ff';const max=Math.max(1,...[w.score,w.against].filter(Number.isFinite));for(const [v,col] of [[w.score,'#f87171'],[w.against,'#94a3b8']])fsVisualTrack(card,v,max,col);
   if(wars.indexOf(w)<6){
    const details=make('details',null,card,'fs-visual-section');make('summary','Attack efficiency & member results',details);
    const content=make('div',null,details);let loaded=false,serial=0;
    async function loadReport(){
     const token=++serial;content.replaceChildren();loadingState(content,'Reading official report');
     try{
      const r=await v3('war-opponent-history?report='+w.warId,'GET',auth);
      if(!live()||!details.open||!content.isConnected||token!==serial)return;
      if(r?.phase?.warId!==warId||r.phase.opponentId!==opponentId)throw warProjectionError(r,warId);
      content.replaceChildren();const p=r.report;
      if(!p){emptyState(content,'Report awaiting collection','The shared Worker collects the latest six reports.');button('Retry',content,()=>void loadReport());return;}
      if(p.warId!==w.warId||p.opponentId!==opponentId||!Array.isArray(p.members))throw warProjectionError(r,warId);
      const efficiency=(score,attacks)=>Number.isFinite(score)&&Number.isFinite(attacks)&&attacks>0?score/attacks:null;
      const grid=make('div',null,content,'sx-grid');
      for(const [label,value] of [['Attacks',fmt(p.attacks)],['Score / attack',fmt(efficiency(p.score,p.attacks))],['Reported members',String(p.members.length)]])fsMetricCard(grid,label,value,{labelTag:'small'});
      const board=make('div',null,content),sort=make('select',null,content);sort.setAttribute('aria-label','Sort historical enemy performance');content.insertBefore(sort,board);
      for(const [v,label] of [['score','Highest score'],['attacks','Most attacks'],['efficiency','Score per attack'],['low','Lowest observed score']]){const option=make('option',label,sort);option.value=v;}
      let memberLimit=5;
      function drawMembers(){
       board.replaceChildren();const key=sort.value,metric=m=>key==='efficiency'?efficiency(m.score,m.attacks):key==='attacks'?m.attacks:m.score;
       const rows=p.members.slice().sort((a,b)=>Number(Number.isFinite(metric(b)))-Number(Number.isFinite(metric(a)))||(Number.isFinite(metric(a))&&Number.isFinite(metric(b))?(key==='low'?metric(a)-metric(b):metric(b)-metric(a)):0)||a.id-b.id);
       const shown=rows.filter(m=>Number.isFinite(metric(m))&&metric(m)>=0).slice(0,5);
       if(shown.length)fsVisualBars(board,(key==='low'?'Lowest observed score':key==='attacks'?'Most attacks':key==='efficiency'?'Score per attack':'Highest score'),shown.map(m=>[m.name||'Player #'+m.id,metric(m),'#f87171']),fmt);
       for(const m of rows.slice(0,memberLimit)){const row=make('div',null,board,'fs-history-member');const who=make('div',null,row);link(m.name||'Player #'+m.id,'profiles.php?XID='+m.id,who);make('small',fmt(m.score)+' pts | '+fmt(m.attacks)+' hits',who,'sx-caption');const metricBox=make('div',null,row);make('strong',fmt(efficiency(m.score,m.attacks)),metricBox);make('small','pts/hit',metricBox,'sx-caption');}
       if(rows.length>memberLimit)button('Show more ('+(rows.length-memberLimit)+')',board,()=>{memberLimit+=15;drawMembers();});
      }
      sort.onchange=()=>{memberLimit=5;drawMembers();};drawMembers();
      make('small','Official historical score per attack; not energy efficiency or battle strength.',content,'sx-caption');loaded=true;
     }catch(e){if(live()&&details.open&&content.isConnected&&token===serial){content.replaceChildren();emptyState(content,'Report unavailable',warLoadError(e));button('Retry',content,()=>void loadReport());}}
    }
    details.ontoggle=()=>{if(details.open&&!loaded)void loadReport();else if(!details.open)serial++;};
   }
  }
  if(!shown.length)emptyState(list,'No matching wars','Change the result filter.');if(shown.length>limit)button('Show all '+shown.length+' matching wars',body,()=>{limit=prefs.limit=shown.length;draw();});
  if(wins+losses!==wars.length)make('small',(wars.length-wins-losses)+' result(s) unverified',body,'sx-caption');
 }
 async function load(){
  if(!live()||busy)return;busy=true;last=Date.now();refresh.disabled=true;
  if(!history){body.replaceChildren();loadingState(body,'Reading ranked wars');}
  try{
   const r=await v3('war-opponent-history','GET',auth);if(!live())return;
   if(r?.phase?.warId!==warId||r.phase.opponentId!==opponentId)throw warProjectionError(r,warId);
   if(!r.history){history=null;body.replaceChildren();emptyState(body,'History awaiting collection','Refresh after the shared Worker has collected official ranked wars.');meta.textContent='Not collected';return;}
   if(r.history.opponentId!==opponentId||!Array.isArray(r.history.wars)||!Number.isFinite(r.history.at))throw warProjectionError(r,warId);
   history=r.history;draw();meta.textContent='Official Torn history | '+stamp(history.at)+(Date.now()-history.at>3600000?' | Stale':'');
  }catch(e){if(live()){if(!history){body.replaceChildren();emptyState(body,'History unavailable','Refresh to retry.');}meta.textContent=warLoadError(e);}}
  finally{busy=false;refresh.disabled=false;}
 }
 void load();return {tick:()=>{if(live()&&!body.querySelector('details[open]')&&Date.now()-last>=300000)void load();}};
}
