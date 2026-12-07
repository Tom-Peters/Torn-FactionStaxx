// FactionStaxx 0.7.0 candidate UI shell. Injected within existing boot closure.
// No new API routes or credentials; use verified legacy renderers.
const fsUiGroups=[
 ['Home',['circle_home','objectives']],
 ['Members',['stats_all','circle_member','personal','leaderboard']],
 ['Warfare',['@war','reports']],
 ['Development',['development','circle_development','my_oc','circle_oc','circle_resources']],
 ['Events',['competitions','seasonal','@event_archive']],
 ['Reports',['circle_summary','war_history']],
 ['Management',['manage_faction','case_management','@settings']]
];
const fsUiLabels={'@home':'Command Centre','@war':'War workspace','@settings':'Account & integrations','@event_archive':'Seasonal event archive',circle_home:'Faction overview',objectives:'Today',stats_all:'Members',circle_member:'Member profile',personal:'My activity',leaderboard:'Rankings',reports:'Combat history',development:'My growth',circle_development:'Growth & review',my_oc:'My OC',circle_oc:'OC intelligence',circle_resources:'Resources',competitions:'Competitions',seasonal:'Christmas Town',circle_summary:'Faction reports',war_history:'War archive & comparisons',manage_faction:'Faction management',case_management:'Cases'};
let fsUiRoute=null,fsUiStack=[],fsUiRecent=[],fsUiIndex=new Map(),fsUiOwner=null,fsUiOverlay=null,fsUiMarker=null,fsUiURL=null,fsUiSerial=0,fsUiPhaseSeen=null,fsUiOverlayReturn=null;
const fsUiValid=()=>!panel.hidden&&!document.hidden&&!!session?.token&&session.expires>Date.now()&&!!verified&&verified.id===identity?.id;
function fsUiAllowed(k){
 if(!fsUiValid())return false;
 if(k==='@home'||k==='@settings')return true;
 if(k==='@event_archive')return identity?.member===true&&!warWorkspaceActive();
 if(k==='@war')return warWorkspaceActive()&&!!(verified.permissions?.includes('war')||canViewWarReadiness(verified));
 return allowedFeature(k);
}
function fsUiPhaseKey(w=verified?.war){
 return [w?.warId??'',w?.opponentId??'',w?.phase??'unknown',warMode(w)].join(':');
}
function fsUiWarContext(w=verified?.war){
 return [w?.warId??'',w?.opponentId??'',warMode(w)].join(':');
}
function fsUiRouteAllowed(r){
 return !!r&&fsUiAllowed(r.key)&&(r.key!=='@war'||!r.warContext||r.warContext===fsUiWarContext());
}
function fsUiPruneRoutes(){
 fsUiStack=fsUiStack.filter(fsUiRouteAllowed);fsUiRecent=fsUiRecent.filter(fsUiRouteAllowed);
}
function fsUiLanding(prior){
 if(fsUiRouteAllowed(prior))return prior;
 return {key:fsUiAllowed('@war')?'@war':'@home'};
}
function fsUiPhaseLabel(w=verified?.war){
 const mode=warMode(w);return mode==='preparing'?'War preparation':mode==='stacking'?'War stacking':mode==='war'?'Ranked war':phaseName(w?.phase);
}
function fsUiCloseOverlay(restoreFocus=true){if(!fsUiOverlay)return false;const target=fsUiOverlayReturn;fsUiOverlay.remove();fsUiOverlay=null;fsUiOverlayReturn=null;if(restoreFocus&&target?.isConnected&&!panel.hidden)target.focus?.({preventScroll:true});return true;}
function fsUiReset(){fsUiActionCache.clear();fsUiActionPending.clear();fsUiRoute=null;fsUiStack=[];fsUiRecent=[];fsUiIndex.clear();fsUiOwner=null;fsUiPhaseSeen=null;fsUiSerial++;fsUiCloseOverlay(false);}
function fsUiSyncOwner(){const owner=fsUiValid()?accessSignature(verified)+'|'+connectionEpoch:null;if(owner!==fsUiOwner){fsUiReset();fsUiOwner=owner;}}
function fsUiGroup(k){return fsUiGroups.find(g=>g[1].includes(k))?.[0]||'Home';}
function fsUiOptions(){return fsUiGroups.map(([n,keys])=>[n,keys.filter(fsUiAllowed)]).filter(([n,keys])=>n==='Home'||keys.length);}
function fsUiCombatId(value){const v=String(value??'').trim();return /^[1-9][0-9]{0,9}$/.test(v)?Number(v):null;}
function fsUiSame(a,b){return !!(a&&b&&a.key===b.key&&String(a.id??'')===String(b.id??'')&&String(a.tab??'')===String(b.tab??''));}
const fsUiActionCache=new Map(),fsUiActionPending=new Map();
function fsUiOcPreferences(){return fsViewState('ui-oc-filters',()=>({query:'',participation:'all',historySort:'completed',roleSort:'lastAt',historyReverse:false,roleReverse:false}));}
function fsUiRosterPrefs(){return fsViewState('member-roster',()=>({expanded:new Set(),limit:25,query:'',sort:'total',filter:'all',reversed:false,layout:'comparison',compareView:'overview',tableScroll:0}));}
function fsUiWarHistoryMode(r){return r?.tab==='archive'||(r?.tab!=='comparison'&&validId(Number(r?.id)))?'archive':'comparison';}
function fsUiWarReportPrefs(){return fsViewState('ui-war-report',()=>({range:'10',sortKey:'officialScore',query:'',metric:'officialScore',view:'overview',timelinePage:0,trendFilter:'all',selected:null}));}
function fsUiMemberPrefs(id){return fsViewState('ui-member-view:'+id,()=>({tab:'overview',timelineType:'all'}));}
function fsUiSnapshot(){
 if(!fsUiRoute)return null;
 const r={...fsUiRoute,scroll:panel.scrollTop,memberDays:circleMemberDays,memberFrom:circleMemberFrom,combat:intelPlayer,war:fsUiRoute.key==='@war'&&warWorkspaceSelection?{...warWorkspaceSelection,views:{...warWorkspaceSelection.views}}:null};
 if(r.key==='circle_member'&&validId(Number(r.id))){const p=fsUiMemberPrefs(r.id);r.tab=p.tab;r.timelineType=p.timelineType||'all';}
 if(r.key==='stats_all'){const p=fsUiRosterPrefs();Object.assign(r,{rosterDays,rosterActivityView,rosterQueries:{...circleRosterQueries},rosterPrefs:{...p,expanded:new Set(p.expanded)}});}
 if(r.key==='reports')r.id=fsUiCombatId(intelPlayer);
 if(r.key==='circle_summary')r.circleSummaryPeriod=circleSummaryPeriod;
 if(r.key==='personal')Object.assign(r,{historyDays,historyYesterday});
 if(r.key==='objectives')r.objectivePeriod=objectivePeriod;
 if(r.key==='leaderboard')r.rankPeriod=rankPeriod;
 if(r.key==='circle_oc')r.ocDays=ocDays;
 if(r.key==='circle_resources')r.resourcePeriod=resourcePeriod;
 if(r.key==='circle_development')Object.assign(r,{circleReviewMode,circleReviewQuery,circleReviewSort,circleReviewLayout,circleReviewReverse});
 if(r.key==='case_management')Object.assign(r,{caseFilter,caseQuery});
 if(r.key==='manage_faction')r.tab=fsViewState('leadership-tab',()=>({tab:'Home'})).tab;
 if(r.key==='competitions'){const p=fsViewState('competition-tab',()=>({tab:'overview',id:null}));r.tab=p.tab;r.id=p.tab==='history'?p.archiveId??null:p.id;r.historyQuery=p.historyQuery||'';}
 if(r.key==='seasonal')r.tab=fsViewState('christmas-workspace',()=>({view:'overview',year:fsSeasonalContext().event.year})).view;
 if(r.key==='circle_oc'){r.tab=ocView;r.ocFilters={...fsUiOcPreferences()};}
 if(r.key==='war_history'){const p=fsViewState('ui-war-archive',()=>({id:null})),w=fsUiWarReportPrefs();r.tab=fsUiWarHistoryMode(r);r.id=r.tab==='archive'?p.id:null;r.warReport={...w,selected:w.selected?{...w.selected}:null};}
 return r;
}
// One distinct, same-document history entry while the panel is open.
// Some native WebViews deduplicate identical URLs. Never change Torn's existing hash or query values.
function fsUiHistoryURL(base,marker){
 const hashAt=base.indexOf('#'),page=hashAt<0?base:base.slice(0,hashAt),hash=hashAt<0?'':base.slice(hashAt);
 return page+(page.includes('?')?'&':'?')+'__factionstaxx_ui='+encodeURIComponent(marker)+hash;
}
function fsUiPushHistory(){
 if(!fsUiMarker||!fsUiURL||panel.hidden)return false;
 const target=fsUiHistoryURL(fsUiURL,fsUiMarker);
 if(location.href===target)return true;
 if(location.href!==fsUiURL)return false;
 try{history.pushState({...((history.state&&typeof history.state==='object'&&!Array.isArray(history.state))?history.state:{}),__factionStaxxUI:fsUiMarker},'',target);return location.href===target;}catch{return false;}
}
function fsUiEnterHistory(){
 if(panel.hidden)return;
 if(fsUiMarker){if(location.href===fsUiURL)fsUiPushHistory();return;}
 fsUiURL=location.href;fsUiMarker='fs-'+Date.now()+'-'+(++fsUiSerial);
 if(!fsUiPushHistory()){fsUiMarker=null;fsUiURL=null;}
}
function fsUiExitHistory(){
 const m=fsUiMarker,u=fsUiURL;fsUiMarker=null;fsUiURL=null;
 if(m&&u&&location.href===fsUiHistoryURL(u,m)){try{history.back()}catch{}}
}
function fsUiBack(){
 if(fsUiCloseOverlay())return true;
 if(!identityBox.hidden&&fsUiRoute?.key!=='@settings'){showAccountSettings(false);return true}
 while(fsUiStack.length){const r=fsUiStack.pop();if(fsUiRouteAllowed(r)){void fsUiGo(r,true);return true}}
 if(!panel.hidden)open(false);return false;
}
function fsUiPop(event){
 if(panel.hidden||!fsUiMarker)return;
 const active=fsUiHistoryURL(fsUiURL,fsUiMarker);
 if(location.href===active)return;
 if(location.href!==fsUiURL){fsUiMarker=null;fsUiURL=null;open(false);return;}
 // Own same-document traversal only: do not let native page listeners process it as a Torn route.
 event?.stopImmediatePropagation?.();
 const remain=fsUiBack();
 if(remain&&!panel.hidden&&fsUiMarker&&!fsUiPushHistory()){fsUiMarker=null;fsUiURL=null;}
}
function fsUiRecord(r,restore){
 if(!restore){const old=fsUiSnapshot();if(old&&!fsUiSame(old,r)){fsUiStack.push(old);if(fsUiStack.length>40)fsUiStack.shift()}}
 fsUiRoute={key:r.key,id:r.id??null,tab:r.tab??null,...(r.key==='@war'?{warContext:fsUiWarContext()}: {})};
 if(r.key!=='@home')fsUiRecent=[fsUiRoute,...fsUiRecent.filter(x=>!fsUiSame(x,fsUiRoute))].slice(0,12);
}
function fsUiIndexRows(key,items){
 fsUiSyncOwner();if(!fsUiAllowed(key)||!Array.isArray(items))return;
 for(const [id,x] of fsUiIndex)if(x.key===key)fsUiIndex.delete(id);
 for(const x of items){if(x.id==null||!x.name)continue;const id=String(x.id);if(id.length>100)continue;fsUiIndex.set(key+':'+id,{key,id,name:String(x.name).slice(0,120),tab:x.tab??null,at:Date.now()});}
 while(fsUiIndex.size>900)fsUiIndex.delete(fsUiIndex.keys().next().value);
}
function fsUiIndexData(k,d){
 if((k==='circle_home'||k==='stats_all'||k==='circle_development')&&fsUiAllowed('circle_member')&&Array.isArray(d?.members))fsUiIndexRows('circle_member',d.members.filter(m=>validId(m.id)).map(m=>({id:m.id,name:m.name})));
 if(k==='competitions'&&Array.isArray(d?.competitions)){
  const manage=d.manage===true&&['inner_circle','leadership'].some(x=>verified.groups?.includes(x))&&['reports','targets'].every(x=>verified.permissions?.includes(x));
  const mine=Array.isArray(d.history)?d.history:[];
  fsUiIndexRows(k,d.competitions.filter(c=>c.status!=='scheduled'&&(c.status!=='finished'||manage||mine.some(h=>h.title===c.title))||c.status==='scheduled'&&manage).map(c=>({id:c.id,name:c.title,tab:c.status==='finished'||c.awaitingResults?'history':c.status==='scheduled'?'queue':'overview'})));
 }
}
function fsUiEventYears(now=Date.now()){
 if(!fsUiAllowed('@event_archive'))return [];
 const prefix='factionstaxx-christmas-sessions-v1:'+verified.id+':',years=new Set(),current=new Date(now).getUTCFullYear();
 try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k?.startsWith(prefix))continue;const m=/^(\d{4}):(sessions|daily)$/.exec(k.slice(prefix.length));if(!m)continue;const year=Number(m[1]);if(year>=2000&&year<current)years.add(year);}}catch{}
 return [...years].sort((a,b)=>b-a);
}
function fsUiIndexEvents(){fsUiIndexRows('@event_archive',fsUiEventYears().map(year=>({id:year,name:'Christmas Town '+year})));}
function fsUiDrawEventArchive(route){
 featureBody.replaceChildren();make('h2','Seasonal event archive',featureBody);
 make('p','Completed years with saved personal Christmas Town journal records on this device. This is not a faction-wide archive.',featureBody,'sx-caption');
 const years=fsUiEventYears();fsUiIndexEvents();
 if(!years.length){fsUiStatus(featureBody,'empty','No saved event history','No earlier seasonal journal records are available on this device.');return;}
 const pick=make('select',null,featureBody);pick.setAttribute('aria-label','Archived event year');
 for(const year of years){const o=make('option','Christmas Town '+year,pick);o.value=String(year);}
 pick.value=String(years.includes(Number(route.id))?Number(route.id):years[0]);
 pick.onchange=()=>void fsUiGo({key:'@event_archive',id:pick.value});
 const year=Number(pick.value),keys=fsChristmasBackupKeys(verified.id,year),read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k)||'null')??f}catch{return f}};
 const summary=fsCtSeasonReview(read(keys.sessions,[]),read(keys.daily,{}),year),j=summary.sessions;
 const grid=make('div',null,featureBody,'sx-grid');
 for(const [label,value] of [['Recorded days',summary.recordedDays],['Session days',summary.sessionDays],['Recorded playtime',j.minutes+' min'],['Presents',j.presents],['Chests',j.chests],['Estimated loot',j.valued?'$'+fmt(j.value):'Unknown']])featureCard(grid,label,String(value));
 make('p','Only saved records are included. Missing days are not treated as failures.',featureBody,'sx-caption');
 if(fsUiAllowed('seasonal'))button('Current Christmas Town',featureBody,()=>void fsUiGo({key:'seasonal'}));
 if(fsUiAllowed('competitions'))button('Related competitions',featureBody,()=>void fsUiGo({key:'competitions',tab:'history'}));
}
function fsUiLoadSearchRecords(live,draw,note){
 const auth=session.token,owner=fsUiOwner,valid=()=>live()&&session?.token===auth&&fsUiOwner===owner;
 const freshIndex=k=>[...fsUiIndex.values()].some(x=>x.key===k&&Date.now()-x.at<300000);
 const tasks=[];
 if(fsUiAllowed('circle_member')&&!freshIndex('circle_member'))tasks.push((async()=>{const route=featureRoute('circle_home'),c=readFeatureCache('circle_home',route,auth),r=c?{me:verified,data:c.data}:await fetchFeatureCached('circle_home',route,auth);if(valid()&&accessSignature(r.me)===accessSignature(verified))fsUiIndexData('circle_home',r.data);})());
 if(fsUiAllowed('competitions')&&!freshIndex('competitions'))tasks.push((async()=>{const r=await fetchFeatureCached('competitions',featureRoute('competitions'),auth);if(valid()&&accessSignature(r.me)===accessSignature(verified))fsUiIndexData('competitions',r.data);})());
 if(fsUiAllowed('war_history')&&!freshIndex('war_history'))tasks.push((async()=>{const r=await v3('war-archive','GET',auth);if(valid()&&Array.isArray(r?.archive))fsUiIndexRows('war_history',r.archive.map(a=>({id:a.warId,name:a.opponentName||'Faction #'+a.opponent})));})());
 if(fsUiAllowed('@event_archive'))fsUiIndexEvents();
 if(!tasks.length){draw();return;}
 note.textContent='Checking authorised search records...';
 void Promise.allSettled(tasks).then(results=>{if(valid()){note.textContent=results.some(x=>x.status==='rejected')?'Some records unavailable; available tools and records are shown.':'Search available tools and records.';draw();}});
}

