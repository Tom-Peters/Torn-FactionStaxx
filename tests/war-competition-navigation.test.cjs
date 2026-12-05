'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const warView=src.slice(src.indexOf('function renderWarCompetitionWorkspace('),src.indexOf('function warWorkspaceSections('));
const warNav=src.slice(src.indexOf('function warWorkspaceSections('),src.indexOf('let warResourceAttempt='));
const manager=src.slice(src.indexOf('function renderCompetitions('),src.indexOf('function featureRoute('));
test('war competition metric whitelist excludes gym and other ordinary challenges',()=>{
 const helper=src.match(/function fsWarCompetitionMetric\(metric\)\{[^\n]+\}/)?.[0];
 assert.ok(helper);
 const isWar=new Function(helper+';return fsWarCompetitionMetric')();
 for(const metric of ['ranked_war','ranked_war_respect','ranked_war_energy'])assert.equal(isWar(metric),true,metric);
 for(const metric of ['gym_energy','seasonal','other',undefined,null])assert.equal(isWar(metric),false,String(metric));
});
test('war competition tab is visible only during ranked war for permitted leadership',()=>{
 assert.match(warNav,/mode==='war'&&allowedFeature\('competitions'\)&&verified\.groups\?\.some\(g=>g==='leadership'\|\|g==='inner_circle'\)/);
 assert.match(warNav,/if\(active&&warCompetitions\)sections\.push/);
 assert.match(warNav,/warCompetitionAccess\?\[\['warCompetitions','warCompetitions','War competitions'\]\]:\[\]/);
 assert.match(warNav,/memberWar=!readinessAllowed&&!commandAllowed&&!warCompetitionAccess/);
 assert.match(warNav,/renderWarCompetitionWorkspace\(content\)/);
 assert.match(warView,/featureEpoch===epoch/);
 assert.match(warView,/session\.expires>Date\.now\(\)/);
 assert.match(warView,/accessSignature\(me\)!==accessSignature\(verified\)/);
 assert.match(warView,/renderCompetitions\(host,data,me,auth,fresh,\{warOnly:true,onSaved:/);
});
test('war manager cannot show gym competitions, gym scoring or gym delivery',()=>{
 assert.match(manager,/warOnly\?data\.competitions\.filter\(c=>fsWarCompetitionMetric\(c\.metric\)\):data\.competitions/);
 assert.match(manager,/warOnly\?'war-competition-tab':'competition-tab'/);
 assert.match(manager,/const queue=competitions\.filter/);
 assert.match(manager,/const finished=competitions\.filter/);
 assert.match(manager,/const pending=\(Array\.isArray\(data\.outstandingPrizes\)/);
 assert.match(manager,/warOnly\?\[\]:\[\['gym_energy'/);
 assert.match(manager,/warOnly\?\[\['standard','Verified ranked-war activity'\]/);
 assert.match(manager,/if\(warOnly&&!fsWarCompetitionMetric\(metric\.value\)\)throw Error/);
 assert.match(manager,/if\(warOnly&&\(\(body\.type==='create'&&!fsWarCompetitionMetric\(body\.metric\)\)/);
 assert.match(manager,/if\(warOnly\)\{\s*make\('h3','Ranked-war Discord bot'/);
 assert.match(manager,/if\(warOnly\)\{\s*make\('h3','Completed war competitions'/);
});
test('saving in war mode reloads only scoped manager and normal competitions retain original route',()=>{
 assert.match(manager,/if\(warOnly\)options\.onSaved\?\.\(\);else void selectFeature\('competitions',true\)/);
 assert.match(src,/if\(k==='competitions'\)\{renderCompetitions\(output,data,me,auth,fresh\);return\}/);
 assert.match(src,/competitions:'competitions'/);
 assert.doesNotThrow(()=>new Function(src));
});
