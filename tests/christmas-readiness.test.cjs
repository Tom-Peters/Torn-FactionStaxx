'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const extract=(name)=>src.slice(src.indexOf('// BEGIN CHRISTMAS '+name),src.indexOf('// END CHRISTMAS '+name));
const readiness=new Function(extract('RADAR FILTERS')+extract('GAME PREFERENCES')+extract('READINESS')+'\nreturn fsCtReadiness;')();
test('readiness distinguishes event dates, war pause and access from actual compatibility',()=>{
 assert.equal(readiness({war:true,confirmed:true,phase:'active',access:true}).mode,'Paused for ranked war');
 assert.equal(readiness({}).mode,'Awaiting confirmed event dates');
 assert.equal(readiness({confirmed:true,phase:'preparation'}).mode,'Outside active event');
 assert.equal(readiness({confirmed:true,phase:'active',access:false}).mode,'Seasonal access unavailable');
 const report=readiness({confirmed:true,phase:'active',access:true,key:true,page:true,foreground:true,local:'available'});
 assert.equal(report.mode,'Event window active');
 const rows=Object.fromEntries(report.rows);
 assert.equal(rows['Map and marker compatibility'],'Live validation required');
 assert.equal(rows['Shared price service'],'Not checked by diagnostics');
 assert.equal(rows['API key'],'Present; permissions not checked');
 assert.equal(rows['Faction earnings scoring'],'Preview only - not connected');
});
test('readiness uses the same preferences without enabling optional helpers',()=>{
 const defaults=readiness({});
 assert.equal(defaults.gameCount,0);assert.equal(defaults.radarCount,5);assert.equal(defaults.notice,false);
 const custom=readiness({game:{word:true,hang:'true'},radar:{groups:{npc:false},priority:'keys',notice:true},local:'unavailable'});
 assert.equal(custom.gameCount,1);assert.equal(custom.radarCount,4);assert.equal(custom.priority,'keys');assert.equal(custom.notice,true);
 assert.equal(Object.fromEntries(custom.rows)['Local preferences'],'Unavailable');
});
test('workspace exposes settings without a scan control; overlay reads current saved settings',()=>{
 const radar=src.slice(src.indexOf('function renderChristmasVisibleRadar('),src.indexOf('// BEGIN CHRISTMAS MANUAL WORD GAMES'));
 assert.match(radar,/if\(settingsOnly\)\{settings.open=true;return clear;\}/);
 assert.match(radar,/prefs=readPrefs\(\);paintSettings\(\);\s*if\(!Object.values\(prefs.groups\)/);
 assert.match(src,/renderChristmasReadiness\(section,active\);renderChristmasVisibleRadar\(section,active,true\);renderChristmasManualAssistant\(section,active\)/);
 assert.doesNotMatch(extract('READINESS'),/\b(?:fetch|v3|fsReadTornUrl|querySelector|setInterval|setItem)\s*\(/);
});