function fsUiName(r,now=Date.now()){
 if(r.key==='@settings'&&r.tab){const label={cpr:'My CPR sharing',discord:'Discord verification & notifications',ffscouter:'FFScouter settings'}[r.tab];if(label)return label;}
 const e=r.id!=null?fsUiIndex.get(r.key+':'+r.id):null,member=r.id!=null&&['reports','circle_development','case_management'].includes(r.key)?fsUiIndex.get('circle_member:'+r.id):null;
 const label=fsUiLabels[r.key]||r.key;
 if(member&&now-member.at<300000&&fsUiAllowed('circle_member'))return label+' / '+member.name;
 if(e&&now-e.at<300000&&fsUiAllowed(r.key))return e.name;
 return r.id!=null&&['reports','circle_development','case_management','circle_member'].includes(r.key)?label+' / #'+r.id:label;
}
function fsUiOpenOverlay(title){const previous=fsUiOverlay?fsUiOverlayReturn:document.activeElement;fsUiCloseOverlay(false);fsUiOverlayReturn=previous;const o=make('section',null,featureTabs,'fs-ui-overlay sx-card');fsUiOverlay=o;o.setAttribute('role','region');o.setAttribute('aria-label',title);const h=make('div',null,o,'sx-row fs-ui-overlay-head');make('strong',title,h);const close=button('Close',h,()=>fsUiCloseOverlay());close.focus({preventScroll:true});return o;}

