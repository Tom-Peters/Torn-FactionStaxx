const fsUiGroups=[
 ['Home',['circle_home','objectives','personal']],
 ['Members & rankings',['stats_all','circle_member','leaderboard']],
 ['War & combat',['@war','reports']],
 ['Training & development',['development','circle_development']],
 ['Organised crime',['my_oc','circle_oc']],
 ['Events & competitions',['competitions','seasonal','@event_archive']],
 ['Reports',['circle_summary','war_history']],
 ['Management & resources',['circle_resources','manage_faction','case_management']],
 ['Account',['@settings']]
];
const fsUiLabels={'@home':'Command Centre','@war':'War workspace','@settings':'Settings','@event_archive':'Seasonal event archive',circle_home:'Faction overview',objectives:'Today',stats_all:'Faction members',circle_member:'Member profile',personal:'My activity',leaderboard:'Rankings',reports:'Combat history',development:'My training & growth',circle_development:'Growth & review',my_oc:'My OC',circle_oc:'OC intelligence',circle_resources:'Resources',competitions:'Competitions',seasonal:'Christmas Town',circle_summary:'Faction reports',war_history:'War archive & comparisons',manage_faction:'Faction management',case_management:'Cases'};
let fsUiRoute=null,fsUiStack=[],fsUiRecent=[],fsUiIndex=new Map(),fsUiIndexScans=new Map(),fsUiOwner=null,fsUiOverlay=null,fsUiMarker=null,fsUiURL=null,fsUiSerial=0,fsUiPhaseSeen=null,fsUiOverlayReturn=null;
const fsUiValid=()=>!panel.hidden&&!document.hidden&&!!session?.token&&session.expires>Date.now()&&!!verified&&verified.id===identity?.id;
function fsUiAllowed(k){
 if(!fsUiValid())return false;
 if(k==='@home'||k==='@settings')return true;
 if(k==='@event_archive')return identity?.member===true&&!warWorkspaceActive();
 if(k==='@war')return warWorkspaceActive()&&!!(verified.permissions?.includes('war')||canViewWarReadiness(verified));
 return allowedFeature(k);
}
function fsUiPhaseKey(w=verified?.war){
 return [w?.warId??'',w?.opponentId??'',w?.phase??'unknown',warMode(w),fsChristmasDisplayMode(Date.now(),w)??'',fsOtherActiveEvent(Date.now(),w)?.id??''].join(':');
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
let fsUiDashboardChoice=null;
function fsUiLanding(prior){
 if(fsUiRouteAllowed(prior))return prior;
 const context=verified?.id+':'+verified?.war?.warId;
 return {key:fsUiAllowed('@war')&&!(fsUiDashboardChoice?.context===context&&fsUiDashboardChoice.key==='@home')?'@war':'@home'};
}
function fsUiPhaseLabel(w=verified?.war){
 const mode=warMode(w);return mode==='preparing'?'War preparation':mode==='stacking'?'War stacking':mode==='war'?'Ranked war':(fsChristmasDisplayMode(Date.now(),w)==='event'||fsOtherActiveEvent(Date.now(),w))?'Event Time':phaseName(w?.phase);
}
function fsUiCloseOverlay(restoreFocus=true){if(!fsUiOverlay)return false;const target=fsUiOverlayReturn;fsUiOverlay.remove();fsUiOverlay=null;fsUiOverlayReturn=null;if(restoreFocus&&target?.isConnected&&!panel.hidden)target.focus?.({preventScroll:true});return true;}
function fsUiReset(){fsUiActionCache.clear();fsUiActionPending.clear();fsUiRoute=null;fsUiStack=[];fsUiRecent=[];fsUiIndex.clear();fsUiIndexScans.clear();fsUiOwner=null;fsUiPhaseSeen=null;fsUiSerial++;fsUiCloseOverlay(false);}
function fsUiSyncOwner(){const owner=fsUiValid()?accessSignature(verified)+'|'+connectionEpoch:null;if(owner!==fsUiOwner){fsUiReset();fsUiOwner=owner;}}
function fsUiGroup(k){return fsUiGroups.find(g=>g[1].includes(k))?.[0]||'Home';}
function fsUiOptions(){return fsUiGroups.map(([n,keys])=>[n,keys.filter(fsUiAllowed)]).filter(([n,keys])=>n==='Home'||keys.length);}
function fsUiCombatId(value){const v=String(value??'').trim();return /^[1-9][0-9]{0,9}$/.test(v)?Number(v):null;}
function fsUiSame(a,b){return !!(a&&b&&a.key===b.key&&String(a.id??'')===String(b.id??'')&&String(a.tab??'')===String(b.tab??''));}
