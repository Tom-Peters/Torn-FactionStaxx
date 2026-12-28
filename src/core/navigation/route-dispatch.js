async function fsUiGo(r,restore=false,force=false){
 fsUiSyncOwner();if(!fsUiRouteAllowed(r))return;if(r.key==='war_history')r={...r,tab:fsUiWarHistoryMode(r),id:fsUiWarHistoryMode(r)==='archive'?(r.id??null):null};const k=r.key,serial=++fsUiSerial;if(!restore&&fsUiAllowed('@war')&&(k==='@home'||k==='@war'))fsUiDashboardChoice={context:verified.id+':'+verified.war.warId,key:k};fsUiRecord(r,restore);if(!restore){r.prepare?.();fsUiApplyMemberContext(r);}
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
 fsUiPaintNav();warViewToggle.hidden=!fsUiAllowed('@war');const switchLabel=k==='@war'?'Show usual dashboard':'Return to war workspace';warViewToggle.title=switchLabel;warViewToggle.setAttribute('aria-label',switchLabel);warViewToggle.setAttribute('aria-pressed',String(k==='@war'));warViewToggle.replaceChildren();fsControlIcon(warViewToggle,k==='@war'?'dashboard':'war');panel.scrollTop=0;
 if(k==='@home'||k==='@settings'||k==='@event_archive'){
  featureEpoch++;activeFeature=null;featureBody.replaceChildren();
  if(k==='@home')fsUiDrawHome();else if(k==='@event_archive')fsUiDrawEventArchive(r);else{fsUiShowSettingsTab(r.tab,restore);}
 }else if(k==='@war'){featureEpoch++;activeFeature=null;renderWarWorkspace(warMode(verified.war),r);featureTabs.hidden=false;}
 else await selectFeatureLegacy(k,force);
 // Navigation already painted these two static destinations. Other views
 // can resolve member context while rendering and need a fresh check.
 if(k!=='@home'&&k!=='@settings'&&serial===fsUiSerial&&fsUiValid())fsUiRefreshRelated();
 if(restore&&serial===fsUiSerial&&fsUiValid())fsUiRestoreScroll(r.scroll,()=>serial===fsUiSerial&&fsUiValid()&&!panel.hidden&&!document.hidden);
}
async function selectFeature(k,force=false){
 if(!fsUiAllowed(k))return;
 const r={key:k,id:k==='circle_member'?circleMemberId:null};
 if(fsUiRoute?.key===k&&(k!=='circle_member'||String(fsUiRoute.id??'')===String(r.id??''))&&!fsUiOverlay)return selectFeatureLegacy(k,force);
 return fsUiGo(r,false,force);
}
function renderFeatureAccess(resumeRoute=null){
 if(typeof fsPruneRecommendation==='function')fsPruneRecommendation();
 fsUiSyncOwner();const prior=resumeRoute||fsUiSnapshot();clearFeatureAccess(true);warViewToggle.hidden=true;
 if(!fsUiValid())return;
 const circle=innerCircleMember(verified);expandCircle.hidden=!circle;featureHost.classList.toggle('fs-circle-workspace',circle);root.classList.toggle('fs-circle-mobile-ready',circle);featureHost.hidden=false;fsUiEnterHistory();
 fsUiPruneRoutes();void fsUiGo(fsUiLanding(prior),true);
}

