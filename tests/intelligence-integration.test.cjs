'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
test('Hub projection contains only fixed action categories and expires',()=>{
 const code=src.slice(src.indexOf('function publishFactionActions(){'),src.indexOf('function updateBriefingNotice(){'));
 const attrs={},root={getAttribute:k=>attrs[k],setAttribute:(k,v)=>attrs[k]=v};
 const doc={dispatchEvent(){}},CustomEvent=class{};
 const verified={permissions:['war'],war:{phase:'war',observed:Date.now()},messageNotice:{priority:1}};
 const run=new Function('root','document','CustomEvent','identity','session','verified','inboxNotice','briefingButton','developmentNotice',code+';publishFactionActions();');
 run(root,doc,CustomEvent,{member:true},{expires:Date.now()+60000},verified,{hidden:false},{hidden:false},{hidden:true});
 assert.equal(attrs['data-staxx-actions'],'briefing,orders');
 run(root,doc,CustomEvent,{member:true},{expires:0},verified,{hidden:false},{hidden:false},{hidden:false});
 assert.equal(attrs['data-staxx-actions'],'');assert.equal(attrs['data-staxx-action-expires'],'0');
});
test('Concurrent identical reads are coalesced and never cached after completion',async()=>{
 const code=src.slice(src.indexOf('const inFlightReads=new Map();'),src.indexOf('async function v3Request'));
 let calls=0;const request=async()=>{calls++;return {ok:true}};
 const v3=new Function('v3Request','session',code+';return v3;')(request,{token:'test'});
 await Promise.all([v3('me'),v3('me')]);assert.equal(calls,1);await v3('me');assert.equal(calls,2);
});

test('Published script survives Torn PDA quote normalization and key substitution',()=>{
 assert.doesNotMatch(src,/[^\x00-\x7f]/,'Use Unicode escapes in source to prevent PDA text normalization');
 const normalized=src.replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"').replaceAll('###PDA-APIKEY###','0123456789abcdef');
 assert.doesNotThrow(()=>new Function(normalized));
 assert.doesNotThrow(()=>new Function('(function(){\n'+normalized+'\n})();'));
});

test('Resource sharing defaults on only for connected members and preserves explicit opt-out',()=>{
 const code=src.match(/const resourceConsentFor=id=>\{[^\n]+\};/)[0];
 const check=(choice,connected=true)=>new Function('validId','consentFor','localStorage',code+';return resourceConsentFor(1)')(id=>id===1,()=>connected,{getItem:()=>choice});
 assert.equal(check(null),true);
 assert.equal(check('1'),true);
 assert.equal(check('0'),false);
 assert.equal(check(null,false),false);
});
test('Status bar counts active objectives and never uses yesterday or training goals during war',()=>{
 const code=src.slice(src.indexOf('function statusObjectiveSummary('),src.indexOf('function paintStatusBar('));
 const summary=new Function(code+';return statusObjectiveSummary')();
 const day=86400000,now=day+1000;
 assert.deepEqual(summary({day,phase:'training',fields:[{target:5,met:true},{target:3,met:false},{target:0,met:false}]},now),{text:'1/2',remaining:1});
 assert.equal(summary({day:0,phase:'training',fields:[]},now),null);
 assert.equal(summary({day,phase:'war'},now).text,'Paused');
 assert.equal(summary({day,phase:'training',absent:true},now).text,'Paused');
});

test('Member activity normalizes recognised events, deduplicates and retains unknowns',()=>{
 const code=src.slice(src.indexOf('const STATS='),src.indexOf('function summarizeOwnItemLogs('));
 const {parseActivityEvent,summarizeActivityEvents}=new Function(code+';return {parseActivityEvent,summarizeActivityEvents}')();
 const gym={id:'g',timestamp:100,details:{category:'Gym'},data:{strength_increased:100,energy_used:25,trains:5}};
 const item={id:'i',timestamp:100,details:{title:'Item use Xanax'},data:{item:206,faction:0}};
 const unknown={id:'u',timestamp:100,details:{title:'Item use Xanax'},data:{item:206}};
 const bad={id:'b',timestamp:100,details:{title:'Item shop buy'},data:{item:206}};
 const parsed=[gym,gym,item,unknown,bad].map(r=>parseActivityEvent(r,0,200)).filter(Boolean);
 const d=summarizeActivityEvents(parsed,0,200000);
 assert.equal(d.totals.gymEnergy,25);assert.equal(d.totals.gymGain,100);assert.equal(d.totals.xanax,2);assert.equal(d.totals.personal,1);assert.equal(d.totals.unknown,1);assert.equal(d.totals.points,null);
});
test('Member coach prioritizes war orders and never mistakes normal wins for ranked wins',()=>{
 const code=src.slice(src.indexOf('function memberAlertText('),src.indexOf('function renderMemberCoach('));
 const {chooseNextAction}=new Function('fmt','tctResetAt',code+';return {chooseNextAction}')(String,n=>(Math.floor(n/86400000)+1)*86400000);
 const gym={key:'gym',target:750,actual:0};
 assert.equal(chooseNextAction({phase:'war',fields:[gym]},{energy:{current:1000}}).route,'war');
 assert.equal(chooseNextAction({phase:'training',fields:[{key:'xanax',target:3,actual:2}]},{drugReadyAt:0}).route,'inventory');
 const cp=src.slice(src.indexOf('function contributionProgress('),src.indexOf('function summarizeOwnItemLogs('));
 const score=new Function(cp+';return contributionProgress')();
 assert.equal(score('war',[],{wins:5},{hits:5}).score,null);
 assert.equal(score('war',[],{rankedWins:3},{hits:5}).score,60);
});
test('Activity sharing preserves explicit opt-out and unconnected accounts',()=>{
 const code=src.match(/const activityConsentFor=id=>\{[^\n]+\};/)[0];
 const check=(choice,connected=true)=>new Function('validId','consentFor','localStorage',code+';return activityConsentFor(1)')(id=>id===1,()=>connected,{getItem:()=>choice});
 assert.equal(check(null),true);assert.equal(check('0'),false);assert.equal(check(null,false),false);
});

