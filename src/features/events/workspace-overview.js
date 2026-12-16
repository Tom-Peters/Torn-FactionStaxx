// BEGIN CHRISTMAS WORKSPACE
// BEGIN CHRISTMAS DASHBOARD SHORTCUTS
function fsCtDashboardShortcuts(context,m){
 const live=context?.event?.confirmed===true&&['active','ending'].includes(context.phase);
 return [
  {id:'daily',title:'Daily & loot',detail:live?m.done+'/8 rewards recorded':'Reward journal and history',view:'rewards'},
  {id:'maps',title:'Maps & routes',detail:'Saved checkpoints and references',view:'tools',target:'locations'},
  {id:'games',title:'Mini-games',detail:'Manual helpers and opt-ins',view:'tools',target:'games'},
  {id:'radar',title:'Loot radar',detail:'Filters; manual scans in CT overlay',view:'tools',target:'radar'},
  {id:'collection',title:'Collection',detail:m.globes.owned+'/'+m.globes.total+' snow globes',view:'collection'},
  {id:'goals',title:'Goals & review',detail:'Targets, statistics and backup',view:'goals'}
 ];
}
const fsCtToolDestinations=Object.freeze(['locations','games','radar']);
function fsCtToolDisclosureState(section){
 if(!section?.isConnected||section.hidden)return [];
 return fsCtToolDestinations.filter(key=>{
  const node=section.querySelector('[data-ct-tool-destination="'+key+'"]');
  return node?.isConnected&&node.tagName==='DETAILS'&&!node.hidden&&node.open===true;
 });
}
function fsCtRestoreToolDisclosures(section,keys){
 if(!section?.isConnected||section.hidden)return;
 const wanted=new Set(Array.isArray(keys)?keys.filter(key=>fsCtToolDestinations.includes(key)):[]);
 for(const key of fsCtToolDestinations){
  const node=section.querySelector('[data-ct-tool-destination="'+key+'"]');
  if(node?.isConnected&&node.tagName==='DETAILS'&&!node.hidden)node.open=wanted.has(key);
 }
}
function fsCtRevealDashboardDestination(section,target){
 if(!section?.isConnected||section.hidden)return false;
 const valid=fsCtToolDestinations.includes(target);
 const detail=valid?section.querySelector('[data-ct-tool-destination="'+target+'"]'):null;
 if(detail?.isConnected&&!detail.hidden&&detail.tagName==='DETAILS'){
  detail.open=true;
  const summary=detail.querySelector('summary');
  if(summary?.isConnected)summary.focus({preventScroll:true});
  else{section.tabIndex=-1;section.focus({preventScroll:true});}
  detail.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
 }else{
  section.tabIndex=-1;
  section.focus({preventScroll:true});
  section.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
 }
 return true;
}
function renderChristmasDashboardShortcuts(parent,context,m,fresh,open){
 const card=make('section',null,parent,'sx-card fs-ct-dashboard-shortcuts');
 card.style.cssText='display:grid;gap:8px;padding:10px;border:1px solid #477e70;border-radius:12px';
 make('h4','Christmas command centre',card).style.margin='0';
 const grid=make('div',null,card);grid.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px';
 for(const item of fsCtDashboardShortcuts(context,m)){
  const b=button('',grid,()=>{if(fresh())open(item.view,item.target);});
  b.style.cssText='display:grid;gap:3px;text-align:left;align-content:center;min-width:0;min-height:64px;white-space:normal;padding:8px';
  make('strong',item.title,b);make('small',item.detail,b,'sx-caption');
 }
 make('p','Radar scans require the focused Christmas Town overlay. Optional helpers remain subject to their existing settings and event checks.',card,'sx-caption');
}
// END CHRISTMAS DASHBOARD SHORTCUTS
const fsChristmasViews=Object.freeze([['overview','Overview'],['collection','Collection'],['rewards','Daily & loot'],['tools','Tools'],['goals','Goals & review'],['sharing','My event sharing'],['leadership','Faction event']]);
function fsChristmasWorkspaceView(key){return fsChristmasViews.some(v=>v[0]===key)?key:'overview'}
// BEGIN CHRISTMAS QUICK PRIORITIES
function fsChristmasQuickPriorities(phase,m){
 const active=['active','ending'].includes(phase),rows=[];
 if(active){
  if(m.rewards.coupons<5)rows.push({view:'rewards',label:'Prize coupons',detail:(5-m.rewards.coupons)+' remaining'});
  for(const [key,label] of [['santa','Santa gift'],['wheel','Spin the Wheel'],['present','Pick Your Present']])if(!m.rewards[key])rows.push({view:'rewards',label,detail:'Not marked complete'});
  if(!rows.length)rows.push({view:'rewards',label:'Daily rewards complete',detail:'All 8 marked complete'});
  rows.push({view:'rewards',label:'Log completed loot session',detail:'Optional personal journal',target:'session'});
 }else if(phase==='preparation'){
  if(m.prep.done<m.prep.total)rows.push({view:'prep',label:'Finish preparation checklist',detail:(m.prep.total-m.prep.done)+' remaining'});
  if(m.globes.next)rows.push({view:'collection',label:'Review missing snow globes',detail:m.globes.next.map});
  if(m.ornaments.next)rows.push({view:'collection',label:'Review speed upgrades',detail:m.ornaments.bucks===null?'Enter your Bucks balance':m.ornaments.gap>0?'Save '+m.ornaments.gap+' Bucks for '+m.ornaments.next.name:m.ornaments.next.name+' | '+m.ornaments.next.cost+' Bucks available to plan'});
  if(!rows.length)rows.push({view:'collection',label:'Preparation complete',detail:'Review saved collection'});
 }else if(phase==='awaiting-confirmation')rows.push({view:'guide',label:'Check official opening',detail:'Estimated opening is not confirmation'});
 else if(phase==='review')rows.push({view:'rewards',label:'Review your loot journal',detail:'Event finished'},{view:'collection',label:'Review collection progress',detail:'Saved local records'});
 return rows;
}
// END CHRISTMAS QUICK PRIORITIES
function fsChristmasOverviewData(member,year,now=Date.now()){
 const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key)||'null')??fallback}catch{return fallback}};
 const globes=fsGlobeSummary(read('factionstaxx-christmas-globes-v1:'+member,[]));
 const ornaments=fsOrnamentPlan(read('factionstaxx-christmas-ornaments-v1:'+member,{}),globes.bonus);
 const prefix='factionstaxx-christmas-sessions-v1:'+member+':'+year;
 const rewards=fsCtDaily(read(prefix+':daily',{}),fsCtDay(now));
 const rawSessions=read(prefix+':sessions',[]),rawDaily=read(prefix+':daily',{});
 const journal=fsCtSummary(rawSessions);
 const context=fsSeasonalContext(now),prepKey='factionstaxx-season-preparation-v1:'+fsSeasonalEngine.eventKey(context.event)+':'+member;
 const prep=fsSeasonalEngine.summarizeObjectives(fsSeasonalObjectives,fsSeasonalRead(prepKey));
 const goals=fsChristmasGoals(read('factionstaxx-christmas-goals-v1:'+member+':'+year,{}),year);
 const dashboard=fsCtPersonalDashboard(rawSessions,rawDaily,year,now,goals,{globes,ornaments});
 return {globes,ornaments,rewards,journal,prep,dashboard,done:rewards.coupons+[rewards.santa,rewards.wheel,rewards.present].filter(Boolean).length};
}
// BEGIN CHRISTMAS PERSONAL WINDOW
function fsChristmasPersonalWindow(raw,year){
 if(!raw||!Number.isInteger(year)||year<2000||year>9998||raw.year!==year)return null;
 const parse=v=>{
  if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v))return null;
  const n=Date.parse(v+':00Z');
  return Number.isFinite(n)&&new Date(n).toISOString().slice(0,16)===v?n:null;
 };
 const startAt=parse(raw.start),endAt=parse(raw.end);
 if(startAt===null||endAt===null||startAt<Date.UTC(year,11,1)||endAt>Date.UTC(year+1,0,15)||endAt<=startAt)return null;
 return {year,start:raw.start,end:raw.end,startAt,endAt,source:'manual',confirmed:false};
}
function fsChristmasPersonalStatus(window,now){
 if(!window||!Number.isFinite(now))return {phase:'unknown',remaining:null};
 if(now<window.startAt)return {phase:'before',remaining:window.startAt-now};
 if(now<window.endAt)return {phase:'within',remaining:window.endAt-now};
 return {phase:'after',remaining:0};
}
// END CHRISTMAS PERSONAL WINDOW
function fsChristmasPersonalRead(member,year){
 try{return fsChristmasPersonalWindow(JSON.parse(localStorage.getItem('factionstaxx-christmas-personal-window-v1:'+member+':'+year)||'null'),year)}catch{return null}
}
function fsChristmasPersonalText(window,now=Date.now()){
 const state=fsChristmasPersonalStatus(window,now);
 if(state.phase==='unknown')return 'Personal dates not entered';
 if(state.phase==='before')return warTime(window.startAt,now)+' to your entered opening';
 if(state.phase==='within')return warTime(window.endAt,now)+' to your entered closing';
 return 'Entered closing time has passed';
}
function renderChristmasPersonalWindow(parent,member,year,fresh){
 const key='factionstaxx-christmas-personal-window-v1:'+member+':'+year;
 const box=make('details',null,parent,'sx-card fs-ct-personal-editor');const summary=make('summary',null,box);make('strong','My event times (TCT)',summary);
 const current=()=>fresh()&&verified?.id===member&&fsSeasonalContext().event.year===year&&box.isConnected;
 const saved=fsChristmasPersonalRead(member,year);
 const status=make('div',fsChristmasPersonalText(saved),summary,'sx-caption');status.dataset.ctPersonalWindow=String(year);
 make('p','Manual fallback when the personal API calendar is unavailable; does not unlock rewards, prove eligibility or confirm official dates.',box,'sx-caption');
 const fields=make('div',null,box,'sx-grid');
 const field=(label,value)=>{const l=make('label',label,fields,'sx-field'),i=make('input',null,l);i.type='datetime-local';i.value=value||'';return i};
 const start=field('Your opening (TCT)',saved?.start),end=field('Your closing (TCT)',saved?.end);
 const localPreview=make('p','',box,'sx-caption');
 const previewLocal=()=>{
  if(!current())return;
  const window=fsChristmasPersonalWindow({year,start:start.value,end:end.value},year);
  localPreview.textContent=window?'Opening — '+fsPersonalCalendarLocalClock(window.startAt)+' | Closing — '+fsPersonalCalendarLocalClock(window.endAt):'Enter both valid TCT times to see their local equivalents.';
 };
 start.addEventListener('input',previewLocal);end.addEventListener('input',previewLocal);
 previewLocal();
 const notice=make('p','',box,'sx-caption');notice.setAttribute('role','status');
 button('Save personal times',box,()=>{
  if(!current())return;
  const next=fsChristmasPersonalWindow({year,start:start.value,end:end.value},year);
  if(!next){notice.textContent='Enter valid December-season UTC times with closing after opening.';return}
  try{localStorage.setItem(key,JSON.stringify(next));status.textContent=fsChristmasPersonalText(next);syncChristmasFestive();notice.textContent=fsEventAutoEnabled(member,year)?'Saved locally; automatic sharing queued.':'Saved on this device only.';fsEventScheduleSync(member,year)}catch{notice.textContent='Could not save personal times.'}
 },'sx-primary');
 button('Clear personal times',box,()=>{if(!current())return;try{localStorage.removeItem(key);start.value=end.value='';previewLocal();status.textContent=fsChristmasPersonalText(null);syncChristmasFestive();notice.textContent='Cleared.';fsEventScheduleSync(member,year)}catch{notice.textContent='Could not clear personal times.'}});
 const guide=make('a','Torn calendar help',box);guide.href='https://wiki.torn.com/wiki/Calendar';guide.target='_blank';guide.rel='noopener noreferrer';
}