function fsUiStatus(parent,state,title,detail,retry=null){
 const card=make('section',null,parent,'fs-ui-status');card.dataset.state=state;
 card.setAttribute('role',state==='error'?'alert':'status');card.setAttribute('aria-live',state==='error'?'assertive':'polite');
 if(state==='loading')card.setAttribute('aria-busy','true');
 const head=make('div',null,card,'fs-ui-status-heading');fsControlIcon(head,state==='loading'?'refresh':'empty');make('strong',title,head);
 if(detail)make('p',detail,card,'sx-caption');
 if(retry&&state==='error'){const b=button('Retry',card,retry);b.setAttribute('aria-label','Retry '+title);fsControlIcon(b,'refresh');}
 return card;
}
function fsUiMemberLink(parent,id,name,fresh,label=null){
 const m=fsUiIndex.get('circle_member:'+String(id));
 if(!fsUiAllowed('circle_member')||!validId(Number(id))){if(label==='Member preview')return;return make('span',label||name,parent);}
 const display=m&&Date.now()-m.at<300000?m.name:String(name||id);
 const b=button(label||display,parent,()=>{if(fresh()&&fsUiAllowed('circle_member'))fsUiPreview(id,display)},'fs-ui-member-link');
 b.setAttribute('aria-label','Open authorised member preview for '+display);return b;
}
function fsUiPreview(id,name){
 if(!fsUiAllowed('circle_member')||!validId(Number(id)))return;
 const o=fsUiOpenOverlay('Member preview');make('h3',name+' ['+id+']',o);const evidence=make('div',null,o,'sx-grid');fsUiStatus(evidence,'loading','Loading member evidence','Checking the existing verified profile.');
 const auth=session.token,owner=fsUiOwner,live=()=>fsUiOverlay===o&&o.isConnected&&fsUiValid()&&fsUiOwner===owner&&session?.token===auth&&fsUiAllowed('circle_member');
 void(async()=>{try{const d=await v3('profile?player='+Number(id)+'&days=7','GET',auth);if(!live())return;if(d?.id!==Number(id)||!Array.isArray(d.sections))throw Error('Profile unavailable');evidence.replaceChildren();const sections=new Set(d.sections);if(sections.has('activity')&&verified.permissions.includes('activity_all')){const a=fsIntelExternalModel(d);featureCard(evidence,'Last Torn action',a.elapsed);featureCard(evidence,'Recorded activity',a.level);}if(sections.has('stats')&&verified.permissions.includes('stats_all')){const total=profileStatModel(d.stats,d.gymGains).total;featureCard(evidence,'Verified stats',fmt(total));if(Number.isFinite(d.scouter?.bse))featureCard(evidence,'FFScouter estimate','~'+fmt(d.scouter.bse));}if(!evidence.children.length)fsUiStatus(evidence,'empty','No preview evidence','No authorised preview metrics available.');}catch{if(live()){evidence.replaceChildren();fsUiStatus(evidence,'error','Preview unavailable','Open the full profile or retry this preview.',()=>{if(live())fsUiPreview(id,name)});}}})();
 button('Full member profile',o,()=>void fsUiGo({key:'circle_member',id:Number(id)}),'sx-primary');link('Torn profile','profiles.php?XID='+id,o);
}
const fsUiSearchAliases={
 '@home':'dashboard home command centre overview',circle_home:'faction overview leadership briefing',objectives:'daily goals tasks targets today',
 stats_all:'roster players members battle stats strength defense dexterity speed',circle_member:'member intel intelligence profile activity timeline',
 personal:'my activity logs history personal stats',leaderboard:'rankings leaderboard scores',
 '@war':'war warfare chain attacks targets stacking xanax readiness enemy black skulls',reports:'combat attacks hits respect fight history',
 development:'training gym growth gains trains',circle_development:'member review training performance development',
 my_oc:'my oc organised organized crime cpr role',circle_oc:'oc organised organized crime cpr roles planning readiness',circle_resources:'resources energy xanax drugs cooldown',
 competitions:'competition contest prizes gym war verification leaderboard',seasonal:'christmas town snow globe ornaments presents', '@event_archive':'seasonal christmas past events archive',
 circle_summary:'faction reports summary activity contribution',war_history:'historical ranked war comparison archive trends timeline conceded points',
 manage_faction:'leadership faction management administration schedule discord',case_management:'member cases review follow up', '@settings':'settings account integrations api connection preferences'
};
function fsUiSearchTools(){
 const routes=[{key:'@home'},...fsUiOptions().flatMap(g=>g[1].map(key=>({key}))),{key:'@settings',tab:'discord',label:'My Discord verification',aliases:'discord link verify bot'},{key:'@settings',tab:'cpr',label:'My CPR sharing',aliases:'share CPR role rates organised crime'},{key:'@settings',tab:'ffscouter',label:'FFScouter settings',aliases:'ffs combat score badges'}];
 return routes.filter(r=>fsUiAllowed(r.key));
}
function fsUiSearchMatches(query,now=Date.now()){
 const words=String(query).toLowerCase().trim().split(/\s+/).filter(Boolean);
 if(!words.length)return [];
 const tools=fsUiSearchTools(),records=[...fsUiIndex.values()].filter(r=>now-r.at<300000&&fsUiAllowed(r.key));
 const rows=[...tools,...records].map((r,i)=>{
  const label=(r.label||fsUiName(r,now)).toLowerCase(),id=String(r.id??''),aliases=r.id==null?(r.aliases||fsUiSearchAliases[r.key]||''):'',hay=[label,fsUiGroup(r.key),id,aliases].join(' ').toLowerCase();
  const score=words.every(w=>hay.includes(w))?words.reduce((n,w)=>n+(id===w?12:label===w?10:label.startsWith(w)?6:label.includes(w)?4:1),0):-1;
  return {r,score,i};
 }).filter(x=>x.score>=0).sort((a,b)=>b.score-a.score||a.i-b.i);
 return rows.map(x=>x.r);
}
function fsUiSearch(){
 if(!fsUiValid())return;
 const o=fsUiOpenOverlay('All tools'),input=make('input',null,o);input.type='search';input.placeholder='Find a tool, member or report...';input.setAttribute('aria-label','Search FactionStaxx');
 fsSearchControl(input);const note=make('p','',o,'sx-caption'),results=make('div',null,o);note.hidden=true;results.setAttribute('aria-live','polite');
 const live=()=>fsUiOverlay===o&&o.isConnected&&fsUiValid()&&fsUiOwner===accessSignature(verified)+'|'+connectionEpoch;
 function draw(){
  if(!live())return;const focused=results.contains(document.activeElement)?document.activeElement.closest('button[data-fs-ui-result]')?.dataset.fsUiResult:null;results.replaceChildren();const q=input.value.trim();note.hidden=!q;if(!q){fsUiDrawDirectory(results,o);if(focused){const target=[...results.querySelectorAll('button[data-fs-ui-result]')].find(b=>b.dataset.fsUiResult===focused);(target||input).focus({preventScroll:true});}return;}const rows=fsUiSearchMatches(q);
  make('p',rows.length+' matches',results,'sx-caption');
  for(const r of rows.slice(0,30)){
   const b=button(null,results,()=>{if(!live()||!fsUiRouteAllowed(r))return;void fsUiGo(r)},'fs-ui-result');
   b.dataset.fsUiResult=JSON.stringify([r.key,r.id??null,r.tab??null]);make('strong',r.label||fsUiName(r),b);make('small',fsUiGroup(r.key)+(r.id!=null?' / Record':' / Tool'),b,'sx-caption');
  }
  if(!rows.length){if(q&&pending)fsUiStatus(results,'loading','Checking available records','More results may appear when the authorised lookup completes.');else fsUiStatus(results,'empty',q?'No matches':'No recent pages',q?'Try a player ID, shorter name or another search term.':'Search to find a tool or record.');}
  if(rows.length>30)make('p','Showing 30 of '+rows.length+'. Refine your search to narrow results.',results,'sx-caption');
  if(focused){const target=[...results.querySelectorAll('button[data-fs-ui-result]')].find(b=>b.dataset.fsUiResult===focused);(target||input).focus({preventScroll:true});}
 }
 let requested=false,pending=false;input.oninput=()=>{if(!requested&&input.value.trim().length>=2){requested=true;pending=true;fsUiLoadSearchRecords(live,()=>{pending=false;draw();},note);}draw();};draw();input.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key==='ArrowDown')&&live()){const first=results.querySelector('button');if(first){e.preventDefault();if(e.key==='Enter')first.click();else first.focus();}}});results.addEventListener('keydown',e=>{if(!live()||!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;const buttons=[...results.querySelectorAll('button[data-fs-ui-result]')],index=buttons.indexOf(document.activeElement);if(index<0)return;e.preventDefault();if(e.key==='ArrowUp'&&index===0){input.focus();return;}const next=e.key==='Home'?0:e.key==='End'?buttons.length-1:Math.max(0,Math.min(buttons.length-1,index+(e.key==='ArrowDown'?1:-1)));buttons[next]?.focus();});
}

