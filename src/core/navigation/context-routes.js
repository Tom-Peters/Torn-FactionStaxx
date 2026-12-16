function fsUiActionSourceAllowed(key){return key==='discord-personal'?fsUiAllowed('@settings'):fsUiAllowed(key);}
function fsUiContextRoute(r,key){
 const id=Number(r?.id);const memberViews=['circle_member','reports','circle_development','case_management'];return memberViews.includes(r?.key)&&memberViews.includes(key)&&validId(id)?{key,id}:{key};
}
function fsUiApplyMemberContext(r){
 const id=Number(r.id);if(!validId(id))return;
 if(r.key==='circle_development'){circleReviewMode='all';circleReviewQuery=String(id);}
 if(r.key==='case_management'){caseFilter='all';caseQuery=String(id);}
}
function fsUiRelatedRoutes(r){
 if(!r)return [];
 const byKey={circle_home:['stats_all','circle_summary'],stats_all:['circle_development','circle_summary'],circle_member:['reports','circle_development','case_management'],personal:['development','objectives','competitions'],leaderboard:['competitions','circle_summary'],reports:['circle_member','war_history','stats_all'],development:['personal','objectives','my_oc'],circle_development:['circle_member','stats_all','case_management','circle_summary'],my_oc:['development','objectives'],circle_oc:['circle_resources','stats_all'],circle_resources:['circle_oc','circle_summary'],competitions:['leaderboard','war_history','seasonal'],seasonal:['competitions','@event_archive'], '@event_archive':['seasonal','competitions'],war_history:['reports','competitions','circle_summary'],circle_summary:['stats_all','war_history','circle_resources'],manage_faction:['@settings','case_management','circle_summary'],case_management:['circle_member','circle_development','stats_all'],'@war':['competitions','war_history'],'@settings':['manage_faction']};
 return (byKey[r.key]||[]).filter(k=>k!==r.key&&fsUiAllowed(k)&&(k!=='circle_member'||validId(Number(r.id)))).map(key=>fsUiContextRoute(r,key));
}
