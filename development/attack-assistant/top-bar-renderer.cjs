'use strict';
// Disconnected native DOM renderer; emits explicit intents only.
function mountAttackBar({document,host,onAction,savedOpponents,commandStrip=false,trustedActions=false}={}){
 if(!document?.createElement||!host?.append||typeof onAction!=='function')throw TypeError('Attack bar requires a host and action dispatcher');
 const root=document.createElement('div');root.className=commandStrip===true?'fs-aa-bar fs-aa-compact':'fs-aa-bar';root.setAttribute('role','group');root.setAttribute('aria-label','Attack Assistant');
 const group=document.createElement('div');group.className='fs-aa-group';root.append(group);
 const menu=document.createElement('div');menu.className='fs-aa-menu';menu.hidden=true;menu.setAttribute('role','group');menu.setAttribute('aria-label','Attack Assistant options');root.append(menu);
 const paths={skip:'M4 12h12 M10 6l6 6-6 6 M20 5v14',swords:'M3 3l14 14 M3 3v5l5-5 M21 3L7 17 M21 3v5l-5-5 M14 14l6 6 M4 20l6-6 M16 20l4-4 M4 16l4 4',hospital:'M12 4v16 M4 12h16',link:'M10 13l4-4 M8 16l-2 2a4 4 0 01-6-6l5-5a4 4 0 016 0 M16 8l2-2a4 4 0 016 6l-5 5a4 4 0 01-6 0',orders:'M5 4h14v17H5z M9 8h6 M9 12h6 M9 16h6',down:'M5 9l7 7 7-7'};
 function node(tag,cls,parent){const n=document.createElement(tag);n.className=cls;parent.append(n);return n;}
 function icon(parent,key){const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');svg.setAttribute('class','fs-aa-icon');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');path.setAttribute('d',paths[key]||paths.swords);path.setAttribute('fill','none');path.setAttribute('stroke','currentColor');path.setAttribute('stroke-width','1.8');path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-linejoin','round');svg.append(path);parent.replaceChildren(svg);}
 function button(parent,cls,label){const n=node('button',cls,parent);n.type='button';n.setAttribute('aria-label',label);return n;}
 const next=button(group,'fs-aa-next','Next opponent'),nextIcon=node('span','fs-aa-icon-wrap',next),nextText=node('span','fs-aa-text',next),name=node('span','fs-aa-name',nextText),label=node('span','fs-aa-label',nextText),meta=node('span','fs-aa-meta',nextText),order=node('span','fs-aa-order',next);
 const pick=commandStrip?node('span','fs-aa-pick-info',nextText):null;
 if(pick)pick.hidden=true;
 const skipNow=commandStrip?button(group,'fs-aa-skip','Skip opponent'):null;
 if(skipNow)skipNow.hidden=true;
 const targets=commandStrip&&savedOpponents?button(group,'fs-aa-targets','Targets'):null;
 const count=targets?node('strong','fs-aa-total',targets):null;
 if(targets){
  targets.hidden=true;targets.setAttribute('aria-expanded','false');
  node('span','fs-aa-target-caption',targets).textContent='Targets';
 }
 const save=button(group,'fs-aa-save','Chain Save: outside ranked war hit');icon(save,'link');const saveText=node('span','fs-aa-save-label',save);saveText.textContent=commandStrip===true?'Save Chain':'Save';
 const retaliation=commandStrip===true?button(group,'fs-aa-retal','Retaliation'):null;let retalLabel;if(retaliation){icon(retaliation,'hospital');retalLabel=node('span','fs-aa-retal-label',retaliation);retalLabel.textContent='Retal';retaliation.hidden=true;retaliation.disabled=true;}
 const drop=button(group,'fs-aa-drop','Attack modes and settings');icon(drop,'down');drop.setAttribute('aria-expanded','false');const dropMode=commandStrip===true?node('span','fs-aa-current-mode',drop):null;
 const warCount=dropMode?node('span','fs-aa-war-count',drop):null;
 if(warCount)warCount.hidden=true;
 const warClock=dropMode?node('span','fs-aa-war-clock',drop):null;
 if(warClock)warClock.hidden=true;
 const warLine=node('div','fs-aa-war-line',commandStrip?menu:root);warLine.hidden=true;
 const usage=node('span','fs-aa-usage',warLine);
 usage.hidden=true;
 const notice=node('span','fs-aa-war-warning',warLine);
 const identity=node('span','fs-aa-war-person',warLine);
 const eligible=node('span','fs-aa-eligible',warLine);
 const detail=node('span','fs-aa-war-detail',warLine);
 const conflict=node('span','fs-aa-war-conflict',warLine);
 conflict.hidden=true;conflict.setAttribute('role','status');
 const early=button(warLine,'fs-aa-war-early','Open releasing opponent');
 const lineup=node('div','fs-aa-lineup',menu);
 lineup.hidden=true;lineup.setAttribute('role','list');lineup.setAttribute('aria-label','Next opponents');
 const heading=node('div','fs-aa-lineup-head',lineup);
 node('span','',heading).textContent='Up next';
 const available=node('span','fs-aa-ready-count',heading);
 const cycle=button(heading,'fs-aa-cycle','Show next opponent');cycle.textContent='Show next';cycle.hidden=true;
 function player(t){return t.name&&t.name!=='#'+t.id?t.name+' #'+t.id:'#'+t.id;}
 function hospitalTime(seconds){return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');}
 const places=Array.from({length:3},(_,i)=>{
  const row=node('div','fs-aa-lineup-row',lineup);row.setAttribute('role','listitem');
  const rank=node('span','fs-aa-rank',row);
  const person=node('strong','fs-aa-person',row);
  const status=node('span','fs-aa-status',row),ff=node('span','fs-aa-estimate',row),note=node('span','fs-aa-hint',row);
  const visit=button(row,'fs-aa-visit','Open attack page');visit.hidden=true;visit.textContent='Open';
  visit.addEventListener('click',e=>{
   if(!trusted(e)||destroyed||!opened||root.hidden||lineup.hidden||row.hidden||visit.hidden||visit.disabled)return;
   visitMatched(firstRow+i,'lineup');
  });
  const forecast=node('div','fs-aa-forecast',row);
  const chance=node('span','fs-aa-chance',forecast),respect=node('span','fs-aa-return',forecast);
  const stats=node('span','fs-aa-stats',forecast);
  return {row,rank,person,status,ff,note,visit,forecast,chance,respect,stats};
 });
 const pager=node('div','fs-aa-pager',lineup);pager.hidden=true;
 const back=button(pager,'fs-aa-page-back','Previous War opponents');
 const range=node('span','fs-aa-page-range',pager);range.setAttribute('aria-live','polite');
 const forward=button(pager,'fs-aa-page-forward','More War opponents');
 back.textContent='Previous';forward.textContent='More';
 let firstRow=0,browseScope=null;
 for(const [control,step] of [[back,-1],[forward,1]])control.addEventListener('click',e=>{
  if(!trusted(e)||destroyed||!opened||root.hidden||lineup.hidden||pager.hidden||control.disabled||!current)return;
  firstRow+=step*places.length;
  fillLineup(current.view);
 });
 function battleStats(value){
  if(!Number.isFinite(value)||value<=0)return '';
  for(const [n,unit] of [[1e12,'T'],[1e9,'B'],[1e6,'M'],[1e3,'K']])
   if(value>=n)return 'Est. stats '+Number((value/n).toPrecision(3))+unit;
  return 'Est. stats '+Math.round(value);
 }
 function probability(t,war){
  const pct=war?t?.estimate?.chance:t?.fightsSeen>=3?t.chance:null;
  return Number.isSafeInteger(pct)&&pct>0&&pct<100?pct:null;
 }
 function strengthWarning(t,own){
  if(!t)return '';
  if(Number.isFinite(own)&&own>0&&Number.isFinite(t.total)&&t.total>0)
   return t.total>=2*own?'Estimated stats at least twice yours':'';
  return (t.ff??t.value)>=2.5?'High Fair Fight rating':'';
 }
 function difficulty(element,pct){
  element.dataset.strongWin=String(pct>80);
  element.dataset.difficulty=pct===null?'unknown':pct>80?'easy':pct>=50?'even':'hard';
 }
 function fillLineup(v){
  const war=v.mode==='war',w=war?v.warInfo:null;
  const scope=w?[current.actorId,w.war,!!w.preview,w.kickoff,w.config.strategy,w.config.activity].join('/'):null;
  const list=w?.ready?.length?w.ready:v.lineup||[];
  if(!opened||!scope||scope!==browseScope)firstRow=0;
  browseScope=scope;
  firstRow=Math.max(0,Math.min(firstRow,Math.floor((list.length-1)/places.length)*places.length));
  const rows=list.slice(firstRow,firstRow+places.length);
  pager.hidden=!w||list.length<=places.length;
  back.disabled=firstRow===0;forward.disabled=firstRow+rows.length>=list.length;
  const caption=pager.hidden?'':(firstRow+1)+'–'+(firstRow+rows.length)+' of '+list.length;
  if(range.textContent!==caption)range.textContent=caption;
  lineup.hidden=!commandStrip||!rows.length;
  const matched=war&&v.warInfo?.preview;
  cycle.hidden=!matched||list.length<2;
  available.textContent=v.urgent?'Under '+v.timer+'s · Fastest':v.count+' '+(war?'eligible':'queued');
  for(const [i,place] of places.entries()){
   const {row,person,status,ff,note,forecast,chance,respect}=place,t=rows[i];
   place.rank.textContent=String(firstRow+i+1);
   place.visit.hidden=!matched||!t;
   place.visit.disabled=!matched||!v.warInfo.canVisit||!t;
   if(matched&&t)place.visit.setAttribute('aria-label','Open attack page for '+player(t));
   note.hidden=!!matched;
   const e=war&&t?.estimate;
   const pct=probability(t,war);
   difficulty(row,pct);
   const warn=strengthWarning(t,v.myStats);
   place.stats.textContent=[warn?'⚠ '+warn:'',t?.regular?'✓✓ Repeat wins':t?.beaten?'✓ Beaten before':'',battleStats(t?.total)].filter(Boolean).join(' · ');
   row.dataset.beaten=String(t?.beaten===true);
   place.stats.hidden=!place.stats.textContent;
   forecast.hidden=!e&&pct===null&&place.stats.hidden;
   chance.textContent=pct===null?(e?'Win · need 3 results':''):
    'Win ~'+pct+'% · '+(e?.viaFF||t?.viaFF?'similar FF · '+(e?e.wins+e.losses:t.fightsSeen)+' results':
     e?e.wins+'W '+e.losses+'L'+(e.past?' · 90d':''):t.fightsSeen+' results');
   respect.textContent=!e?'':e.respect===null?'R/attack —':'~'+e.respect.toFixed(2)+' R/attack · '+(e.respect/25).toFixed(3)+' R/E';
   row.hidden=!t;
   if(!t){for(const cell of [person,status,ff,note])cell.textContent='';continue;}
   const starred=v.stars?.includes(t.id);
   person.textContent=war?player(t):(starred?'★ ':'')+'#'+t.id;
   person.title=war?t.name+' ['+t.id+']':'Level '+t.level;
   status.textContent=war?t.until?'Soon':t.activityKnown===false?'Unknown':t.online?'Online':'Offline':'L'+t.level;
   status.dataset.online=String(war&&t.online&&!t.until);
   ff.textContent='FF '+(war?t.ff:t.value).toFixed(2);
   note.textContent=war?t.finish:v.mode==='mug'&&Number.isFinite(t.per25)?'$'+t.per25.toLocaleString('en-US')+'/25E':t.activity?t.activity+' ago':(t.days?t.days+'d':'<1d')+' ago';
  }
 }
 const warOptions=node('div','fs-aa-menu-heading fs-aa-war-options',menu);warOptions.hidden=true;
 const options=new Map(['strategy','activity','wins','efficiency','hospital','lead','overflow','spread'].map(k=>[k,button(warOptions,'fs-aa-menu-action',k)]));
 const summary=node('div','fs-aa-menu-note fs-aa-war-summary',warOptions);
 const dashboard=node('div','fs-aa-lineup-head',summary);
 node('span','',dashboard).textContent='My war';
 const attempts=node('span','fs-aa-ready-count',dashboard);
 const stats=node('div','fs-aa-stats',summary);
 const values=['Wins / losses','Respect','R / energy · est.','Retals won'].map(title=>{
  const item=node('div','fs-aa-metric',stats),v=node('strong','',item);
  node('span','',item).textContent=title;
  return v;
 });
 const coverage=node('div','fs-aa-coverage',summary);
 const departures=node('div','fs-aa-releases',menu);departures.hidden=true;
 const caption=node('div','fs-aa-lineup-head',departures);
 node('span','',caption).textContent='Leaving hospital';
 const releaseCount=node('span','fs-aa-ready-count',caption);
 const clockRows=node('div','fs-aa-release-list',departures);
 let clockKey='';
 function countdown(w){
  const rows=w?.mode==='war'?w.releases||[]:[];
  departures.hidden=!rows.length;
  const key=JSON.stringify(rows);
  if(clockKey===key)return;
  clockKey=key;releaseCount.textContent=rows.length+' within 30s';
  // Update in place to avoid moving a scrolled list every second.
  if(clockRows.children?.length!==rows.length){
   clockRows.replaceChildren();
   for(const t of rows){
    const line=node('div','fs-aa-release-row',clockRows);
    node('strong','fs-aa-person',line);node('span','fs-aa-estimate',line);node('b','',line);
   }
  }
  rows.forEach((t,i)=>{
   const [name,estimate,time]=clockRows.children[i].children;
   name.textContent=t.name;name.title=t.name+' ['+t.id+']';
   estimate.textContent='FF '+t.ff.toFixed(2);time.textContent=hospitalTime(t.seconds);
  });
 }
 const reserved=node('div','fs-aa-reservations',menu);reserved.hidden=true;
 const reservedHead=node('div','fs-aa-lineup-head',reserved);
 node('span','',reservedHead).textContent='Teammate reservations';
 const totalHeld=node('span','fs-aa-ready-count',reservedHead);
 const timers=node('div','fs-aa-holds',reserved);
 let heldKey='';
 function renderHolds(w){
  const holds=w?.reservations||[],key=JSON.stringify(holds);
  reserved.hidden=!holds.length;
  if(key===heldKey)return;
  heldKey=key;totalHeld.textContent=String(holds.length);
  if(timers.children?.length!==holds.length){
   timers.replaceChildren();
   for(const item of holds)node('span','fs-aa-lease',timers);
  }
  holds.forEach((t,i)=>{timers.children[i].textContent='#'+t.id+' · '+t.seconds+'s';});
 }
 const hide=button(warOptions,'fs-aa-menu-action fs-aa-war-hide','Hide for this war');
 const restore=button(warOptions,'fs-aa-menu-action fs-aa-war-restore','Restore hidden opponents');
 const warHelp=node('div','fs-aa-menu-note',warOptions);
 const previous=node('div','fs-aa-menu-note fs-aa-previous',warOptions);previous.hidden=true;
 const preview=node('div','fs-aa-menu-heading fs-aa-preview',menu);preview.hidden=true;
 const menuNext=button(menu,'fs-aa-menu-action','Next opponent');menuNext.textContent='Next opponent';
 const menuSave=button(menu,'fs-aa-menu-action','Chain Save: outside ranked war hit');menuSave.textContent='Chain Save';
 const menuSkip=button(menu,'fs-aa-menu-action','Skip next opponent');menuSkip.textContent='Skip next opponent';
 const menuSkipSave=button(menu,'fs-aa-menu-action','Skip Chain Save opponent');menuSkipSave.textContent='Skip Chain Save opponent';
 const undoSkip=button(menu,'fs-aa-menu-action fs-aa-undo','Undo skip');undoSkip.hidden=true;
 const queueDetails=node('div','fs-aa-queue-overview',menu);queueDetails.hidden=true;
 const queueHead=node('div','fs-aa-lineup-head',queueDetails);
 const queueTitle=node('span','',queueHead),queueStat=node('span','fs-aa-ready-count',queueHead);
 const queueReason=node('div','fs-aa-queue-reason',queueDetails);
 const queueCounts=node('div','fs-aa-coverage',queueDetails);
 const timerOption=button(menu,'fs-aa-menu-action fs-aa-chain-threshold','Fastest timer');
 timerOption.hidden=true;
 timerOption.addEventListener('click',e=>{
  if(!trusted(e)||destroyed||!opened||root.hidden||timerOption.hidden||current?.view?.mode!=='chain')return;
  onAction({kind:'chain-timer',actorId:current.actorId,mode:'chain'});
 });
 const results=savedOpponents?.results;
 const recent=button(menu,'fs-aa-menu-action fs-aa-results','Last 10 fights');
 const cooldown=button(menu,'fs-aa-menu-action fs-aa-cooldown','Mug cooldown');
 const demotion=button(menu,'fs-aa-menu-action fs-aa-demotion','Move recent losses down');
 const historyPanel=node('div','fs-aa-history',menu);
 historyPanel.setAttribute('role','status');
 recent.hidden=cooldown.hidden=demotion.hidden=historyPanel.hidden=true;
 let historyJob=null;
 function clearHistory(){
  historyJob=null;historyPanel.hidden=true;historyPanel.textContent='';
  recent.textContent='Last 10 fights';recent.setAttribute('aria-expanded','false');
 }
 function showOptions(v){
  const o=v.resultOptions;
  recent.hidden=demotion.hidden=!results||!o;
  cooldown.hidden=recent.hidden||v.mode!=='mug';
  if(recent.hidden){clearHistory();return;}
  if(historyJob&&!historyPanel.hidden){
   const latest=results.snapshot?.(current.actorId);
   if(latest&&latest.checked>historyJob.checked)paintResults(latest);
  }
  cooldown.textContent='Mug cooldown · '+(o.hours?o.hours+'h':'Off');
  demotion.textContent='Loss priority · '+(o.days?'Lower for '+o.days+'d':'Off');
  for(const b of [cooldown,demotion])b.setAttribute('aria-label',b.textContent);
 }
 for(const [b,key] of [[cooldown,'hours'],[demotion,'days']])b.addEventListener('click',e=>{
  if(trusted(e)&&opened&&!destroyed&&!root.hidden&&!b.hidden&&current)results.cycle(current.actorId,key);
 });
 recent.addEventListener('click',async e=>{
  if(!trusted(e)||!opened||destroyed||root.hidden||recent.hidden||!current)return;
  if(!historyPanel.hidden){clearHistory();return;}
  const actor=current.actorId,task={};historyJob=task;
  const live=()=>historyJob===task&&opened&&!destroyed&&!root.hidden&&current?.actorId===actor;
  recent.textContent='Hide fights';recent.setAttribute('aria-expanded','true');
  historyPanel.hidden=false;historyPanel.textContent='Checking your fights…';
  let data;
  try{data=await results.read(actor,live);}catch{}
  if(!live())return;
  paintResults(data);
 });
 function paintResults(data){
  historyJob.checked=data?.checked??0;
  if(!data?.checked){historyPanel.textContent='History unavailable · retry in 1 min';return;}
  historyPanel.textContent='';
  const stamp=t=>new Date(t).toISOString().slice(5,16).replace('T',' ');
  node('div','fs-aa-menu-note',historyPanel).textContent=(data.stale?'Saved · ':'Checked · ')+stamp(data.checked)+' TCT';
  if(!data.rows.length)node('div','fs-aa-menu-note',historyPanel).textContent='No recent outgoing fights found';
  for(const r of data.rows){
   const row=node('div','fs-aa-result',historyPanel);
   node('span','',row).textContent='#'+r.target;
   node('strong','',row).textContent=r.result;
   node('span','',row).textContent=stamp(r.at);
  }
 }
 const activeWithin=button(menu,'fs-aa-menu-action fs-aa-active-hours','Recent activity filter');
 const earnings=button(menu,'fs-aa-menu-action fs-aa-earnings','Rank by my history');
 activeWithin.hidden=earnings.hidden=true;
 let readingLog=null;
 activeWithin.addEventListener('click',e=>{
  if(!trusted(e)||destroyed||!opened||root.hidden||activeWithin.hidden||current?.view?.mode!=='mug')return;
  onAction({kind:'mug-hours',actorId:current.actorId,mode:'mug'});
 });
 earnings.addEventListener('click',async e=>{
  if(!trusted(e)||destroyed||!opened||root.hidden||earnings.hidden||earnings.disabled||readingLog||current?.view?.mode!=='mug')return;
  const actor=current.actorId,job={};readingLog=job;earnings.disabled=true;
  earnings.textContent='Checking history…';
  const live=()=>!destroyed&&opened&&!root.hidden&&readingLog===job&&current?.actorId===actor&&current.view.mode==='mug';
  try{
   const ok=await savedOpponents.rank(actor,'mug',live,()=>{});
   if(ok&&live())updateList();
  }finally{if(readingLog===job){readingLog=null;earnings.disabled=false;earnings.textContent='Rank by my history';}}
 });
 function queueInfo(v){
  const summary=v.queueReport,t=v.lineup?.[0],chain=v.mode==='chain';
  timerOption.hidden=!chain||!v.queueSort;
  activeWithin.hidden=v.mode!=='mug'||!v.hours;
  activeWithin.textContent='Active within '+(v.hours>=24?v.hours/24+'d':v.hours+'h');
  activeWithin.setAttribute('aria-label',activeWithin.textContent);
  earnings.hidden=v.mode!=='mug'||!summary||!savedOpponents?.rank;
  if(!readingLog){
   earnings.textContent=summary?.proceeds?'History loaded':'Rank by my history';
   earnings.disabled=!!summary?.proceeds;
  }
  timerOption.textContent=v.timer?'Fastest below '+v.timer+'s':'Timer override off';
  timerOption.setAttribute('aria-label',timerOption.textContent);
  queueDetails.hidden=!summary||!v.queueSort;
  if(queueDetails.hidden)return;
  queueTitle.textContent=chain?'Chain':'Mug';
  queueDetails.dataset.urgent=String(!!v.urgent);
  const seconds=v.remaining;
  queueStat.textContent=chain&&seconds?Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')+' left':summary.eligible+' eligible';
  queueCounts.textContent=summary.reviewed+' checked · '+summary.missing+' need FF · '+summary.excluded+' filtered'+(summary.cooling?' · '+summary.cooling+' on cooldown':'');
  if(!t){
   const range=!Number.isFinite(summary.minFF)||!Number.isFinite(summary.maxFF)?'FF unavailable':summary.minFF===summary.maxFF?'FF '+summary.minFF.toFixed(2)+' only':'FF '+summary.minFF.toFixed(2)+'–'+summary.maxFF.toFixed(2);
   queueReason.textContent=range+' · '+(summary.rangeMiss??0)+' outside range · Refresh in '+summary.refreshIn+'s';
   return;
  }
  if(chain){
   queueReason.textContent=(v.urgent?'Fastest':v.queueSort==='Fastest'?'Fastest · Low stats within 0.25 FF bands':v.queueSort)+' · '+t.days+'d inactive · Minimum '+summary.inactive+'d';
  }else{
   const paid=t.mugCount?t.paid+'/'+t.mugCount+' paid':'No payout history';
   const estimate=Number.isFinite(t.per25)?'Est. $'+t.per25.toLocaleString('en-US')+' / 25E':'Too few samples';
   queueReason.textContent=t.activity+' ago · '+(summary.proceeds?paid+' · '+estimate:
    v.queueSort==='Payout'?'Easy wins until history is loaded':'FF '+t.value.toFixed(2)+' · '+v.queueSort);
  }
 }
 const sortOutside=button(menu,'fs-aa-menu-action fs-aa-queue-sort','Queue priority');
 sortOutside.hidden=true;
 const star=button(menu,'fs-aa-menu-action fs-aa-star','Favourite opponent');
 const favourites=button(menu,'fs-aa-menu-action fs-aa-favourites','Personal favourites');
 const savedStars=node('div','fs-aa-menu-heading fs-aa-stars',menu);
 let starsOpen=false,starKey='';
 star.hidden=favourites.hidden=savedStars.hidden=true;
 function renderStars(view,actor){
  const list=view.stars||[];
  star.hidden=!view.queued||!view.stars;
  const chosen=list.includes(view.targetId);
  star.textContent=(chosen?'★ Remove #':'☆ Save #')+view.targetId;
  star.setAttribute('aria-label',star.textContent+' '+(chosen?'from':'to')+' favourites');
  star.disabled=!chosen&&list.length>=100;
  favourites.hidden=!view.stars;
  favourites.textContent='Favourites ('+list.length+')';
  savedStars.hidden=!starsOpen||!view.stars;
  favourites.setAttribute('aria-expanded',String(!savedStars.hidden));
  const key=actor+'|'+view.mode+'|'+list.join(',');
  if(key===starKey)return;
  starKey=key;savedStars.replaceChildren();
  node('div','fs-aa-menu-note',savedStars).textContent='On this device · Choose Favourites priority to put eligible saved players first. Up to 100.';
  for(const targetId of list){
   const b=button(savedStars,'fs-aa-menu-action','Remove #'+targetId+' from favourites');
   b.textContent='Remove #'+targetId;
   b.addEventListener('click',e=>{
    if(trusted(e)&&!destroyed&&opened&&!root.hidden&&!savedStars.hidden&&key===starKey&&actor===current?.actorId)
     onAction({kind:'star',actorId:actor,mode:view.mode,targetId,remove:true});
   });
  }
 }
 star.addEventListener('click',e=>{
  if(!trusted(e)||destroyed||!opened||root.hidden||star.hidden||star.disabled||!current?.view?.queued)return;
  const v=current.view;
  onAction({kind:'star',actorId:current.actorId,mode:v.mode,targetId:v.targetId,remove:v.stars.includes(v.targetId)});
 });
 favourites.addEventListener('click',e=>{
  if(!trusted(e)||destroyed||!opened||root.hidden||favourites.hidden||!current)return;
  starsOpen=!starsOpen;renderStars(current.view,current.actorId);
 });
 const saved=savedOpponents?button(menu,'fs-aa-menu-action fs-aa-enemies','Saved enemies'):null;
 const panel=saved?node('div','fs-aa-menu-heading fs-aa-enemy-list',menu):null;
 let showing=null,painted;
 function showTotal(mode,value){
  if(!targets)return;
  const known=Number.isSafeInteger(value)&&value>=0;
  const text=known?String(value):'—',name=mode==='chain'?'Chain':'Mug';
  if(count.textContent!==text)count.textContent=text;
  const label=name+' targets · '+(known?value+' eligible in the last 24 hours':'count unavailable');
  if(targets.title!==label){targets.title=label;targets.setAttribute('aria-label',label);}
 }
 function updateTotal(actor,mode){
  if(!targets)return;
  targets.hidden=saved.hidden;
  targets.disabled=!!current?.savingMode;
  if(targets.hidden){count.textContent='';targets.title='';targets.setAttribute('aria-label','Targets');return;}
  // Combat hides Targets. The visible disabled next button still owns the backup queue.
  const live=()=>!destroyed&&!root.hidden&&(!targets.hidden||root.dataset.fighting==='true'&&!next.hidden)&&current?.actorId===actor&&current?.view?.mode===mode;
  showTotal(mode,savedOpponents.total(actor,mode));
  if(showing||targets.disabled)return;
  const task=savedOpponents.warm(actor,mode,live);
  if(task)task.then(()=>{
   if(!live())return;
   showTotal(mode,savedOpponents.total(actor,mode));
   if(showing)updateList();
  }).catch(()=>{if(live())showTotal(mode,null);});
 }
 let cooldownRows=[];
 function updateCooldowns(actor,mode){
  if(mode!=='mug'||!results||!cooldownRows.length)return;
  const tips=results.policy(actor,Date.now());
  for(const {row,b,label} of cooldownRows){
   const mins=Math.ceil(tips.remaining(row.id)/60000);
   const left=mins>=60?Math.floor(mins/60)+'h '+mins%60+'m':mins+'m';
   const text=label+(mins?' · Mug cooldown · '+left+' left':'');
   if(b.textContent!==text){b.textContent=text;b.setAttribute('aria-label','Check '+text);}
   b.disabled=row.outside===true||mins>0;
  }
 }
 function hideList(){
  cooldownRows=[];
  if(!panel)return;
  menu.className='fs-aa-menu';showing=null;painted=undefined;panel.hidden=true;panel.replaceChildren();
  targets?.setAttribute('aria-expanded','false');
  saved.textContent='Saved enemies';saved.setAttribute('aria-expanded','false');
 }
 function updateList(requested){
  if(!saved)return;
  const actor=current?.actorId,mode=current?.view?.mode;
  saved.hidden=!savedOpponents.available(actor,mode);
  updateTotal(actor,mode);
  if(saved.hidden||!opened||showing?.mode!==mode||showing?.actor!==actor){if(showing)hideList();return;}
  const ticket=showing;
  const live=()=>!destroyed&&opened&&!root.hidden&&!menu.hidden&&!panel.hidden&&showing===ticket;
  savedOpponents.poll(actor,mode,live,(rows,ranked,pool)=>{
   if(!live())return;
   showTotal(mode,pool?.total);
   if(painted===rows){updateCooldowns(actor,mode);return;}
   cooldownRows=[];
   painted=rows;panel.replaceChildren();panel.scrollTop=0;
   if(pool){
    const dash=node('div','fs-aa-pool',panel);
    dash.setAttribute('aria-label','Enemy intelligence');
    const stat=(value,caption)=>{
     const box=node('div','fs-aa-stat',dash);
     node('strong','',box).textContent=String(value);
     node('span','',box).textContent=caption;
    };
    stat(pool.total,mode==='chain'?'Chain pool':'Mug pool');
    stat(pool.recent,'Last 15 min');
    stat(ranked?rows.filter(r=>r.tier===0).length:'—','FF fits here');
    node('div','fs-aa-menu-note',panel).textContent='Eligible targets checked in the last 24 hours. Recent checks include repeat visits.';
    if(pool.total){
     const pages=Math.min(40,Math.ceil(pool.total/25)),controls=node('div','fs-aa-pages',panel);
     const end=pool.scanned??Math.min(pages,pool.page+(pool.wide?2:1));
     for(const delta of [-1,1]){
      if(delta===1)node('span','',controls).textContent=(pool.page+1)+(end>pool.page+1?'–'+end:'')+' / '+pages;
      const b=button(controls,'fs-aa-menu-action',delta<0?'Previous enemies':'More enemies');
      b.textContent=delta<0?'Previous':'Next';
      const nextPage=delta>0?end:pool.page-1;
      b.disabled=nextPage<0||nextPage>=pages;
      b.hidden=pages===1;
      b.addEventListener('click',e=>{
       if(!trusted(e)||!live()||b.disabled||painted!==rows)return;
       updateList(nextPage);
      });
     }
     controls.hidden=pages===1;
     node('div','fs-aa-menu-note',panel).textContent='Newest check '+(pool.latest?pool.latest+'m':'<1m')+' ago · Torn checks availability';
    }
   }
   const head=node('div','fs-aa-menu-note',panel);
   head.textContent=!rows?'List unavailable · use Find targets':!rows.length?'None saved yet · use Find targets':(mode==='chain'?'Chain':'Mug')+' · '+rows.length+' saved · tap to select';
   if(rows?.length){
    if(ranked&&!ranked.quick){
     head.textContent='Your FF · '+(ranked.history?'recent fights':'fight history unavailable')+
      (mode==='mug'?(ranked.proceeds?' · average mug':' · mug log unavailable'):'')+
      (rows.some(r=>r.value===null)?' · missing FF needs a check':'');
     if(ranked.history)node('div','fs-aa-menu-note',panel).textContent='Win estimate from 3+ personal fights in 90 days.'+
      (mode==='mug'?' Per 25E uses your average payout including zeroes × estimated win chance. Needs 3+ fights and 3+ mugs. Repeat payout means at least 2 in 3 paid.':'');
    }else{
     const order=button(panel,'fs-aa-menu-action fs-aa-enemy-rank','Rank for me');
     order.textContent='Rank for me';
     const note=node('div','fs-aa-menu-note',panel);
     note.textContent='Attack Next uses your FF. Rank for me adds recent fights'+(mode==='mug'?' and mug history':'')+'. Private to you.';
     order.addEventListener('click',async event=>{
      if(!trusted(event)||!live()||painted!==rows||order.disabled)return;
      order.disabled=true;order.textContent='Checking your FF…';
      let message='';
      const ok=await savedOpponents.rank(actor,mode,live,m=>{message=m;});
      if(!live())return;
      if(ok){painted=undefined;updateList();}
      else{order.disabled=false;order.textContent='Rank for me';note.textContent=message||'Check your FFScouter key or try again later';}
     });
    }
   }
   for(const row of rows||[]){
    const detail=ranked?' · '+(row.value===null?'FF pending':'FF '+row.value.toFixed(2))+(row.outside?' · outside filters':'')+
     (row.win?' · won':'')+(row.average!==null?' · avg $'+row.average.toLocaleString('en-US'):'')+
     (row.chance!=null?' · Est. '+row.chance+'% win ('+row.wins+'/'+row.fightsSeen+')':ranked.history?' · Too few fights':'')+
     (Number.isFinite(row.per25)?' · Est. $'+row.per25.toLocaleString('en-US')+' / 25E':'')+
     (row.mugCount?' · '+row.paid+'/'+row.mugCount+' paid'+(row.repeat?' · Repeat payout · typical $'+row.typical.toLocaleString('en-US'):''):''):' · checked '+(row.minutes?row.minutes+'m':'<1m')+' ago';
    const label='#'+row.id+' · L'+row.level+' · '+(row.days?row.days+'d':'<1d')+' inactive'+detail;
    const b=button(panel,'fs-aa-menu-action fs-aa-enemy','Check '+label);b.textContent=label;b.disabled=row.outside===true;
    if(mode==='mug'&&results)cooldownRows.push({row,b,label});
    b.addEventListener('click',event=>{
     if(!trusted(event)||b.disabled||!live()||painted!==rows||!current?.canSelectSaved||!savedOpponents.contains(actor,mode,row.id))return;
     close(false);onAction({kind:'find',source:'next',actorId:actor,mode,savedId:row.id});
    });
   }
   updateCooldowns(actor,mode);
  },requested);
 }
 function openList(event){
  if(!trusted(event)||destroyed||!opened||root.hidden||saved.hidden||!savedOpponents.available(current.actorId,current.view.mode))return;
  if(showing){hideList();return;}
  const direct=event.currentTarget===targets;
  if(direct)menu.className='fs-aa-menu fs-aa-list-only';
  showing={actor:current.actorId,mode:current.view.mode,direct};
  targets?.setAttribute('aria-expanded','true');
  panel.hidden=false;panel.textContent='Loading saved enemies…';saved.textContent='Hide enemies';saved.setAttribute('aria-expanded','true');updateList();
 }
 saved?.addEventListener('click',openList);
 targets?.addEventListener('click',event=>{
  if(!trusted(event)||destroyed||root.hidden||targets.hidden||targets.disabled||!current)return;
  if(showing){close(false);return;}
  opened=true;menu.hidden=false;drop.setAttribute('aria-expanded','false');
  openList(event);
 });
 hideList();
 const modeLabel=node('div','fs-aa-menu-heading fs-aa-mode-caption',menu);modeLabel.textContent='Attack mode';
 const modes=['war','chain','mug','overseas','retaliation','manual'];
 const modeButtons=new Map(modes.map(m=>{const b=button(menu,'fs-aa-mode',m);b.textContent=m[0].toUpperCase()+m.slice(1);return [m,b];}));
 const settings=button(menu,'fs-aa-menu-action fs-aa-configure','Attack Assistant settings');settings.textContent='Settings';
 const note=node('div','fs-aa-menu-note',menu);note.textContent='With appreciation to erebos_styx';
 let current=null,destroyed=false,opened=false;
 const trusted=e=>trustedActions!==true||e?.isTrusted===true;
 const positive=v=>Number.isSafeInteger(v)&&v>0;
 function close(restore=false){firstRow=0;clearHistory();starsOpen=false;savedStars.hidden=true;hideList();opened=false;menu.hidden=true;drop.setAttribute('aria-expanded','false');if(restore&&!root.hidden)drop.focus();}
 function toggle(){if(destroyed||root.hidden)return;if(showing?.direct)close(false);if(opened){close(true);return;}opened=true;fillLineup(current.view);menu.hidden=false;menu.scrollTop=0;drop.setAttribute('aria-expanded','true');const first=[...modeButtons.values(),saved,menuNext,menuSave,menuSkip,menuSkipSave,settings].find(b=>b&&!b.hidden&&!b.disabled);first?.focus({preventScroll:true});}
 function visitMatched(slot,source){
  const w=current?.view?.warInfo,t=w?.ready[slot];
  if(!w?.preview||!w.canVisit||!t||current.savingMode)return;
  close(false);
  onAction({kind:'war-visit',actorId:current.actorId,mode:'war',war:w.war,opponent:w.opponentId,kickoff:w.kickoff,targetId:t.id,slot,source});
 }
 cycle.addEventListener('click',e=>{
  const w=current?.view?.warInfo;
  if(!trusted(e)||destroyed||!opened||root.hidden||lineup.hidden||cycle.hidden||!w?.preview||w.ready.length<2)return;
  firstRow=0;onAction({kind:'war-cycle',actorId:current.actorId,mode:'war',war:w.war,targetId:w.target.id});
 });
 function emit(kind,source,button,event){
  if(!trusted(event))return;
  if(destroyed||root.hidden||!current||button?.hidden||button?.disabled||menu.contains(button)&&!opened)return;
  const {actorId,view,presentation,chainSave,findNext,findSave}=current;
  if(!positive(actorId))return;
  const chosen=source==='chain-save'?chainSave:view;
  if(kind==='open'&&source==='next'&&view.warInfo?.preview){
   visitMatched(0,'next');return;
  }
  if(kind==='open'&&source==='next'&&view.recheckId&&findNext){
   close(false);onAction({kind:'recheck',source,actorId,mode:view.mode,targetId:view.recheckId});return;
  }
  if(kind==='open'&&(source==='chain-save'?findSave===true:findNext===true)){close(false);onAction({kind:'find',source,actorId,mode:source==='chain-save'?'chain-save':view.mode});return;}
  if(kind==='open'&&(!(source==='chain-save'?chainSave?.visible===true&&chainSave.canOpen===true:chosen?.canOpen===true&&presentation?.canOpen===true)||!positive(chosen?.targetId)))return;
  if(kind==='skip'&&(!(source==='chain-save'?chainSave?.visible===true&&positive(chainSave.targetId):chosen?.canSkip===true&&positive(chosen.targetId))))return;
  close(false);
  if(kind==='skip'&&source==='next'&&view.warInfo?.mode==='war'){
   onAction({kind,source,actorId,mode:'war',war:view.warInfo.war,matched:!!view.warInfo.preview,targetId:chosen.targetId});return;
  }
  if(kind==='open'&&source==='next'&&view.warInfo?.mode==='war'){
   onAction({kind:'war-open',actorId,source,mode:'war',war:view.warInfo.war,targetId:chosen.targetId});return;
  }
  onAction({kind:kind==='open'&&chosen.queued?'queued-open':kind,source,actorId,targetId:chosen.targetId,mode:source==='chain-save'?'chain-save':chosen.queueMode});
 }
 for(const [option,b] of [['hide',hide],['restore',restore]])b.addEventListener('click',e=>{
  const w=current?.view?.warInfo;
  if(!trusted(e)||destroyed||root.hidden||!opened||warOptions.hidden||b.hidden||!w)return;
  onAction({kind:'war-filter',actorId:current.actorId,option,war:w.war,targetId:w.target?.id});
 });
 sortOutside.addEventListener('click',e=>{
  if(!trusted(e)||destroyed||!opened||root.hidden||sortOutside.hidden||!current)return;
  onAction({kind:'queue-sort',actorId:current.actorId,mode:current.view.mode});
 });
 early.addEventListener('click',e=>{
  const w=current?.view?.warInfo;
  if(!trusted(e)||destroyed||root.hidden||commandStrip&&!opened||early.hidden||early.disabled||!w?.early||!w.safe)return;
  close(false);onAction({kind:'war-open',source:'next',mode:'war',actorId:current.actorId,war:w.war,targetId:w.early.id,early:true});
 });
 for(const [option,b] of options)b.addEventListener('click',e=>{
  if(!trusted(e)||destroyed||root.hidden||!opened||warOptions.hidden||b.disabled||!current?.view?.warInfo)return;
  onAction({kind:'war-option',actorId:current.actorId,option});
 });
 function undoLast(e,b){
  if(!trusted(e)||destroyed||root.hidden||b.hidden||b.disabled||!current?.view?.undo||b===undoSkip&&!opened)return;
  onAction({kind:'undo-skip',actorId:current.actorId,mode:current.view.mode,targetId:current.view.undo.id});
 }
 undoSkip.addEventListener('click',e=>undoLast(e,undoSkip));
 skipNow?.addEventListener('click',e=>current?.view?.undo?.quick?undoLast(e,skipNow):emit('skip','next',skipNow,e));
 next.addEventListener('click',e=>emit('open','next',next,e));
 save.addEventListener('click',e=>emit('open','chain-save',save,e));
 retaliation?.addEventListener('click',e=>{if(!trusted(e))return;const r=current?.retaliation;if(destroyed||root.hidden||retaliation.hidden||retaliation.disabled||!positive(current?.actorId)||r?.canOpen!==true||r.queueMode!=='retaliation'||!positive(r.targetId))return;close(false);onAction({...(r.war?{kind:'war-retal',war:r.war}:{kind:'open'}),source:'next',actorId:current.actorId,targetId:r.targetId,mode:'retaliation'});});
 drop.addEventListener('click',toggle);
 menuNext.addEventListener('click',e=>emit('open','next',menuNext,e));
 menuSave.addEventListener('click',e=>emit('open','chain-save',menuSave,e));
 menuSkip.addEventListener('click',e=>emit('skip','next',menuSkip,e));
 menuSkipSave.addEventListener('click',e=>emit('skip','chain-save',menuSkipSave,e));
 for(const [m,b] of modeButtons)b.addEventListener('click',e=>{if(!trusted(e)||destroyed||root.hidden||!opened||!positive(current?.actorId))return;close(true);onAction({kind:'mode',actorId:current.actorId,mode:m});});
 settings.addEventListener('click',e=>{if(!trusted(e)||destroyed||root.hidden||!opened||!positive(current?.actorId))return;close(true);onAction({kind:'settings',actorId:current.actorId});});
 const key=e=>{if(e.key==='Escape'&&opened){e.preventDefault();e.stopPropagation();close(true);}};
 const outside=e=>{if(opened&&!root.contains(e.target))close(false);};
 root.addEventListener('keydown',key);document.addEventListener('pointerdown',outside,true);
 function render(model){
  if(destroyed)return;
  const previousActor=current?.actorId;current=model||null;
  const {actorId,view,presentation:p,chainSave:cs,layout:l,retaliation:r,findNext,findSave}=current||{};
  root.hidden=!positive(actorId)||p?.visible!==true||l?.placement==='hidden';
  if(root.hidden||previousActor!==actorId)close(false);
  if(root.hidden)lineup.hidden=true;
  preview.hidden=true;preview.textContent='';
  if(root.hidden)return;
  updateList();
  const split=l?.placement==='split';next.hidden=!split;save.hidden=!split||cs?.visible!==true||commandStrip!==true&&l?.inlineSave!==true;
  if(retaliation){const available=split&&r?.canOpen===true&&r.queueMode==='retaliation'&&positive(r.targetId)&&Number.isFinite(r.ff);retaliation.hidden=!available;retaliation.disabled=!available;retaliation.title=available?'Retaliation, FF '+r.ff.toFixed(2)+'; hospitalise manually':'Retaliation unavailable';retalLabel.textContent=available&&r.war?'Retal '+r.remaining+'s':'Retal';
   if(available&&r.war)retaliation.title='Possible retaliation · '+r.name+' · FF '+r.ff.toFixed(2)+' · '+r.remaining+'s · Hospitalise manually';
   retaliation.setAttribute('aria-label',retaliation.title);}
  const validNext=positive(view?.targetId)&&view?.canOpen===true&&p.canOpen===true;
  const validSave=cs?.visible===true&&positive(cs.targetId)&&cs.canOpen===true;
  next.disabled=menuNext.disabled=!validNext&&findNext!==true;save.disabled=menuSave.disabled=!validSave&&findSave!==true;
  menuNext.hidden=split;menuSkip.hidden=false;menuSave.hidden=cs?.visible!==true;menuSkip.disabled=view?.canSkip!==true||!positive(view?.targetId);menuSkipSave.hidden=cs?.visible!==true;menuSkipSave.disabled=!positive(cs?.targetId);
  const n=Number.isSafeInteger(p.count)&&p.count>=0?p.count:0;
  const tone=['war','normal','retaliation'].includes(p.tone)?p.tone:'normal';
  next.dataset.tone=tone;save.dataset.tone=['red','amber','normal'].includes(cs?.tone)?cs.tone:'normal';
  icon(nextIcon,p.icon==='hospital'?'hospital':'swords');order.hidden=!p.orderIcon;if(p.orderIcon)icon(order,'orders');
  const state=view?.state;
  const saving=!!current?.savingMode;
  modeLabel.textContent=commandStrip===true&&view.phaseHint==='stale'?'Reselect the current mode to check phase':'Attack mode';
  drop.disabled=saving;drop.setAttribute('aria-busy',String(saving));
  const scheduled=view.phaseHint==='preparing'?'Preparing':view.phaseHint==='stacking'?'Stacking':null;
  const text=view.recheckId?'Open attack page for #'+view.recheckId+' after availability check':saving?'Saving '+current.savingMode:view.lookup?view.lookup:findNext===true?'Find targets':state==='fighting'?'Fighting':state==='hold'?'Hold':scheduled&&!n?scheduled:state==='checking'?(view.mode?'Checking':view.phaseHint==='stale'?'Phase stale':view.phaseHint==='waiting'?'Still stale':'Phase unknown'):n>0?(tone==='retaliation'?'Retal ':'Next ')+n:'No target';
  const safeName=typeof p.name==='string'?p.name:'';
  name.hidden=commandStrip===true||!(l?.showName===true&&p.showName===true&&safeName);name.textContent=name.hidden?'':safeName;
  label.textContent=commandStrip===true?'Attack Next':text;meta.textContent=Number.isFinite(p.ff)?'FF '+p.ff.toFixed(2):commandStrip===true?text:'FF --';
  const fallbackName=view.mode==='mug'?'Mug target':view.mode==='chain'?'Chain target':'Opponent';
  const info=validNext&&positive(view.targetId)&&Number.isFinite(p.ff)&&view.preview;
  if(view.recheckId&&findNext){
   const cached=view.savedPreview;
   label.textContent=fallbackName;
   meta.textContent=cached?'L'+cached.preview.level+' · FF '+cached.ff.toFixed(2)+' · '+cached.preview.age:'Check availability';
   preview.hidden=false;preview.textContent='Last preview · '+meta.textContent;
  }
  if(view.ffSettings)label.textContent='FFS settings';
  if(view.budgetWait){
   label.textContent='API budget';
   meta.textContent=text.replace(/^API budget /,'Retry in ');
   next.disabled=menuNext.disabled=true;
  }
  nextIcon.hidden=!!info||!!view.ffSettings||!!view.recheckId;
  if(info){
   if(validNext&&['chain','mug'].includes(view.mode))label.textContent=fallbackName;
   preview.hidden=false;
   preview.textContent='Level '+info.level+' · '+meta.textContent+' · Last active '+info.age+' ago';
   meta.textContent='L'+info.level+' · '+meta.textContent+' · '+info.age;
  }
  if(view.queued){
   if(info)preview.textContent+=' · '+n+' queued';
   else if(!view.openBusy){label.textContent=state==='fighting'?'Fighting':'Checking';meta.textContent=n+' queued';}
  }
  if(view.openStatus){
   meta.textContent=view.openStatus;
   if(!validNext)label.textContent=view.openBusy?'Opening…':'Find targets';
  }
  if(dropMode){const modes=p.dropdown?.modes||[],m=modes.find(x=>x.active===true)?.id||modes.find(x=>x.preferred===true)?.id;const short={war:'War',chain:'Chain',mug:'Mug',overseas:'Overseas',retaliation:'Retal',manual:'Manual'};dropMode.textContent=Object.hasOwn(short,m)?short[m]:'Mode';drop.setAttribute('aria-label','Attack mode: '+dropMode.textContent+'; options and settings');}
  const w=view.warInfo,t=w?.target;
  fillLineup(view);queueInfo(view);showOptions(view);
  undoSkip.hidden=!view.undo;
  if(view.undo)undoSkip.textContent='Undo skip · #'+view.undo.id;
  if(skipNow){
   const quick=!!view.undo?.quick;
   skipNow.hidden=!split||!quick&&(!view.canSkip||!positive(view.targetId)||!(view.queued||w?.mode==='war'));
   if(skipNow.dataset.undo!==String(quick)){
    skipNow.dataset.undo=String(quick);
    if(quick)skipNow.textContent='Undo';
    else icon(skipNow,'skip');
   }
   skipNow.disabled=skipNow.hidden||saving;
   skipNow.setAttribute('aria-label',quick?'Undo skip #'+view.undo.id:skipNow.hidden?'Skip opponent':'Skip opponent #'+view.targetId);
   if(!skipNow.hidden)menuSkip.hidden=true;
  }
  const outsidePick=view.queued&&view.lineup?.[0]?.id===view.targetId?view.lineup[0]:null;
  const pct=w?.mode==='war'?!w.prepared&&!w.previous&&!w.contested?probability(t,true):null:
   validNext&&!view.openStatus?probability(outsidePick,false):null;
  difficulty(next,pct);
  if(outsidePick&&pct!==null){
   meta.textContent='FF '+outsidePick.value.toFixed(2)+' · '+(outsidePick.viaFF?'≈':'~')+pct+'%';
  }
  root.setAttribute('data-war',w?.preview?'preview':w?'active':'none');
  if(commandStrip)renderStars(view,actorId);
  if(view.queued&&view.urgent){label.textContent=view.canOpen?'Fastest':label.textContent;preview.textContent+=' · Under '+view.timer+'s · Fastest';}
  if(view.queued&&view.mode==='mug'&&Number.isFinite(view.per25))preview.textContent+=' · Est. $'+view.per25.toLocaleString('en-US')+' / 25E';
  sortOutside.hidden=!view.queueSort;
  sortOutside.textContent=view.queueSort?'Priority · '+view.queueSort:'';
  sortOutside.setAttribute('aria-label',sortOutside.textContent||'Queue priority');
  countdown(w);renderHolds(w);
  warOptions.hidden=!w||w.mode!=='war';
  const budget=view.budget;
  usage.hidden=!Number.isSafeInteger(budget?.used)||!Number.isSafeInteger(budget.limit);
  usage.textContent=usage.hidden?'':'API '+budget.used+'/'+budget.limit;
  usage.setAttribute('aria-label',usage.hidden?'':'Local Torn requests in the last 60 seconds, '+budget.used+' of '+budget.limit);
  previous.hidden=!w?.previous;
  previous.textContent=w?.previous?'Last verified '+w.age+'s ago · Viewing only · '+w.previous.map(t=>t.name+' (FF '+t.ff.toFixed(2)+')').join(' · '):'';
  warLine.hidden=usage.hidden&&(!w||!(w.warning||w.current||w.mode==='war'&&w.soon.length));
  notice.hidden=!w?.warning;notice.textContent=w?.warning||'';
  early.hidden=!w?.early||!w.ready.length;early.disabled=!w?.safe;
  early.textContent=w?.early?'Open '+hospitalTime(w.seconds):'';
  const inWar=w?.mode==='war';
  identity.hidden=!inWar||!t;identity.textContent=identity.hidden?'':player(t);
  eligible.hidden=!inWar||!w.ffRange||!!w.previous;
  eligible.textContent=eligible.hidden?'':w.ready.length+' eligible';
  detail.textContent=w?.current?'Suggest '+w.current:w?.soon[0]?'Release '+hospitalTime(w.seconds)+' · '+w.soon[0].name:w?.warning?'Order advisory':'';
  const risk=w?.mode==='war'?w.risk:view.queueReport?.risk;
  conflict.hidden=!(w?.contested||risk);
  if(risk)warLine.hidden=false;
  const warningText=w?.contested?'Teammate reserved #'+w.contested+' · '+w.claimSeconds+'s':risk||'';
  drop.dataset.alert=String(!!(warningText||w?.warning));
  if(warCount){
   // A missing or stale roster cannot establish a zero count.
   const known=inWar&&!w.previous&&(!!w.ffRange||w.total===0);
   warCount.hidden=!known;
   warCount.textContent=known?String(w.ready.length):'';
   const remaining=known&&w.soon?.length&&w.seconds>0?w.seconds:0;
   warClock.hidden=!remaining;
   warClock.textContent=remaining?hospitalTime(remaining):'';
   if(inWar)drop.setAttribute('aria-label',['War options',known?w.ready.length+' eligible':'',remaining?'Next hospital release '+warClock.textContent:'',warningText||w.warning].filter(Boolean).join(', '));
  }
  if(conflict.textContent!==warningText)conflict.textContent=warningText;
  detail.hidden=!!(w?.contested||risk)||!detail.textContent;
  if(w?.mode==='war'){
   if(w.contested||w.risk){warLine.hidden=false;early.hidden=true;}
   if(w.retal&&!w.current){warLine.hidden=false;detail.hidden=!!(w.contested||risk);detail.textContent='Retal · '+w.retal.name+' · FF '+w.retal.ff.toFixed(2)+' · '+w.retal.remaining+'s';}
   nextIcon.hidden=true;
   const switchTarget=w.contested||w.risk&&w.current;
   label.textContent=w.active?'Fighting':!w.safe?'Checking fight':t?switchTarget?'Switch target':t.until?'Open in advance':'Attack Next':switchTarget?'No alternative':'War';
   meta.textContent=t?'FF '+t.ff.toFixed(2)+' · '+(t.online?'Online':'Offline'):w.reason;
   preview.hidden=false;
   preview.textContent=t?t.name+' · '+w.ready.length+' ready · '+t.wins+'W / '+t.losses+'L · '+t.finish:w.reason;
   if(w.contested&&t)meta.textContent=(t.name||'Opponent')+' · FF '+t.ff.toFixed(2);
   const wins=options.get('wins');
   wins.disabled=w.config.strategy!=='Balanced';
   wins.textContent=wins.disabled?'Win priority · Balanced only':'Win priority · '+w.config.wins;
   wins.setAttribute('aria-pressed',String(!wins.disabled&&w.config.wins==='On'));
   const efficiency=options.get('efficiency');
   efficiency.disabled=w.config.strategy!=='Balanced';
   efficiency.textContent='Respect / E · '+(efficiency.disabled?w.config.strategy==='Respect'?'On':'Off':w.config.efficiency);
   efficiency.setAttribute('aria-pressed',String(efficiency.disabled?w.config.strategy==='Respect':w.config.efficiency==='On'));
   options.get('hospital').textContent='Release vibration · '+w.config.hospital;
   options.get('hospital').setAttribute('aria-pressed',String(w.config.hospital==='On'));
   options.get('strategy').textContent=w.config.strategy;
   options.get('activity').textContent=w.config.activity;
   const overflow=options.get('overflow');
   overflow.disabled=w.config.activity!=='Online first'||w.config.strategy!=='Balanced';
   overflow.textContent=overflow.disabled?'Fallback inactive':w.config.overflow==='Auto'?'Auto fallback':'Fallback off';
   overflow.title='Balanced · Online first. Allow an offline alternative when members outnumber online targets.';
   const spread=options.get('spread');
   spread.disabled=overflow.disabled||w.config.overflow!=='Auto';
   spread.textContent=spread.disabled?'Spread inactive':'Spread targets · '+w.config.spread;
   spread.title='Share repeat threats across teammates in Balanced with Online first and Auto fallback.';
   spread.setAttribute('aria-pressed',String(!spread.disabled&&w.config.spread==='On'));
   options.get('lead').textContent=w.config.lead?'Open '+w.config.lead+'s early':'Early open off';
   for(const [k,b] of options)b.setAttribute('aria-label',k+' · '+b.textContent+(b===overflow?' · '+overflow.title:''));
   for(const key of ['lead','spread','overflow'])options.get(key).hidden=!!w.preview;
   hide.hidden=!!w.preview||!t;hide.textContent=t?'Hide '+t.name+' this war':'';
   restore.hidden=!!w.preview||!w.hidden;restore.textContent='Restore hidden ('+w.hidden+')';
   const r=w.summary;
   const valid=r&&[r.wins,r.losses,r.attempts,r.measured].every(x=>Number.isSafeInteger(x)&&x>=0)&&
     r.measured<=r.attempts&&r.wins+r.losses<=r.attempts&&Number.isFinite(r.earned)&&r.earned>=0;
   summary.hidden=!valid;
   if(valid){
    const known=Number.isSafeInteger(r.retalMeasured)&&r.retalMeasured>=0&&r.retalMeasured<=r.wins&&
     Number.isSafeInteger(r.retals)&&r.retals>=0&&r.retals<=r.retalMeasured;
    const complete=r.measured===r.attempts;
    const partial=r.wins>0&&(!known||r.retalMeasured<r.wins);
    attempts.textContent=r.attempts+(r.attempts===1?' attack':' attacks');
    values[0].textContent=r.wins+'W / '+r.losses+'L';
    values[1].textContent=r.measured||!r.attempts?r.earned.toFixed(2)+(complete?'':'+'):'—';
    values[2].textContent=complete&&r.attempts?(r.earned/(25*r.attempts)).toFixed(3):'—';
    values[3].textContent=!r.wins?'0':known&&r.retalMeasured?r.retals+(partial?'+':''):'—';
    coverage.textContent=[complete&&r.attempts?'Average '+(r.earned/r.attempts).toFixed(2)+' R/attack':'','Assumes 25E per attack',complete?'':'Partial respect',partial?'Retal data incomplete':''].filter(Boolean).join(' · ');
   }
   warHelp.textContent=(w.ffRange||'Checking FF')+' · Fight manually.';
   if(t?.estimate?.chance!=null)preview.textContent+=' · Est. win '+t.estimate.chance+'%';
   if(t?.estimate?.respect!=null)preview.textContent+=' · Est. '+t.estimate.respect.toFixed(2)+' respect per attack';
   if(t?.hits>=2)preview.textContent+=' · '+t.hits+' hits in 5m';
  }
  if(commandStrip){
   root.dataset.queue=view.mode||'none';
   root.dataset.urgent=String(!!view.urgent);
   if(view.lineup?.length){
    preview.hidden=true;
    if(w?.mode==='war'){
     warHelp.textContent=t.name+' · '+t.wins+'W / '+t.losses+'L'+(t.hits?' · '+t.hits+(t.hits===1?' hit':' hits')+' in 5m':'')+(w.summary?.attempts?' · Est. 25E per hit':'');
    }
   }
   if(w?.mode==='war'&&!options.get('overflow').disabled&&w.config.overflow==='Auto'){
    warHelp.textContent=t?.fallback?'Busy · Offline alternative selected':warHelp.textContent+' · Auto fallback allows offline picks when busy.';
   }
   if(split)menuSave.hidden=true;
   if(!validSave)menuSkipSave.hidden=true;
   if(view.queued&&view.urgent)order.hidden=true;
   if(w?.mode==='war'&&t&&w.safe){nextIcon.hidden=false;icon(nextIcon,'swords');}
  }
  if(w?.preview){
   next.disabled=menuNext.disabled=saving||!w.canVisit;
   label.textContent=w.active?'Fighting':w.canVisit?'Opponent':'War';
   menuSkip.hidden=split||!view.canSkip;
   meta.textContent=t?'FF '+t.ff.toFixed(2):w.reason;
   preview.textContent=t?t.name+' · '+w.ready.length+' matched':w.reason;
   preview.hidden=!!t;
   warHelp.textContent='Faction #'+w.opponentId+(Number.isSafeInteger(w.total)?' · '+w.total+' members':'')+
    ' · '+(w.ffRange||w.reason)+(w.retry?' · More FF in '+w.retry+'s':'')+' · Before kickoff. Open a page and decide whether to fight in Torn.';
  }
  if(inWar&&pct!==null){
   meta.textContent='FF '+t.ff.toFixed(2)+' · '+(t.estimate.viaFF?'≈':'Win ~')+pct+'%';
   nextIcon.hidden=true;
  }
  if(w?.prepared){
   meta.textContent=(w.prepared.name||'Backup')+' · FF '+w.prepared.ff.toFixed(2);
   nextIcon.hidden=true;
  }
  if(w?.previous){
   next.disabled=menuNext.disabled=true;
   label.textContent='Last verified';
   meta.textContent=(w.previous[0].name||'Opponent')+' · FF '+w.previous[0].ff.toFixed(2);
   detail.hidden=false;detail.textContent=w.reason+' · '+w.age+'s old';warLine.hidden=false;
   preview.hidden=true;
  }
  // Status comes from the roster, never an inference from a score or age.
  // Keep warnings and combat state ahead of actionable names.
  function opponentLabel(person,activity){
   label.replaceChildren();
   node('span','fs-aa-pick-name',label).textContent=person;
   if(activity){
    const status=node('span','fs-aa-activity',label);
    status.dataset.activity=activity;status.textContent=activity;
   }
  }
  const direct=inWar&&t&&!w.active&&!w.prepared&&!w.previous&&!w.contested&&
   !(w.risk&&w.current)&&!t.until&&(w.preview?w.canVisit:w.safe);
  if(commandStrip&&direct){
   const activity=t.activityKnown===false||typeof t.online!=='boolean'?'Unknown':
    t.online?'Online':t.idle?'Idle':'Offline';
   nextIcon.hidden=true;
   opponentLabel(t.name&&!/^#\d+$/.test(t.name)?t.name.trim():'Opponent',activity);
   meta.replaceChildren();
   node('span','fs-aa-pick-stat',meta).textContent='FF '+t.ff.toFixed(2)+
    (pct===null?'':' · '+(t.estimate.viaFF?'≈':'Win ~')+pct+'%');
  }else if(commandStrip&&!inWar&&info&&!view.urgent&&!view.openStatus){
   const who=outsidePick?.name||info.name;
   if(who)opponentLabel(who,outsidePick?.lastActionStatus||info.lastActionStatus);
   else label.textContent=fallbackName;
  }
  const shown=inWar?(w.previous||w.contested?null:w.prepared||t):validNext&&!view.openStatus?outsidePick:null;
  if(pick){
   const total=battleStats(shown?.total);
   const warning=strengthWarning(shown,view.myStats),respect=inWar?shown?.estimate?.respect:null;
   const earned=Number.isFinite(respect)&&respect>=0?'~'+Number(respect.toFixed(2))+'R':'';
   const wins=shown?.regular?'✓✓':shown?.beaten?'✓':'';
   const compact=earned||warning;
   const amount=total?total.replace('Est. stats ','~')+(compact||shown.regular?'':' BS'):'';
   pick.textContent=[warning?'⚠':'',amount,earned,wins].filter(Boolean).join(' ');
   pick.hidden=!pick.textContent;
   next.dataset.stronger=String(!!warning);
   pick.title=[warning,total,earned?'Estimated respect per attack '+respect.toFixed(2):'',
    shown?.regular?'Three consecutive wins, low FF now':shown?.beaten?'Previously beaten':''].filter(Boolean).join(' · ');
   next.dataset.beaten=String(shown?.beaten===true);
  }
  // Only a positively observed active fight collapses actions. Keep the
  // backup, chain clock and orders. Do not collapse on Start Fight or error.
  const fighting=commandStrip&&(w?.active===true||view.state==='fighting');
  root.dataset.fighting=String(fighting);
  if(fighting){
   if(opened)close(false);
   for(const b of [skipNow,save,targets,retaliation])if(b)b.hidden=true;
   next.disabled=true;
   drop.disabled=true;
  }
  const reason=view.lookup||findNext?null:view.reason;
  const accessible=[...new Set([label.textContent,view.openStatus,pick?.title,outsidePick?.viaFF?'Similar FF results':null,pct!==null?'Estimated win '+pct+'%':null,info&&validNext?'Open attack page for #'+view.targetId:null,view.ffSettings?label.textContent:null,text,p.accessibleName,preview.textContent||meta.textContent,p.orderLabel,tone==='retaliation'?'Hospitalise manually':null,reason].filter(Boolean))].join(', ');
  next.setAttribute('aria-label',w?.mode==='war'?[label.textContent,identity.textContent,meta.textContent,pick?.title,t?.estimate?.viaFF?'Similar FF results':null,w.preview&&pct!==null?'Estimated win '+pct+'%':null,eligible.textContent,w.warning,warningText,preview.textContent].filter(Boolean).join(', '):accessible);
  // PDA can keep a native tooltip visible after the button has changed.
  if(commandStrip&&(w||info||view.recheckId||findNext||view.openBusy))next.removeAttribute?.('title');
  else next.title=w?.preview?warHelp.textContent:accessible;
  const saveLabel=[findSave===true?'Find Chain Save targets':'Chain Save: outside ranked war hit',Number.isFinite(cs?.ff)?'FF '+cs.ff.toFixed(2):null,cs?.urgent?'Chain time low':null,cs?.reason||((commandStrip===true&&cs?.visible!==true)?'Available during an eligible ranked-war chain':null)].filter(Boolean).join(', ');
  save.setAttribute('aria-label',saveLabel);save.title=saveLabel;menuSave.title=saveLabel;menuSave.textContent=cs?.thresholdBlocked?'Save Chain unavailable: unverified timer':findSave===true?'Find Chain Save targets':Number.isFinite(cs?.ff)?'Chain Save · FF '+cs.ff.toFixed(2):'Chain Save';
  menuNext.textContent=text===meta.textContent?text:text+' · '+meta.textContent;
  if(w?.preview)menuNext.textContent=label.textContent+' · '+meta.textContent;
  menuNext.setAttribute('aria-label',w?.preview?menuNext.textContent:accessible);
  for(const [m,b] of modeButtons){const state=p.dropdown?.modes?.find(x=>x.id===m);b.hidden=!!w&&!['war','chain','mug'].includes(m);b.setAttribute('aria-pressed',String(w?m===w.mode:state?.preferred===true));b.dataset.active=String(state?.active===true);b.disabled=!state;}
 }
 root.hidden=true;host.append(root);
 return {root,render,canPrepare:()=>!destroyed&&!opened&&!root.hidden&&!next.hidden,destroy(){if(destroyed)return;destroyed=true;current=null;close(false);document.removeEventListener('pointerdown',outside,true);root.removeEventListener('keydown',key);root.remove();}};
}
module.exports={mountAttackBar};
