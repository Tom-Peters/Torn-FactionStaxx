// BEGIN CHRISTMAS FESTIVE COUNTDOWN
function fsChristmasFestiveDay(now=Date.now(),allowed=true,disabled=false){
 const d=new Date(now);return allowed&&!disabled&&d.getUTCMonth()===11?Math.min(19,d.getUTCDate()):0;
}
function fsChristmasAdventDay(now=Date.now(),year=new Date(now).getUTCFullYear()){
 const d=new Date(now);return d.getUTCFullYear()===year&&d.getUTCMonth()===11?Math.min(25,d.getUTCDate()):0;
}
const fsChristmasAdventTips=Object.freeze([
 ['Christmas plans','Read the event guide and make a personal plan.','guide'],
 ['Collection check','Record previously collected snow globes.','collection'],
 ['Speed matters','Record owned speed ornaments. Each speed upgrade adds 5% walking speed.','collection'],
 ['Budget your Bucks','Enter saved Christmas Bucks and protect a reserve.','collection'],
 ['Choose a goal','Pick a personal collection or loot target.','goals'],
 ['Chest practice','Explore the manual chest combination assistant.','tools'],
 ['Map planning','Choose a missing snow globe and bookmark its guide.','collection'],
 ['Plan your sessions','Decide how much time to spend exploring each day.','goals'],
 ['Prepare your route','Review historical mini-game locations and missing globes.','collection'],
 ['Save for upgrades','Compare affordable speed upgrades with your reserve.','collection'],
 ['Check your collection','Check recorded globes and ornaments against your inventory.','collection'],
 ['Learn the games','Review official mini-game instructions before opening.','guide'],
 ['Keep your keys','Unused chest keys can carry over to the next event.','tools'],
 ['Personal event window','Check the Torn calendar and your opening time.','calendar'],
 ['Set realistic targets','Choose optional goals that fit your available time.','goals'],
 ['Know your route','Review the map guide; routes may change this year.','guide'],
 ['Save a backup','Review local Christmas records and backup tools.','goals'],
 ['Final preparations','Check the official calendar before entering.','calendar'],
 ['Opening day','Once your event opens, collect daily rewards and explore.','rewards'],
 ['Daily coupons','When open, aim for five prize coupons from mini-games.','rewards'],
 ['Snow globe hunt','When open, prioritise a missing globe on an available map.','collection'],
 ['Chest explorer','Use your own observations in the manual chest assistant.','tools'],
 ['Compare routes','Review logged sessions to see which maps work best.','rewards'],
 ['Christmas Eve','Check daily rewards, your Bucks reserve and collection goals.','rewards'],
 ['Merry Christmas','Enjoy the event at your own pace and celebrate your progress!','goals']
]);
function fsChristmasFestiveDisabled(){
 try{return localStorage.getItem('factionstaxx-christmas-festive-off')==='1'}catch{return false}
}
// Brief, display-only feedback from existing verified observations.
const fsChainBonuses=[10,25,50,100,250,500,1000,2500,5000,10000,25000,50000,100000];
let fsMoment=null,fsLastChain=null,fsLastWin=null;
function fsMomentScope(){
 return !document.hidden&&!barResuming&&!barHost.hidden&&barEnabled()&&statusBarAllowed()&&
  verified.permissions.includes('war')?identity.id+':'+faction+':'+connectionEpoch:null;
}
function fsCelebrateChain(chain,now,urgent){
 const scope=fsMomentScope(),count=chain?.count;
 if(!scope){fsLastChain=null;return}
 if(!chain||!['api','native'].includes(chain.source)||chain.source==='api'&&fsNavHydrated.chain||
    !Number.isSafeInteger(count)||count<0)return;
 if(chain.cooldown>0||count===0){fsLastChain=null;return}
 if(chain.cooldown!==0||!(chain.remaining>0))return;
 const last=fsLastChain;
 // A lagging source must not move the same live chain backwards.
 if(last?.scope===scope&&now>=last.now&&now-last.now<=90000&&count<last.count)return;
 fsLastChain={scope,count,now};
 // Do not replay old milestones on page load or when a display cache is restored.
 if(!last||last.scope!==scope||last.now>now||now-last.now>90000||count<=last.count||urgent)return;
 const bonus=fsChainBonuses.filter(n=>last.count<n&&n<=count).pop();
 if(bonus&&!(fsMoment?.kind==='win'&&fsMoment.until>now))
  fsMoment={scope,kind:'chain',label:bonus.toLocaleString('en-GB')+' hit chain!',until:now+6000};
}
function fsCelebrateWin(id,end,now){
 const scope=fsMomentScope();
 if(!scope||!Number.isSafeInteger(id)||id<=0||!Number.isSafeInteger(end)||end<=0||
    end*1000>now||now-end*1000>900000||fsLastWin===id)return;
 fsLastWin=id;
 fsMoment={scope,kind:'win',label:'Ranked war won!',until:now+6000};
}
function fsObserveRankedWin(body,w,now){
 const matches=fsOfficialRows(body?.rankedwars).filter(r=>Number(r.war_id??r.war?.id??r.war?.war_id??r.id)===w.warId);
 if(matches.length!==1)return;
 const row=matches[0],d=row.war??row;
 const ids=fsOfficialRows(row.factions??row.participants??d.factions??d.participants).map(x=>Number(x.id??x.faction_id));
 if(ids.length!==2||!ids.includes(faction)||!ids.includes(w.opponentId)||faction===w.opponentId)return;
 const winner=d.winner??d.winner_id??row.winner;
 if(Number(winner?.id??winner)!==faction)return;
 fsCelebrateWin(w.warId,Number(d.end??d.ended??d.end_time),now);
}
function syncChristmasFestive(){
 const day=fsChristmasFestiveDay(Date.now(),allowedFeature('seasonal'),fsChristmasFestiveDisabled());
 // Only the celebration follows the device clock. Event eligibility and
 // rewards remain on Torn time. Re-evaluate on each existing header tick.
 const now=Date.now(),date=new Date(now),month=date.getMonth(),dom=date.getDate();
 const newYear=month===11&&dom>=26||month===0&&dom===1;
 const celebration=newYear&&identity?.member&&verified?.id===identity.id&&session?.token&&session.expires>now&&
  warMode(verified.war)!=='war'&&!fsChristmasFestiveDisabled();
 const enabled=!!(newYear?celebration:day)&&fsChristmasSnowEnabled(),party=newYear&&enabled;
 const finale=party&&(month===0||dom===31&&date.getHours()>=22);
 if(fsMoment&&(fsMoment.until<=now||fsMoment.until-now>6000||fsMoment.scope!==fsMomentScope()||
    barHost.dataset.chainWarning==='true'||fsChristmasFestiveDisabled()||!fsChristmasSnowEnabled()))fsMoment=null;
 const subtitle=root.querySelector?.('.sx-header .sx-title + .sx-caption');
 if(subtitle&&(party||fsMoment)){
  const year=date.getFullYear()+(month===11?1:0);
  const minutes=Math.ceil((new Date(year,0,1).getTime()-now)/60000),days=Math.floor(minutes/1440);
  const label=fsMoment?fsMoment.label:month===0?'Happy New Year '+year+'!':year+' in '+(days?days+'d ':'')+Math.floor(minutes%1440/60)+'h '+minutes%60+'m local';
  if(subtitle.dataset.fsOriginalLabel===undefined)subtitle.dataset.fsOriginalLabel=subtitle.textContent;
  if(subtitle.textContent!==label)subtitle.textContent=label;
 }else if(subtitle?.dataset.fsOriginalLabel!==undefined){
  subtitle.textContent=subtitle.dataset.fsOriginalLabel;
  delete subtitle.dataset.fsOriginalLabel;
 }
 for(const node of [root,barHost]){
  node.toggleAttribute('data-ct-snow',enabled);
  if(fsMoment){
   if(node.dataset.fsMoment!==fsMoment.kind)node.dataset.fsMoment=fsMoment.kind;
  }else if(node.dataset.fsMoment)delete node.dataset.fsMoment;
  if(party){
   const stage=finale?'finale':'true';
   if(node.dataset.fsNewYear!==stage)node.dataset.fsNewYear=stage;
  }
  else if(node.dataset.fsNewYear)delete node.dataset.fsNewYear;
  if(!day){if(node.hasAttribute('data-ct-festive')){delete node.dataset.ctFestive;node.style.removeProperty('--fs-ct-glow')}continue}
  if(node.dataset.ctFestive===String(day))continue;
  node.dataset.ctFestive=String(day);node.style.setProperty('--fs-ct-glow',(day/19*.45).toFixed(3));
 }
}
function renderChristmasAdvent(parent,year,fresh,show){
 const today=fsChristmasAdventDay(Date.now(),year);if(!today)return;
 const card=make('section',null,parent,'sx-card fs-ct-advent');
 make('h4','\ud83c\udf81 Syndicate Advent Calendar',card).style.margin='0';
 const heading=make('strong',null,card),tip=make('p',null,card,'sx-caption');tip.style.margin='0';
 const actions=make('div',null,card,'sx-row'),details=make('details',null,card);
 make('summary','Open calendar doors ('+today+'/25 available)',details);
 const grid=make('div',null,details,'fs-ct-advent-grid'),doors=[];
 function pick(day){
  if(!fresh()||day<1||day>fsChristmasAdventDay(Date.now(),year))return;
  const [title,body,view]=fsChristmasAdventTips[day-1];
  heading.textContent='December '+day+' | '+title;tip.textContent=body;actions.replaceChildren();
  const live=['active','ending'].includes(fsSeasonalContext().phase);
  if(view==='guide'||view==='calendar'||(view==='rewards'&&!live)){
   const link=make('a',view==='guide'?'Christmas Town guide':'Check Torn calendar',actions);
   link.href=view==='guide'?'https://wiki.torn.com/wiki/Christmas_Town':'https://wiki.torn.com/wiki/Calendar';link.target='_blank';link.rel='noopener noreferrer';
  }else button('Open '+({collection:'collection',goals:'goals',tools:'tools',rewards:'daily rewards'}[view]),actions,()=>{if(fresh())show(view)});
  doors.forEach((b,i)=>fsSetPressed(b,i+1===day));
 }
 for(let day=1;day<=25;day++){
  const b=button(String(day),grid,()=>pick(day));b.disabled=day>today;b.setAttribute('aria-label','December '+day+(day>today?' - locked':''));
  if(day===today)b.setAttribute('aria-current','date');doors.push(b);
 }
 const label=make('label',null,card,'sx-row'),pref=fsInputControl(label,'checkbox');pref.checked=fsChristmasFestiveDisabled();
 make('span','Disable festive colours on this device',label);
 pref.addEventListener('change',()=>{if(!fresh())return;try{localStorage.setItem('factionstaxx-christmas-festive-off',pref.checked?'1':'0')}catch{pref.checked=fsChristmasFestiveDisabled()}syncChristmasFestive()});
 const snowLabel=make('label',null,card,'sx-row'),snow=fsInputControl(snowLabel,'checkbox');snow.checked=fsChristmasSnowEnabled();
 make('span','Show fireworks for New Year, war wins and chain milestones (motion follows Display settings)',snowLabel);
 snow.addEventListener('change',()=>{if(!fresh())return;try{localStorage.setItem('factionstaxx-christmas-snow-on',snow.checked?'1':'0')}catch{snow.checked=fsChristmasSnowEnabled()}syncChristmasFestive()});
 pick(today);
}
// Historical official-map positions: https://wiki.torn.com/wiki/Christmas_Town#Games.
const fsChristmasGuideLocations=Object.freeze([
 ['Present Pick','60, 24'],['Gingerbread Men','68, 28'],['Snowball Shooter','75, 27'],['Hangman','82, 25'],['Spin the Wheel','83, 21'],['Word Fixer','73, 11'],['Typocalypse','70, 4'],['Garland Assemble','76, 6'],['Santa Claws','82, 5'],['Christmas Wreath','97, 6']
]);
// BEGIN CHRISTMAS PERSONALISED ROUTE
function fsChristmasPersonalRoute(phase,m,bookmarks={}){
 const active=['active','ending'].includes(phase),rows=[];
 if(!active&&phase!=='preparation'&&phase!=='awaiting-confirmation')return rows;
 const add=(id,label,detail,view,url=null)=>rows.push({id,label,detail,view,url});
 if(active){
  if(!m.rewards.present)add('present','Pick a Present','Historical official-map location: 60, 24','rewards');
  if(m.rewards.coupons<5)add('coupons','Collect remaining prize coupons',(5-m.rewards.coupons)+' left. Check the historical games list below; choose qualifying games in Torn.','rewards');
  if(!m.rewards.wheel)add('wheel','Spin the Wheel','Historical official-map location: 83, 21','rewards');
  if(!m.rewards.santa)add('santa','Find roaming Santa','Location varies; look while exploring.','rewards');
  if(!rows.length)add('explore','Daily rewards recorded','Explore for loot or work on your collection.','rewards');
 }else if(m.prep.done<m.prep.total)add('prep','Complete preparation','Review your remaining preparation checklist.','prep');
 if(m.ornaments.next&&m.ornaments.spendable!==null&&m.ornaments.gap===0)
  add('speed','Plan '+m.ornaments.next.name,m.ornaments.next.cost+' Bucks; affordable within your saved reserve. Confirm availability in Torn.','collection');
 const missing=m.globes.rows.filter(g=>!g.owned&&!g.reportedUnavailable);
 const saved=missing.find(g=>bookmarks[g.id]?.inProgress||bookmarks[g.id]?.checkpoint);
 const globe=saved||missing.find(g=>g.id===m.globes.next?.id)||missing[0];
 if(globe){
  const checkpoint=bookmarks[globe.id]?.checkpoint;
  add('globe',(saved?'Resume ':'Plan ')+globe.name+' snow globe',globe.map+(checkpoint?' | Saved checkpoint: '+checkpoint:'')+' | Historical guide; verify current access.','collection',globe.guide||null);
 }
 if(m.ornaments.next&&!(m.ornaments.spendable!==null&&m.ornaments.gap===0))
  add('budget','Plan speed upgrade',m.ornaments.spendable===null?'Enter your Bucks balance and reserve.':'Save '+m.ornaments.gap+' more spendable Bucks for '+m.ornaments.next.name+'.','collection');
 if(active)add('journal','Record completed exploration','Log actual loot and time after playing.','journal');
 return rows;
}
// END CHRISTMAS PERSONALISED ROUTE
function renderChristmasDailyGuide(parent,m,context,fresh,show,member,year,openPrep,logSession){
 if(['off-season','review'].includes(context.phase))return;
 const active=['active','ending'].includes(context.phase),card=make('section',null,parent,'sx-card fs-ct-route');
 make('h4',active?'Today: where to go & what to collect':'Today: get ready for Christmas Town',card).style.margin='0';
 const openLink=(label,url,host=card)=>{const a=make('a',label,host);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a};
 if(!active){
  make('p','Until the event is confirmed open, prepare your collection and plan your route. Historical locations may change.',card,'sx-caption');
  const prep=fsHeadingRow(card,m.prep.done+'/'+m.prep.total+' preparation tasks');fsTouchButton('Checklist',prep,()=>{if(fresh())openPrep()});
  for(const [name,detail,view] of [
   ['Missing snow globe',m.globes.next?m.globes.next.map:'All tracked historical globes recorded','collection'],
   ['Speed upgrades',m.ornaments.next?m.ornaments.next.name+' | '+m.ornaments.next.cost+' Bucks':'All tracked speed upgrades recorded','collection'],
   ['Personal goals','Plan your time and collection targets','goals']
  ]){const row=make('div',null,card,'fs-ct-route-line'),copy=make('div',null,row);make('strong',name,copy);make('div',detail,copy,'sx-caption');fsTouchButton('Open',row,()=>{if(fresh())show(view)})}
  openLink('Check the official Torn calendar','https://wiki.torn.com/wiki/Calendar');
 }else{
  const dailyKey='factionstaxx-christmas-sessions-v1:'+member+':'+year+':daily';
  const read=()=>{try{return JSON.parse(localStorage.getItem(dailyKey)||'null')??{}}catch{return {}}};
  const notice=make('p','Mark rewards only after collecting them in Torn. Manual records reset at midnight TCT.',card,'sx-caption');
  const progress=fsProgressBar(card);progress.max=8;progress.value=m.done;progress.setAttribute('aria-label','Daily Christmas reward progress');progress.style.cssText='width:100%;accent-color:#4ade80';
  make('strong',m.done===8?'All 8 daily rewards recorded!':m.done+'/8 rewards recorded | '+(8-m.done)+' remaining',card);
  const segments=make('div',null,card,'fs-ct-reward-segments');segments.setAttribute('aria-hidden','true');
  for(const done of [m.rewards.santa,...Array.from({length:5},(_,i)=>i<m.rewards.coupons),m.rewards.wheel,m.rewards.present]){
   const cell=make('span',null,segments);cell.dataset.done=String(Boolean(done));
  }
  function change(key,delta){
   if(!fresh())return;
   const live=fsSeasonalContext();if(live.event.year!==year||!['active','ending'].includes(live.phase))return;
   if(fsCtDay(live.now)!==m.rewards.day){show('overview');return}
   const next=fsCtRewardChange(read(),key,delta,year,live.now);if(!next)return;
   try{localStorage.setItem(dailyKey,JSON.stringify(next))}catch{notice.textContent='Unable to save on this device.';return}
   fsEventScheduleSync(member,year);show('overview');
  }
  for(const [key,name,detail] of [
   ['santa','Find roaming Santa','Daily gift; location varies'],
   ['coupons','Complete five qualifying games','See historical game locations below'],
   ['wheel','Spin the Wheel','Historical location: 83, 21'],
   ['present','Pick a Present','Historical location: 60, 24']
  ]){
   const line=make('div',null,card,'fs-ct-route-line'),copy=make('div',null,line);
   make('strong',name,copy);make('div',detail,copy,'sx-caption');
   const controls=make('div',null,line,'sx-row');
   if(key==='coupons'){
    make('strong',m.rewards.coupons+'/5',copy);
    const minus=button('\u2212',controls,()=>change(key,-1)),plus=button('+',controls,()=>change(key,1));
    minus.setAttribute('aria-label','Remove recorded coupon');plus.setAttribute('aria-label','Add recorded coupon');minus.disabled=m.rewards.coupons===0;plus.disabled=m.rewards.coupons===5;minus.style.minHeight=plus.style.minHeight='44px';
   }else{
    const done=m.rewards[key],b=button(done?'Done \u2713':'Mark done',controls,()=>change(key));fsSetPressed(b,done);b.setAttribute('aria-label',name+(done?' \u2014 undo completion':' \u2014 mark complete'));b.style.cssText='min-height:44px;white-space:normal;'+(done?'border-color:#4ade80;background:#193e36;':'');
   }
  }
  openLink('Open Christmas Town','https://www.torn.com/christmas_town.php');
  const extra=make('div',null,card,'sx-grid');
  fsTouchButton('Log completed loot session',extra,()=>{if(fresh())logSession()});
  fsTouchButton('Review collection & upgrades',extra,()=>{if(fresh())show('collection')});
 }
 const route=make('details',null,card);route.open=true;
 make('summary',active?'Your remaining route':'Your personal preparation plan',route).style.cssText='cursor:pointer;font-weight:600;min-height:36px';
 make('p','Priorities use your saved progress. Historical coordinates are a visiting suggestion, not live navigation.',route,'sx-caption');
 let bookmarks={};try{bookmarks=fsGlobeBookmarks(JSON.parse(localStorage.getItem('factionstaxx-christmas-route-bookmarks-v1:'+member+':'+year)||'null'),year)}catch{}
 const plan=fsChristmasPersonalRoute(context.phase,m,bookmarks);
 if(!plan.length)make('p','No outstanding preparation priorities recorded.',route,'sx-caption');
 for(const [i,step] of plan.entries()){
  const line=make('div',null,route,'fs-ct-route-line'),copy=make('div',null,line);
  make('strong',(i+1)+'. '+step.label,copy);make('div',step.detail,copy,'sx-caption');
  if(step.url)openLink('Historical guide',step.url,copy);
  fsTouchButton(step.view==='journal'?'Log':step.view==='prep'?'Checklist':'Open',line,()=>{if(!fresh())return;if(step.view==='journal')logSession();else if(step.view==='prep')openPrep();else show(step.view)});
 }
 const locations=fsDetailPanel(card,'Historical official-map locations');
 make('p','Suggested visiting order, not a verified walkable route. Coordinates may change in 2026.',locations,'sx-caption');
 for(const [name,xy] of fsChristmasGuideLocations){const line=make('div',null,locations,'fs-ct-route-line');make('span',name,line);make('strong',xy,line)}
 openLink('Official wiki: games & locations','https://wiki.torn.com/wiki/Christmas_Town#Games',locations);
}
// END CHRISTMAS FESTIVE COUNTDOWN
