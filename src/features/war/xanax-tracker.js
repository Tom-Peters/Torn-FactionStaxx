function fsXanaxCellTone(value){
 return !Number.isSafeInteger(value)||value<0?'unknown':value>=3?'good':value===2?'two':value===1?'warn':'zero';
}
// Summarise actual public readings, with missing readings explicitly separate.
function fsXanaxDistribution(members,read){
 const counts={good:0,two:0,warn:0,zero:0,unknown:0};
 for(const member of members)counts[fsXanaxCellTone(read(member))]++;
 return counts;
}
function renderFactionXanax(parent,valid=()=>true){
 const box=make('section',null,parent,'sx-card fs-xanax-tracker');
 const {refresh}=fsToolbar(box,'Xanax tracker',()=>void load());
 const auth=session?.token,player=verified?.id;
 const live=()=>box.isConnected&&valid()&&!!auth&&session?.token===auth&&verified?.id===player&&session.expires>Date.now()&&verified?.groups?.some(g=>g==='inner_circle'||g==='leadership')&&['stats_all','activity_all','reports','review'].every(p=>verified.permissions?.includes(p));
 const css=make('style',null,box);css.textContent=`
 #factionstaxx-root .fs-xanax-tracker{min-width:0;padding:8px!important}
 #factionstaxx-root .fs-xanax-tracker .fs-xan-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;margin:8px 0}
 #factionstaxx-root .fs-xanax-tracker .fs-xan-kpi{padding:8px 4px;text-align:center;border:1px solid #30475e;border-radius:8px;background:#102338;min-width:0}
 #factionstaxx-root .fs-xanax-tracker .fs-xan-kpi strong{font-size:22px;line-height:1.25;display:block;color:#eaf5ff;font-variant-numeric:tabular-nums}
 #factionstaxx-root .fs-xanax-tracker .fs-xan-kpi small{display:block;font-size:11px;color:#b9cbdc;overflow-wrap:anywhere}
 #factionstaxx-root .fs-xanax-tracker .fs-xan-controls{display:flex;flex-wrap:wrap;gap:5px;margin:7px 0;align-items:center}
 #factionstaxx-root .fs-xanax-tracker .fs-xan-controls button{min-height:36px;padding:5px 9px;font-size:12px}
 #factionstaxx-root .fs-xanax-tracker .fs-xan-controls button[aria-pressed=true]{background:#164e63;color:#e0f2fe;border-color:#38bdf8}
 #factionstaxx-root .fs-xanax-tracker .fs-xan-legend{display:flex;gap:5px;flex-wrap:wrap;align-items:center;font-size:11px;margin:8px 0;color:#b9cbdc}
 #factionstaxx-root .fs-xanax-tracker .fs-xan-scroll{overflow-x:auto;max-width:100%;border:1px solid #30475e;border-radius:8px}
 #factionstaxx-root .fs-xanax-tracker .fs-xan-table{width:100%;border-collapse:separate;border-spacing:0;table-layout:auto;font-variant-numeric:tabular-nums}
 #factionstaxx-root .fs-xanax-tracker .fs-xan-table :is(th,td){padding:6px 4px;text-align:center;border-bottom:1px solid #30475e;white-space:nowrap;font-size:12px}
 #factionstaxx-root .fs-xanax-tracker .fs-xan-table th{background:#102338;color:#c6d7e7;font-weight:700}
 #factionstaxx-root .fs-xanax-tracker .fs-xan-table tbody td{background:#152b40;color:#e6f0fa}
 #factionstaxx-root .fs-xanax-tracker .fs-xan-table tbody tr:nth-child(even) td{background:#1b3249}
 #factionstaxx-root .fs-xanax-tracker .fs-xan-table :is(th,td):first-child{text-align:left;position:sticky;left:0;z-index:1;box-shadow:1px 0 #30475e;min-width:90px}
 #factionstaxx-root .fs-xanax-tracker .fs-xan-table td:first-child button{background:transparent;border:0;color:#d9eeff;font-weight:750;text-align:left;padding:4px;min-height:30px!important;max-width:155px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px}
 #factionstaxx-root .fs-xanax-tracker .fs-xan-table tr[data-selected=true] td:first-child{box-shadow:inset 3px 0 #38bdf8,1px 0 #30475e}
 #factionstaxx-root .fs-xanax-tracker .fs-xan-value{display:inline-flex;align-items:center;justify-content:center;min-width:24px;min-height:24px;border:1px solid transparent;border-radius:5px;padding:2px 5px;font-size:14px;font-weight:800;box-sizing:border-box}
 #factionstaxx-root .fs-xanax-tracker .fs-xan-value[data-tone=good]{background:#153f32;color:#86efac;border-color:#27694f}
 #factionstaxx-root .fs-xanax-tracker .fs-xan-value[data-tone=two]{background:#123e58;color:#7dd3fc;border-color:#286a92}
 #factionstaxx-root .fs-xanax-tracker .fs-xan-value[data-tone=warn]{background:#4b3919;color:#fde68a;border-color:#806020}
 #factionstaxx-root .fs-xanax-tracker .fs-xan-value[data-tone=zero]{background:#492735;color:#fda4af;border-color:#854352}
 #factionstaxx-root .fs-xanax-tracker .fs-xan-value[data-tone=unknown]{background:#26384a;color:#a9bacc;border-color:#455b70}
 #factionstaxx-root .fs-xanax-tracker .fs-xan-history{margin-top:8px;padding:8px;border:1px solid #30475e;border-radius:8px}
 #factionstaxx-root .fs-xanax-tracker .fs-xan-history-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(49px,1fr));gap:5px;margin:8px 0}
 #factionstaxx-root .fs-xanax-tracker .fs-xan-history-grid>div{text-align:center}
 #factionstaxx-root .fs-xanax-tracker .fs-xan-history-grid small{display:block;margin-bottom:3px;color:#b9cbdc;font-size:11px}
 @media(max-width:500px){#factionstaxx-root .fs-xanax-tracker .fs-xan-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}#factionstaxx-root .fs-xanax-tracker .fs-xan-table td:first-child button{max-width:105px}}
 `;
 make('p','All members \u00b7 public Torn stats \u00b7 days reset at 00:00 TCT',box,'sx-caption');
 const prefs=fsViewState('faction-xanax',()=>({days:7,sort:'yesterday',query:'',filter:'all',layout:'summary',selected:null}));
 const overview=make('div',null,box,'fs-xan-kpis');
 const controls=make('div',null,box,'fs-xan-controls'),periods=[],layouts=[];
 const detailed=id=>id==='energy'||id==='funding';
 for(const d of [7,14,30])periods.push([d,button(d+'d',controls,()=>{if(live()&&!detailed(prefs.layout)&&prefs.days!==d){prefs.days=d;void load()}})]);
 for(const [id,label] of [['summary','Summary'],['daily','Daily grid'],['energy','Energy'],['funding','Faction supply']])layouts.push([id,button(label,controls,()=>{if(!live()||prefs.layout===id)return;const changed=detailed(prefs.layout)!==detailed(id);prefs.layout=id;if(changed){data=null;overview.replaceChildren();output.replaceChildren();void load()}else draw()})]);
 const search=make('input',null,box);search.type='search';search.placeholder='Find member';search.setAttribute('aria-label','Find Xanax tracker member');search.value=prefs.query;search.style.width='100%';
 const options=make('div',null,box,'fs-operation-filters');
 const sort=caseSelect(options,'Sort',[['yesterday','Yesterday: lowest first'],['today','Today: lowest first'],['average','Average: lowest first'],['highest','Average: highest first'],['name','Name A-Z']],prefs.sort);
 const filters=make('div',null,box,'fs-xan-controls'),filterButtons=[];
 for(const [id,label] of [['all','All'],['below','Yesterday 0\u20131'],['zero','Yesterday 0'],['missing','Missing today'],['review','Needs review'],['leave','On leave']])filterButtons.push([id,label,button(label,filters,()=>{if(live()){prefs.filter=id;draw()}})]);
 const legend=make('div',null,box,'fs-xan-legend');
 const good=v=>Number.isSafeInteger(v)&&v>=0,number=v=>good(v)?String(v):'\u2014',yesterday=m=>m.days?.[0]?.value??null;
 const pill=(host,v)=>{const el=make('span',number(v),host,'fs-xan-value');el.dataset.tone=fsXanaxCellTone(v);el.setAttribute('aria-label',good(v)?v+' Xanax':'No reading');return el;};
 for(const v of [3,2,1,0,null])pill(legend,v);make('span','3+ / 2 / 1 / 0 / no reading',legend);
 const meta=make('p','Reading cached public statistics...',box,'sx-caption');meta.setAttribute('role','status');
 const output=make('div',null,box);let data=null,serial=0;
 const dayLabel=d=>new Date(d*1000).toISOString().slice(5,10).split('-').reverse().join('/');
 const kpi=(label,value,note)=>{const c=make('div',null,overview,'fs-xan-kpi');make('small',label,c);make('strong',value,c);make('small',note,c);};
 function drawEnergy(funding=false){
  const field=funding?'funding':'energy',sortKey=funding?'fundingSort':'energySort';
  const members=data.members,keys=funding?[['xanax','Taken'],['factionUsed','Faction used'],['withdrawn','Withdrawn'],['returned','Returned'],['unattributed','Unattributed']]:[['xanaxNominal','Xanax E*'],['refills','Refills'],['cans','Cans'],['gym','Gym E'],['attacks','Attack E'],['ranked','War E\u00b9']];
  const totalDays=members.reduce((n,m)=>n+(m[field]?.eligibleDays||0),0);
  for(const [key,label] of (funding?keys.slice(0,4):[['xanaxNominal','Xanax E*'],['gym','Gym E captured'],['attacks','Attack E captured'],['refills','Refills recorded']])){
   const observed=members.filter(m=>good(m[field]?.[key]?.value)),days=observed.reduce((n,m)=>n+m[field][key].days,0);
   kpi(label,observed.length?observed.reduce((n,m)=>n+m[field][key].value,0).toLocaleString('en-GB'):'\u2014',days+'/'+totalDays+' member-days');
  }
  if(funding){const covered=members.reduce((n,m)=>n+(m.funding?.completeDays||0),0),conflicts=members.reduce((n,m)=>n+(m.funding?.conflictDays||0),0);make('p','Last 7 completed TCT days \u00b7 armoury coverage '+covered+'/'+totalDays+' member-days \u00b7 '+conflicts+' mismatched member-days. Taken = public counter. Faction used = recorded consumption. Withdrawn and returned are stock movements, not consumption. Unattributed is NOT confirmed personal supply; earlier withdrawals or other sources may explain it. Incomplete counts are minimums; \u2014 means no evidence.',output,'sx-caption');}
  else make('p','Last 7 completed TCT days \u00b7 *250 E per Xanax, nominal only. Refill and can counts are not converted to energy. Gym/attack figures are captured amounts, not complete expenditure. \u00b9War E is part of Attack E. No net balance is inferred.',output,'sx-caption');
  const q=prefs.query.trim().toLowerCase(),chosen=prefs[sortKey]||(funding?'factionUsed':'gym');
  const shown=members.filter(m=>!q||String(m.name).toLowerCase().includes(q)||String(m.id).includes(q)).sort((a,b)=>{
   const x=a[field]?.[chosen]?.value,y=b[field]?.[chosen]?.value;return Number(!good(x))-Number(!good(y))||(good(x)&&good(y)?y-x:0)||String(a.name).localeCompare(String(b.name));
  });
  const sortbar=make('div',null,output,'fs-xan-controls');for(const [key,label] of keys){const b=button(label,sortbar,()=>{prefs[sortKey]=key;draw()});b.setAttribute('aria-pressed',String(chosen===key));}
  const wrap=make('div',null,output,'fs-xan-scroll');wrap.setAttribute('role','region');wrap.setAttribute('aria-label',funding?'Seven-day faction supply comparison':'Seven-day energy comparison');wrap.tabIndex=0;
  const table=make('table',null,wrap,'fs-xan-table'),header=make('tr',null,make('thead',null,table));
  for(const label of ['Member',...keys.map(k=>k[1])]){const th=make('th',label,header);th.scope='col';}
  const body=make('tbody',null,table),detail=make('section',null,output,'fs-xan-history');detail.hidden=true;
  const format=v=>good(v)?v.toLocaleString('en-GB'):'\u2014';
  function select(m){
   prefs.selected=m?.id??null;detail.replaceChildren();detail.hidden=!m;
   for(const tr of body.children)tr.dataset.selected=String(!!m&&Number(tr.dataset.player)===m.id);
   if(!m)return;
   const h=make('div',null,detail,'sx-row');make('strong',m.name+(funding?' \u00b7 Xanax supply by day':' \u00b7 Energy by day'),h);button('Close',h,()=>select(null));
   const w=make('div',null,detail,'fs-xan-scroll'),t=make('table',null,w,'fs-xan-table'),head=make('tr',null,make('thead',null,t));
   for(const l of ['Date',...keys.map(k=>k[1])])make('th',l,head).scope='col';
   if(funding)make('p',(m.funding?.completeDays??0)+'/'+(m.funding?.eligibleDays??0)+' days with complete parsed armoury evidence \u00b7 '+(m.funding?.conflictDays??0)+' mismatches',detail,'sx-caption');
   const b=make('tbody',null,t);for(const d of m[field]?.days||[]){const tr=make('tr',null,b);const date=make('td',dayLabel(d.day),tr);if(funding&&d.inconsistent){date.textContent+=' !';date.title='Recorded faction use exceeds public count';}for(const [k] of keys)make('td',format(d[k]),tr);}
   link('Torn profile','profiles.php?XID='+m.id,detail);
  }
  for(const m of shown){
   const tr=make('tr',null,body);tr.dataset.player=String(m.id);const nameCell=make('td',null,tr);button(m.name,nameCell,()=>select(prefs.selected===m.id?null:m));if(funding){const note=make('small',(m.funding?.completeDays??0)+'/'+(m.funding?.eligibleDays??0)+'d armoury'+(m.funding?.conflictDays?' \u00b7 '+m.funding.conflictDays+' !':''),nameCell,'sx-caption');note.style.display='block';}
   for(const [k] of keys){const c=make('td',null,tr),v=m[field]?.[k];make('strong',format(v?.value),c);make('small',(v?.days??0)+'/'+(m[field]?.eligibleDays??0)+'d',c,'sx-caption').style.display='block';}
  }
  if(!shown.length)emptyState(output,'No matching members','Try another search.');
  const selected=shown.find(m=>m.id===prefs.selected);if(selected)select(selected);
 }
 function draw(){
  if(!live()||!data)return;
  overview.replaceChildren();output.replaceChildren();
  for(const [id,b] of layouts)b.setAttribute('aria-pressed',String((prefs.layout||'summary')===id));
  const energy=detailed(prefs.layout);options.hidden=energy;filters.hidden=energy;legend.hidden=energy;for(const [,b] of periods)b.hidden=energy;
  if(energy){const funding=prefs.layout==='funding';if((funding?data.fundingDays:data.energyDays)===7)drawEnergy(funding);else emptyState(output,funding?'Faction supply comparison unavailable':'Energy comparison unavailable','Refresh after CoreStaxx has updated.');return;}
  const members=data.members,today=members.filter(m=>good(m.today)),prev=members.filter(m=>good(yesterday(m))),known=members.reduce((n,m)=>n+(m.knownDays||0),0);
  const sum=(a,key)=>a.length?a.reduce((n,m)=>n+key(m),0):null;
  kpi('Today',number(sum(today,m=>m.today)),today.length+'/'+members.length+' reported');
  kpi('Yesterday',number(sum(prev,yesterday)),prev.length+'/'+members.length+' reported');
  kpi(data.days+'d avg / day',known?(members.reduce((n,m)=>n+(m.total??0),0)/known).toFixed(2):'\u2014',known+' observed member-days');
  kpi('No reading today',String(members.length-today.length),'Not zero');
  if(Number.isFinite(data.target)){const t=make('small',data.target>0?'Current '+(data.phase||'training')+' target: '+data.target+' Xanax / day \u00b7 3+ excellent':'Current '+(data.phase||'unknown')+' phase \u00b7 target paused',overview,'sx-caption');t.style.gridColumn='1 / -1';}
  if(prefs.layout==='summary'&&members.length){
   const comparisons=make('div',null,output,'fs-xan-comparison-grid');
   const bands=[['3 or more','good','#86efac'],['2','two','#7dd3fc'],['1','warn','#fbbf24'],['0','zero','#f87171'],['No reading','unknown','#94a3b8']];
   for(const [title,read] of [['Today (partial)',m=>m.today],['Yesterday (completed day)',yesterday]]){
    const counts=fsXanaxDistribution(members,read);
    fsVisualBars(comparisons,title,bands.map(([label,tone,colour])=>[label,counts[tone],colour]),v=>fmt(v)+(v===1?' member':' members'),members.length);
   }
   make('p','All faction members; no reading is not zero use. Today is incomplete. Leave and phase-specific targets are assessed separately.',output,'sx-caption');
  }
  const matches=(m,id)=>id==='all'||id==='missing'&&!good(m.today)||id==='below'&&good(yesterday(m))&&yesterday(m)<2||id==='zero'&&yesterday(m)===0||id==='review'&&m.performance?.review===true&&!m.todayAbsent||id==='leave'&&m.todayAbsent===true;
  for(const [id,label,b] of filterButtons){b.setAttribute('aria-pressed',String(prefs.filter===id));b.textContent=label+' ('+members.filter(m=>matches(m,id)).length+')';}
  const key=m=>prefs.sort==='today'?m.today:prefs.sort==='yesterday'?yesterday(m):m.average,q=prefs.query.trim().toLowerCase();
  const shown=members.filter(m=>(!q||String(m.name).toLowerCase().includes(q)||String(m.id).includes(q))&&matches(m,prefs.filter)).sort((a,b)=>{
   const x=key(a),y=key(b);return (prefs.sort==='name'?0:Number(!Number.isFinite(x))-Number(!Number.isFinite(y))||(Number.isFinite(x)&&Number.isFinite(y)?(prefs.sort==='highest'?y-x:x-y):0))||String(a.name).localeCompare(String(b.name));
  });
  make('p',shown.length+' / '+members.length+' members \u00b7 tap a name for history'+(prefs.layout==='daily'?' \u00b7 swipe for dates':''),output,'sx-caption');
  if(!shown.length){emptyState(output,'No matching members','Try a different filter.');return;}
  const daily=prefs.layout==='daily',dates=Array.from({length:data.days},(_,i)=>data.day-(i+1)*86400);
  const wrap=make('div',null,output,'fs-xan-scroll');wrap.setAttribute('role','region');wrap.setAttribute('aria-label','Xanax comparison table');wrap.tabIndex=0;
  const table=make('table',null,wrap,'fs-xan-table');table.setAttribute('aria-label','Xanax taken by faction member');
  const header=make('tr',null,make('thead',null,table));
  for(const label of ['Member','Today',...(daily?dates.map(dayLabel):['Yday']),data.days+'d avg',...(!daily&&members.some(m=>m.performance)?['Refills 7d','Review']:[])]){const th=make('th',label,header);th.scope='col';}
  const body=make('tbody',null,table),detail=make('section',null,output,'fs-xan-history');detail.hidden=true;
  function selectMember(m){
   prefs.selected=m?.id??null;detail.replaceChildren();detail.hidden=!m;
   for(const tr of body.children)tr.dataset.selected=String(!!m&&Number(tr.dataset.player)===m.id);
   if(!m)return;
   const h=make('div',null,detail,'sx-row');make('strong',m.name+' \u00b7 daily history',h);button('Close',h,()=>selectMember(null));
   make('p','Today checked '+(good(m.today)&&Number.isFinite(m.todayAt)?stamp(m.todayAt*1000):'not available')+' \u00b7 '+m.knownDays+'/'+data.days+' completed days observed',detail,'sx-caption');
   if(m.performance){const p=m.performance;make('p','Last 7 completed days \u00b7 '+p.met+'/'+p.known+' observed Xanax target days met \u00b7 '+p.refillMet+'/'+p.refillKnown+' observed refill days met \u00b7 '+(p.review?'persistent shortfall':p.known>=3?'no persistent shortfall identified':'insufficient target evidence'),detail,'sx-caption');}
   const history=new Map((m.days||[]).map(d=>[d.day,d.value]));
   const readings=[...dates].reverse().map(day=>({day:day*1000,value:good(history.get(day))?history.get(day):null}));
   fsDailyLine(detail,'Completed-day Xanax history',readings,v=>v.toLocaleString('en-GB',{maximumFractionDigits:2}),'#a78bfa');
   const g=make('div',null,detail,'fs-xan-history-grid');
   for(const d of [{day:data.day,value:m.today,refills:m.todayRefill,target:m.todayTarget,absent:m.todayAbsent},...(m.days||[])]){const c=make('div',null,g);make('small',d.day===data.day?'Today':dayLabel(d.day),c);pill(c,d.value);if(m.performance){make('small',d.absent?'Leave':Number.isFinite(d.target)&&d.target>0?'Target '+d.target:'Paused / unknown',c);make('small','R: '+number(d.refills),c);}}
   link('Torn profile','profiles.php?XID='+m.id,detail);
  }
  for(const m of shown){
   const tr=make('tr',null,body);tr.dataset.player=String(m.id);
   const cell=make('td',null,tr),name=button(m.name,cell,()=>selectMember(prefs.selected===m.id?null:m));name.title=m.name+' \u2014 daily history';
   const t=make('td',null,tr);pill(t,m.today);t.title=good(m.today)&&Number.isFinite(m.todayAt)?'Observed '+stamp(m.todayAt*1000):'No public reading';
   if(daily){const byDay=new Map((m.days||[]).map(d=>[d.day,d.value]));for(const d of dates)pill(make('td',null,tr),byDay.get(d));}
   else pill(make('td',null,tr),yesterday(m));
   const avg=make('td',null,tr);make('strong',Number.isFinite(m.average)?m.average.toFixed(2):'\u2014',avg);make('small',m.knownDays+'/'+data.days,avg,'sx-caption').style.display='block';avg.title='Completed days observed; missing and approved absence days excluded';
   if(!daily&&members.some(m=>m.performance)){const p=m.performance,r=make('td',null,tr);make('strong',p?.refillKnown?p.refillMet+'/'+p.refillKnown:'\u2014',r);r.title='Refill target met / observed eligible days in the last 7 completed days';const c=make('td',null,tr);const status=m.todayAbsent?'Leave':p?.review?'Review':p?.known>=3?'OK':'\u2014';const label=make('strong',status,c);label.style.color=m.todayAbsent?'#a9bacc':p?.review?'#fbbf24':p?.known>=3?'#86efac':'#a9bacc';c.title=p?p.missed+' missed of '+p.known+' observed eligible target days':'No performance evidence';}
  }
  const selected=shown.find(m=>m.id===prefs.selected);if(selected)selectMember(selected);else detail.hidden=true;
 }
 search.addEventListener('input',()=>{prefs.query=search.value;draw()});sort.onchange=()=>{prefs.sort=sort.value;draw()};
 async function load(){
  if(!live())return;const token=++serial,energy=detailed(prefs.layout),days=energy?7:prefs.days;refresh.disabled=true;
  for(const [id,b] of layouts)b.setAttribute('aria-pressed',String((prefs.layout||'summary')===id));options.hidden=energy;filters.hidden=energy;legend.hidden=energy;for(const [,b] of periods)b.hidden=energy;
  for(const [d,b] of periods)b.setAttribute('aria-pressed',String(d===days));
  meta.textContent='Reading '+days+' completed TCT days...';
  try{const result=await v3('roster?xanax='+days+(energy?'&energy=1':''),'GET',auth);if(!live()||token!==serial)return;if(!Array.isArray(result?.members)||result.days!==days||!Number.isFinite(result.day))throw Error('Invalid tracker response');data=result;meta.textContent='Report read '+stamp(result.asOf)+' \u00b7 public readings may lag';draw();}
  catch(e){if(live()&&token===serial){meta.textContent=data?'Refresh failed \u00b7 showing previous report ('+data.days+'d)':'Xanax tracker unavailable; refresh to retry.';if(!data){output.replaceChildren();emptyState(output,'No verified data','Check connection and CoreStaxx deployment.');}}}
  finally{if(token===serial)refresh.disabled=false;}
 }
 void load();
}