test('Inner Circle overview separates unknown, aged and fresh stat evidence from gym collection status',()=>{
 const stat=src.slice(src.indexOf('function statEvidence('),src.indexOf('function observedStatChanges('));
 const gym=src.slice(src.indexOf('function gymHealthLabel('),src.indexOf('function renderDevelopment('));
 const helper=src.slice(src.indexOf('function circleEvidenceRows('),src.indexOf('function renderCircleHome('));
 const {circleEvidenceRows,circleEvidenceFilter}=new Function(stat+gym+helper+';return {circleEvidenceRows,circleEvidenceFilter}')();
 const now=200000000,rows=circleEvidenceRows([
  {id:1,stats:{total:0,at:now},gymGains:{health:{at:now,status:'captured'}}},
  {id:2,stats:{total:100,at:now-46*60000},gymGains:{health:{at:now,status:'partial'}}},
  {id:3,stats:{total:100,at:now+1}},
  {id:4,stats:{total:100,at:now-2*86400000}},
  {id:5,stats:{total:100}},
  {id:6}
 ],now);
 const ids=k=>circleEvidenceFilter(rows,k).map(r=>r.member.id);
 assert.deepEqual(ids('fresh'),[1]);assert.deepEqual(ids('aged'),[2,4]);assert.deepEqual(ids('unknown'),[3,5,6]);assert.deepEqual(ids('sync'),[2,3,4,5,6]);assert.deepEqual(ids('all'),[1,2,3,4,5,6]);
});

