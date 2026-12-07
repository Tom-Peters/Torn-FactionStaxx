
// FactionStaxx 0.7.0 candidate UI shell. Injected within existing boot closure.
// No new API routes or credentials; use verified legacy renderers.
const fsUiGroups=[
 ['Home',['circle_home','objectives']],
 ['Members',['stats_all','circle_member','personal','leaderboard']],
 ['Warfare',['@war','reports']],
 ['Development',['development','circle_development','my_oc','circle_oc','circle_resources']],
 ['Events',['competitions','seasonal']],
 ['Reports',['circle_summary','war_history']],
 ['Management',['manage_faction','case_management','@settings']]
];
const fsUiLabels={'@home':'Command Centre','@war':'War workspace','@settings':'Account & integrations',circle_home:'Faction overview',objectives:'Today',stats_all:'Members',circle_member:'Member profile',personal:'My activity',leaderboard:'Rankings',reports:'Combat history',development:'My growth',circle_development:'Growth & review',my_oc:'My OC',circle_oc:'OC intelligence',circle_resources:'Resources',competitions:'Competitions',seasonal:'Christmas Town',circle_summary:'Faction reports',war_history:'War archive & comparisons',manage_faction:'Faction management',case_management:'Cases'};
let fsUiRoute=null,fsUiStack=[],fsUiRecent=[],fsUiIndex=new Map(),fsUiOwner=null,fsUiOverlay=null,fsUiMarker=null,fsUiURL=null,fsUiSerial=0;
const fsUiValid=()=>!panel.hidden&&!document.hidden&&!!session?.token&&session.expires>Date.now()&&!!verified&&verified.id===identity?.id;
function fsUiAllowed(k){
 if(!fsUiValid())return false;
 if(k==='@home'||k==='@settings')return true;
 if(k==='@war')return warWorkspaceActive()&&!!(verified.permissions?.includes('war')||canViewWarReadiness(verified));
 return allowedFeature(k);
}
function fsUiCloseOverlay(){if(!fsUiOverlay)return false;fsUiOverlay.remove();fsUiOverlay=null;return true;}
function fsUiReset(){fsUiRoute=null;fsUiStack=[];fsUiRecent=[];fsUiIndex.clear();fsUiOwner=null;fsUiSerial++;fsUiCloseOverlay();}
function fsUiSyncOwner(){const owner=fsUiValid()?accessSignature(verified)+'|'+connectionEpoch:null;if(owner!==fsUiOwner){fsUiReset();fsUiOwner=owner;}}
function fsUiGroup(k){return fsUiGroups.find(g=>g[1].includes(k))?.[0]||'Home';}
function fsUiOptions(){return fsUiGroups.map(([n,keys])=>[n,keys.filter(fsUiAllowed)]).filter(([n,keys])=>n==='Home'||keys.length);}
function fsUiSame(a,b){return !!(a&&b&&a.key===b.key&&String(a.id??'')===String(b.id??'')&&String(a.tab??'')===String(b.tab??''));}
function fsUiSnapshot(){
 return fsUiRoute?{...fsUiRoute,scroll:panel.scrollTop,memberDays:circleMemberDays,memberFrom:circleMemberFrom,combat:intelPlayer,war:fsUiRoute.key==='@war'&&warWorkspaceSelection?{...warWorkspaceSelection,views:{...warWorkspaceSelection.views}}:null}:null;
}
// Single opaque browser sentinel; in-app history is bounded, in-memory and account scoped.
function fsUiEnterHistory(){
 if(fsUiMarker||panel.hidden)return;
 fsUiURL=location.href;fsUiMarker='fs-'+Date.now()+'-'+(++fsUiSerial);
 try{history.pushState({...((history.state&&typeof history.state==='object'&&!Array.isArray(history.state))?history.state:{}),__factionStaxxUI:fsUiMarker},'',fsUiURL)}catch{fsUiMarker=null;}
}
function fsUiExitHistory(){
 const m=fsUiMarker,u=fsUiURL;fsUiMarker=null;fsUiURL=null;
 if(m&&history.state?.__factionStaxxUI===m&&location.href===u){try{history.back()}catch{}}
}
function fsUiBack(){
 if(fsUiCloseOverlay())return true;
 if(!identityBox.hidden){showAccountSettings(false);return true}
 while(fsUiStack.length){const r=fsUiStack.pop();if(fsUiAllowed(r.key)){void fsUiGo(r,true);return true}}
 if(!panel.hidden)open(false);return false;
}
function fsUiPop(){
 if(panel.hidden||!fsUiMarker)return;
 if(location.href!==fsUiURL){fsUiMarker=null;fsUiURL=null;open(false);return}
 if(history.state?.__factionStaxxUI===fsUiMarker)return;
 const remain=fsUiBack();
 if(remain&&!panel.hidden&&fsUiMarker){try{history.pushState({...((history.state&&typeof history.state==='object'&&!Array.isArray(history.state))?history.state:{}),__factionStaxxUI:fsUiMarker},'',fsUiURL)}catch{fsUiMarker=null}}
}
function fsUiRecord(r,restore){
 if(!restore&&!fsUiSame(fsUiRoute,r)){const old=fsUiSnapshot();if(old){fsUiStack.push(old);if(fsUiStack.length>40)fsUiStack.shift()}}
 fsUiRoute={key:r.key,id:r.id??null,tab:r.tab??null};
 if(r.key!=='@home')fsUiRecent=[fsUiRoute,...fsUiRecent.filter(x=>!fsUiSame(x,fsUiRoute))].slice(0,12);
}
function fsUiIndexRows(key,items){
 fsUiSyncOwner();if(!fsUiAllowed(key)||!Array.isArray(items))return;
 for(const x of items){if(x.id==null||!x.name)continue;const id=String(x.id);if(id.length>100)continue;fsUiIndex.set(key+':'+id,{key,id,name:String(x.name).slice(0,120),tab:x.tab??null,at:Date.now()});}
 while(fsUiIndex.size>900)fsUiIndex.delete(fsUiIndex.keys().next().value);
}
function fsUiIndexData(k,d){
 if((k==='circle_home'||k==='stats_all')&&fsUiAllowed('circle_member')&&Array.isArray(d?.members))fsUiIndexRows('circle_member',d.members.filter(m=>validId(m.id)).map(m=>({id:m.id,name:m.name})));
 if(k==='competitions'&&Array.isArray(d?.competitions))fsUiIndexRows(k,d.competitions.filter(c=>c.status!=='scheduled'||d.manage===true).map(c=>({id:c.id,name:c.title,tab:c.status==='finished'||c.awaitingResults?'history':c.status==='scheduled'?'queue':'overview'})));
}
function fsUiName(r){const e=r.id!=null?fsUiIndex.get(r.key+':'+r.id):null;return e&&Date.now()-e.at<300000?e.name:fsUiLabels[r.key]||r.key;}
function fsUiOpenOverlay(title){fsUiCloseOverlay();const o=make('section',null,featureTabs,'fs-ui-overlay sx-card');fsUiOverlay=o;const h=make('div',null,o,'sx-row');make('strong',title,h);button('Close',h,fsUiCloseOverlay);return o;}
function fsUiPreview(id,name){
 if(!fsUiAllowed('circle_member')||!validId(Number(id)))return;
 const o=fsUiOpenOverlay('Member preview');make('h3',name+' ['+id+']',o);make('p','Open the verified member profile for available activity, stats and intelligence.',o,'sx-caption');
 button('Full member profile',o,()=>void fsUiGo({key:'circle_member',id:Number(id)}),'sx-primary');link('Torn profile','profiles.php?XID='+id,o);
}
function fsUiSearch(){
 if(!fsUiValid())return;
 const o=fsUiOpenOverlay('Search FactionStaxx'),input=make('input',null,o);input.type='search';input.placeholder='Members, tools, reports, events...';input.setAttribute('aria-label','Search FactionStaxx');
 const note=make('p','Search tools and recently loaded records.',o,'sx-caption'),results=make('div',null,o);
 const live=()=>fsUiOverlay===o&&o.isConnected&&fsUiValid()&&fsUiOwner===accessSignature(verified)+'|'+connectionEpoch;
 function draw(){
  if(!live())return;results.replaceChildren();const q=input.value.trim().toLowerCase(),tools=[{key:'@home'},...fsUiOptions().flatMap(g=>g[1].map(key=>({key})))],records=[...fsUiIndex.values()].filter(r=>Date.now()-r.at<300000&&fsUiAllowed(r.key));
  const rows=q?[...tools,...records].filter(r=>(fsUiName(r)+' '+fsUiGroup(r.key)+' '+(r.id??'')).toLowerCase().includes(q)):fsUiRecent.filter(r=>fsUiAllowed(r.key));
  make('p',q?'Matches':'Recently viewed',results,'sx-caption');
  for(const r of rows.slice(0,30)){const b=button(fsUiName(r)+' - '+fsUiGroup(r.key),results,()=>{if(!live()||!fsUiAllowed(r.key))return;if(r.key==='circle_member'&&r.id!=null)fsUiPreview(r.id,fsUiName(r));else void fsUiGo(r)});b.classList.add('fs-ui-result')}
  if(!rows.length)make('p',q?'No matches in available records.':'No recently viewed pages.',results,'sx-caption');
 }
 input.oninput=draw;draw();input.focus();
 if(fsUiAllowed('circle_member')&&![...fsUiIndex.values()].some(x=>x.key==='circle_member'&&Date.now()-x.at<300000)){
  const auth=session.token,route=featureRoute('circle_home');note.textContent='Loading authorised roster...';
  void(async()=>{try{const c=readFeatureCache('circle_home',route,auth),r=c?{me:verified,data:c.data}:await fetchFeatureCached('circle_home',route,auth);if(!live()||session.token!==auth||accessSignature(r.me)!==accessSignature(verified))return;fsUiIndexData('circle_home',r.data);note.textContent='Search available tools and records.';draw()}catch{if(live())note.textContent='Roster unavailable; tool search remains available.'}})();
 }
}
function fsUiActions(parent){
 const o=parent||fsUiOpenOverlay('Action Centre');if(parent)make('h3','Action Centre',o);
 make('p','Open verified action queues; counts and evidence remain in their source workspace.',o,'sx-caption');
 const rows=[['Member attention','circle_development',()=>{circleReviewMode='attention';circleReviewQuery='';}],['Member activity & evidence','stats_all',()=>{rosterActivityView=true;}],['Competition verification','competitions',null,'history'],['Organised crime roles','circle_oc'],['My organised crime','my_oc'],['Leadership cases','case_management'],['Discord & account settings','@settings'],['Upcoming seasonal event','seasonal'],['War preparation & orders','@war']];
 for(const [label,key,prepare,tab] of rows){if(!fsUiAllowed(key))continue;button(label,o,()=>{if(!fsUiAllowed(key))return;prepare?.();void fsUiGo({key,tab})}).classList.add('fs-ui-result');}
}
function fsUiPaintNav(){
 fsUiCloseOverlay();featureTabs.replaceChildren();featureTabs.hidden=false;featureTabs.classList.remove('fs-task-nav','fs-circle-nav','fs-grouped-nav','fs-simple-nav');featureTabs.classList.add('fs-ui-nav');
 const tools=make('div',null,featureTabs,'fs-ui-tools');button('Back',tools,fsUiBack);button('Search',tools,fsUiSearch);button('Actions',tools,()=>fsUiActions());button('Settings',tools,()=>void fsUiGo({key:'@settings'}));
 const group=fsUiGroup(fsUiRoute?.key),bar=make('div',null,featureTabs,'fs-ui-primary');bar.setAttribute('aria-label','Main navigation');
 for(const [name,keys] of fsUiOptions()){const b=button(name,bar,()=>void fsUiGo({key:name==='Home'?'@home':keys[0]}));b.setAttribute('aria-pressed',String(group===name));}
 const sub=make('div',null,featureTabs,'fs-ui-secondary');
 for(const key of fsUiOptions().find(g=>g[0]===group)?.[1]||[]){const b=button(fsUiLabels[key],sub,()=>void fsUiGo({key}));b.dataset.feature=key;b.setAttribute('aria-pressed',String(fsUiRoute?.key===key));}
 if(!sub.children.length)sub.hidden=true;
 make('div',group+(fsUiRoute?.key&&fsUiRoute.key!=='@home'?' / '+fsUiName(fsUiRoute):''),featureTabs,'sx-caption fs-ui-crumb');
}
function fsUiDrawHome(){
 featureBody.replaceChildren();const h=make('section',null,featureBody,'sx-card fs-ui-home');make('h2','Command Centre',h);make('strong',phaseName(verified.war?.phase),h);make('p',phaseCountdown(verified.war?.next)||'No scheduled phase change verified',h,'sx-caption');
 const grid=make('div',null,h,'sx-grid');for(const [name,keys] of fsUiOptions()){if(name!=='Home')button(name,grid,()=>void fsUiGo({key:keys[0]}),'fs-ui-tile');}
 fsUiActions(make('section',null,featureBody,'sx-card'));
 for(const key of ['circle_home','objectives'])if(fsUiAllowed(key))button(fsUiLabels[key],featureBody,()=>void fsUiGo({key}),'sx-primary');
}
async function fsUiGo(r,restore=false,force=false){
 fsUiSyncOwner();if(!fsUiAllowed(r.key))return;const k=r.key,serial=++fsUiSerial;fsUiRecord(r,restore);
 if(k==='circle_member'){circleMemberId=validId(Number(r.id))?Number(r.id):null;if(restore){circleMemberDays=r.memberDays||7;circleMemberFrom=r.memberFrom||'stats_all';}}
 if(k==='reports'&&restore)intelPlayer=r.combat||'';
 if(k==='competitions'&&r.tab){const p=fsViewState('competition-tab',()=>({tab:'overview',id:null}));p.tab=r.tab;p.id=r.id??null;}
 if(k==='war_history'&&r.id)fsViewState('ui-war-archive',()=>({id:null})).id=Number(r.id);
 if(k==='@war'&&restore&&r.war)warWorkspaceSelection=r.war;
 usualWarView=k!=='@war';warViewNodes=null;warReadinessView=null;featureHost.hidden=false;featureBody.hidden=false;root.classList.toggle('fs-war-focused',k==='@war');nav.hidden=k==='@war';notices.hidden=k==='@war';ordersBox.hidden=false;
 if(k!=='@settings')showAccountSettings(false);
 fsUiPaintNav();panel.scrollTop=0;
 if(k==='@home'||k==='@settings'){
  featureEpoch++;activeFeature=null;featureBody.replaceChildren();
  if(k==='@home')fsUiDrawHome();else{make('h2','Account & integrations',featureBody);showAccountSettings(true);button('Home',featureBody,()=>void fsUiGo({key:'@home'}));}
 }else if(k==='@war'){featureEpoch++;activeFeature=null;renderWarWorkspace(warMode(verified.war));featureTabs.hidden=false;}
 else await selectFeatureLegacy(k,force);
 if(restore&&serial===fsUiSerial&&fsUiValid())requestAnimationFrame(()=>{if(serial===fsUiSerial)panel.scrollTop=r.scroll||0;});
}
async function selectFeature(k,force=false){
 if(!fsUiAllowed(k))return;
 const r={key:k,id:k==='circle_member'?circleMemberId:null};
 if(fsUiRoute?.key===k&&(k!=='circle_member'||fsUiSame(fsUiRoute,r))&&!fsUiOverlay)return selectFeatureLegacy(k,force);
 return fsUiGo(r,false,force);
}
function renderFeatureAccess(){
 fsUiSyncOwner();const prior=fsUiSnapshot();clearFeatureAccess(true);identityBox.after(warViewToggle);warViewToggle.hidden=true;
 if(!fsUiValid())return;
 const circle=innerCircleMember(verified);expandCircle.hidden=!circle;featureHost.classList.toggle('fs-circle-workspace',circle);root.classList.toggle('fs-circle-mobile-ready',circle);featureHost.hidden=false;fsUiEnterHistory();
 void fsUiGo(prior&&fsUiAllowed(prior.key)?prior:{key:!usualWarView&&fsUiAllowed('@war')?'@war':'@home'},true);
}
