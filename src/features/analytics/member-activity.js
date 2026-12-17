function activityMetricColor(key){
 if(['gym','trains','gain','rankedWins'].includes(key))return '#6ee7a0';
 if(['attacks','hitE','rankedHits','conceded'].includes(key))return '#fda4af';
 if(key==='mugs')return '#fbbf24';
 if(['drugCount','rankedEnergy','personal','refills','points','meds','cans','boosters'].includes(key))return '#c4b5fd';
 return '#7dd3fc';
}
function memberTile(parent,label,value,color,note=''){
 return fsMetricCard(parent,label,value,{classes:'sx-card fs-member-tile',color,note,labelClass:'fs-objective-label',valueClass:'fs-member-value'});
}
function activityLabel(e){
 if(e.kind==='gym')return ['Gym training','+'+fmt(e.gain)+' '+String(e.stat).toUpperCase()+(Number.isFinite(e.energy)?' / '+fmt(e.energy)+' E':'')];
 if(e.kind==='item')return [e.label+' used',fmt(e.count)+' / '+e.source];
 if(e.kind==='attack')return [e.mug?'Mug':e.win?'Attack won':'Attack recorded',Number.isFinite(e.energy)?fmt(e.energy)+' E':'Energy unknown'];
 if(e.kind==='refill')return [e.refill+' refill',Number.isFinite(e.points)?fmt(e.points)+' points':'Points unknown'];
 if(e.kind==='points')return ['Points used',fmt(e.points)];
 return ['Flight departed','Travel'];
}
function renderActivityDashboard(parent,days,yesterday,fresh,gains){
 const chart=make('div',null,parent);const grid=make('div',null,parent,'fs-member-grid fs-compact-metrics'),tiles={};
 const specs=[['gymEnergy','Gym energy','#38bdf8'],['gymGain','Stat gains','#4ade80'],['gymTrains','Gym trains','#a78bfa'],['attacks','Attacks','#f87171'],['mugs','Mugs','#fbbf24'],['attackEnergy','Attack energy','#f87171'],['points','Points used','#38bdf8'],['xanax','Xanax','#a78bfa'],['flights','Flights','#38bdf8'],['items','Items used','#4ade80'],['personal','Own items','#38bdf8'],['faction','Faction items','#4ade80'],['unknown','Unknown source','#94a3b8']];
 const evidence=make('section',null,parent,'fs-personal-detail-group');make('h3','Activity details',evidence,'fs-personal-group-title');
 const extra=fsVisualDetails(evidence,'More activity metrics');extra.hidden=!memberPref('extraActivity');fsDecorateDisclosure(extra,'dashboard');const extraGrid=make('div',null,extra,'fs-member-grid fs-compact-metrics');
 for(const [key,label,color] of specs){const primary=['gymGain','gymEnergy','gymTrains','attacks','attackEnergy','mugs','items','xanax'].includes(key);tiles[key]=memberTile(primary?grid:extraGrid,label,'--',color);}
 const sync=make('p','Reading activity evidence...',parent,'sx-caption');parent.insertBefore(sync,chart);sync.setAttribute('role','status');const overview=make('div',null,parent,'fs-responsive-chart-pair fs-personal-activity-overview');parent.insertBefore(overview,chart);overview.append(chart,grid);
 const reconcile=fsDetailPanel(evidence,'Item sources','sx-card fs-member-detail');fsDecorateDisclosure(reconcile,'storage');const itemSources=make('div',null,reconcile);
 const detail=make('details',null,evidence,'sx-card fs-member-detail');detail.open=false;detail.hidden=!memberPref('timeline');make('summary','Activity timeline',detail,'fs-timeline-summary');const timelineTitle=fsDecorateDisclosure(detail,'chart');
 const filterLabel=make('label','Activity type',detail,'sx-field fs-personal-filter');const filter=fsLabeledSelect(filterLabel,'Filter activity timeline');
 for(const [key,label] of [['all','All captured activity'],['gym','Gym'],['item','Items'],['attack','Attacks'],['refill','Refills'],['points','Points'],['flight','Travel']]){const o=make('option',label,filter);o.value=key}
 const hoursHost=make('div',null,parent,'fs-personal-hours');parent.insertBefore(hoursHost,evidence);const list=make('div',null,detail);let rows=[],limit=12,selectedHour=null;
 const draw=()=>{timelineTitle.textContent='Activity timeline \u00b7 '+fmt(rows.length)+' captured'+(selectedHour===null?'':' / '+String(selectedHour).padStart(2,'0')+':00 TCT');if(!detail.open)return;list.replaceChildren();const shown=rows.filter(e=>(filter.value==='all'||e.kind===filter.value)&&(selectedHour===null||new Date(e.at).getUTCHours()===selectedHour));for(const e of shown.slice(0,limit)){const [label,desc]=activityLabel(e),row=make('div',null,list,'sx-row fs-activity-event'),left=make('div',null,row);row.dataset.kind=e.kind;make('strong',label,left);make('div',desc,left,'sx-caption');make('span',Number.isFinite(e.at)?(days===1?stamp(e.at).slice(11,16)+' TCT':stamp(e.at)):'Unknown time',row,'sx-caption')}if(!shown.length)emptyState(list,'No captured entries','Try another filter or hour. Missing entries do not establish inactivity.');if(shown.length>limit){make('p','Showing '+limit+' of '+shown.length+' entries.',list,'sx-caption');button('Show more',list,()=>{if(fresh()){limit+=30;draw()}},'fs-timeline-more')}};filter.onchange=()=>{limit=12;drawHours();draw()};detail.ontoggle=()=>{if(detail.open&&fresh())draw()};
 function drawHours(){
  const focused=document.activeElement?.closest?.('button[data-personal-hour]');const focusHour=focused&&hoursHost.contains(focused)?focused.dataset.personalHour:null;
  hoursHost.replaceChildren();if(!memberPref('timeline')){hoursHost.hidden=true;return;}hoursHost.hidden=false;
  const board=make('section',null,hoursHost,'fs-visual-board');make('h3','Activity by TCT hour',board);make('p','Partial activity history. Blank entries do not establish inactivity.',board,'sx-caption');
  const counts=fsCapturedHours(rows,filter.value),peak=Math.max(1,...counts.map(n=>n??0)),hours=make('div',null,board,'fs-personal-hour-grid');
  for(let h=0;h<24;h++){const n=counts[h],label=String(h).padStart(2,'0'),b=button(null,hours,()=>{if(!fresh())return;selectedHour=selectedHour===h?null:h;limit=12;detail.open=true;drawHours();draw();});b.dataset.personalHour=String(h);b.dataset.known=String(n!==null);fsSetPressed(b,selectedHour===h);b.setAttribute('aria-label',label+':00 TCT / '+(n===null?'No captured entries':n+' captured entries'));make('small',label,b,'sx-caption');make('strong',n===null?'--':fmt(n),b);if(n!==null)b.style.setProperty('--fs-hour-intensity',String(.12+.7*n/peak));}
  if(focusHour!==null)hours.querySelector('button[data-personal-hour="'+focusHour+'"]')?.focus({preventScroll:true});
  const foot=make('div',null,board,'sx-row');make('span',selectedHour===null?'Select an hour to filter the timeline':String(selectedHour).padStart(2,'0')+':00 TCT / '+(counts[selectedHour]??0)+' captured in sample',foot,'sx-caption');if(selectedHour!==null)button('All hours',foot,()=>{selectedHour=null;limit=12;drawHours();draw()});
 }
 const player=identity.id,render=(local,server)=>{
  if(!fresh()||!parent.isConnected)return;
  const a=local?.activity,b=server,totals={};
  for(const [key] of specs){const v=[a?.totals?.[key],b?.totals?.[key],b?.combat?.[key],({gymEnergy:gains?.energy,gymTrains:gains?.trains,gymGain:gains?.total})[key]].filter(Number.isFinite);totals[key]=v.length?Math.max(...v):null;tiles[key].card.dataset.unknown=String(!Number.isFinite(totals[key]));tiles[key].value.textContent=Number.isFinite(totals[key])?(key==='gymGain'?'+':'')+fmt(totals[key]):'--'}
  chart.replaceChildren();fsVisualBars(chart,'Captured energy use',[['Gym energy',totals.gymEnergy,'#4ade80'],['Attack energy',totals.attackEnergy,'#f87171']],v=>fmt(v)+' E');
  itemSources.replaceChildren();
  const groups=new Map();
  for(const source of [a?.items||[],b?.items||[]])for(const item of source){
   const name=String(item.label||'Unknown item'),key=name.toLowerCase(),x=groups.get(key)||{name,personal:null,faction:null,unknown:null,armory:null,public:null};
   for(const k of ['personal','faction','unknown'])if(Number.isFinite(item[k]))x[k]=Math.max(x[k]??0,item[k]);groups.set(key,x);
  }
  for(const item of b?.armory?.items||[]){const name=String(item.name),key=name.toLowerCase(),x=groups.get(key)||{name,personal:null,faction:null,unknown:null,armory:null,public:null};x.armory=item.faction;x.public=item.public;groups.set(key,x)}
  for(const x of groups.values()){const row=make('section',null,itemSources,'fs-activity-source-card');make('h4',x.name,row);const evidence=[['Own log',x.personal],['Faction log',x.faction],['Unknown source',x.unknown],['Armory use',x.armory],['Public total',x.public]].filter(v=>Number.isFinite(v[1])).map(([label,value])=>[label,fmt(value)]);if(evidence.length)fsReadableMetrics(row,evidence);else make('p','No confirmed source',row,'sx-caption');}
  if(!groups.size)make('p','No item source evidence captured yet.',itemSources,'sx-caption');
  make('p','Log and armory evidence may overlap. Withdrawals are not consumption; no unknown source is automatically labelled personal.',itemSources,'sx-caption');
  // Timelines deduplicate by source event ID; totals use the highest captured subtotal, never add overlapping sources.
  rows=[...new Map([...(b?.timeline||[]),...(a?.timeline||[])].map(e=>[e.id,e])).values()].sort((a,b)=>b.at-a.at);drawHours();draw();
  sync.textContent=(local?'Personal logs captured':'Personal log unavailable')+' / '+(b?.health?.at?'Server last checked '+stamp(b.health.at):activityConsentFor(player)?'Server activity not yet verified':'Sharing off')+' / Captured totals may be incomplete';
 };
 let local=null,server=null;
 memberActivityView={live:()=>fresh()&&parent.isConnected,update:d=>{local=d;render(local,server)}};
 void readOwnItemUsage(days,player,yesterday).then(d=>{local=d;render(local,server)}).catch(()=>render(local,server));
 if(activityConsentFor(player)&&days<=30)void v3('activity?days='+days+(yesterday?'&period=yesterday':'')).then(d=>{server=d;render(local,server)}).catch(()=>render(local,server));
 return evidence;
}
