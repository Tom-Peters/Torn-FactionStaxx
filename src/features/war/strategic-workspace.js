function renderStrategicWar(host,auth,fresh){
 const panel=make('div',null,host,'sx-card fs-strategy-report');make('h3','Ranked war performance',panel);
 const tabs=make('div',null,panel,'sx-tabs fs-operation-tabs'),body=make('div',null,panel);tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Ranked archive period');
 let epoch=0;const buttons=[7,30,90].map(days=>[days,button(days+'d',tabs,()=>{if(fresh()&&strategicDays!==days){strategicDays=days;void load()}})]);
 const share=n=>Number.isFinite(n)?(100*n).toFixed(1)+'%':'--';
 async function load(){
  const turn=++epoch,days=strategicDays,live=()=>fresh()&&turn===epoch&&panel.isConnected;
  for(const [d,b] of buttons)b.setAttribute('aria-pressed',String(d===days));
  body.replaceChildren();loadingState(body,'Reading ranked combat history');
  try{
   const payload=await v3('war-intel?section=strategy&days='+days+'&strategic=1&withAccess=1','GET',auth);
   if(!live())return;
   const access=payload?.accessVersion===1?payload.access:await v3('me','GET',auth);
   if(!live())return;
   if(accessSignature(access)!==accessSignature(verified)){invalidateConnection();drawIdentity();return}
   const data=(payload?.accessVersion===1?payload.data:payload)?.strategy;
   if(data?.version!==1)throw Error('Strategic report unavailable');
   body.replaceChildren();draw(data,live);
  }catch(e){if(!live())return;if(e.status===401||e.status===403){invalidateConnection();drawIdentity();return}body.replaceChildren();make('p','Ranked war report unavailable. Retry or check for a server update.',body,'sx-caption');button('Retry',body,()=>void load())}
 }
 function draw(data,live){
  const t=data.totals||{},players=Array.isArray(data.players)?data.players:[],totals=strategicWarMetrics(t),grid=make('div',null,body,'fs-member-grid'),difference=totals.net;
  const m=(label,value,color,note)=>memberTile(grid,label,value,value==='--'||value==='\u2014'?'#a6b9cb':color,note);
  m('Ranked wins',fmt(t.wins),'#4ade80','Observed outgoing wins');
  m('Wins conceded',fmt(t.conceded),'#f87171','Observed enemy wins');
  m('Net win count',Number.isFinite(difference)?(difference>0?'+':'')+fmt(difference):'--',difference===null?'#a6b9cb':difference>=0?'#4ade80':'#f87171','Not respect or war score');
  m('Outgoing / incoming',fmt(t.outgoing)+' / '+fmt(t.incoming),'#38bdf8','Ranked encounters');
  m('Observed win share',share(totals.winShare),'#38bdf8',fmt(totals.wins)+' / '+fmt(totals.outgoing)+' outgoing encounters');
  m('Known attack energy',fmt(totals.knownEnergy),'#a78bfa',fmt(totals.unknownEnergy)+' outcomes without energy estimate');
  if(Number.isFinite(totals.winShare)){const win=make('div',null,body,'sx-card fs-war-share'),head=make('div',null,win,'sx-row');make('strong','Outgoing win share',head);make('strong',share(totals.winShare),head,'sx-good');const track=make('div',null,win,'fs-war-share-track'),fill=make('span',null,track);fill.style.width=(100*totals.winShare)+'%';make('p',fmt(totals.wins)+' wins / '+fmt(totals.outgoing)+' recorded outgoing encounters',win,'sx-caption');}
  make('p','Energy covers archived ranked encounters only, not total energy spent during war. Non-ranked attacks, friendly attacks, travel and missing records are not included.',body,'sx-caption');
  make('p','Archive window: '+tctDate(data.start*1000)+' to '+tctDate(data.asOf*1000)+' TCT. '+fmt(t.encounters)+' matching records. '+data.method,body,'sx-caption');
  if(!t.encounters){make('p','No qualifying ranked encounters captured in this period.',body,'sx-caption');return}
  const activity=make('details',null,body,'sx-card fs-member-detail');make('summary','Daily and hourly patterns',activity);
  activity.ontoggle=()=>{
   if(!activity.open||!live()||activity.childElementCount>1)return;
   const daily=new Map((data.daily||[]).map(d=>[d.day,d])),values=[];
   for(let day=data.start;day<=data.asOf&&values.length<data.days;day+=86400)values.push({day,...daily.get(day)});
   const peak=Math.max(1,...values.flatMap(d=>[d.wins||0,d.conceded||0]));
   make('h4','Daily ranked outcomes',activity);
   chartScale(activity,fmt(peak),'Daily chart maximum');const chart=make('div',null,activity,'fs-strategy-chart');chart.setAttribute('role','img');chart.setAttribute('aria-label','Daily observed wins and conceded outcomes; see daily values below.');
   for(const d of values){
    const group=make('div',null,chart);group.title=tctDate(d.day*1000)+' / Wins '+fmt(d.wins)+' / Conceded '+fmt(d.conceded);
    for(const [value,color] of [[d.wins,'#4ade80'],[d.conceded,'#f87171']]){const bar=make('span',null,group);evidenceBar(bar,value,peak,color)}
   }
   chartDates(activity,tctDate(data.start*1000),tctDate(data.asOf*1000));chartKey(activity,[['Wins','#4ade80'],['Conceded','#f87171'],['No archive evidence','#526176']]);make('p','No archive evidence is not a confirmed zero.',activity,'sx-caption');
   const dailyDetails=make('details',null,activity,'fs-member-detail');make('summary','Daily outcome values / '+values.length+' days',dailyDetails);for(const d of values){const row=make('div',null,dailyDetails,'sx-row');make('span',tctDate(d.day*1000),row);const counts=make('div',null,row,'fs-chart-counts');make('strong',fmt(d.wins),counts,'sx-good');make('span',' / ',counts,'sx-caption');make('strong',fmt(d.conceded),counts,'sx-warn');}
   make('h4','Hour of day (TCT)',activity);
   const hours=new Map((data.hourly||[]).map(h=>[h.hour,h])),max=Math.max(1,...(data.hourly||[]).map(h=>h.encounters||0)),heat=make('div',null,activity,'fs-strategy-hours');
   for(let h=0;h<24;h++){const value=hours.get(h)?.encounters,cell=make('div',null,heat),hour=String(h).padStart(2,'0');cell.dataset.evidence=Number.isFinite(value)?value===0?'zero':'known':'missing';cell.style.background=Number.isFinite(value)?'rgba(56,189,248,'+(0.06+0.42*value/max)+')':'#26374e';make('span',hour+':00',cell,'fs-heat-hour');make('strong',fmt(value),cell,'fs-heat-count');cell.title=hour+':00 / '+fmt(value)+' archived encounters'}
   chartKey(activity,[['Lower volume','#15364e'],['Higher volume','#276686'],['No archive evidence','#526176']]);make('p','Counts are observed archived encounters by hour, not player availability or a prediction.',activity,'sx-caption');
  };
  const history=make('details',null,body,'sx-card fs-member-detail');make('summary','Opposition history / '+(data.opponents||[]).length+' factions',history);
  history.ontoggle=()=>{
   if(!history.open||!live()||history.childElementCount>1)return;
   const area=make('div',null,history);let key='wins',reverse=false;
   function drawOpponents(){
    if(!live())return;area.replaceChildren();
    const wrap=mobileTableWrap(area,'Ranked opposition history'),table=make('table',null,wrap,'fs-roster-table fs-wide-table fs-roster-compare'),head=make('tr',null,make('thead',null,table));
    for(const [k,label] of [['name','Faction'],['wins','Wins'],['conceded','Conceded'],['net','Net wins'],['winShare','Win share']]){const th=make('th',null,head);warSortHeader(th,label,k,key,reverse,()=>{if(live()){reverse=key===k?!reverse:false;key=k;drawOpponents()}});}
    const tbody=make('tbody',null,table);
    for(const o of (data.opponents||[]).slice().sort((a,b)=>strategicWarCompare(a,b,key,reverse))){const tr=make('tr',null,tbody),name=make('td',null,tr),v=strategicWarMetrics(o);link('Faction #'+o.opponent,'/factions.php?step=profile&ID='+o.opponent,name);make('div',tctDate(o.earliest*1000)+' to '+tctDate(o.latest*1000),name,'sx-caption');for(const [value,tone] of [[fmt(v.wins),'good'],[fmt(v.conceded),'warn'],[fmt(v.net),v.net===null?'unknown':v.net<0?'warn':'normal'],[share(v.winShare),v.winShare===null?'unknown':'normal']]){const td=make('td',value,tr);td.dataset.tone=tone;}}
    if(!data.opponents?.length)make('p','No captured opposition history.',area,'sx-caption');
    make('p','Grouped by opposing faction; multiple wars against the same faction may be combined. Net wins do not measure war score.',area,'sx-caption');
   }drawOpponents();
  };
  const contribution=make('div',null,body,'sx-card');make('h4','Member ranked contribution',contribution);
  const search=make('input',null,contribution);search.type='search';search.placeholder='Member name or ID';search.autocomplete='off';search.setAttribute('aria-label','Find ranked war contributor');search.style.width='100%';
  const columns=[['name','Member'],['wins','Wins'],['conceded','Conceded'],['outgoing','Outgoing'],['incoming','Incoming'],['net','Net wins'],['winShare','Win share'],['knownEnergy','Known E'],['unknownEnergy','Unknown E outcomes']];
  const filterGrid=make('div',null,contribution,'fs-operation-filters');const sort=caseSelect(filterGrid,'Sort by',columns,'wins');
  const filter=caseSelect(filterGrid,'Show',[['all','All archived contributors'],['outgoing','Outgoing encounters'],['conceded','Wins conceded'],['net-negative','Negative net wins'],['energy-gap','Incomplete energy evidence']],'all');
  let reverse=false,view='overview';const controls=make('div',null,contribution,'sx-tabs');
  const presets=make('div',null,contribution,'sx-tabs fs-war-presets'),presetButtons=[];presets.setAttribute('role','group');presets.setAttribute('aria-label','Ranked contribution columns');for(const [key,label] of [['overview','Results'],['encounters','Encounters'],['energy','Energy'],['all','All columns']])presetButtons.push([key,button(label,presets,()=>{if(live()&&view!==key){view=key;drawMembers()}})]);
  const direction=button('Reverse sort',controls,()=>{if(live()){reverse=!reverse;drawMembers()}});
  const reset=button('Clear filters',controls,()=>{if(live()){search.value='';sort.value='wins';filter.value='all';reverse=false;drawMembers()}});
  const count=make('p','',contribution,'sx-caption');count.setAttribute('role','status');
  const rows=make('div',null,contribution);
  function drawMembers(){
   if(!live())return;rows.replaceChildren();const q=search.value.trim().toLowerCase(),list=players.filter(m=>(String(m.name).toLowerCase().includes(q)||String(m.player).includes(q))&&strategicWarMatches(strategicWarMetrics(m),filter.value)).sort((a,b)=>strategicWarCompare(a,b,sort.value,reverse));
   for(const [key,b] of presetButtons)b.setAttribute('aria-pressed',String(view===key));
   count.textContent=list.length+' / '+players.length+' archived contributors';direction.setAttribute('aria-pressed',String(reverse));direction.textContent=reverse?'Reversed sort':'Default sort';reset.disabled=!q&&sort.value==='wins'&&filter.value==='all'&&!reverse;
   if(!list.length){emptyState(rows,'No matching archived contributors','Change the search, filters or archive period.');return;}
   const wrap=mobileTableWrap(rows,'Ranked war member contribution table');
   const table=make('table',null,wrap,'fs-roster-table fs-wide-table fs-roster-compare');table.style.width='100%';const head=make('tr',null,make('thead',null,table));
   const visible=warColumnPreset(view);for(const key of visible){const label=columns.find(([k])=>k===key)[1],th=make('th',null,head);warSortHeader(th,label,key,sort.value,reverse,()=>{if(!live())return;reverse=sort.value===key?!reverse:false;sort.value=key;drawMembers()});}
   const tbody=make('tbody',null,table),frag=document.createDocumentFragment();
   for(const m of list){const tr=make('tr',null,frag),name=make('td',null,tr),v=strategicWarMetrics(m);link(m.name||'#'+m.player,'/profiles.php?XID='+m.player,name);circleMemberButton(name,m.player,'reports',live,'Intel');
    const metricKeys={wins:'rankedWins',outgoing:'rankedHits',knownEnergy:'rankedEnergy'};for(const column of visible.slice(1)){const value=v[column],key=metricKeys[column]||column;const cell=make('td',key==='winShare'?share(value):key==='net'&&value>0?'+'+fmt(value):fmt(value),tr);cell.dataset.metric=key;if(!Number.isFinite(value))cell.dataset.unknown='true';else if(key==='unknownEnergy'&&value>0||key==='net'&&value<0)cell.dataset.tone='warn';else if(key==='net'&&value>0)cell.dataset.tone='good';}
   }
   tbody.append(frag);make('p','Includes former members with archived ranked encounters. A negative net win count is not proof of poor performance; opponent strength, defensive exposure and assignment differ. Unknown values sort last.',rows,'sx-caption');
  }
  search.oninput=drawMembers;sort.onchange=()=>{reverse=false;drawMembers()};filter.onchange=drawMembers;drawMembers();
 }
 void load();
}
