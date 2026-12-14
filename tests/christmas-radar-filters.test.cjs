'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const a=src.indexOf('// BEGIN CHRISTMAS RADAR FILTERS'),b=src.indexOf('// END CHRISTMAS RADAR FILTERS');
assert.ok(a>=0&&b>a);
const {prefs,group,filter}=new Function(src.slice(a,b)+'\nreturn {prefs:fsCtRadarPrefs,group:fsCtRadarGroup,filter:fsCtRadarFilter};')();
const row=(kind,label='Left')=>({kind,region:{label}});
test('defaults include existing marker groups and notices are opt-in',()=>{
 assert.deepEqual(prefs(null),{groups:{gifts:true,chests:true,keys:true,santa:true,npc:true},priority:'none',notice:false});
 assert.equal(prefs({notice:'true'}).notice,false);
 assert.equal(prefs({priority:'unknown'}).priority,'none');
 assert.equal(prefs({groups:{keys:false},priority:'keys'}).priority,'none');
 assert.equal(prefs({groups:{npc:false},priority:'santa',notice:true}).notice,true);
});
test('known categories are separated without guessing values or tiers',()=>{
 for(const name of ['Combination chest','Gold chest','Silver chest','Bronze chest','Unknown chest'])assert.equal(group(name),'chests');
 for(const name of ['Gold key','Silver key','Bronze key','Unknown key'])assert.equal(group(name),'keys');
 assert.equal(group('Possible Santa'),'santa');assert.equal(group('NPC'),'npc');assert.equal(group('Gift / other item'),'gifts');
 assert.equal(group('Unrecognised'),null);
});
test('filters and priority ordering affect only selected recognised markers',()=>{
 const rows=[row('Gold chest'),row('NPC'),row('Gold key'),row('Possible Santa'),row('Gift / other item')];
 const r=filter(rows,{groups:{npc:false,gifts:false},priority:'keys'});
 assert.deepEqual(r.rows.map(x=>x.kind),['Gold key','Gold chest','Possible Santa']);
 assert.equal(r.hidden,2);assert.equal(r.priorityCount,1);assert.equal(rows.length,5);assert.equal(rows[0].kind,'Gold chest');
 const none=filter(rows,{groups:{gifts:false,chests:false,keys:false,santa:false,npc:false}});
 assert.equal(none.rows.length,0);assert.equal(none.hidden,5);assert.equal(none.priorityCount,0);
});
test('settings and priority notices remain scoped to trusted foreground scans',()=>{
 const ui=src.slice(src.indexOf('function renderChristmasVisibleRadar('),src.indexOf('// BEGIN CHRISTMAS MANUAL WORD GAMES'));
 assert.match(ui,/radar-prefs-v1:'\+member\+':'\+year/);
 assert.match(ui,/if\(!e\.isTrusted\|\|!current\(\)\)/);
 assert.match(ui,/clear\('Filters changed\. Scan again\.'\)/);
 assert.match(ui,/if\(!e\.isTrusted\)return/);
 assert.match(ui,/fsChristmasRadarAllowed\(fresh\(\),fsChristmasDisplayMode\(\)==='event',e\.isTrusted\)/);
 assert.match(ui,/for\(const row of filtered\.rows\)row\.node\.setAttribute/);
 assert.match(ui,/if\(prefs\.notice&&filtered\.priorityCount\)/);
 assert.match(ui,/new MutationObserver\(\(\)=>clear\('Map changed\. Scan again\.'\)\)/);
 assert.doesNotMatch(ui,/\b(?:fetch|v3|setInterval|AudioContext|Notification|GM_xmlhttpRequest|XMLHttpRequest)\s*\(/);
});

test('radar puts explicit scan and clear actions before the results and collapsed filters',()=>{
 const ui=src.slice(src.indexOf('function renderChristmasVisibleRadar('),src.indexOf('// BEGIN CHRISTMAS MANUAL WORD GAMES'));
 assert.ok(ui.indexOf("const actions=settingsOnly?null:make(")<ui.indexOf("const output=make("));
 assert.ok(ui.indexOf("const output=make(")<ui.indexOf("const settings=make("));
 assert.match(ui,/if\(settingsOnly\)\{settings.open=true;return clear;\}/);
 assert.match(ui,/make\('button','Scan visible loot',actions\)/);
 assert.match(ui,/button\('Clear scan',actions,\(\)=>clear\(\)\)/);
});
