const CIRCLE_REPORT_METRICS=[['gym','Gym energy'],['trains','Gym trains'],['gain','Logged stat gains'],['attacks','Attacks'],['mugs','Mugs'],['hitE','Attack energy'],['rankedHits','Ranked hits'],['rankedWins','Ranked wins'],['rankedEnergy','Ranked energy'],['drugCount','Drug uses'],['refills','Refills'],['points','Armory points'],['meds','Meds'],['cans','Cans'],['boosters','Boosters']];
function circleReportTotals(rows,days){
 return CIRCLE_REPORT_METRICS.map(([key,label])=>{
  const known=rows.filter(r=>Number.isFinite(r[key]));
  return {key,label,value:known.length?known.reduce((n,r)=>n+r[key],0):null,coverage:key==='gain'?known.length:known.reduce((n,r)=>n+(Number.isFinite(r[key+'Days'])?r[key+'Days']:0),0),possible:rows.length*(key==='gain'?1:days)};
 });
}
function circleReportItems(data){
 if(data?.version!==1||!Array.isArray(data.members))return null;
 const items=new Map();
 for(const m of data.members)for(const i of m.items||[]){
  if(typeof i.key!=='string'||typeof i.label!=='string'||!['faction','personal','unknown'].every(k=>Number.isFinite(i[k])&&i[k]>=0))continue;
  const item=items.get(i.key)||{key:i.key,label:i.label,faction:0,personal:0,unknown:0};
  for(const k of ['faction','personal','unknown'])item[k]+=i[k];
  items.set(i.key,item);
 }
 return [...items.values()].sort((a,b)=>b.faction+b.personal-a.faction-a.personal||a.label.localeCompare(b.label));
}
function circleReportText(report,items,includeNames=false){
 const val=n=>Number.isFinite(n)?fmt(n):'Unknown';
 const date=n=>new Date(n*1000).toISOString().slice(0,10);
 const lines=['THE SYNDICATE OF THE GODLESS - FACTION REPORT',date(report.end-(report.days-1)*86400)+' to '+date(report.end)+' TCT','Current members: '+report.rows.length,'Observed totals (not complete unless evidenced):'];
 for(const m of circleReportTotals(report.rows,report.days))lines.push(m.label+': '+val(m.value)+' ['+m.coverage+'/'+m.possible+(m.key==='gain'?' members':' member-days')+']');
 lines.push('Unavailable activity days: '+report.failures+'; partial combat: '+report.partialCombat+'; partial armory: '+report.partialArmory);
 lines.push('Item usage (Faction / Own / Unknown source):');
 if(items===null)lines.push('Item data unavailable');
 else if(!items.length)lines.push('No captured item use; not confirmed zero');
 else for(const i of items)lines.push(i.label+': '+i.faction+' / '+i.personal+' / '+i.unknown);
 lines.push('Unknown-source items may overlap sourced counts; current roster only. Missing evidence is not zero; current day is incomplete.');
 if(includeNames){
  lines.push('MEMBER BREAKDOWN (Gym E / Trains / Gain / Hits / Mugs)');
  for(const r of report.rows.slice().sort((a,b)=>String(a.name).localeCompare(String(b.name))))lines.push(String(r.name).replace(/[\r\n]/g,' ') + ': '+['gym','trains','gain','attacks','mugs'].map(k=>val(r[k])+(k!=='gain'&&Number.isFinite(r[k])&&r[k+'Days']!==report.days?'*':'')).join(' / '));
  lines.push('* partial member-days');
 }
 return lines.join('\n');
}
async function renderCircleSummary(host,members,period,auth,fresh){
 const days=period==='yesterday'?1:period;
 const route='resource-report?days='+days+(period==='yesterday'?'&period=yesterday':'')+'&withAccess=1';
 // Requests are confined to an explicitly opened report. No additional polling.
 const itemTask=v3(route,'GET',auth).then(async payload=>{
  if(!fresh())return null;
  const access=payload?.accessVersion===1?payload.access:await v3('me','GET',auth);
  if(!fresh())return null;
  if(accessSignature(access)!==accessSignature(verified)){invalidateConnection();drawIdentity();return null}
  return payload?.accessVersion===1?payload.data:payload;
 }).catch(e=>{if(fresh()&&(e.status===401||e.status===403)){invalidateConnection();drawIdentity()}return null});
 await renderRosterActivity(host,members,period,auth,fresh,async report=>{
  if(!fresh())return;
  const controls=make('div',null,host,'sx-card fs-report-controls'),label=make('label',null,controls,'sx-row'),names=make('input',null,label);names.type='checkbox';make('span','Include named member breakdown (leadership only)',label);
  const status=make('p','Aggregate report by default. Check the audience before sharing named or personal-item information.',controls,'sx-caption');
  const reportActions=make('div',null,controls,'fs-report-actions');const copy=button('Copy Discord text',reportActions,async()=>{
   if(!fresh())return;const content=circleReportText(report,items,names.checked);
   try{await navigator.clipboard.writeText(content);if(fresh())status.textContent='Copied. Paste into the appropriate Discord channel.'}
   catch{if(fresh()){const field=make('textarea',null,controls);field.value=content;field.readOnly=true;field.style.cssText='width:100%;min-height:120px';field.focus();field.select();status.textContent='Clipboard unavailable. Select and copy the text manually.'}}
  },'sx-primary');copy.disabled=true;
  const card=make('section',null,host,'sx-card fs-report-sheet');card.style.cssText='background:#08192d;border:1px solid #396e93;padding:12px;max-width:100%;overflow:hidden';const compact=button('Compact screenshot',reportActions,()=>{if(!fresh())return;const on=card.classList.toggle('fs-report-compact');compact.setAttribute('aria-pressed',String(on));compact.textContent=on?'Standard layout':'Compact screenshot';});compact.setAttribute('aria-pressed','false');
  const date=n=>new Date(n*1000).toISOString().slice(0,10);
  const reportHeader=make('div',null,card,'fs-report-header');make('strong','THE SYNDICATE OF THE GODLESS',reportHeader,'fs-report-brand');
  make('h3','Faction activity report',reportHeader);make('p',date(report.end-(report.days-1)*86400)+' to '+date(report.end)+' TCT / '+report.rows.length+' current members',reportHeader,'sx-caption');
  if(period!=='yesterday')make('p','Includes current incomplete TCT day.',card,'sx-caption');
  const totals=make('div',null,card,'fs-report-metrics');
  const reportMetrics=circleReportTotals(report.rows,report.days);
  for(const t of reportMetrics)memberTile(totals,t.label,fmt(t.value),t.key==='gain'||t.key==='gym'||t.key==='trains'?'#4ade80':t.key.includes('ranked')?'#f87171':'#38bdf8',t.coverage+'/'+t.possible+(t.key==='gain'?' members':' member-days'));
  if(report.dailyComparison)fsUiDrawDailyActivityComparison(card,report.dailyComparison);
  const totalsByKey=new Map(reportMetrics.map(t=>[t.key,t.value]));
  fsVisualBars(card,'Captured energy',[['Gym',totalsByKey.get('gym'),'#4ade80'],['Attacks',totalsByKey.get('hitE'),'#f87171']],n=>fmt(n)+' E');
  make('p','Unavailable activity days: '+report.failures+' / '+report.days+'; partial combat: '+report.partialCombat+'; partial armory: '+report.partialArmory,card,'sx-caption');
  const itemBox=make('div',null,card);make('h3','Item usage',itemBox);
  const itemBody=make('div',null,itemBox);make('p','Loading item evidence...',itemBody,'sx-caption');
  const membersBox=make('div',null,card);
  function drawNames(){
   if(!fresh())return;membersBox.replaceChildren();membersBox.hidden=!names.checked;if(!names.checked)return;
   make('h3','Member breakdown',membersBox);
   const table=make('table',null,membersBox,'fs-roster-table fs-report-table');table.style.cssText='width:100%;font-size:11px;table-layout:fixed;border-collapse:collapse;overflow-wrap:anywhere';
   const h=make('tr',null,make('thead',null,table));for(const title of ['Member','Gym E','Trains','Gain','Hits','Mugs']){const c=make('th',title,h);c.style.width=title==='Member'?'28%':'14.4%'}
   const body=make('tbody',null,table);
   for(const r of report.rows.slice().sort((a,b)=>String(a.name).localeCompare(String(b.name)))){
    const tr=make('tr',null,body);make('td',r.name,tr);
    for(const k of ['gym','trains','gain','attacks','mugs']){const cell=make('td',fmt(r[k])+(k!=='gain'&&Number.isFinite(r[k])&&r[k+'Days']!==report.days?'*':''),tr);cell.dataset.metric=k;if(!Number.isFinite(r[k]))cell.dataset.unknown='true';}
   }
   make('p','* partial member-days. Unknown values are not zero.',membersBox,'sx-caption');
  }
  names.onchange=drawNames;drawNames();
  make('p','Current members only. Missing evidence is not zero. Unknown-source uses may overlap sourced item counts.',card,'sx-caption');
  let items=null;
  const resource=await itemTask;if(!fresh())return;
  const start=(report.end-(report.days-1)*86400)*1000;
  if(resource?.days===report.days&&resource.from===start&&Number.isFinite(resource.to)&&resource.to>=report.end*1000&&resource.to<(report.end+86400)*1000)items=circleReportItems(resource);
  itemBody.replaceChildren();
  if(items===null)make('p','Item data unavailable for the selected period.',itemBody,'sx-warn');
  else if(!items.length)make('p','No captured item use; not confirmed zero.',itemBody,'sx-caption');
  else{
   const table=make('table',null,itemBody,'fs-roster-table fs-report-table');table.style.cssText='width:100%;font-size:12px;table-layout:fixed;border-collapse:collapse;overflow-wrap:anywhere';
   const h=make('tr',null,make('thead',null,table));for(const title of ['Item','Faction','Own','Unknown']){const c=make('th',title,h);c.style.width=title==='Item'?'46%':'18%'}
   const body=make('tbody',null,table);for(const i of items){const row=make('tr',null,body);for(const [k,v] of [['name',i.label],['faction',fmt(i.faction)],['personal',fmt(i.personal)],['unknown',fmt(i.unknown)]]){const cell=make('td',v,row);cell.dataset.metric=k}}
  }
  copy.disabled=false;
 });
}
