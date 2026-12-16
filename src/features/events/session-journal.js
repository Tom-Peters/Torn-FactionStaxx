function renderSeasonalSessions(parent,fresh){
 const context=fsSeasonalContext(),account=verified.id,prefix='factionstaxx-christmas-sessions-v1:'+account+':'+context.event.year;
 const dailyKey=prefix+':daily',sessionsKey=prefix+':sessions';
 const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key)||'null')??fallback}catch{return fallback}};
 const card=make('section',null,parent,'sx-card fs-christmas-sessions');card.style.cssText='display:grid;gap:8px;border:1px solid #477e70;border-radius:12px;padding:12px;margin:8px 0';
 make('h3','Daily rewards & loot journal',card).style.margin='0';
 const notice=make('p','Manual records on this device. Not verified for competition scoring or shared statistics.',card,'sx-caption');
 const save=(key,data)=>{if(!fresh()||verified?.id!==account||fsSeasonalContext().event.year!==context.event.year)return false;try{localStorage.setItem(key,JSON.stringify(data));notice.textContent='Saved locally. Manual data, not verified.';return true}catch{notice.textContent='Unable to save on this device.';return false}};
 const daily=make('section',null,card,'sx-card');make('h4','Daily rewards (TCT)',daily).style.margin='0';
 const dayLabel=make('p',null,daily,'sx-caption'),dailyProgress=make('progress',null,daily);dailyProgress.max=8;dailyProgress.style.cssText='width:100%;accent-color:#4ade80';dailyProgress.setAttribute('aria-label','Daily rewards progress');
 const dailyControls=make('div',null,daily);dailyControls.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px';
 let dayState=fsCtDaily(read(dailyKey,{}),fsCtDay());
 const minus=button('- coupon',dailyControls,()=>changeDaily('coupons',-1)),plus=button('+ coupon',dailyControls,()=>changeDaily('coupons',1));minus.style.minHeight=plus.style.minHeight='44px';
 const flags=new Map();
 for(const [key,label] of [['santa','Santa gift'],['wheel','Spin the Wheel'],['present','Pick Your Present']]){const b=button(label,dailyControls,()=>changeDaily(key));flags.set(key,{b,label});}
 function changeDaily(key,delta){
  if(!fresh()||!['active','ending'].includes(fsSeasonalContext().phase))return;
  const live=fsSeasonalContext();if(live.event.year!==context.event.year)return;
  const archived=fsCtRewardChange(read(dailyKey,{}),key,delta,context.event.year,live.now);if(archived&&save(dailyKey,archived)){fsEventScheduleSync(verified.id,context.event.year);drawDaily();}
 }
 function drawDaily(){
  dayState=fsCtDaily(read(dailyKey,{}),fsCtDay());dayLabel.textContent=dayState.day+' | '+dayState.coupons+'/5 coupons | '+[dayState.santa,dayState.wheel,dayState.present].filter(Boolean).length+'/3 other rewards';
  dailyProgress.value=dayState.coupons+[dayState.santa,dayState.wheel,dayState.present].filter(Boolean).length;const active=['active','ending'].includes(fsSeasonalContext().phase);minus.disabled=!active||dayState.coupons===0;plus.disabled=!active||dayState.coupons===5;
  for(const [key,{b,label}] of flags){b.textContent=(dayState[key]?'Done: ':'To do: ')+label;b.setAttribute('aria-pressed',String(dayState[key]));b.disabled=!active;b.style.cssText='min-height:44px;white-space:normal;'+(dayState[key]?'border-color:#4ade80;background:#193e36;':'');}
 }
 daily.dataset.ctDailyDay=fsCtDay();daily.addEventListener('fs:ct-day-change',()=>{daily.dataset.ctDailyDay=fsCtDay();drawDaily()});drawDaily();
 make('p',['active','ending'].includes(context.phase)?'Historical reward limits; verify current rules. Coupons are completion counts, not inventory.':'Daily reward editing opens only during the confirmed event. Saved session journal remains available.',daily,'sx-caption');
 parent.addEventListener('fs:ct-open-daily-rewards',()=>{
  if(!fresh()||!daily.isConnected||daily.hidden)return;
  daily.tabIndex=-1;daily.focus({preventScroll:true});daily.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
 });
 renderChristmasRewardEvidence(card,fresh);
 const journalFilters=make('section',null,card,'sx-card');journalFilters.classList.add('fs-ct-journal-filters');make('h4','Personal activity',journalFilters).style.margin='0';
 const filterRow=make('div',null,journalFilters,'sx-grid');const period=make('select',null,filterRow);period.setAttribute('aria-label','Journal date range');
 for(const [v,l] of [['all','All sessions'],['today','Today (TCT)'],['7','Last 7 days'],['14','Last 14 days']]){const o=make('option',l,period);o.value=v;}
 const mapFilter=make('select',null,filterRow);mapFilter.setAttribute('aria-label','Journal map filter');
 const stats=make('div',null,card,'sx-grid');stats.classList.add('fs-ct-journal-metrics');
 const tiles=['Estimated loot value','Estimated net value','Value / valued hour','Logged playtime','Net / costed hour','Presents / hour'].map(label=>{const tile=make('div',null,stats,'sx-card');make('small',label,tile,'sx-caption');return make('strong',null,tile,'sx-number')});
 const coverage=make('p',null,card,'sx-caption');
 const valuationReview=make('section',null,card,'sx-card');valuationReview.classList.add('fs-ct-journal-review');make('h4','Valuation completeness',valuationReview).style.margin='0';
 const reviewSummary=make('div',null,valuationReview);
 const coverageBars=make('div',null,valuationReview);coverageBars.style.cssText='display:grid;gap:6px';
 button('Review missing values or costs',valuationReview,()=>{if(fresh()){historyFilter.value='needs-review';historyPage=0;draw();history.open=true;history.scrollIntoView({block:'nearest'});historyFilter.focus({preventScroll:true});}}).style.cssText='width:100%;min-height:44px;margin-top:6px';
 const add=make('details',null,card),addTitle=make('summary','Log completed session',add);add.classList.add('fs-ct-session-editor');let editing=null;
 const shortcuts=make('div',null,add);shortcuts.style.cssText='display:grid;gap:4px;margin:6px 0';
 const fields=make('div',null,add,'sx-grid');
 function field(label,name,type,max,initial=''){
  const l=make('label',label,fields,'sx-field'),i=make('input',null,l);i.type=type;i.value=initial;i.dataset.ctField=name;
  if(type==='number'){i.min='0';i.max=String(max);i.step='1';i.inputMode='numeric'}else i.maxLength=80;
  return i;
 }
 const map=field('Map name','map','text',80,'Christmas Town'),minutes=field('Minutes played','minutes','number',1440),presents=field('Presents found','presents','number',10000,'0'),chests=field('Chests opened','chests','number',10000,'0'),bucks=field('Bucks earned','bucks','number',100000,'0'),coupons=field('Coupons earned','coupons','number',10000,'0'),value=field('Estimated loot value ($)','value','number',100000000000),cost=field('Session cost ($)','cost','number',100000000000);
 make('p','Leave value or cost blank if unknown. Enter each completed session once; estimated net value is not realised sale profit.',add,'sx-caption');
 const entryPreview=make('div',null,add,'sx-card');entryPreview.setAttribute('role','status');
 function paintEntryEstimate(){
  const estimate=fsCtEntryEstimate(value.value,cost.value),format=n=>n===null?'Unknown':(n<0?'-$':'$')+Math.abs(n).toLocaleString('en-GB');
  entryPreview.replaceChildren();make('strong','Session estimate (not realised profit)',entryPreview);
  if(!estimate.valid){make('p','Enter valid whole-number values or leave unknown amounts blank.',entryPreview,'sx-caption');return;}
  make('p','Loot '+format(estimate.gross)+' | Cost '+format(estimate.expense)+' | Net '+format(estimate.net),entryPreview);
 }
 const amountActions=make('div',null,add);amountActions.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px';
 button('Known zero cost',amountActions,()=>{if(fresh()){cost.value='0';paintEntryEstimate();}}).style.minHeight='44px';
 button('Cost unknown',amountActions,()=>{if(fresh()){cost.value='';paintEntryEstimate();}}).style.minHeight='44px';
 for(const input of [value,cost])input.addEventListener('input',paintEntryEstimate);
 const clearValuation=renderChristmasLootValuation(add,value,fresh,paintEntryEstimate);
 const inputs={map,minutes,presents,chests,bucks,coupons,value,cost};paintEntryEstimate();
 const editorState=()=>JSON.stringify(Object.values(inputs).map(input=>input.value));
 let editorBaseline=editorState();
 function drawShortcuts(){
  shortcuts.replaceChildren();
  const raw=read(sessionsKey,[]),recent=fsCtRecentMaps(raw),defaults=fsCtJournalFilter(raw,'all','')[0];
  if(defaults&&!editing)button('Reuse last map & duration ('+defaults.map+' | '+defaults.minutes+'m)',shortcuts,()=>{if(fresh()&&!editing){map.value=defaults.map;minutes.value=String(defaults.minutes);}}).style.cssText='min-height:44px;white-space:normal;overflow-wrap:anywhere';
  if(recent.length){
   make('small','Recent maps',shortcuts,'sx-caption');
   const choices=make('div',null,shortcuts);choices.style.cssText='display:flex;flex-wrap:wrap;gap:4px';
   for(const name of recent)button(name,choices,()=>{if(fresh())map.value=name}).style.cssText='min-height:44px;max-width:100%;overflow-wrap:anywhere';
  }
  make('small','Played for (manual estimate)',shortcuts,'sx-caption');
  const durations=make('div',null,shortcuts);durations.style.cssText='display:flex;flex-wrap:wrap;gap:4px';
  for(const n of [15,30,45,60,90,120])button(n+'m',durations,()=>{if(fresh())minutes.value=String(n)}).style.minHeight='44px';
 }
 function openEditor(){
  if(!fresh())return;add.open=true;add.scrollIntoView({block:'nearest'});
 }
 parent.addEventListener('fs:ct-open-session',openEditor);
 button('Quick log session',journalFilters,openEditor).style.cssText='width:100%;min-height:44px;margin-top:6px';
 drawShortcuts();
 function resetEditor(){
  editing=null;addTitle.textContent='Log completed session';saveButton.textContent='Save session';cancel.hidden=true;
  minutes.value=value.value=cost.value='';presents.value=chests.value=bucks.value=coupons.value='0';clearValuation();paintEntryEstimate();editorBaseline=editorState();add.open=false;
 }
 function editSession(row){
  if(!fresh())return;
  if(editing?.id===row.id){openEditor();return;}
  if(editorState()!==editorBaseline&&!window.confirm('Discard unsaved session changes?'))return;
  if(!fresh()||verified?.id!==account||fsSeasonalContext().event.year!==context.event.year)return;
  const current=fsCtSessions(read(sessionsKey,[])).find(entry=>entry.id===row.id);
  if(!current||JSON.stringify(current)!==JSON.stringify(row)){notice.textContent='This session changed or was removed. Reopen the updated journal entry.';draw();return;}
  editing=row;clearValuation();for(const [key,input] of Object.entries(inputs))input.value=row[key]??'';editorBaseline=editorState();paintEntryEstimate();drawShortcuts();
  addTitle.textContent='Correct session | '+fsCtDay(row.at);saveButton.textContent='Save correction';cancel.hidden=false;add.open=true;
  add.scrollIntoView({block:'nearest'});map.focus({preventScroll:true});
 }
 const saveButton=button('Save session',add,()=>{
  if(!fresh())return;
  const rows=fsCtSessions(read(sessionsKey,[]));
  if(!editing&&rows.length>=500){notice.textContent='Journal limit reached (500 sessions per event year).';return}
  const changes=Object.fromEntries(Object.entries(inputs).map(([key,input])=>[key,input.value]));
  const row=fsCtSession({...changes,id:editing?.id??Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12),at:editing?.at??Date.now()});
  if(!row){notice.textContent='Enter a map, 1-1440 minutes and valid whole-number totals.';return}
  const next=editing?fsCtEditSession(rows,editing,row):[row,...rows];
  if(!next){notice.textContent='This session changed or was removed. Cancel the correction and reopen the journal entry.';return}
  if(save(sessionsKey,next)){const corrected=!!editing;resetEditor();historyPage=0;drawShortcuts();draw();if(corrected)notice.textContent='Correction saved locally; totals recalculated.';}
 },'sx-primary');
 const cancel=button('Cancel correction',add,()=>{if(fresh()){resetEditor();drawShortcuts();notice.textContent='Correction cancelled; existing record unchanged.'}});cancel.hidden=true;
 const trends=make('section',null,card,'sx-card');trends.classList.add('fs-ct-journal-trends');make('h4','Loot trends',trends).style.margin='0 0 6px';
 const trendControls=make('div',null,trends);trendControls.style.cssText='display:flex;flex-wrap:wrap;gap:6px';
 const metric=make('select',null,trendControls);metric.setAttribute('aria-label','Loot trend metric');
 for(const [key,label] of [['value','Loot value'],['cumulativeValue','Cumulative estimated loot'],['hourly','Value per hour'],['net','Estimated net'],['cumulativeNet','Cumulative estimated net'],['netHourly','Net per costed hour'],['minutes','Playtime'],['presents','Presents'],['chests','Chests']]){const opt=make('option',label,metric);opt.value=key}
 const range=make('select',null,trendControls);range.setAttribute('aria-label','Number of recorded days');
 for(const n of [7,14,30]){const opt=make('option',n+' recorded days',range);opt.value=String(n)}range.value='14';
 const trendRows=make('div',null,trends);trendRows.classList.add('fs-ct-trend-rows');trendRows.style.cssText='display:grid;gap:7px;margin-top:8px';
 make('p','TCT date of session entry. Unrecorded days are omitted; unknown values are not zero. Cumulative amounts include earlier sessions in the selected date/map filter, not just visible days. Only known estimates are summed. Estimated net is not realised sale profit.',trends,'sx-caption');
 const mapSection=make('details',null,card);mapSection.classList.add('fs-ct-map-performance');mapSection.open=true;make('summary','Map performance',mapSection);const mapMetric=make('select',null,mapSection);mapMetric.setAttribute('aria-label','Compare maps by');for(const [v,l] of [['hourly','Gross value / valued hour'],['netHourly','Net / costed hour'],['presents','Presents / hour'],['chests','Chests / hour'],['minutes','Recorded minutes']]){const o=make('option',l,mapMetric);o.value=v;}const mapRows=make('div',null,mapSection);
 parent.addEventListener('fs:ct-open-map-performance',()=>{
  if(!fresh())return;mapSection.open=true;mapSection.querySelector('summary')?.focus({preventScroll:true});mapSection.scrollIntoView({block:'nearest'});
 });
 const history=make('details',null,card);history.classList.add('fs-ct-session-history');const historyTitle=make('summary','Session history',history);
 const historyFilter=make('select',null,history);historyFilter.setAttribute('aria-label','Session valuation status');historyFilter.style.cssText='width:100%;min-height:44px';
 for(const [key,label] of [['all','All selected sessions'],['needs-review','Missing value or cost'],['missing-value','Missing estimated loot value'],['missing-cost','Missing session cost'],['complete','Value and cost recorded']]){const option=make('option',label,historyFilter);option.value=key;}
 const entries=make('div',null,history),pager=make('div',null,history);let historyPage=0;
 const money=n=>(n<0?'-$':'$')+Math.abs(n).toLocaleString('en-GB');
 function bar(host,value,max,colour,label){
  if(value===null)return;
  const track=make('div',null,host);track.style.cssText='height:8px;border-radius:6px;background:var(--sx-action);overflow:hidden;margin:4px 0';
  track.setAttribute('role','img');track.setAttribute('aria-label',label);
  const fill=make('div',null,track);fill.style.cssText='height:100%;border-radius:6px;background:'+colour+';width:'+Math.min(100,Math.max(0,Math.abs(value)/Math.max(1,max)*100))+'%';
 }
 function drawTrend(){
  const days=fsCtCumulativeTrend(fsCtJournalFilter(read(sessionsKey,[]),period.value,mapFilter.value),Number(range.value)),key=metric.value;
  const max=Math.max(1,...days.map(d=>Math.abs(d[key]??0)));trendRows.replaceChildren();
  if(!days.length){make('p','Log your first session to see a trend.',trendRows,'sx-caption');return}
  if(['net','cumulativeNet','netHourly'].includes(key))make('small','Red bars show negative estimates; bar length represents absolute magnitude.',trendRows,'sx-caption');
  for(const d of days){
   const row=make('div',null,trendRows),head=make('div',null,row,'sx-row');
   const n=d[key],label=n===null?'Unknown':['value','hourly','net','netHourly','cumulativeValue','cumulativeNet'].includes(key)?money(n)+(['hourly','netHourly'].includes(key)?'/h':''):n+(key==='minutes'?' min':'');
   make('span',d.day.slice(5),head);make('strong',label,head);
   bar(row,n,max,n<0?'#f87171':'#38bdf8',d.day+' '+label);
   make('small',d.sessions+' sessions | '+d.valued+'/'+d.sessions+' valued | '+d.netCount+'/'+d.sessions+' costed',row,'sx-caption');
   if(key==='cumulativeValue'||key==='cumulativeNet'){
    const count=key==='cumulativeValue'?d.cumulativeValued:d.cumulativeCosted;
    make('small',count+'/'+d.cumulativeSessions+' selected sessions included to this date'+(count<d.cumulativeSessions?' | Partial coverage':''),row,'sx-caption');
   }
  }
 }
 metric.onchange=range.onchange=()=>{if(fresh())drawTrend()};
 function draw(){
  const raw=read(sessionsKey,[]),previousMap=mapFilter.value;mapFilter.replaceChildren();const all=make('option','All maps',mapFilter);all.value='';for(const g of fsCtSummary(raw).maps){const o=make('option',g.map,mapFilter);o.value=g.map;}if([...mapFilter.options].some(o=>o.value===previousMap))mapFilter.value=previousMap;
  const s=fsCtSummary(fsCtJournalFilter(raw,period.value,mapFilter.value));drawTrend();
  tiles[0].textContent=s.valued?money(s.value):'Unknown';tiles[1].textContent=s.netCount?money(s.net):'Unknown';tiles[2].textContent=s.hourly===null?'Unknown':money(s.hourly);tiles[3].textContent=s.minutes+' min';tiles[4].textContent=s.netHourly===null?'Unknown':money(s.netHourly);tiles[5].textContent=s.minutes?(s.presents*60/s.minutes).toFixed(1):'Unknown';
  const review=fsCtValuationReview(s.rows,historyFilter.value),valuedMinutes=review.valuedMinutes,costedMinutes=review.netMinutes;
  reviewSummary.replaceChildren();coverageBars.replaceChildren();
  make('strong',review.total?review.counts.complete+'/'+review.total+' sessions with both estimates':'No matching sessions',reviewSummary);
  make('p',review.counts.missingValue+' missing value | '+review.counts.missingCost+' missing cost | '+review.counts.missingBoth+' missing both',reviewSummary,'sx-caption');
  make('small','Missing counts can overlap. Recorded zero is a known value; blanks remain unknown.',reviewSummary,'sx-caption');
  for(const [label,n] of [['Loot value coverage',valuedMinutes],['Net estimate coverage',costedMinutes]]){
   const line=make('div',null,coverageBars);make('small',label+' | '+n+'/'+review.minutes+' min',line,'sx-caption');
   if(review.minutes){const p=make('progress',null,line);p.max=review.minutes;p.value=n;p.setAttribute('aria-label',label+' by recorded minutes');p.style.cssText='width:100%;accent-color:#4ade80';}
  }
  coverage.textContent=s.rows.length+' sessions | '+s.valued+' valued ('+valuedMinutes+'/'+s.minutes+' min) | '+s.netCount+' with costs ('+costedMinutes+'/'+s.minutes+' min) | '+s.presents+' presents | '+s.chests+' chests | '+s.bucks+' Bucks | '+s.coupons+' coupons. Hourly estimates use only sessions with the required values; not realised profit.';
  mapRows.replaceChildren();const comparison=fsCtMapComparison(s.maps,mapMetric.value),maxHourly=Math.max(1,...comparison.map(g=>Math.abs(g.comparison??0)));
  for(const g of comparison){
   const row=make('div',null,mapRows,'sx-card');make('strong',g.map,row);
   make('p',g.sessions+' sessions | '+g.minutes+' min | '+g.valued+' valued',row,'sx-caption');
   const gross=g.hourly===null?'No valuation':money(g.hourly)+'/valued hour';make('strong',gross,row);
   const k=mapMetric.value,comparisonLabel=g.comparison===null?'Unknown':['hourly','netHourly'].includes(k)?money(g.comparison)+'/h':g.comparison+(k==='minutes'?' min':'/h');
   make('small','Selected metric: '+comparisonLabel,row,'sx-caption');bar(row,g.comparison,maxHourly,g.comparison<0?'#f87171':'#4ade80',g.map+' '+comparisonLabel);
   const net=make('p',g.netHourly===null?'Net / hour: unknown':'Estimated net / costed hour: '+money(g.netHourly),row,'sx-caption');
   if(g.netHourly!==null)net.style.color=g.netHourly<0?'var(--sx-danger)':'var(--sx-good)';
   make('small',g.valuedMinutes+'/'+g.minutes+' min valued | '+g.netMinutes+'/'+g.minutes+' min costed | '+g.netCount+'/'+g.sessions+' sessions with both value and cost',row,'sx-caption');
   if((mapMetric.value==='netHourly'?g.netCount:mapMetric.value==='hourly'?g.valued:g.sessions)<3)make('small','Limited sample; not a reliable map ranking.',row,'sx-caption');
  }
  if(!s.maps.length)make('p','No completed sessions logged.',mapRows,'sx-caption');
  const page=fsCtHistoryPage(review.rows,historyPage);historyPage=page.page;historyTitle.textContent='Session history ('+page.total+'/'+review.total+')';
  entries.replaceChildren();pager.replaceChildren();
  for(const r of page.rows){const row=make('details',null,entries,'sx-card');make('summary',fsCtDay(r.at)+' | '+r.map+' | '+r.minutes+'m'+(r.value===null||r.cost===null?' | Needs valuation review':''),row);make('p','Estimated value: '+(r.value===null?'Unknown':money(r.value))+' | Cost: '+(r.cost===null?'Unknown':money(r.cost)),row,'sx-caption');make('p',r.presents+' presents | '+r.chests+' chests | '+r.bucks+' Bucks | '+r.coupons+' coupons',row,'sx-caption');
   button('Correct session',row,()=>editSession(r));
   button('Remove session',row,()=>{
    if(!fresh()||!window.confirm(editing?.id===r.id?'Remove this session and discard its open correction?':'Remove this manually recorded session?'))return;
    if(!fresh()||verified?.id!==account||fsSeasonalContext().event.year!==context.event.year)return;
    const next=fsCtRemoveSession(read(sessionsKey,[]),r);
    if(!next){notice.textContent='This session changed or was removed. Review the updated history before removing it.';draw();return;}
    if(save(sessionsKey,next)){if(editing?.id===r.id)resetEditor();drawShortcuts();draw();notice.textContent='Session removed locally; totals recalculated.';}
   });
  }
  if(!page.total)make('p','No matching session records.',entries,'sx-caption');
  if(page.pages>1){
   pager.style.cssText='display:flex;justify-content:space-between;align-items:center;gap:6px';
   const prev=button('Previous',pager,()=>{if(fresh()){historyPage--;draw()}});prev.disabled=page.page===0;prev.style.minHeight='44px';
   make('small',(page.page+1)+' / '+page.pages,pager,'sx-caption');
   const next=button('Next',pager,()=>{if(fresh()){historyPage++;draw()}});next.disabled=page.page===page.pages-1;next.style.minHeight='44px';
  }
 }
 period.onchange=mapFilter.onchange=mapMetric.onchange=historyFilter.onchange=()=>{if(fresh()){historyPage=0;draw()}};
 daily.addEventListener('fs:ct-day-change',()=>{if(fresh()&&period.value!=='all')draw()});
 draw();
}
function renderChristmasChecklist(parent,fresh,onChange=()=>{}){
 const context=fsSeasonalContext(),key='factionstaxx-season-preparation-v1:'+fsSeasonalEngine.eventKey(context.event)+':'+verified.id;
 const card=make('section',null,parent,'sx-card fs-seasonal-prep');
 card.style.cssText='border:1px solid #477e70;border-radius:12px;display:grid;gap:8px;margin:8px 0;padding:12px';
 const heading=make('h4','Preparation tasks',card);heading.style.margin='0';
 const count=make('strong',null,card);const track=make('progress',null,card);track.max=fsSeasonalObjectives.length;track.style.cssText='width:100%;height:10px;accent-color:#4ade80';track.setAttribute('aria-label','Christmas preparation progress');
 const controls=make('div',null,card);controls.style.cssText='display:grid;gap:6px';
 const buttons=new Map();let completed=fsSeasonalRead(key);
 const draw=()=>{
  const summary=fsSeasonalEngine.summarizeObjectives(fsSeasonalObjectives,completed);
  count.textContent=summary.done+' / '+summary.total+' preparation tasks';track.value=summary.done;
  for(const row of summary.rows){const b=buttons.get(row.id);b.textContent=(row.done?'Done: ':'To do: ')+row.label;b.setAttribute('aria-pressed',String(row.done));}
 };
 const notice=make('p','Checklist stored on this device only. No loot or member statistics are shared.',card,'sx-caption');
 for(const row of fsSeasonalObjectives){
  const b=button(row.label,controls,()=>{
   if(!fresh()||fsSeasonalContext().event.year!==context.event.year)return;
   const next=new Set(fsSeasonalRead(key));if(next.has(row.id))next.delete(row.id);else next.add(row.id);
   try{localStorage.setItem(key,JSON.stringify([...next]));completed=[...next];notice.textContent='Checklist stored on this device only. No loot or member statistics are shared.';draw();onChange()}catch{notice.textContent='Unable to save this checklist on this device.'}
  });b.style.cssText='text-align:left;min-height:44px';buttons.set(row.id,b);
 }
 draw();
 const guide=make('a','Christmas Town guide',card);guide.href='https://wiki.torn.com/wiki/Christmas_Town';guide.target='_blank';guide.rel='noopener noreferrer';
 make('p','Manual loot journal available. Christmas competition drafts are available to authorised managers under Competitions; scoring is not yet connected.',card,'sx-caption');
}
