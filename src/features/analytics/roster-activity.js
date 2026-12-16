async function renderRosterActivity(host,members,period,auth,fresh,onReport=null){
 const columns=[['gym','Gym E'],['trains','Trains'],['drugCount','Drugs'],['attacks','Hits'],['mugs','Mugs'],['hitE','Attack E'],['rankedHits','War hits'],['rankedWins','War wins'],['rankedEnergy','War E'],['refills','Refills'],['points','Armory pts'],['meds','Meds'],['cans','Cans'],['boosters','Boosters'],['gain','Gym gain']];
 const metrics=columns.filter(([key])=>key!=='gain');
 const rows=members.map(m=>({id:m.id,name:m.name,gain:m.gymGains?.total??null}));
 const byId=new Map(rows.map(m=>[m.id,m]));
 const days=period==='yesterday'?1:period,today=Math.floor(Date.now()/86400000)*86400;
 const end=period==='yesterday'?today-86400:today;
 const status=make('p','Loading faction activity...',host,'sx-caption');
 let failures=0,partialCombat=0,partialArmory=0,read=0,legacy=false;
 const dailySheets=new Map();
 const addSheet=(sheet,day)=>{
  if(sheet.day!==day||!Array.isArray(sheet.players))throw Error('Activity day unavailable');
  if(sheet.hasData===false){failures++;return}
  if(day===Math.min(end,today-86400)||day===Math.min(end,today-86400)-86400)dailySheets.set(day,sheet);
  if(sheet.attacksComplete!==true)partialCombat++;
  if(sheet.armoryComplete!==true)partialArmory++;
  for(const p of sheet.players){
   const row=byId.get(p.id);if(!row)continue;
   for(const [key] of metrics)if(Number.isFinite(p[key])){
    row[key]=(row[key]??0)+p[key];row[key+'Days']=(row[key+'Days']||0)+1;
   }
  }
 };
 const denied=e=>e.status===401||e.status===403;
 for(let offset=0;offset<days;){
  if(!fresh()||!host.isConnected)return;
  const day=end-offset*86400,n=Math.min(7,days-offset);
  if(!legacy){
   try{
    const batch=await v3('roster?activityRange='+day+'&days='+n,'GET',auth);
    if(!fresh()||!host.isConnected)return;
    if(!Array.isArray(batch.sheets)||batch.end!==day||batch.days!==n||batch.sheets.length!==n||batch.sheets.some((x,i)=>x.day!==day-i*86400||!Array.isArray(x.players)))throw Error('Batch endpoint not available');
    for(let i=0;i<n;i++)addSheet(batch.sheets[i],day-i*86400);
    offset+=n;read+=n;
    status.textContent='Reading faction activity '+read+' / '+days+' days';
    continue;
   }catch(e){
    if(denied(e)){if(fresh())status.textContent='Activity access unavailable.';return}
    legacy=true;
   }
  }
  // Compatibility with an older Worker while the backend deployment catches up.
  // Limit concurrent legacy requests to three and discard data after navigation.
  const count=Math.min(3,days-offset);
  const results=await Promise.allSettled(Array.from({length:count},(_,i)=>v3('roster?activityDay='+(day-i*86400),'GET',auth)));
  if(!fresh()||!host.isConnected)return;
  if(results.some(r=>r.status==='rejected'&&denied(r.reason))){status.textContent='Activity access unavailable.';return}
  results.forEach((r,i)=>{try{if(r.status!=='fulfilled')throw Error('Day unavailable');addSheet(r.value,day-i*86400)}catch{failures++}});
  offset+=count;read+=count;
  status.textContent='Reading faction activity '+read+' / '+days+' days';
 }
 const dailyComparison=days>=(end===today?3:2)?fsUiDailyActivityComparison(dailySheets,byId.keys(),end,today):null;
 if(onReport){status.remove();return onReport({rows,days,end,failures,partialCombat,partialArmory,legacy,dailyComparison});}
 status.textContent=new Date((end-(days-1)*86400)*1000).toISOString().slice(0,10)+(days>1?' to '+new Date(end*1000).toISOString().slice(0,10):'')+' TCT'+(failures?' / '+failures+' days unavailable':'')+(legacy?' / compatibility mode':'');
 make('p','Observed totals, not estimates. * indicates missing member-days. Combat feed partial or unverified: '+partialCombat+' days; armory feed partial or unverified: '+partialArmory+' days. Armory points are not all personal points spent.',host,'sx-caption');
 if(dailyComparison)fsUiDrawDailyActivityComparison(host,dailyComparison);
 const totals=make('div',null,host,'fs-roster-totals');
 const prefsKey='factionstaxx-activity-columns-'+identity.id;
 const presets={Essential:['gym','trains','gain','attacks','mugs','drugCount'],Training:['gym','trains','gain','drugCount','refills','cans','boosters'],War:['attacks','mugs','hitE','rankedHits','rankedWins','rankedEnergy','meds'],Resources:['drugCount','refills','points','meds','cans','boosters'],All:columns.map(([key])=>key)};
 let chosen=new Set(presets.Essential),saved=null;
 try{saved=JSON.parse(localStorage.getItem(prefsKey));if(Array.isArray(saved?.columns)){const valid=saved.columns.filter(k=>columns.some(([id])=>id===k));if(valid.length)chosen=new Set(valid)}}catch{}
 const controls=make('div',null,host,'sx-tabs fs-activity-presets');controls.setAttribute('role','group');controls.setAttribute('aria-label','Activity column presets');
 const options=make('details',null,host,'sx-card fs-member-detail');make('summary','Customize activity columns',options);
 const checks=new Map();
 for(const [key,label] of columns){const row=make('label',null,options,'sx-row'),check=make('input',null,row);check.type='checkbox';make('span',label,row);checks.set(key,check);check.onchange=()=>{if(check.checked)chosen.add(key);else if(chosen.size>1)chosen.delete(key);save();draw()}}
 const presetButtons=new Map();for(const [name,keys] of Object.entries(presets)){const b=button(name,controls,()=>{if(!fresh())return;chosen=new Set(keys);save();draw()});presetButtons.set(name,b);}
 let reportMode=false;
 const compact=button('Report view',controls,()=>{reportMode=!reportMode;host.classList.toggle('fs-activity-report',reportMode);compact.textContent=reportMode?'Exit report':'Report view';compact.setAttribute('aria-pressed',String(reportMode))});compact.classList.add('fs-report-toggle');
 const shownColumns=()=>columns.filter(([k])=>chosen.has(k));
 const metricTotal=(key)=>{const known=rows.filter(r=>Number.isFinite(r[key]));return {value:known.length?known.reduce((n,r)=>n+r[key],0):null,coverage:key==='gain'?known.length:rows.reduce((n,r)=>n+(r[key+'Days']||0),0),possible:key==='gain'?rows.length:rows.length*days}};
 let lastTotalsColumns='';
 function drawTotals(){
  const signature=shownColumns().map(([key])=>key).join(',');
  if(signature===lastTotalsColumns)return;
  lastTotalsColumns=signature;totals.replaceChildren();
  for(const [key,label] of shownColumns()){
   const t=metricTotal(key),tile=memberTile(totals,label,fmt(t.value),Number.isFinite(t.value)?activityMetricColor(key):'#a6b9cb',t.coverage+'/'+t.possible+(key==='gain'?' members':' member-days'));
   tile.card.dataset.metric=key;if(!Number.isFinite(t.value))tile.card.dataset.unknown='true';
  }
 }
 function save(){if(!fresh())return;for(const [key,check] of checks)check.checked=chosen.has(key);try{localStorage.setItem(prefsKey,JSON.stringify({columns:[...chosen],sort,reverse,mode}))}catch{}}
 const csvCell=value=>{let t=String(value??'');if(/^[=+@\-\t\r]/.test(t)&&!/^\d+$/.test(t))t="'"+t;return '"'+t.replace(/"/g,'""')+'"'};
 button('CSV (shown members)',controls,()=>{
  if(!fresh())return;
  const cols=shownColumns(),out=[['Member','Player ID',...cols.map(([,label])=>label),...cols.map(([,label])=>label+' coverage')]];
  for(const r of filteredRows())out.push([r.name,r.id,...cols.map(([k])=>Number.isFinite(r[k])?r[k]:''),...cols.map(([k])=>k==='gain'?(Number.isFinite(r[k])?'1/1':'0/1'):(r[k+'Days']||0)+'/'+days)]);
  out.push(['Faction total','',...cols.map(([k])=>metricTotal(k).value??''),...cols.map(([k])=>{const t=metricTotal(k);return t.coverage+'/'+t.possible})]);
  const blob=new Blob([out.map(r=>r.map(csvCell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=make('a',null,document.body);
  a.href=url;a.download='factionstaxx-activity-'+new Date(end*1000).toISOString().slice(0,10)+'-'+days+'d.csv';a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 });
 const label=make('label','Find member',host,'sx-field'),search=make('input',null,label);
 search.type='search';search.placeholder='Name or ID';search.autocomplete='off';search.value=circleRosterQueries.activity;
 const filters=make('div',null,host,'sx-tabs'),buttons=[];
 let mode=['Everyone','Trained','Attacked','Data gaps'].includes(saved?.mode)?saved.mode:'Everyone',sort=columns.some(([key])=>key===saved?.sort)?saved.sort:'name',reverse=saved?.reverse===true;
 for(const name of ['Everyone','Trained','Attacked','Data gaps'])buttons.push([name,button(name,filters,()=>{mode=name;save();draw()})]);
 const resetFilters=button('Clear filters',filters,()=>{if(!fresh())return;search.value='';mode='Everyone';sort='name';reverse=false;save();draw()});
 const resultCount=make('p','',host,'sx-caption');resultCount.setAttribute('role','status');
 const wrap=mobileTableWrap(host,'Faction member activity table');
 const table=make('table',null,wrap,'fs-roster-table fs-wide-table');table.style.cssText='width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums';
 const head=make('tr',null,make('thead',null,table)),headers=[];
 for(const [key,title] of [['name','Member'],...columns]){
  const th=make('th',null,head),b=button(title,th,()=>{reverse=sort===key?!reverse:false;sort=key;save();draw()});
  headers.push([key,title,b,th]);
 }
 const body=make('tbody',null,table);
 function filteredRows(){
  const q=search.value.trim().toLowerCase();
  const visible=rows.filter(r=>(String(r.name).toLowerCase().includes(q)||String(r.id).includes(q))&&(mode==='Everyone'||(mode==='Trained'?r.gym>0||r.trains>0:mode==='Attacked'?r.attacks>0:metrics.some(([k])=>(r[k+'Days']||0)<days))));
  visible.sort((a,b)=>{
   if(sort==='name')return (reverse?-1:1)*a.name.localeCompare(b.name);
   if(Number.isFinite(a[sort])!==Number.isFinite(b[sort]))return Number.isFinite(a[sort])?-1:1;
   return (reverse?1:-1)*(a[sort]-b[sort])||a.name.localeCompare(b.name);
  });
  return visible;
 }
 function draw(){
  if(!fresh())return;
  if(sort!=='name'&&!chosen.has(sort)){sort='name';reverse=false}
  circleRosterQueries.activity=search.value;
  const visible=filteredRows(),cols=shownColumns();
  resultCount.textContent=visible.length+' of '+rows.length+' members shown / totals cover the whole faction';
  resetFilters.disabled=!search.value&&mode==='Everyone'&&sort==='name'&&!reverse;
  for(const [key,title,b,th] of headers){th.hidden=key!=='name'&&!chosen.has(key);const asc=key==='name'?!reverse:reverse;b.textContent=title+(sort===key?(asc?' \u2191':' \u2193'):'');th.setAttribute('aria-sort',sort===key?(asc?'ascending':'descending'):'none')}
  drawTotals();
  for(const [name,b] of presetButtons){const keys=presets[name];b.setAttribute('aria-pressed',String(keys.length===chosen.size&&keys.every(key=>chosen.has(key))))}
  for(const [name,b] of buttons)b.setAttribute('aria-pressed',String(name===mode));
  body.replaceChildren();
  const total=make('tr',null,body,'fs-faction-total');make('td','Faction total',total);for(const [k] of cols){const t=metricTotal(k),cell=make('td',fmt(t.value)+(Number.isFinite(t.value)&&t.coverage<t.possible?' *':''),total);if(!Number.isFinite(t.value))cell.dataset.unknown='true';}
  const frag=document.createDocumentFragment();
  for(const r of visible){const tr=make('tr',null,frag),name=make('td',null,tr);link(r.name,'profiles.php?XID='+r.id,name);circleMemberButton(name,r.id,'stats_all',fresh,'Intel');for(const [k] of cols){const td=make('td',fmt(r[k])+(k!=='gain'&&Number.isFinite(r[k])&&(r[k+'Days']||0)<days?' *':''),tr);td.dataset.metric=k;if(!Number.isFinite(r[k]))td.dataset.unknown='true';td.style.cssText='padding:7px 5px;border-bottom:1px solid #294057;white-space:nowrap'}}
  body.append(frag);
  if(!visible.length){const td=make('td','No matching members',make('tr',null,body));td.colSpan=cols.length+1}
 }
 search.oninput=draw;save();draw();
}
