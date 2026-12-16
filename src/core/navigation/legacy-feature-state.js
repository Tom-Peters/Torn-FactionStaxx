const featureDefs=[
 ['circle_home','Overview'],['manage_faction','Overview'],['stats_all','Members'],['circle_member','Member intel'],['circle_summary','Faction reports'],['war_history','War comparisons'],['circle_development','Growth & review'],['circle_resources','Resources'],['circle_oc','OC intel'],['my_oc','My OC'],['objectives','Today'],['personal','My activity'],['development','My growth'],['leaderboard','Rankings'],['competitions','Competitions'],['seasonal','Christmas'],['reports','War intel'],['case_management','Cases']
];
let featureEpoch=0,activeFeature=null,historyDays=1,historyYesterday=false,rosterDays=1,objectivePeriod='today',rankPeriod='yesterday';let restoreWorkspaceRefreshFocus=false;
let casePlayer=null,caseFilter='open',caseQuery='',intelPlayer='';
let circleMemberId=null,circleMemberDays=7,circleMemberFrom='stats_all',circleSummaryPeriod=1;
// Search terms stay in memory only while this verified workspace is open.
const circleRosterQueries={details:'',activity:''};
function resetCircleRosterQueries(){circleRosterQueries.details='';circleRosterQueries.activity='';}
