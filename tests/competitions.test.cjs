'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const src=require('./support/readable-bundle.cjs').readReadableBundle();
const code=src.slice(src.indexOf('function competitionMoney('),src.indexOf('function renderCompetitions('));
const {competitionCreateBody,competitionDuration}=new Function(code+';return {competitionCreateBody,competitionDuration}')();
test('competition creation uses UTC and validates supported durations and prizes',()=>{
 const now=Date.parse('2026-11-30T12:00:00Z');
 const input={id:'a'.repeat(32),title:' Weekly ',date:'2026-12-01',time:'10:30',duration:'7',customDays:'7',mode:'handicap',prizes:'50000000\n30000000\n20000000'};
 assert.deepEqual(competitionCreateBody(input,now),{type:'create',id:input.id,title:'Weekly',metric:'gym_energy',mode:'handicap',startAt:Date.parse('2026-12-01T10:30:00Z'),durationMs:7*86400000,prizes:[50000000,30000000,20000000]});
 for(const patch of [{date:'2026-12-32'},{duration:'custom',customDays:'91'},{prizes:'-1'},{prizes:'1.5'},{mode:'bad'}])assert.throws(()=>competitionCreateBody({...input,...patch},now));
 assert.equal(competitionDuration(86400000+7200000),'1d 2h');
});
test('competition UI is server gated, permission checked and never uses cached standings',()=>{
 const a=src.slice(src.indexOf('function allowedFeature(k)'),src.indexOf('function openCircleMember('));
 const allowed=(verified,session)=>new Function('verified','session','innerCircleMember',a+";return allowedFeature('competitions')")(verified,session,()=>false);
 const session={token:'test',expires:Date.now()+60000};
 assert.equal(allowed({competitionsEnabled:true,permissions:['personal','leaderboard']},session),true);
 assert.equal(allowed({permissions:['personal','leaderboard']},session),false);
 assert.equal(allowed({competitionsEnabled:true,permissions:['personal']},session),false);
 assert.match(src,/const canManage=data\.manage===true/);
 assert.match(src,/type:'mark_paid'/);
 assert.match(src,/competitions:'competitions'/);
 const cache=src.match(/function cacheableFeature\(k\)\{[^\n]+/)[0];
 assert.doesNotMatch(cache,/'competitions'/);
 assert.doesNotThrow(()=>new Function(src));
});

test('competition review is manager-only and uses revision-checked audited actions',()=>{
 assert.match(src,/if\(canManage\)\{\s*const unranked=/);
 assert.match(src,/current.reviewAvailable&&current.cutoffRosterVerified/);
 assert.match(src,/expectedRevision:current.revision,reason:why/);
 assert.match(src,/Cancel competition without prizes/);
});

test('competition privacy disclosure distinguishes withdrawal, erasure and unpaid prizes',()=>{
 assert.match(src,/You cannot re-enter that competition/);
 assert.match(src,/Unpaid prizes remain recorded until paid/);
 assert.match(src,/unknown or copied messages may remain/);
});

test('withdrawal reaches the authenticated endpoint and Discord recovery confirms operator intent',()=>{
 assert.match(src,/type:'withdraw_gym'/);
 assert.match(src,/type:'resolve_delivery'/);
 assert.match(src,/expectedUpdatedAt:issue.updatedAt/);
 assert.match(src,/confirmed this message was not posted/);
});

test('gym withdrawal survives reloads and is cleared only after a confirmed server request',()=>{
 const storage=new Map(),localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
 const helpers=src.slice(src.indexOf('const gymWithdrawalPending='),src.indexOf('const activityConsentFor='));
 const {gymWithdrawalPending,setGymWithdrawalPending}=new Function('localStorage',helpers+';return {gymWithdrawalPending,setGymWithdrawalPending}')(localStorage);
 assert.equal(gymWithdrawalPending(1),false);
 setGymWithdrawalPending(1,true);assert.equal(gymWithdrawalPending(1),true);assert.equal(gymWithdrawalPending(2),false);
 const reloaded=new Function('localStorage',helpers+';return gymWithdrawalPending')(localStorage);
 assert.equal(reloaded(1),true);
 setGymWithdrawalPending(1,false);assert.equal(reloaded(1),false);
 assert.match(src,/if\(gymWithdrawalPending\(memberId\)\|\|\(force/);
 assert.match(src,/if\(result\?\.saved===true\)setGymWithdrawalPending\(id,false\)/);
 assert.match(src,/if\(!gymConsentFor\(memberId\)\)setGymWithdrawalPending\(memberId,false\)/);
 assert.match(src,/if\(!enabled&&gymWithdrawalPending\(id\)\)/);
 assert.match(src,/Retry withdrawal/);
});
test('competition flag changes invalidate the access view even if roles are unchanged',()=>{
 const helper=src.match(/function accessSignature\(a\)\{[^\n]+\}/)[0];
 const signature=new Function(helper+';return accessSignature')();
 const access={id:1,groups:['member'],permissions:['personal','leaderboard']};
 assert.notEqual(signature(access),signature({...access,competitionsEnabled:true}));
 assert.equal(signature(access),signature({...access,permissions:[...access.permissions].reverse()}));
 assert.match(src,/const sameAccess=previous&&accessSignature\(previous\)===accessSignature\(d\)/);
 assert.match(src,/Competition scores and ranks may appear on faction leaderboards and Discord/);
});

test('manager preflight uses the authenticated draft endpoint and discards stale previews',()=>{
 assert.match(src,/Check readiness/);
 assert.match(src,/v3\('competitions','PUT',auth,\{\.\.\.payload,type:'preview'\}\)/);
 assert.match(src,/revision!==previewRevision/);
 assert.match(src,/control\.addEventListener\('input',invalidatePreview\)/);
 assert.match(src,/r\.baselineReadyCount/);
 assert.match(src,/r\.prizes\.twoWayFirstTie\.each/);
 assert.match(src,/not current consent or guaranteed eligibility/);
 assert.match(src,/const timingChoices=\[\['now-24h'/);
  assert.match(src,/\['now-war-end'/);
  assert.match(src,/\['scheduled','Custom schedule'/);
  assert.match(src,/const create=button\('Review & confirm competition'/);
 assert.doesNotThrow(()=>new Function(src));
});

test('completion reports are manager-only, read-only and guarded against stale views',()=>{
 assert.match(src,/function completionCard\(parent,competition\)\{\s*if\(!canManage\)return/);
 assert.match(src,/v3\('competitions','PUT',auth,\{type:'completion_report',id:competition.id\}\)/);
 assert.match(src,/if\(!fresh\(\)\|\|!host.isConnected\)return/);
 assert.match(src,/No payment obligations exist until the server finalizes/);
 assert.match(src,/No prize allocations until all remaining scores/);
 assert.match(src,/if\(canManage&&current.awaitingResults\)completionCard\(out,current\)/);
 assert.match(src,/completionCard\(d,c\)/);
 assert.doesNotThrow(()=>new Function(src));
});

test('leadership launch status distinguishes configured destination from verified connectivity',()=>{
 assert.match(src,/function drawDelivery\(out\)\{\s*if\(!canManage\)return/);
 assert.match(src,/const launch=data.launch/);
 assert.match(src,/Separate Discord destination/);
 assert.match(src,/adoption report webhook is never used as a fallback/);
 assert.match(src,/Configuration status only/);
 assert.doesNotThrow(()=>new Function(src));
});

test('practice mode defaults to no prizes, validates cash and labels history',()=>{
 assert.match(src,/\['practice','Practice - no cash prizes'\]/);
 assert.match(src,/prizes:kind.value==='practice'\?'':\(prizeType.value==='items'\?'':prizes.value\)/);
 assert.match(src,/Practice results remain in history but are excluded from career totals/);
 assert.match(src,/Practice competitions require a title of up to 89 characters and no cash prizes/);
 assert.match(src,/report.practice===true/);
 assert.doesNotThrow(()=>new Function(src));
});

test('competition homepage uses authenticated summary without requiring manager access',()=>{
 assert.match(src,/v3\('competition-home','GET',auth\)/);
 assert.match(src,/if\(k==='circle_home'\)\{(?:renderApiHealth\(output,auth,fresh\);)?renderCircleHome\(output,data,me,auth,fresh\);void renderCompetitionHome\(output,auth,fresh\);return\}/);if(src.includes('function fsUiOptions(){')){assert.match(src,/if\(k==='manage_faction'\)\{(?:renderApiHealth\(output,auth,fresh\);)?renderLeadership\(output,data,auth,fresh\);if\(!fsUiAllowed\('competitions'\)\)void renderCompetitionHome\(output,auth,fresh\);return\}/);assert.match(src,/manage_faction:\['@settings','case_management','circle_summary'\]/);}else assert.match(src,/if\(k==='manage_faction'\)\{(?:renderApiHealth\(output,auth,fresh\);)?renderLeadership\(output,data,auth,fresh\);void renderCompetitionHome\(output,auth,fresh\);return\}/);
 assert.match(src,/renderActivityDashboard\(activity,historyDays,historyYesterday,fresh,gains\);\s*void renderCompetitionHome\(output,auth,fresh\)/);
 assert.match(src,/renderLiveResources\(liveHost,fresh,data.tomorrow\);\}\s*void renderCompetitionHome\(output,auth,fresh\)/);
 assert.match(src,/Inner Circle practice pilot - not open to general enrolment/);
 assert.match(src,/if\(!fresh\(\)\|\|!host.isConnected\|\|!Array.isArray\(data\?\.competitions\)\)return/);
 assert.doesNotThrow(()=>new Function(src));
});

test('provisional competition scores are labelled without changing confirmed results',()=>{
 assert.match(src,/new Set\(standings\?\.provisionalIds\|\|\[\]\)/);assert.match(src,/partial\.has\(row\.id\)/);assert.match(src,/Final prizes require complete evidence/);assert.doesNotThrow(()=>new Function(src));
});

test('dashboard leaderboard uses the protected competition endpoint and labels partial scores',()=>{
 assert.match(src,/function competitionHomeLeaderboard\(/);
 assert.match(src,/standings\.rankings\.slice\(0,5\)/);
 assert.match(src,/partial\.has\(r\.id\)/);
 assert.match(src,/if\(!fresh\(\)\|\|!board\.isConnected\|\|!allowedFeature\('competitions'\)\)return/);
 assert.match(src,/result\?\.competitions\?\.some\(c=>c\.id===current\.id/);
 assert.match(src,/Your position: #/);
 assert.doesNotThrow(()=>new Function(src));
});

test('competition prize display includes exact finishing positions and a live preview',()=>{
 const fn=src.slice(src.indexOf('const fsPracticeMockPrizes='),src.indexOf('function competitionHomeLeaderboard('));
 const make=(tag,text,parent)=>{const n={tag,text,children:[],style:{setProperty(key,value){this[key]=value}},setAttribute(key,value){this[key]=value}};parent?.children.push(n);return n;};
 const render=new Function('make','competitionMoney',fn+';return competitionPrizeBreakdown')(make,n=>'$'+n.toLocaleString('en-GB'));
 const parent={children:[]};render(parent,{prizes:[600000,300000,100000]});
 const str=JSON.stringify(parent);
 for(const label of ['$1,000,000','$600,000','$300,000','$100,000','1st','2nd','3rd'])assert.ok(str.includes(label),label);
 const practice={children:[]};render(practice,{practice:true,prizes:[]});assert.match(JSON.stringify(practice),/Prize pool \(SIMULATED\)/);assert.match(JSON.stringify(practice),/\$10,000,000 mock/);assert.match(JSON.stringify(practice),/No money is reserved, transferred, owed/);
 assert.match(src,/prizes\.addEventListener\('input',syncPrizePreview\)/);
});

test('item prize positions preserve quantities and gaps, with no cash or practice mixing',()=>{
 const helpers=new Function(code+';return {parseCompetitionItemPrizes,competitionCreateBody,competitionItemText}')();
 assert.deepEqual(helpers.parseCompetitionItemPrizes('10 x Xanax\n-\n1 x Drug Pack'),[{name:'Xanax',quantity:10},null,{name:'Drug Pack',quantity:1}]);
 assert.throws(()=>helpers.parseCompetitionItemPrizes('0 x Xanax'));
 const input={id:'a'.repeat(32),title:'Item comp',date:'2026-12-01',time:'10:30',duration:'7',customDays:'7',mode:'standard',prizes:'',itemText:'10 x Xanax'};
 const now=Date.parse('2026-11-30T12:00:00Z');
 assert.deepEqual(helpers.competitionCreateBody(input,now).itemPrizes,[{name:'Xanax',quantity:10}]);
 assert.throws(()=>helpers.competitionCreateBody({...input,practice:true},now));
 assert.throws(()=>helpers.competitionCreateBody({...input,prizes:'100'},now));
 assert.match(src,/data.itemPrizesEnabled===true/);assert.match(src,/type:'mark_item_paid'/);
});

test('ranked and suspended ordinary lanes have independently matched standings',()=>{
 const {openCompetitionLanes,competitionStandingsFor}=new Function(code+';return {openCompetitionLanes,competitionStandingsFor}')();
 const gym={id:'gym',metric:'gym_energy',status:'paused'},war={id:'war',metric:'ranked_war_respect',status:'active'};
 const gymBoard={competitionId:'gym',rankings:[{id:1,score:1000}]},warBoard={competitionId:'war',rankings:[{id:1,score:4}]};
 assert.deepEqual(openCompetitionLanes([gym,war,{id:'next',status:'scheduled'}]),[war,gym]);
 const data={standings:warBoard,standingsByCompetition:{gym:gymBoard,war:warBoard}};
 assert.equal(competitionStandingsFor(data,'gym'),gymBoard);
 assert.equal(competitionStandingsFor(data,'war'),warBoard);
 assert.equal(competitionStandingsFor({standings:warBoard},'gym'),null);
 assert.equal(competitionStandingsFor({standings:warBoard},'war'),warBoard);
 assert.equal(competitionStandingsFor({...data,standingsByCompetition:{gym:warBoard}},'gym'),null);
 assert.equal(competitionStandingsFor({...data,standingsByCompetition:{war:null}},'war'),null);
 assert.match(src,/for\(const current of openLanes\)/);
 assert.doesNotThrow(()=>new Function(src));
});

test('pending verification is separated from live competition cards and visible in history',()=>{
 const {openCompetitionLanes}=new Function(code+';return {openCompetitionLanes}')();
 const closed={id:'war',metric:'ranked_war',status:'paused',awaitingResults:true};
 const gym={id:'gym',metric:'gym_energy',status:'paused'};
 assert.deepEqual(openCompetitionLanes([closed,gym]),[gym,closed]);
 assert.match(src,/const pendingHistory=competitions\.filter\(c=>c.awaitingResults\)/);
 assert.match(src,/openCompetitionLanes\(data.competitions\)\.filter\(c=>!c.awaitingResults\)/);
 assert.ok(src.includes('Scoring complete \\u2014 verification pending'));
 assert.match(src,/View captured scores/);
 assert.doesNotThrow(()=>new Function(src));
});

test('manager completion cards expose a bounded recovery action and evidence coverage',()=>{
 assert.match(src,/button\('Retry verification'/);
 assert.match(src,/type:'retry_verification',id:competition.id/);
 assert.match(src,/if\(!fresh\(\)\|\|!canManage\|\|busy\)return/);
 assert.match(src,/Member action: sync personal gym logs/);
 assert.match(src,/Your current rank/);
 assert.match(src,/Verification pending/);
 assert.match(src,/Verified scores only - positions may change/);
 assert.doesNotThrow(()=>new Function(src));
});

test('per-player competition reminders are restricted to pending gym verification',()=>{
 assert.match(src,/function competitionSyncReminderButton/);
 assert.match(src,/type:'send_sync_reminder',id:competition.id,player:entry.id/);
 assert.match(src,/entry.reason!=='awaiting-logs'/);
 assert.match(src,/competitionSyncReminderButton\(line,competition,entry,row\)/);
 assert.match(src,/competitionSyncReminderButton\(card,current,r,info\)/);
 assert.match(src,/Individual Discord reminders share a 30-minute cooldown/);
 assert.match(src,/Competition verification reminders are automatic/);
 assert.doesNotMatch(src,/type:'competition_reminders'/);
 assert.doesNotThrow(()=>new Function(src));
});

test('ranked war rows retry shared combat evidence rather than DM individual players',()=>{
 assert.match(src,/button\('Retry shared logs',line,\(\)=>void loadReport\(true\)\)/);
 assert.match(src,/Retry the shared faction combat evidence for all players/);
 assert.match(src,/Combat coverage is shared across all players/);
 assert.match(src,/for\(const b of playerRetries\)b.disabled=true/);
 assert.doesNotThrow(()=>new Function(src));
});

test('ranked retry visibility matches actual backend awaiting-ranked-evidence reason',()=>{
 const {fsCanRetryRankedEvidence}=new Function(code+';return {fsCanRetryRankedEvidence}')();
 const c={metric:'ranked_war',awaitingResults:true},r={status:'awaiting-verification'},e={reason:'awaiting-ranked-evidence',verification:{requiredMs:100,verifiedMs:81}};
 assert.equal(fsCanRetryRankedEvidence(c,r,e),true);
 assert.equal(fsCanRetryRankedEvidence({...c,metric:'ranked_war_respect'},r,e),true);
 assert.equal(fsCanRetryRankedEvidence({...c,metric:'ranked_war_energy'},r,e),true);
 assert.equal(fsCanRetryRankedEvidence({...c,metric:'gym_energy'},r,e),false);
 assert.equal(fsCanRetryRankedEvidence(c,r,{reason:'awaiting-logs'}),false);
 assert.equal(fsCanRetryRankedEvidence(c,r,{reason:'unsupported-war-scoring'}),false);
 assert.equal(fsCanRetryRankedEvidence({...c,awaitingResults:false},r,e),false);
 assert.equal(fsCanRetryRankedEvidence(c,{status:'finished'},e),false);
 assert.match(src,/if\(fsCanRetryRankedEvidence\(competition,report,entry\)\)/);
});

test('captured adjusted gym energy remains distinct from the competition score',()=>{
 const {competitionCapturedGymEnergy}=new Function(code+';return {competitionCapturedGymEnergy}')();
 const contest={metric:'gym_energy',mode:'improvement'},valid={id:1,name:'A',energy:125,reason:'baseline-unavailable'};
 const standings={capturedEnergyPending:[valid,{id:2,name:'B',energy:0},{id:3,name:'C',energy:null}]};
 assert.deepEqual(competitionCapturedGymEnergy(contest,standings),[valid]);
 assert.deepEqual(competitionCapturedGymEnergy({...contest,mode:'standard'},standings),[]);
 assert.deepEqual(competitionCapturedGymEnergy({...contest,metric:'ranked_war'},standings),[]);
 assert.match(src,/Recorded training only\. Not an adjusted score or prize ranking\./);
 assert.match(src,/No members have a usable baseline/);
});

test('incompatible competition board collections fail closed without substituting another lane',()=>{
 const {competitionStandingsFor}=new Function(code+';return {competitionStandingsFor}')();
 const valid={competitionId:'gym',rankings:[]};
 for(const fields of [{rankings:'v2'},{rankings:[null]},{capturedPending:{}},{provisionalIds:7},
  {capturedEnergyPending:['v2']},{dailyTop10:{rows:[]}},{unranked:42}]){
  const board={...valid,...fields};
  assert.equal(competitionStandingsFor({standings:valid,standingsByCompetition:{gym:board}},'gym'),null);
 }
 assert.equal(competitionStandingsFor({standings:valid},'gym'),valid);
});
