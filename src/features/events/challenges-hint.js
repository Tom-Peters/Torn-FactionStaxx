// BEGIN CHRISTMAS DAILY FACTION CHALLENGES
// A common TCT calendar; all progress is personal, manual and never submitted as competition evidence.
const fsChristmasDailyChallenges=Object.freeze([
 {id:'coupons',title:'Coupon collector',target:5,detail:'Collect all five daily prize coupons.',view:'rewards'},
 {id:'presents',title:'Present patrol',target:5,detail:'Find and log five presents from completed sessions.',view:'rewards'},
 {id:'rewards',title:'Daily champion',target:8,detail:'Record all eight daily rewards.',view:'rewards'},
 {id:'chests',title:'Chest explorer',target:1,detail:'Open and log one chest using your own observations.',view:'tools'},
 {id:'minutes',title:'Festive explorer',target:30,detail:'Explore a map and log 30 minutes of completed play.',view:'rewards'},
 {id:'santa',title:'Santa search',target:1,detail:'Find roaming Santa and collect the daily gift.',view:'rewards'},
 {id:'presents',title:'Gift hunter',target:10,detail:'Find and log ten presents from completed sessions.',view:'rewards'}
]);
function fsChristmasDailyChallenge(context,rewards,sessions){
 if(!context?.event||!['preparation','awaiting-confirmation','active','ending'].includes(context.phase)||!Number.isFinite(context.now)||!Number.isFinite(context.event.startMs))return null;
 const start=new Date(context.event.startMs),today=new Date(context.now);
 const index=Math.max(0,Math.floor((Date.UTC(today.getUTCFullYear(),today.getUTCMonth(),today.getUTCDate())-Date.UTC(start.getUTCFullYear(),start.getUTCMonth(),start.getUTCDate()))/86400000));
 const live=['active','ending'].includes(context.phase)&&context.event.confirmed===true;
 const day=fsCtDay(context.now),definition=fsChristmasDailyChallenges[index%fsChristmasDailyChallenges.length];
 const r=fsCtDaily(rewards,day),j=fsCtSummary(fsCtJournalFilter(sessions,'today','',context.now));
 const values={coupons:r.coupons,presents:j.presents,rewards:r.coupons+[r.santa,r.wheel,r.present].filter(Boolean).length,chests:j.chests,minutes:j.minutes,santa:Number(r.santa)};
 const progress=live?values[definition.id]:0;
 return {...definition,day,live,progress,complete:live&&progress>=definition.target};
}

