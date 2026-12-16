function clearFeatureAccess(keepUi=false){if(!keepUi){fsUiReset();head.after(identityBox);notices.hidden=false;ordersBox.hidden=false;ordersBox.open=false;}if(!keepUi||!session?.token||session.expires<=Date.now()||fsViewStateOwner!==fsViewOwner())fsClearViewStates();warReadinessView=null;warViewNodes=null;renderedWarMode=null;renderedWarId=null;warViewToggle.hidden=true;if(!innerCircleMember(verified)||!session?.token||session.expires<=Date.now()){setCircleExpanded(false);expandCircle.hidden=true;}memberLogView=null;memberActivityView=null;memberCoachView=null;ocReadinessView=null;clearTimeout(featurePrefetchTimer);featurePrefetchTimer=null;resetCircleRosterQueries();circleReviewQuery='';featureEpoch++;activeFeature=null;circleMemberId=null;circleMemberDays=7;circleMemberFrom='stats_all';intelPlayer='';casePlayer=null;caseQuery='';caseFilter='open';featureHost.hidden=true;root.classList.remove('fs-circle-mobile-ready');featureTabs.replaceChildren();fsUiRelatedHost.replaceChildren();fsUiRelatedHost.hidden=true;featureBody.replaceChildren()}
function allowedFeature(k){
 if(k==='seasonal')return fsSeasonalAllowed(verified,identity,session,warWorkspaceActive());
 if(k==='competitions')return verified?.competitionsEnabled===true&&session?.token&&session.expires>Date.now()&&['personal','leaderboard'].every(p=>verified.permissions?.includes(p));
 if(k==='inbox')return false; // Retired messaging surface; old routes must stay inaccessible.
 if(!session?.token||session.expires<=Date.now())return false;
 if(k==='my_oc')return verified?.permissions?.includes('personal')===true;
 if(k==='war_history')return canViewWarReadiness(verified);
 if(k==='circle_summary')return innerCircleMember(verified)&&['stats_all','activity_all','reports','review'].every(p=>verified.permissions?.includes(p));
 if(k==='circle_member')return innerCircleMember(verified)&&verified.permissions?.includes('stats_all')&&verified.permissions?.includes('activity_all');
 if(k==='circle_home')return innerCircleMember(verified)&&verified.permissions?.includes('stats_all')&&verified.permissions?.includes('activity_all');
 if(k==='circle_development'||k==='circle_resources'||k==='circle_oc')return (innerCircleMember(verified)||verified?.groups?.includes('leadership'))&&['stats_all','activity_all','reports','review'].every(p=>verified.permissions?.includes(p));
 return !!verified?.permissions?.includes(k);
}
function openCircleMember(player,from,fresh){
 if(!fresh()||!allowedFeature('circle_member')||!validId(player))return;
 circleMemberId=player;circleMemberFrom=from;
 void selectFeature('circle_member');
}
function circleMemberButton(parent,player,from,fresh,label='Member intel'){
 if(!allowedFeature('circle_member')||!validId(player))return;
 return button(label,parent,()=>openCircleMember(player,from,fresh));
}