function fsUiActionSourceAllowed(key){return key==='discord-personal'?fsUiAllowed('@settings'):fsUiAllowed(key);}
function fsUiContextRoute(r,key){
 const id=Number(r?.id);return r?.key==='circle_member'&&validId(id)&&['reports','circle_development','case_management'].includes(key)?{key,id}:{key};
}
function fsUiApplyMemberContext(r){
 const id=Number(r.id);if(!validId(id))return;
 if(r.key==='circle_development'){circleReviewMode='all';circleReviewQuery=String(id);}
 if(r.key==='case_management'){caseFilter='all';caseQuery=String(id);}
}
function fsUiRelatedRoutes(r){
 if(!r)return [];
 const byKey={circle_home:['stats_all','circle_summary'],stats_all:['circle_development','circle_summary'],circle_member:['reports','circle_development','case_management'],personal:['development','objectives','competitions'],leaderboard:['competitions','circle_summary'],reports:['war_history','stats_all'],development:['personal','objectives','my_oc'],circle_development:['stats_all','case_management','circle_summary'],my_oc:['development','objectives'],circle_oc:['circle_resources','stats_all'],circle_resources:['circle_oc','circle_summary'],competitions:['leaderboard','war_history','seasonal'],seasonal:['competitions','@event_archive'], '@event_archive':['seasonal','competitions'],war_history:['reports','competitions','circle_summary'],circle_summary:['stats_all','war_history','circle_resources'],manage_faction:['@settings','case_management','circle_summary'],case_management:['circle_development','stats_all'],'@war':['competitions','war_history'],'@settings':['manage_faction']};
 return (byKey[r.key]||[]).filter(k=>k!==r.key&&fsUiAllowed(k)).map(key=>fsUiContextRoute(r,key));
}
function fsUiActionModel(key,d,now=Date.now(),manage=false){
 const result={},count=(id,n,note)=>{result[id]={n:Number.isFinite(n)&&n>=0?n:null,note};};
 if(key==='discord-personal'){
  const known=typeof d?.linked==='boolean'&&typeof d?.enabled==='boolean';
  count('discord',known&&d.enabled?(d.linked?0:1):null,!known?'Link status unavailable':!d.enabled?'Personal Discord service disabled':d.linked?'Your Discord is linked':'Your Discord needs verification');
 }
 if(key==='circle_development'){
  const rows=Array.isArray(d?.members)&&d.members.every(m=>Array.isArray(m.attention)&&Array.isArray(m.gaps))?d.members:null;
  count('member-review',rows?rows.filter(m=>m.attention.length>0).length:null,d?.paused?'Historical review; training alerts paused':'Members with recorded review flags');
  count('member-gaps',rows?rows.filter(m=>m.gaps.length>0).length:null,'Members with missing evidence');
 }
 if(key==='competitions'){
  count('comp-pending',Array.isArray(d?.competitions)?d.competitions.filter(c=>c.awaitingResults===true).length:null,'Competitions, not individual unverified players');
  if(manage){const cash=Array.isArray(d?.outstandingPrizes)?d.outstandingPrizes.length:null,items=Array.isArray(d?.outstandingItems)?d.outstandingItems.length:null;count('comp-prizes',cash!==null&&items!==null?cash+items:cash!==null&&d?.itemPrizesEnabled===false?cash:null,'Outstanding recorded cash or item obligations');}
 }
 if(key==='circle_oc'){
  const fresh=ocSnapshotFresh(d||{},now/1000)&&d?.partial!==true;
  const models=fresh&&Array.isArray(d?.crimes)?d.crimes.map(c=>ocReadiness(c,d,now/1000)).filter(c=>c.state!=='expired'):null;
  count('oc-open',models&&models.every(c=>c.unknown===0&&c.slots>0)?models.reduce((n,c)=>n+c.open,0):null,'Open positions in fresh captured crimes');
  count('oc-ready',models&&models.every(c=>c.unknown===0&&c.unknownItems===0&&c.slots>0)?models.filter(c=>c.ready).length:null,'Captured crimes ready for review');
 }
 if(key==='case_management'){const rows=Array.isArray(d?.members)?d.members:null,today=Math.floor(now/86400000)*86400000;count('cases-due',rows?rows.filter(m=>m.case&&m.case.state!=='resolved'&&Number.isFinite(m.case.due)&&m.case.due<=today).length:null,'Open cases due or overdue');}
 return result;
}
function fsUiCanManageCompetitions(d){return d?.manage===true&&['inner_circle','leadership'].some(g=>verified.groups?.includes(g))&&['reports','targets'].every(p=>verified.permissions?.includes(p));}
function fsUiActionRemember(key,d){
 if(!fsUiActionSourceAllowed(key)||!['circle_development','competitions','circle_oc','case_management','discord-personal'].includes(key))return;
 const at=Date.now(),model=fsUiActionModel(key,d,at,key==='competitions'&&fsUiCanManageCompetitions(d));
 fsUiActionCache.set(key,{owner:fsUiOwner,at,model});
}
function fsUiActionValue(source,id,now=Date.now()){
 const row=fsUiActionCache.get(source);
 if(!row||row.owner!==fsUiOwner||now-row.at>60000)return null;
 return row.model[id]||null;
}
async function fsUiReadActionSource(key,force=false){
 if(!fsUiActionSourceAllowed(key))return;
 const auth=session.token,owner=fsUiOwner,existing=fsUiActionCache.get(key);
 if(!force&&existing?.owner===owner&&Date.now()-existing.at<=60000)return;
 if(fsUiActionPending.has(key))return fsUiActionPending.get(key);
 const task=(async()=>{const route=key==='discord-personal'?null:featureRoute(key),c=route&&!force&&readFeatureCache(key,route,auth),r=key==='discord-personal'?{me:verified,data:await v3('discord-personal','GET',auth)}:c?{me:verified,data:c.data}:await fetchFeatureCached(key,route,auth);
 if(!fsUiValid()||fsUiOwner!==owner||session?.token!==auth||!fsUiActionSourceAllowed(key)||accessSignature(r.me)!==accessSignature(verified))return;
 fsUiActionRemember(key,r.data);})();
 fsUiActionPending.set(key,task);
 try{await task}finally{if(fsUiActionPending.get(key)===task)fsUiActionPending.delete(key);}
}
function fsUiActions(parent){
 const o=parent||fsUiOpenOverlay('Action Centre');if(parent)make('h3','Action Centre',o);
 const status=make('p','Refresh to check outstanding actions from existing verified sources. No additional background polling.',o,'sx-caption'),controls=make('div',null,o,'sx-row'),body=make('div',null,o,'fs-ui-action-list');
 const owner=fsUiOwner,live=()=>o.isConnected&&fsUiValid()&&owner===fsUiOwner&&(!parent?fsUiOverlay===o:fsUiRoute?.key==='@home');
 let loading=false;
 const defs=[
 ['member-review','Member review flags','circle_development','circle_development',()=>{circleReviewMode='attention';circleReviewQuery='';}],
 ['member-gaps','Member evidence gaps','circle_development','circle_development',()=>{circleReviewMode='gaps';circleReviewQuery='';}],
 ['comp-pending','Competitions awaiting verification','competitions','competitions',null,'history'],
 ['comp-prizes','Outstanding prizes','competitions','competitions',null,'prizes',true],
 ['oc-open','Unfilled OC positions','circle_oc','circle_oc',null,'open'],
 ['oc-ready','OC ready for review','circle_oc','circle_oc',null,'ready'],
 ['cases-due','Due leadership cases','case_management','case_management',()=>{caseFilter='due';caseQuery='';}],
 ['discord','My Discord verification','discord-personal','@settings',null,'discord'],
 ['season','Current seasonal event',null,'seasonal'],
 ['war','War preparation & orders',null,'@war'],
 ['my-oc','My organised crime',null,'my_oc']
 ];
 function visible(row){return fsUiAllowed(row[3])&&(!row[6]||(['inner_circle','leadership'].some(g=>verified.groups?.includes(g))&&['reports','targets'].every(p=>verified.permissions?.includes(p))&&(!fsUiActionCache.has('competitions')||fsUiActionCache.get('competitions').model['comp-prizes'])));}
 function draw(){
  if(!live())return;body.replaceChildren();
  for(const row of defs.filter(visible)){const [id,label,source,key,prepare,tab]=row,v=source?fsUiActionValue(source,id):null,b=button(null,body,()=>{if(!live()||!visible(row))return;void fsUiGo({key,tab,prepare})},'fs-ui-action-row');const left=make('span',null,b);make('strong',label,left);if(v?.note)make('small',v.note,left,'sx-caption');make('strong',source?(Number.isFinite(v?.n)?(id==='discord'?(v.n?'Link':'Linked'):fmt(v.n)):loading?'...':'Unknown'):'Open',b,source&&v?.n>0?'sx-warn':'sx-caption');}
 }
 const refresh=button('Refresh action counts',controls,()=>void load(true));
 async function load(force=false){if(!live()||loading)return;loading=true;refresh.disabled=true;draw();status.textContent='Checking authorised action sources...';const sources=[...new Set(defs.filter(visible).map(r=>r[2]).filter(Boolean))];const results=await Promise.allSettled(sources.map(k=>fsUiReadActionSource(k,force)));if(!live())return;loading=false;refresh.disabled=false;status.textContent=results.some(x=>x.status==='rejected')?'Some sources unavailable. Unknown is not zero.':'Checked '+new Date().toISOString().slice(11,16)+' TCT. Counts reflect captured evidence.';draw();}
 draw();
 if(!parent)void load();
}