function fsChristmasChallengeCalendar(context,rewards,sessions){
 const e=context?.event,now=context?.now,dayMs=86400000;
 if(!e||!Number.isFinite(now)||!Number.isFinite(e.startMs)||!Number.isFinite(e.endMs)||e.endMs<=e.startMs||!['preparation','awaiting-confirmation','active','ending'].includes(context.phase))return [];
 const start=Date.parse(fsCtDay(e.startMs)+'T00:00:00Z'),today=Date.parse(fsCtDay(now)+'T00:00:00Z'),last=Date.parse(fsCtDay(e.endMs-1)+'T00:00:00Z');
 const confirmed=e.confirmed===true,year=new Date(e.startMs).getUTCFullYear();
 const history=new Map(fsCtRewardHistory(rewards,year,now).map(r=>[r.day,r]));
 const valid=fsCtSessions(sessions).filter(r=>r.at>=e.startMs&&r.at<e.endMs&&r.at<=now);
 const out=[];
 for(let at=start;at<=last&&out.length<62;at+=dayMs){
  const day=fsCtDay(at),definition=fsChristmasDailyChallenges[Math.round((at-start)/dayMs)%fsChristmasDailyChallenges.length];
  const state=!confirmed?'provisional':at>today||now<e.startMs?'upcoming':at===today?'today':'past';
  const recorded=state==='today'||state==='past';
  const r=history.get(day),daily=fsCtDaily(r,day),rows=valid.filter(x=>fsCtDay(x.at)===day),j=fsCtSummary(rows);
  const values={coupons:daily.coupons,presents:j.presents,rewards:daily.coupons+[daily.santa,daily.wheel,daily.present].filter(Boolean).length,chests:j.chests,minutes:j.minutes,santa:Number(daily.santa)};
  const hasRecord=['coupons','rewards','santa'].includes(definition.id)?!!r:rows.length>0;
  const progress=recorded&&(hasRecord||state==='today')?values[definition.id]:null;
  out.push({...definition,day,state,progress,complete:progress!==null&&progress>=definition.target});
 }
 return out;
}
function renderChristmasFactionChallenge(parent,member,context,fresh,show){
 const prefix='factionstaxx-christmas-sessions-v1:'+member+':'+context.event.year;
 const read=(suffix,fallback)=>{try{return JSON.parse(localStorage.getItem(prefix+suffix)||'null')??fallback}catch{return fallback}};
 const challenge=fsChristmasDailyChallenge(context,read(':daily',{}),read(':sessions',[]));if(!challenge)return;
 const card=make('section',null,parent,'sx-card fs-ct-faction-challenge');card.style.cssText='display:grid;gap:8px;border:1px solid #477e70;border-radius:12px;padding:10px';
 make('h4','Syndicate daily challenge',card).style.margin='0';
 make('strong',challenge.live?challenge.title:'Opening-day preview: '+fsChristmasDailyChallenges[0].title,card);
 make('p',challenge.live?challenge.detail:fsChristmasDailyChallenges[0].detail,card,'sx-caption');
 if(challenge.live){
  make('strong',challenge.progress+' / '+challenge.target+(challenge.complete?' | Completed':''),card,challenge.complete?'sx-good':'');
  const p=make('progress',null,card);p.max=challenge.target;p.value=Math.min(challenge.progress,challenge.target);p.setAttribute('aria-label','Personal practice challenge progress');p.style.cssText='width:100%;accent-color:#4ade80';
  button(challenge.view==='tools'?'Open chest tools':'Open daily rewards & journal',card,()=>{if(fresh())show(challenge.view)}).style.minHeight='44px';
 }else make('p','Challenges begin only when the general event is confirmed open. Check your individual access in Torn.',card,'sx-caption');
 make('p','Same daily challenge for all members (TCT). Your progress is local practice, not verified faction standings, and earns no prizes.',card,'sx-caption');

 const calendar=fsChristmasChallengeCalendar(context,read(':daily',{}),read(':sessions',[]));
 if(calendar.length){
  const planned=make('details',null,card);const completed=calendar.filter(d=>d.complete).length,recorded=calendar.filter(d=>d.progress!==null).length;
  make('summary',calendar.some(d=>d.state==='provisional')?'Preview challenge calendar':'Challenge calendar | '+completed+' completed',planned).style.cssText='cursor:pointer;font-weight:600;min-height:36px';
  make('p',calendar.some(d=>d.state==='provisional')?'Provisional dates. The schedule follows the confirmed Torn event window once available.':completed+' of '+recorded+' tracked days completed. No entry means no personal record, not a failed challenge.',planned,'sx-caption');
  for(const d of calendar){
   const line=make('div',null,planned);line.style.cssText='display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center;border-top:1px solid #334155;padding:6px 0';
   const copy=make('div',null,line);make('small',d.day+' TCT'+(d.state==='today'?' | Today':''),copy,'sx-caption');make('strong',d.title,copy).style.display='block';make('div',d.detail,copy,'sx-caption');
   const label=d.complete?'Completed':d.progress!==null?d.progress+' / '+d.target:d.state==='past'?'Not recorded':d.state==='provisional'?'Planned':'Upcoming';
   make('span',label,line,d.complete?'sx-good':'sx-caption').style.textAlign='right';
  }
 }
 if(allowedFeature('competitions'))button('Christmas competitions & readiness',card,()=>{if(fresh()&&!warWorkspaceActive()&&allowedFeature('competitions')){fsViewState('competition-tab',()=>({tab:'overview',id:null})).tab='christmas';void selectFeature('competitions',true)}}).style.minHeight='44px';
}
// END CHRISTMAS DAILY FACTION CHALLENGES
// BEGIN CHRISTMAS DASHBOARD HINT
function fsChristmasHintModel(context,allowed,warActive,feature){
 if(!allowed||warActive||!['objectives','personal','circle_home','manage_faction'].includes(feature))return null;
 const {phase,event,now}=context;
 if(phase==='preparation'){
  const days=Math.ceil(Math.max(0,event.startMs-now)/86400000);
  return {title:'Christmas Town is coming',detail:(event.confirmed?'Opens':'Estimated opening')+' in '+days+' day'+(days===1?'':'s'),action:'Prepare'};
 }
 if(phase==='awaiting-confirmation')return {title:'Christmas Town',detail:'Opening not yet confirmed',action:'View'};
 if(phase==='active'||phase==='ending')return {title:'Christmas Town is open',detail:phase==='ending'?'Final day \u2014 check rewards':'Check your daily rewards',action:'View'};
 return null;
}
// END CHRISTMAS DASHBOARD HINT
function syncChristmasDashboardHint(){
 syncChristmasFestive();
 const model=fsChristmasHintModel(fsSeasonalContext(),allowedFeature('seasonal'),warWorkspaceActive(),activeFeature);
 let hint=featureBody.querySelector('[data-ct-dashboard-hint]');
 if(!model||panel.hidden||document.hidden){hint?.remove();return}
 if(!hint){
  hint=document.createElement('div');hint.className='sx-card';hint.dataset.ctDashboardHint='1';
  hint.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:8px;border:1px solid #477e70;border-left:3px solid #4ade80;border-radius:10px;padding:8px 10px;margin:6px 0 8px;flex-wrap:wrap';
  const copy=make('div',null,hint);copy.style.cssText='flex:1;min-width:0';
  const title=make('strong',null,copy);title.dataset.ctHintTitle='1';title.style.color='#a7f3d0';
  const detail=make('div',null,copy,'sx-caption');detail.dataset.ctHintDetail='1';
  const action=button('Prepare',hint,()=>{if(!panel.hidden&&!document.hidden&&!warWorkspaceActive()&&allowedFeature('seasonal'))void selectFeature('seasonal')});action.dataset.ctHintAction='1';action.style.cssText='min-height:40px;flex:none;border-color:#477e70';
  const toolbar=featureBody.firstElementChild;if(toolbar)toolbar.after(hint);else featureBody.append(hint);
 }
 const values=[['[data-ct-hint-title]','\ud83c\udf84 '+model.title],['[data-ct-hint-detail]',model.detail],['[data-ct-hint-action]',model.action]];
 for(const [selector,value] of values){const node=hint.querySelector(selector);if(node&&node.textContent!==value)node.textContent=value}
}
function fsSeasonalRead(key){
 try{const rows=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(rows)?[...new Set(rows.filter(id=>fsSeasonalObjectives.some(d=>d.id===id)))]:[]}catch{return []}
}