test('Inner Circle member intelligence is role-gated and rejects stale navigation',()=>{
 const code=src.slice(src.indexOf('function allowedFeature('),src.indexOf('function featureCard('));
 const make=(groups,permissions,expires)=>new Function('session','verified','innerCircleMember','validId','selectFeature',code+';return {allowedFeature,openCircleMember,get:()=>[circleMemberId,circleMemberFrom]}'.replace('return {','let circleMemberId=null,circleMemberFrom=null;return {'))({token:'test',expires},{groups,permissions},m=>m.groups.includes('inner_circle'),n=>Number.isInteger(n)&&n>0,()=>{});
 const now=Date.now()+60000,perm=['stats_all','activity_all'];
 const circle=make(['inner_circle'],perm,now);
 assert.equal(circle.allowedFeature('circle_member'),true);
 circle.openCircleMember(42,'stats_all',()=>false);assert.deepEqual(circle.get(),[null,null]);
 circle.openCircleMember(42,'stats_all',()=>true);assert.deepEqual(circle.get(),[42,'stats_all']);
 assert.equal(make([],perm,now).allowedFeature('circle_member'),false);
 assert.equal(make(['inner_circle'],['stats_all'],now).allowedFeature('circle_member'),false);
 assert.equal(make(['inner_circle'],perm,0).allowedFeature('circle_member'),false);
});
test('Profile intelligence uses the same section renderer in both views',()=>{
 assert.match(src,/renderProfileSections\(output,data,me,player,circleMemberDays,/);
 assert.match(src,/renderProfileSections\(output,data,me,player,profileDays,/);
 assert.match(src,/data\?\.id!==player\|\|!Array\.isArray\(data.sections\)/);
});

test('Faction summary preserves unknowns, partial coverage and opt-in member names',()=>{
 const code=src.slice(src.indexOf('const CIRCLE_REPORT_METRICS='),src.indexOf('async function renderCircleSummary('));
 const {circleReportTotals,circleReportItems,circleReportText}=new Function('fmt',code+';return {circleReportTotals,circleReportItems,circleReportText}')(String);
 const rows=[{name:'PrivatePlayer',gym:0,gymDays:1,gain:5},{name:'AnotherPlayer',gym:20,gymDays:2}];
 const totals=circleReportTotals(rows,3);
 assert.deepEqual(totals.find(t=>t.key==='gym'),{key:'gym',label:'Gym energy',value:20,coverage:3,possible:6});
 assert.equal(totals.find(t=>t.key==='attacks').value,null);
 assert.equal(totals.find(t=>t.key==='gain').possible,2);
 const items=circleReportItems({version:1,members:[{items:[{key:'x',label:'Xanax',faction:2,personal:1,unknown:3}]},{items:[{key:'x',label:'Xanax',faction:4,personal:2,unknown:0}]}]});
 assert.deepEqual(items,[{key:'x',label:'Xanax',faction:6,personal:3,unknown:3}]);
 assert.equal(circleReportItems(null),null);
 const report={rows,days:3,end:86400*200,failures:0,partialCombat:1,partialArmory:2};
 assert.doesNotMatch(circleReportText(report,items),/PrivatePlayer|AnotherPlayer/);
 assert.match(circleReportText(report,items,true),/PrivatePlayer/);
 assert.match(circleReportText(report,null),/Item data unavailable/);
});

test('Inner Circle navigation groups preserve every allowed feature once without adding access',()=>{
 const code=src.slice(src.indexOf('const CIRCLE_NAV_GROUPS='),src.indexOf('function renderFeatureAccess('));
 const {circleNavGroups,sectionLabel}=new Function(code+';return {circleNavGroups,sectionLabel}')();
 const allowed=[['stats_all','Members'],['manage_faction','Overview'],['objectives','Today'],['future','Future']];
 const groups=circleNavGroups(allowed);
 assert.deepEqual(groups.map(([name])=>name),['Faction','Operations','Personal','Other']);
 assert.deepEqual(groups.flatMap(([,items])=>items),allowed);
 assert.equal(sectionLabel('manage_faction','Overview',true),'Management');
 assert.equal(sectionLabel('manage_faction','Overview',false),'Overview');
 assert.deepEqual(circleNavGroups([]),[]);
});
test('Inner Circle table styling follows named metrics rather than column position',()=>{
 const css=src.slice(src.indexOf('circleSkin.textContent='),src.indexOf('const featureDefs='));
 assert.match(css,/\.fs-circle-workspace/);
 assert.match(css,/data-metric=rankedWins/);
 assert.match(css,/data-unknown=true/);
 assert.doesNotMatch(css,/nth-child\([2457]\)/);
});

test('Grouped section navigation preserves permission-filtered routes and active group',()=>{
 const code=src.slice(src.indexOf('const CIRCLE_NAV_GROUPS='),src.indexOf('function syncCircleSectionNav('));
 const {circleNavGroups,circleGroupFor}=new Function(code+';return {circleNavGroups,circleGroupFor}')();
 const groups=circleNavGroups([['manage_faction','Overview'],['stats_all','Members'],['objectives','Today']]);
 assert.deepEqual(groups.map(([label])=>label),['Faction','Operations','Personal']);
 assert.equal(circleGroupFor(groups,'objectives'),'Personal');assert.equal(circleGroupFor(groups,'circle_oc'),null);
 assert.deepEqual(circleNavGroups([]),[]);
 assert.match(src,/if\(featureTabs.classList.contains\('fs-grouped-nav'\)\)syncCircleSectionNav\(k\)/);
 assert.match(src,/group\.hidden=!current/);
 assert.match(src,/featureTabs\.replaceChildren\(\)/);
 assert.doesNotMatch(src,/mobileCircleNav|fs-circle-mobile-nav/);
});
test('Mobile tables stay in local scroll regions while screenshot reports remain compact',()=>{
 assert.match(src,/mobileTableWrap\(host,'Faction member activity table'\)/);
 assert.match(src,/mobileTableWrap\(rows,'Ranked war member contribution table'\)/);
 assert.match(src,/mobileTableWrap\(history,'Recorded member contribution history'\)/);
 assert.match(src,/fs-roster-table fs-report-table/);
 assert.match(src,/\.fs-circle-nav-group\[hidden\]\{display:none!important\}/);
});

test('Inner Circle roster searches are separate and cleared with private feature access',()=>{
 const code=src.slice(src.indexOf('const circleRosterQueries='),src.indexOf('const fmt='));
 const {queries,reset}=new Function(code+';return {queries:circleRosterQueries,reset:resetCircleRosterQueries}')();
 queries.details='Alice';queries.activity='42';
 assert.equal(queries.details,'Alice');assert.equal(queries.activity,'42');
 reset();assert.deepEqual(queries,{details:'',activity:''});
 const clear=src.slice(src.indexOf('function clearFeatureAccess('),src.indexOf('function allowedFeature('));
 assert.match(clear,/resetCircleRosterQueries\(\)/);
 assert.match(src,/search\.value=circleRosterQueries\.activity/);
 assert.match(src,/circleRosterQueries\.activity=search\.value/);
 assert.match(src,/if\(circle\)search\.value=circleRosterQueries\.details/);
 assert.match(src,/circleRosterQueries\.details=search\.value/);
});
test('Inner Circle filters and retry controls keep permission and navigation guards',()=>{
 assert.match(src,/CSV \(shown members\)/);
 assert.match(src,/totals cover the whole faction/);
 assert.match(src,/mode='Everyone';sort='name';reverse=false;save\(\);draw\(\)/);
 assert.match(src,/filter\.value='all';sort\.value='total';reversed=false;rememberView\(\)/);
 assert.match(src,/fsWorkspaceError\(output,.*\(\)=>\{if\(fresh\(\)\)void selectFeature\(k,true\)\},title\)/);assert.match(src,/if\(retry\)\{const b=button\('Retry this section',card,retry/);
});

test('Compact member stats separate valid snapshot values from captured log gains',()=>{
 const evidence=src.slice(src.indexOf('function statEvidence('),src.indexOf('function observedStatChanges('));
 const helper=src.slice(src.indexOf('function profileStatModel('),src.indexOf('function compactProfileStats('));
 const model=new Function(evidence+helper+';return profileStatModel')();
 const now=200000000;
 const fresh=model({total:100,strength:0,defense:100,at:now},{total:0,gains:{strength:0}},now);
 assert.equal(fresh.total,100);assert.equal(fresh.gain,0);assert.equal(fresh.evidence.key,'fresh');
 assert.deepEqual(fresh.rows[0],{label:'STR',current:0,gain:0});
 assert.equal(fresh.rows[1].gain,null);
 const missing=model({total:100,at:now+1},{total:5,gains:{speed:5}},now);
 assert.equal(missing.total,null);assert.equal(missing.gain,5);assert.equal(missing.rows[2].gain,5);
 assert.equal(missing.rows[0].current,null);
 const stale=model({total:100,at:now-2*86400000},null,now);
 assert.equal(stale.evidence.key,'stale');assert.equal(stale.total,100);assert.equal(stale.gain,null);
});
test('Compact layout uses the shared profile renderer only for Inner Circle and keeps original permissions',()=>{
 const code=src.slice(src.indexOf('function renderProfileSections('),src.indexOf('function syncProfile('));
 assert.match(code,/compact=innerCircleMember\(me\)/);
 // The candidate passes session-local presentation preferences; production retains the original call.
 assert.match(code,/if\(compact\)compactProfileStats\(output,data,daysRange(?:,prefs)?\)/);
 if(code.includes('compactProfileStats(output,data,daysRange,prefs)')){
  assert.match(code,/prefs=views\?fsUiMemberPrefs\(player\):null/);
  assert.match(code,/views=workspace&&compact\?fsIntelViews\(/);
 }
 assert.match(code,/sections.has\('stats'\)&&\(own\?perm.includes\('personal'\):perm.includes\('stats_all'\)\)/);
 assert.match(code,/sections.has\('activity'\)&&perm.includes\('activity_all'\)/);
 assert.match(code,/sections.has\('cases'\)&&perm.includes\('case_management'\)/);
 assert.match(code,/summary.open=!compact/);
 assert.match(code,/Daily contribution history/);
});

test('Roster comparison sorts verified evidence and keeps missing readings last in either direction',()=>{
 const code=src.slice(src.indexOf('const CIRCLE_COMPARE_COLUMNS='),src.indexOf('let rosterActivityView=false;'));
 const {circleRosterMetric,compareCircleRoster}=new Function(code+';return {circleRosterMetric,compareCircleRoster}')();
 const members=[{id:1,name:'A',stats:{total:0},gymGains:{total:0}},{id:2,name:'B',stats:{total:100},gymGains:{total:4}},{id:3,name:'C',stats:{total:900}},{id:4,name:'D',stats:{total:50},gymGains:{total:10}}];
 const evidence=new Map([[1,{key:'fresh'}],[2,{key:'fresh'}],[3,{key:'unknown'}],[4,{key:'stale'}]]);
 const sorted=(key,rev)=>members.slice().sort((a,b)=>compareCircleRoster(a,b,key,rev,evidence)).map(m=>m.id);
 assert.deepEqual(sorted('total',false),[2,4,1,3]);
 assert.deepEqual(sorted('total',true),[1,4,2,3]);
 assert.deepEqual(sorted('gymGain',false),[4,2,1,3]);
 assert.deepEqual(sorted('gymGain',true),[1,2,4,3]);
 assert.equal(circleRosterMetric(members[2],'total',evidence.get(3)),null);
 assert.equal(circleRosterMetric(members[0],'gymGain',evidence.get(1)),0);
 assert.equal(circleRosterMetric({gymGains:{total:-1}},'gymGain'),null);
});
test('Inner Circle comparison shares filters, links and authorised roster navigation',()=>{
 assert.match(src,/if\(circle&&rosterLayout==='comparison'\)/);
 assert.match(src,/mobileTableWrap\(rows,'Faction battle stats and gym gain comparison'\)/);
 assert.match(src,/circleMemberButton\(line,m.id,'stats_all',fresh,'Intel'\)/);
 assert.match(src,/if\(circle\)return compareCircleRoster\(a,b,metric,reversed,evidence\)/);
 assert.match(src,/layout:rosterLayout/);
 assert.match(src,/Missing values sort last/);
});

test('Growth review separates missing evidence, eligible zero results, exclusions and approved absence',()=>{
 const code=src.slice(src.indexOf('function growthReviewModel('),src.indexOf('function renderCircleDevelopment('));
 const {growthReviewModel,growthReviewMatches,compareGrowthReview}=new Function(code+';return {growthReviewModel,growthReviewMatches,compareGrowthReview}')();
 const members=[
  {id:1,name:'A',attention:[{}],rolling:{met:0,eligible:7,coverage:100}},
  {id:2,name:'B',rolling:{met:0,eligible:7,coverage:40}},
  {id:3,name:'C',absent:true,rolling:{eligible:0}},
  {id:4,name:'D',rolling:{met:7,eligible:7,coverage:100},consistency:{known:7,current:0},growth:{captured:0}},
  {id:5,name:'E',rolling:{eligible:0,unknown:0,unverified:0}}
 ];
 const models=new Map(members.map(m=>[m.id,growthReviewModel(m)]));
 assert.deepEqual(members.map(m=>models.get(m.id).status),['attention','gaps','absence','clear','excluded']);
 assert.equal(models.get(1).compliance,0);assert.equal(models.get(2).compliance,null);
 assert.equal(models.get(4).growth,0);assert.equal(models.get(4).streak,0);
 assert.equal(growthReviewMatches(members[1],models.get(2),'attention'),false);
 assert.equal(growthReviewMatches(members[4],models.get(5),'gaps'),false);
 assert.equal(growthReviewMatches(members[4],models.get(5),'excluded'),true);
 const sorted=(key,reverse)=>members.slice().sort((a,b)=>compareGrowthReview(a,b,key,reverse,models)).map(m=>m.id);
 assert.deepEqual(sorted('attention',false),[1,2,4,5,3]);
 assert.deepEqual(sorted('compliance',false),[4,1,2,3,5]);
 assert.deepEqual(sorted('compliance',true),[1,4,2,3,5]);
});
test('Growth comparison and review cards use the same guarded data and filters',()=>{
 assert.match(src,/if\(circleReviewLayout==='table'\)/);
 assert.match(src,/mobileTableWrap\(results,'Member development comparison'\)/);
 assert.match(src,/growthReviewMatches\(m,models.get\(m.id\),mode\)/);
 assert.match(src,/compareGrowthReview\(a,b,sort.value,circleReviewReverse,models\)/);
 assert.match(src,/circleMemberButton\(name,m.id,'circle_development',fresh,'Intel'\)/);
 assert.match(src,/circleReviewQuery='';featureEpoch\+\+/);
});

test('Resource values retain separate funding and price coverage without adding unknown-source use',()=>{
 const code=src.slice(src.indexOf('function resourceValuation('),src.indexOf('function resourceSpikes('));
 const {resourceValuation,resourceMemberRows,resourceRowMatches,resourceCompareRows}=new Function(code+';return {resourceValuation,resourceMemberRows,resourceRowMatches,resourceCompareRows}')();
 const items=[{key:'a',faction:2,personal:3,unknown:4},{key:'b',faction:5,personal:1,unknown:2}];
 const v=resourceValuation(items,{a:10});
 assert.equal(v.faction,20);assert.equal(v.personal,30);assert.equal(v.factionPriced,2);assert.equal(v.personalPriced,3);
 assert.equal(v.factionUnits,7);assert.equal(v.personalUnits,4);assert.equal(v.unpriced,6);assert.equal(v.unknown,6);
 const unknown=resourceValuation([{key:'a',faction:0,personal:0,unknown:4}],{a:10});
 assert.equal(unknown.faction,null);assert.equal(unknown.personal,null);
 const rows=resourceMemberRows([{id:1,name:'A',items},{id:2,name:'B',items:[]},{id:3,name:'C',items:[{key:'a',faction:1,personal:0,unknown:0}]}],{a:10});
 assert.deepEqual(rows.filter(r=>resourceRowMatches(r,'unpriced')).map(r=>r.member.id),[1]);
 assert.deepEqual(rows.filter(r=>resourceRowMatches(r,'unknown')).map(r=>r.member.id),[1]);
 assert.deepEqual(rows.filter(r=>resourceRowMatches(r,'no-records')).map(r=>r.member.id),[2]);
 assert.deepEqual(rows.slice().sort((a,b)=>resourceCompareRows(a,b,'faction')).map(r=>r.member.id),[1,3,2]);
 assert.deepEqual(rows.slice().sort((a,b)=>resourceCompareRows(a,b,'faction',true)).map(r=>r.member.id),[3,1,2]);
});
test('Resource comparison uses shared valuation, local filtering and permission-checked member links',()=>{
 assert.match(src,/resourceMemberRows\(members,prices\).filter/);
 assert.match(src,/mobileTableWrap\(result,'Member expenditure and contribution comparison'\)/);
 assert.match(src,/circleMemberButton\(name,m.id,'circle_resources',fresh,'Intel'\)/);
 assert.match(src,/totals cover current faction/);
 assert.match(src,/v\[key\+'Priced'\]/);
});

test('OC readiness rejects stale and future snapshots, expiry, empty or unknown positions and missing items',()=>{
 const code=src.slice(src.indexOf('function ocSnapshotFresh('),src.indexOf('function renderOCIntel('));
 const {ocSnapshotFresh,ocReadiness}=new Function(code+';return {ocSnapshotFresh,ocReadiness}')();
 const now=10000,data={fresh:true,activeAt:9900},crime={status:'planning',ready:9800,expires:11000,slots:[{occupied:true,item:1,available:true}]};
 assert.equal(ocReadiness(crime,data,now).ready,true);
 assert.equal(ocReadiness({...crime,expires:now},data,now).state,'expired');
 assert.equal(ocReadiness({...crime,ready:now+1},data,now).state,'waiting');
 assert.equal(ocReadiness({...crime,slots:[]},data,now).ready,false);
 assert.equal(ocReadiness({...crime,slots:[{occupied:false}]},data,now).state,'open');
 assert.equal(ocReadiness({...crime,slots:[{occupied:null}]},data,now).blocked,true);
 assert.equal(ocReadiness({...crime,slots:[{occupied:true,item:1,available:false}]},data,now).state,'missing');
 assert.equal(ocReadiness({...crime,slots:[{occupied:true,item:1}]},data,now).state,'unknown');
 assert.equal(ocReadiness(crime,{fresh:true,activeAt:now-1801},now).state,'stale');
 assert.equal(ocSnapshotFresh({fresh:true,activeAt:now+1},now),false);
 assert.equal(ocReadiness(crime,{fresh:false,activeAt:now},now).ready,false);
});
test('OC history uses recorded outcomes and never ranks missing or empty samples as zero percent',()=>{
 const code=src.slice(src.indexOf('function ocSnapshotFresh('),src.indexOf('function renderOCIntel('));
 const {ocSuccessRate,ocHistoryCompare}=new Function(code+';return {ocSuccessRate,ocHistoryCompare}')();
 assert.equal(ocSuccessRate({completed:0,success:0}),null);
 assert.equal(ocSuccessRate({completed:2,success:3}),null);
 assert.equal(ocSuccessRate({completed:2,success:0}),0);
 assert.equal(ocSuccessRate({completed:4,success:3}),.75);
 const rows=[{name:'A',completed:0,success:0},{name:'B',completed:2,success:0},{name:'C',completed:4,success:3}];
 assert.deepEqual(rows.slice().sort((a,b)=>ocHistoryCompare(a,b,'rate')).map(r=>r.name),['C','B','A']);
 assert.deepEqual(rows.slice().sort((a,b)=>ocHistoryCompare(a,b,'rate',true)).map(r=>r.name),['B','C','A']);
 assert.match(src,/mobileTableWrap\(body,'Historical member role outcomes'\)/);
 assert.match(src,/\['lastCPR','Past CPR'\]/);
});

test('Strategic ranked metrics keep absent outcomes, zero wins and net wins distinct',()=>{
 const code=src.slice(src.indexOf('function strategicWarMetrics('),src.indexOf('function renderStrategicWar('));
 const {strategicWarMetrics,strategicWarMatches,strategicWarCompare}=new Function(code+';return {strategicWarMetrics,strategicWarMatches,strategicWarCompare}')();
 const rows=[{player:1,name:'A',wins:0,conceded:2,outgoing:4,knownEnergy:0,unknownEnergy:2},{player:2,name:'B',wins:3,conceded:1,outgoing:4,knownEnergy:100,unknownEnergy:0},{player:3,name:'C'}];
 const a=strategicWarMetrics(rows[0]),b=strategicWarMetrics(rows[1]),c=strategicWarMetrics(rows[2]);
 assert.equal(a.winShare,0);assert.equal(a.net,-2);assert.equal(a.knownEnergy,0);assert.equal(b.winShare,.75);assert.equal(c.winShare,null);assert.equal(c.net,null);
 assert.equal(strategicWarMetrics({wins:2,outgoing:1}).winShare,null);
 assert.equal(strategicWarMetrics({wins:0,outgoing:0}).winShare,null);
 assert.equal(strategicWarMatches(a,'energy-gap'),true);assert.equal(strategicWarMatches(b,'energy-gap'),false);
 assert.equal(strategicWarMatches(a,'net-negative'),true);assert.equal(strategicWarMatches(c,'net-negative'),false);
 assert.deepEqual(rows.slice().sort((a,b)=>strategicWarCompare(a,b,'winShare')).map(r=>r.player),[2,1,3]);
 assert.deepEqual(rows.slice().sort((a,b)=>strategicWarCompare(a,b,'winShare',true)).map(r=>r.player),[1,2,3]);
});
test('Strategic war tables preserve archive caveats, guarded navigation and historical comparison',()=>{
 assert.match(src,/mobileTableWrap\(area,'Ranked opposition history'\)/);
 assert.match(src,/circleMemberButton\(name,m.player,'reports',live,'Intel'\)/);
 assert.match(src,/Energy covers archived ranked encounters only/);
 assert.match(src,/multiple wars against the same faction may be combined/);
 assert.match(src,/A negative net win count is not proof of poor performance/);
});

test('Explicit cache invalidation detaches pending reads and writes invalidate both sides',async()=>{
 const code=src.slice(src.indexOf('function clearPageCache('),src.indexOf('async function v3Request('));
 const calls=[],pending=[];let purges=0;
 const session={token:'a',expires:Date.now()+60000},identity={id:42},verified={id:42,permissions:['personal']};
 const run=new Function('v3Request','clearTimeout','session','identity','verified','accessSignature','fsDashboardLocalClear','URLSearchParams',`const featureCache=new Map(),featurePending=new Map(),inFlightReads=new Map(),dashboardReads=new Map();let featureCacheRevision=0,featurePrefetchTimer=null; `+code+';return {v3,clearPageCache,revision:()=>featureCacheRevision,reads:dashboardReads,inFlight:inFlightReads}')(
 (route,method,auth)=>{calls.push([route,method,auth]);return new Promise(resolve=>pending.push(resolve))},()=>{},session,identity,verified,v=>JSON.stringify([v.id,v.permissions]),()=>{purges++},URLSearchParams);
 const first=run.v3('competition-home','GET','a'),joined=run.v3('competition-home','GET','a');
 assert.equal(calls.length,1);
 const write=run.v3('test','POST','a');assert.equal(run.revision(),1);assert.equal(run.inFlight.size,0);
 const during=run.v3('competition-home','GET','a');assert.equal(calls.length,3);
 pending[0]({old:true});assert.deepEqual(await first,{old:true});assert.deepEqual(await joined,{old:true});
 assert.equal(run.reads.size,0);assert.equal(run.inFlight.size,1,'old completion cannot detach newer read');
 pending[1]({ok:true});await write;assert.equal(run.revision(),2);assert.equal(run.inFlight.size,0);
 pending[2]({during:true});await during;assert.equal(run.reads.size,0,'read started during a write cannot repopulate cache');
 const fresh=run.v3('competition-home','GET','a');assert.equal(calls.length,4);pending[3]({fresh:true});await fresh;
 assert.deepEqual(await run.v3('competition-home','GET','a'),{fresh:true});assert.equal(calls.length,4);
 run.clearPageCache();assert.equal(run.revision(),3);assert.equal(run.reads.size,0);assert.equal(purges,3);
 const after=run.v3('competition-home','GET','a');assert.equal(calls.length,5);pending[4]({after:true});await after;
 verified.permissions=[];const changed=run.v3('competition-home','GET','a');assert.equal(calls.length,6);pending[5]({changed:true});await changed;
 assert.match(src,/inFlightReads.clear\(\);clearTimeout\(featurePrefetchTimer\)/);
});
test('OC readiness expiry changes the local signature without requesting data',()=>{
 const code=src.slice(src.indexOf('function ocSnapshotFresh('),src.indexOf('function renderOCIntel('));
 const sig=new Function(code+';return ocReadinessSignature')();
 const data={fresh:true,activeAt:1000,crimes:[{status:'planning',ready:1200,expires:1300,slots:[{occupied:true}]}]};
 assert.equal(sig(data,1100),sig(data,1199));
 assert.equal(sig(data,1200),JSON.stringify([true,'ready']));
 assert.equal(sig(data,1300),JSON.stringify([true,'expired']));
 assert.equal(sig(data,2801),JSON.stringify([false,'stale']));
 assert.match(src,/if\(ocReadinessView&&!ocReadinessView.tick\(\)\)ocReadinessView=null/);
});
test('Navigation ignores detached period controls and checks full access signatures',()=>{
 const code=src.slice(src.indexOf('function periodButtons('),src.indexOf('const caseStates='));
 const controls=[];const changes=[];const row={isConnected:true,dataset:{}};
 const run=new Function('make','button',code+';return periodButtons')(()=>row,(label,parent,click)=>{const b={click,setAttribute:()=>{}};controls.push(b);return b});
 run({},[[1,'Today'],[7,'7d']],1,v=>changes.push(v));controls[0].click();controls[1].click();row.isConnected=false;controls[1].click();assert.deepEqual(changes,[7]);
 assert.match(src,/const changed=accessSignature\(me\)!==accessSignature\(verified\)/);
 assert.match(src,/if\(activeFeature!==current\)return;/);
 assert.match(src,/if\(fresh\(\)\)void selectFeature\(k,true\)/);
});

test('Dashboard hierarchy keeps coverage and evidence explicit without extra navigation requests',()=>{
 assert.match(src,/const readingGroups=\[\['fresh','Fresh',fresh.length/);
 assert.match(src,/bar.setAttribute\('aria-label',rosterAvailable/);
 assert.match(src,/c.dataset.evidence=Number.isFinite\(m.actual\)\?'captured':'unknown'/);
 assert.match(src,/n.c.dataset.evidence='captured'/);
 assert.match(src,/detail.open=false;detail.hidden=!memberPref\('timeline'\)/);
 assert.match(src,/shown.slice\(0,limit\)/);
 assert.match(src,/limit\+=30;draw\(\)/);
 assert.match(src,/output.insertBefore\(tomorrow,itemsHost\)/);
});

test('Comparison presets expose all existing columns and keep member identity visible',()=>{
 const code=src.slice(src.indexOf('const CIRCLE_COMPARE_COLUMNS='),src.indexOf('let rosterActivityView=false;'));
 const {circleCompareColumns,all}=new Function(code+';return {circleCompareColumns,all:CIRCLE_COMPARE_COLUMNS}')();
 assert.deepEqual(circleCompareColumns('overview').map(([k])=>k),['name','total','gymGain','at']);
 assert.deepEqual(circleCompareColumns('attributes').map(([k])=>k),['name','total','strength','defense','speed','dexterity']);
 assert.deepEqual(circleCompareColumns('all'),all);assert.deepEqual(circleCompareColumns('unexpected'),circleCompareColumns('overview'));
 assert.match(src,/visibleColumns=compareView==='live'&&canReadRosterResources/);
 assert.match(src,/\.\.\.circleCompareColumns\(compareView\)/);
 assert.match(src,/visibleColumns.slice\(1\)/);
 assert.match(src,/layout:rosterLayout,compareView/);
});

test('Operations visuals keep readiness, source and selection evidence separate',()=>{
 assert.match(src,/card.dataset.state=v.state/);
 assert.match(src,/v.occupied,'#38bdf8'\],\[v.open,'#fbbf24'\],\[v.unknown,'#526176'/);
 assert.match(src,/modeButtons\)b.setAttribute\('aria-pressed',String\(key===mode.value\)\)/);
 assert.match(src,/chip.dataset.source=key/);
 assert.match(src,/No archive evidence is not a confirmed zero/);
 assert.match(src,/b.dataset.reviewMode===circleReviewMode/);
});

test('Final visual layer keeps loading, reports and sharing controls explicit',()=>{
 assert.match(src,/loadingState\(output,'Loading verified faction data',true\)/);
 assert.match(src,/card.setAttribute\('role','status'\)/);
 assert.match(src,/grid.setAttribute\('aria-hidden','true'\)/);
 if(src.includes('function fsUiQuickRoutes(){')){if(src.includes('function fsUiPrimaryDestinations(')){assert.match(src,/fsUiQuickRoutes\(\)\.filter\(key=>!primaryKeys\.has\(key\)\)/);assert.match(src,/for\(const key of routes\)/);}else assert.match(src,/for\(const key of fsUiQuickRoutes\(\)\)/);assert.match(src,/button\(labels\[key\]\|\|fsUiLabels\[key\],grid/);}else if(src.includes('function fsUiOptions(){'))assert.match(src,/addNavigationIcon\(b,key,fsUiLabels\[key\]\)/);else assert.match(src,/addNavigationIcon\(b,k,name\)/);
 assert.match(src,/sharingSection.hidden=resourceSharing.hidden/);
 assert.match(src,/card.classList.toggle\('fs-report-compact'\)/);
 assert.match(src,/membersBox.hidden=!names.checked/);
 assert.match(src,/prefers-reduced-motion:reduce/);
});

test('Retired messaging is inaccessible while operational notifications remain',()=>{
 assert.match(src,/if\(k==='inbox'\)return false/);
 assert.doesNotMatch(src,/renderInbox|drawCommunications|inboxNotice|priority-inbox/);
 const gate=src.slice(src.indexOf('function fsNotificationsAllowed('),src.indexOf('function fsPaintNotificationBell('));
 const allowed=(identity,verified,session)=>new Function('identity','verified','session',gate+';return fsNotificationsAllowed()')(identity,verified,session);
 const id={id:42,member:true},v={id:42,permissions:['inbox']},session={token:'a',expires:Date.now()+60000};
 assert.equal(allowed(id,v,session),true);
 assert.equal(allowed({...id,member:false},v,session),false);
 assert.equal(allowed(id,{...v,id:43},session),false);
 assert.equal(allowed(id,{...v,permissions:[]},session),false);
 assert.equal(allowed(id,v,{...session,expires:0}),false);
 assert.equal(allowed(id,v,null),false);
 const centre=src.slice(src.indexOf('async function fsOpenNotifications('),src.indexOf('function fsUiOpenOverlay('));
 assert.match(centre,/if\(!fsNotificationsAllowed\(\)\)return/);
 assert.match(centre,/fsUiOverlay===overlay&&overlay.isConnected&&fsUiValid\(\)&&fsNotificationsAllowed\(\)&&session.token===auth&&connectionEpoch===epoch&&identity.id===player/);
 assert.match(centre,/await v3\('inbox','GET',auth\);if\(!live\(\)\)return/);
 assert.match(centre,/if\(!live\(\)\|\|busy\)return;busy=true;const status=/);
 assert.match(centre,/await v3\('inbox','PUT',auth,\{id:m.id\}\);if\(live\(\)\)/);
 for(const action of ['briefing','development','orders'])assert.ok(src.includes("flags.push('"+action+"')"));
 assert.match(src,/function drawRoutines\(/);
});

test('Daily adoption report is disclosed and independent of optional sharing',()=>{
 assert.match(src,/daily leadership-only Discord adoption report/);
 assert.match(src,/acknowledged:true,adoptionNotice:true,gymLogConsent:/);
 assert.match(src,/refreshAdoptionNotice\(\)/);
});
