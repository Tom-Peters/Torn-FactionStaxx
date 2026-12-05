'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const nav=src.slice(src.indexOf('function renderWarWorkspace(mode)'),src.indexOf('let warResourceAttempt='));
const warView=src.slice(src.indexOf('function renderWarCompetitionWorkspace('),src.indexOf('function warWorkspaceSections('));
const helper=src.slice(src.indexOf('function fsWarCompetitionCreateIssue('),src.indexOf('function renderCompetitions('));
const createIssue=new Function(helper+';return fsWarCompetitionCreateIssue')();
const ready={launch:{ranked:true,lifecycle:true,scoring:true},rankedMatch:{phase:'war',warId:54055,opponentId:123,startAt:1800000000000},rankedMatchIssue:null};
test('leadership war mode exposes eight useful buttons in a four by two layout',()=>{
 for(const title of ['War comps','Targets','Attendance','Matchups'])assert.ok(nav.includes("'"+title+"'"));
 assert.match(nav,/pinned\.length===8/);
 assert.match(nav,/grid-template-columns','repeat\(4,minmax\(0,1fr\)\)','important'/);
 assert.match(nav,/main\.dataset\.leadWar='true'/);
 assert.match(nav,/control\.style\.setProperty\('min-height','46px','important'\)/);
 assert.match(nav,/view\[0\]==='factionTargets'&&buttons\.has\('skulls:factionTargets'\)/);
});
test('full row only appears with war competition permission and working view routes',()=>{
 assert.match(nav,/warCompetitionAccess=mode==='war'&&allowedFeature\('competitions'\)/);
 assert.match(nav,/\['skulls','factionTargets','Targets'\]/);
 assert.match(nav,/\['command','attendance','Attendance'\]/);
 assert.match(nav,/\['enemy','matchups','Matchups'\]/);
 assert.match(nav,/if\(memberWar\)main\.dataset\.memberWar='true'/);
});
test('competition readiness distinguishes disabled feature, stale data and phase mismatch',()=>{
 assert.equal(createIssue(ready,54055),null);
 assert.match(createIssue({...ready,launch:{...ready.launch,ranked:false}},54055),/disabled/);
 assert.match(createIssue({...ready,rankedMatch:null,rankedMatchIssue:'war-phase-stale'},54055),/ten minutes/);
 assert.match(createIssue({...ready,rankedMatch:null,rankedMatchIssue:'war-details-incomplete'},54055),/opponent ID/);
 assert.match(createIssue({...ready,rankedMatch:{...ready.rankedMatch,phase:'preparation'}},54055),/not yet active/);
 assert.match(createIssue(ready,9),/differs from the war displayed/);
 assert.match(createIssue({...ready,launch:{...ready.launch,scoring:false}},54055),/scoring/);
});
test('war-only create rechecks server verification without routing into normal competition tab',()=>{
 const manager=src.slice(src.indexOf('function renderCompetitions('),src.indexOf('function featureRoute('));
 assert.match(manager,/fsWarCompetitionCreateIssue\(data,verified\?\.war\?\.warId\)/);
 assert.match(manager,/button\('Recheck war verification',out,\(\)=>options\.onReload\?\.\(\)/);
 assert.match(warView,/renderCompetitions\(host,data,me,auth,fresh,\{warOnly:true,onSaved:\(\)=>void load\(\),onReload:\(\)=>void load\(\)\}\)/);
 assert.doesNotThrow(()=>new Function(src));
});