function fsUiRelatedLabel(r){return r.id&&r.key==='reports'?'Member combat':r.id&&r.key==='circle_development'?'Member growth review':r.id&&r.key==='case_management'?'Member cases':fsUiLabels[r.key]||r.key;}
function fsUiShowRelated(){
 const routes=fsUiRelatedRoutes(fsUiRoute);if(!routes.length)return;
 const o=fsUiOpenOverlay('Related workspaces');
 for(const r of routes){const b=button(null,o,()=>{if(fsUiOverlay===o&&fsUiAllowed(r.key))void fsUiGo(r)},'fs-ui-result');make('strong',fsUiRelatedLabel(r),b);make('small',fsUiGroup(r.key),b,'sx-caption');}
}
function fsUiDrawDirectory(parent,o){
 const related=fsUiRelatedRoutes(fsUiRoute).filter(r=>r.id!=null);
 const row=(label,r)=>{
  const b=button(label,parent,()=>{if(fsUiOverlay===o&&fsUiRouteAllowed(r))void fsUiGo(r)},'fs-ui-category-link');
  b.dataset.fsUiResult=JSON.stringify([r.key,r.id??null,r.tab??null]);
 };
 if(related.length){make('h4','Related to this member',parent);for(const r of related)row(fsUiRelatedLabel(r),r);}
 const action=button('Needs attention',parent,()=>{if(fsUiOverlay===o&&fsUiValid())fsUiActions()},'fs-ui-category-link');
 action.dataset.fsUiResult='actions';
 for(const [name,keys] of fsUiOptions()){
  if(!keys.length)continue;
  make('h4',name==='Home'?'Overview':name,parent);
  for(const key of keys)if(fsUiAllowed(key))row(fsUiLabels[key],{key});
 }
}
function fsUiOpenAllTools(){fsUiSearch();}
function fsUiWorkspacePicker(parent,label,primary,groups,go){
 parent.classList.add('fs-ui-workspace-picker');
 const buttons=[];
 for(const [key,text] of primary){const b=button(text,parent,()=>go(key));b.dataset.tab=key;buttons.push([key,b]);}
 const keys=new Set(),available=groups.filter(g=>g[1].length);
 let pick=null;
 if(available.length){
  pick=make('select',null,parent,'fs-ui-workspace-select');pick.setAttribute('aria-label',label);
  const hint=make('option','More views...',pick);hint.value='';hint.disabled=true;
  for(const [name,rows] of available){const group=make('optgroup',null,pick);group.label=name;for(const [key,text] of rows){const o=make('option',text,group);o.value=key;keys.add(key);}}
  pick.onchange=()=>{if(keys.has(pick.value))go(pick.value);};
 }
 return key=>{for(const [id,b] of buttons){const active=id===key;b.setAttribute('aria-pressed',String(active));if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');}if(pick)pick.value=keys.has(key)?key:'';};
}
function fsUiQuickRoutes(){
 const keys=['@war','personal','my_oc',innerCircleMember(verified)?'stats_all':'development','seasonal','objectives','competitions','development'];
 return [...new Set(keys.filter(fsUiAllowed))].slice(0,4);
}

function fsUiPaintNav(){
 const active=document.activeElement,hadFocus=!!active&&featureTabs.contains(active),label=hadFocus?active.textContent.trim():'';
 fsUiPhaseSeen=fsUiPhaseKey();fsUiCloseOverlay(false);featureTabs.replaceChildren();featureTabs.hidden=false;featureTabs.dataset.fsUiSeasonal=String(fsUiAllowed('seasonal'));featureTabs.classList.remove('fs-task-nav','fs-circle-nav','fs-grouped-nav','fs-simple-nav');featureTabs.classList.add('fs-ui-nav');
 const tools=make('div',null,featureTabs,'fs-ui-tools fs-ui-simple-tools');tools.setAttribute('role','navigation');tools.setAttribute('aria-label','Main navigation');
 const back=button('Back',tools,fsUiBack);back.setAttribute('aria-label','Back within FactionStaxx');
 const home=button('Home',tools,()=>{if(fsUiRoute?.key!=='@home')void fsUiGo({key:'@home'});});home.setAttribute('aria-current',fsUiRoute?.key==='@home'?'page':'false');
 const search=button('All tools',tools,fsUiOpenAllTools);fsControlIcon(search,'search');
 if(hadFocus)([...tools.querySelectorAll('button')].find(b=>b.textContent.trim()===label)||home).focus({preventScroll:true});
}
function fsUiPhaseTiming(w=verified?.war,now=Date.now()){
 const mode=warMode(w,now);
 if((mode==='preparing'||mode==='stacking')&&Number.isFinite(w.startAt))return w.startAt>now?'War starts in '+warTime(w.startAt,now):'Scheduled start passed; awaiting verified phase';
 if(mode==='war')return 'Active ranked war'+(w.opponentName?' / '+w.opponentName:'');
 return phaseCountdown(w?.next,now)||'No scheduled phase change verified';
}
function fsUiTickPhase(){
 if(!fsUiValid()||!fsUiRoute)return false;
 const key=fsUiPhaseKey();
 if(fsUiPhaseSeen===key){const timing=featureBody.querySelector('[data-fs-ui-phase-timing]');if(timing){const value=fsUiPhaseTiming();if(timing.textContent!==value)timing.textContent=value;}return false;}
 fsUiPruneRoutes();
 if(!fsUiRouteAllowed(fsUiRoute)){
  void fsUiGo(fsUiLanding(null),true);return true;
 }
 if(fsUiRoute.key==='@war'||fsUiRoute.key==='@home'){void fsUiGo(fsUiSnapshot(),true);return true;}
 // Keep the current workspace and its filters; only refresh the navigation.
 fsUiPaintNav();return false;
}
function fsUiDrawHome(){
 featureBody.replaceChildren();
 const h=make('div',null,featureBody,'fs-ui-home-summary');
 const phase=make('strong',fsUiPhaseLabel(),h,'fs-ui-phase-label');phase.style.color=phaseColor(warMode(verified.war)==='stacking'?'stacking':verified.war?.phase);
 const timing=make('p',fsUiPhaseTiming(),h,'sx-caption');timing.dataset.fsUiPhaseTiming='1';
 const grid=make('div',null,featureBody,'fs-ui-category-grid fs-ui-quick-list');grid.setAttribute('role','group');grid.setAttribute('aria-label','Quick tools');
 const labels={'@war':'War room',objectives:'Today',my_oc:'My OC',personal:'My activity',stats_all:'Faction members',competitions:'Competitions',seasonal:'Christmas Town',development:'My training'};
 for(const key of fsUiQuickRoutes()){const b=button(labels[key]||fsUiLabels[key],grid,()=>{if(fsUiAllowed(key))void fsUiGo({key});},'fs-ui-direct-tool');b.dataset.feature=key;}
 const quick=make('div',null,featureBody,'fs-ui-native-links');link('Gym','gym.php',quick);link('Faction','factions.php?step=your&type=1',quick);
}

function fsUiShowSettingsTab(tab,restore=false){
 showAccountSettings(true);
 const cpr=tab==='cpr',discord=tab==='discord';
 if(!cpr&&!fsCPRPanel.hidden){fsCPRPanel.hidden=true;fsCPRRequest++;fsCPRPanel.replaceChildren();}
 if(!discord&&!fsDiscordPanel.hidden){fsDiscordPanel.hidden=true;fsDiscordRequest++;fsDiscordPanel.replaceChildren();}
 if(cpr){if(fsCPRPanel.hidden){fsCPRPanel.hidden=false;void fsLoadCPR();}if(!restore)fsCPRSettings.scrollIntoView({block:'nearest'});}
 if(discord){if(fsDiscordPanel.hidden){fsDiscordPanel.hidden=false;void fsLoadDiscordSettings();}if(!restore)fsDiscordSettings.scrollIntoView({block:'nearest'});}
 if(tab==='ffscouter'&&!restore)fsCombatSettings.scrollIntoView({block:'nearest'});
}
async function fsUiGo(r,restore=false,force=false){
 fsUiSyncOwner();if(!fsUiRouteAllowed(r))return;if(r.key==='war_history')r={...r,tab:fsUiWarHistoryMode(r),id:fsUiWarHistoryMode(r)==='archive'?(r.id??null):null};const k=r.key,serial=++fsUiSerial;fsUiRecord(r,restore);if(!restore){r.prepare?.();fsUiApplyMemberContext(r);}
 if(k==='circle_member'){circleMemberId=validId(Number(r.id))?Number(r.id):null;if(restore){circleMemberDays=r.memberDays||7;circleMemberFrom=r.memberFrom||'stats_all';}}
 if(k==='reports')intelPlayer=String(fsUiCombatId(restore?(r.combat??r.id):r.id)??'');
 if(restore){if(k==='stats_all'){rosterDays=r.rosterDays??rosterDays;rosterActivityView=r.rosterActivityView??rosterActivityView;}if(k==='circle_summary')circleSummaryPeriod=r.circleSummaryPeriod??circleSummaryPeriod;if(k==='personal'){historyDays=r.historyDays??historyDays;historyYesterday=r.historyYesterday??historyYesterday;}if(k==='objectives')objectivePeriod=r.objectivePeriod??objectivePeriod;if(k==='leaderboard')rankPeriod=r.rankPeriod??rankPeriod;if(k==='circle_oc')ocDays=r.ocDays??ocDays;if(k==='circle_resources')resourcePeriod=r.resourcePeriod??resourcePeriod;if(k==='circle_development'){circleReviewMode=r.circleReviewMode??circleReviewMode;circleReviewQuery=r.circleReviewQuery??circleReviewQuery;circleReviewSort=r.circleReviewSort??circleReviewSort;circleReviewLayout=r.circleReviewLayout??circleReviewLayout;circleReviewReverse=r.circleReviewReverse??circleReviewReverse;}if(k==='case_management'){caseFilter=r.caseFilter??caseFilter;caseQuery=r.caseQuery??caseQuery;}}
 if(k==='manage_faction'&&r.tab)fsViewState('leadership-tab',()=>({tab:'Home'})).tab=r.tab;
 if(k==='circle_member'&&validId(circleMemberId)){const p=fsUiMemberPrefs(circleMemberId);if(r.tab)p.tab=r.tab;if(restore)p.timelineType=r.timelineType||'all';}
 if(k==='competitions'&&r.tab){const p=fsViewState('competition-tab',()=>({tab:'overview',id:null}));p.tab=r.tab;if(r.tab==='history'){p.archiveId=r.id??null;p.historyQuery=r.historyQuery??'';}else p.id=r.id??null;}
 if(k==='seasonal'&&r.tab)fsViewState('christmas-workspace',()=>({view:'overview',year:fsSeasonalContext().event.year})).view=r.tab;
 if(k==='circle_oc'&&r.tab&&['readiness','bottlenecks','optimise','planning','active','ready','open','blocked','members','history','roles'].includes(r.tab))ocView=r.tab;
 if(k==='circle_oc'&&restore&&r.ocFilters)Object.assign(fsUiOcPreferences(),r.ocFilters);
 if(k==='war_history'&&r.tab==='archive'&&(r.id||restore))fsViewState('ui-war-archive',()=>({id:null})).id=validId(Number(r.id))?Number(r.id):null;
 if(restore&&k==='stats_all'){if(r.rosterQueries)Object.assign(circleRosterQueries,r.rosterQueries);if(r.rosterPrefs)Object.assign(fsUiRosterPrefs(),r.rosterPrefs,{expanded:new Set(r.rosterPrefs.expanded)});}
 if(restore&&k==='war_history'&&r.warReport)Object.assign(fsUiWarReportPrefs(),r.warReport,{selected:r.warReport.selected?{...r.warReport.selected}:null});
 if(k==='@war'&&restore&&r.war)warWorkspaceSelection=r.war;
 usualWarView=k!=='@war';warViewNodes=null;warReadinessView=null;featureHost.hidden=false;featureBody.hidden=false;root.classList.toggle('fs-war-focused',k==='@war');nav.hidden=true;notices.hidden=k!=='@home';ordersBox.hidden=true;ordersBox.open=false;
 if(k!=='@settings')showAccountSettings(false);
 if(identityBox.nodeType===1){if(k==='@settings')featureHost.insertBefore(identityBox,featureBody);else panel.querySelector('.sx-header')?.after(identityBox);}
 fsUiPaintNav();panel.scrollTop=0;
 if(k==='@home'||k==='@settings'||k==='@event_archive'){
  featureEpoch++;activeFeature=null;featureBody.replaceChildren();
  if(k==='@home')fsUiDrawHome();else if(k==='@event_archive')fsUiDrawEventArchive(r);else{fsUiShowSettingsTab(r.tab,restore);}
 }else if(k==='@war'){featureEpoch++;activeFeature=null;renderWarWorkspace(warMode(verified.war),r);featureTabs.hidden=false;}
 else await selectFeatureLegacy(k,force);
 if(restore&&serial===fsUiSerial&&fsUiValid())requestAnimationFrame(()=>{if(serial===fsUiSerial)panel.scrollTop=r.scroll||0;});
}
async function selectFeature(k,force=false){
 if(!fsUiAllowed(k))return;
 const r={key:k,id:k==='circle_member'?circleMemberId:null};
 if(fsUiRoute?.key===k&&(k!=='circle_member'||String(fsUiRoute.id??'')===String(r.id??''))&&!fsUiOverlay)return selectFeatureLegacy(k,force);
 return fsUiGo(r,false,force);
}
function renderFeatureAccess(){
 fsUiSyncOwner();const prior=fsUiSnapshot();clearFeatureAccess(true);identityBox.after(warViewToggle);warViewToggle.hidden=true;
 if(!fsUiValid())return;
 const circle=innerCircleMember(verified);expandCircle.hidden=!circle;featureHost.classList.toggle('fs-circle-workspace',circle);root.classList.toggle('fs-circle-mobile-ready',circle);featureHost.hidden=false;fsUiEnterHistory();
 fsUiPruneRoutes();void fsUiGo(fsUiLanding(prior),true);
}

