function fsUiScrollValue(value){return Number.isFinite(value)?Math.max(0,value):0;}
function fsUiRestoreScroll(value,live){
 const top=fsUiScrollValue(value);
 requestAnimationFrame(()=>{if(live())panel.scrollTop=top;});
}
// Only retain a member context while the corresponding exact member filter is still selected.
function fsUiFilteredMemberId(id,query){
 const selected=fsUiCombatId(id);
 return selected!==null&&selected===fsUiCombatId(query)?selected:null;
}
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
 if(r.key==='circle_development')Object.assign(r,{id:fsUiFilteredMemberId(r.id,circleReviewQuery),circleReviewMode,circleReviewQuery,circleReviewSort,circleReviewLayout,circleReviewReverse});
 if(r.key==='case_management')Object.assign(r,{id:fsUiFilteredMemberId(r.id,caseQuery),caseFilter,caseQuery});
 if(r.key==='manage_faction')r.tab=fsViewState('leadership-tab',()=>({tab:'Home'})).tab;
 if(r.key==='competitions'){const p=fsViewState('competition-tab',()=>({tab:'overview',id:null}));r.tab=p.tab;r.id=p.tab==='history'?p.archiveId??null:p.id;r.historyQuery=p.historyQuery||'';}
 if(r.key==='seasonal')r.tab=fsViewState('christmas-workspace',()=>({view:'overview',year:fsSeasonalContext().event.year})).view;
 if(r.key==='circle_oc'){r.tab=ocView;r.ocFilters={...fsUiOcPreferences()};}
 if(r.key==='war_history'){const p=fsViewState('ui-war-archive',()=>({id:null})),w=fsUiWarReportPrefs();r.tab=fsUiWarHistoryMode(r);r.id=r.tab==='archive'?p.id:null;r.warReport={...w,selected:w.selected?{...w.selected}:null};}
 return r;
}
