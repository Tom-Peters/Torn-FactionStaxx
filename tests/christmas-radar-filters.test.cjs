'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const src=require('./support/readable-bundle.cjs').readReadableBundle();
const a=src.indexOf('// BEGIN CHRISTMAS RADAR FILTERS'),b=src.indexOf('// END CHRISTMAS RADAR FILTERS');
assert.ok(a>=0&&b>a);
const {prefs,group,filter,summary}=new Function(src.slice(a,b)+'\nreturn {prefs:fsCtRadarPrefs,group:fsCtRadarGroup,filter:fsCtRadarFilter,summary:fsCtRadarSummary};')();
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
 assert.match(ui,/fsChristmasRadarAllowed\(fresh\(\),!!native.map,e\.isTrusted\)/);
 assert.match(ui,/for\(const row of filtered\.rows\)row\.node\.setAttribute/);
 assert.match(ui,/if\(prefs\.notice&&filtered\.priorityCount\)/);
 assert.match(ui,/new MutationObserver\(changes=>\{if\(changes\.some\(change=>!otherPlayerMotion\(change\)\)\)clear\('Map changed\. Scan again\.',true\);/);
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

test('radar summary groups loot types and counts repeated screen regions without changing input',()=>{
 const rows=[row('Gold chest','Left'),row('Gold chest','Right'),row('Silver chest','Centre'),row('Gold chest','Left'),row('Gold key','Right')];
 const before=JSON.stringify(rows),groups=summary(rows,{});
 assert.deepEqual(groups.map(g=>[g.key,g.count]),[['chests',4],['keys',1]]);
 assert.deepEqual(groups[0].kinds.map(k=>[k.kind,k.count]),[['Gold chest',3],['Silver chest',1]]);
 assert.deepEqual(groups[0].kinds[0].regions.map(r=>[r.label,r.count]),[['Left',2],['Right',1]]);
 assert.equal(JSON.stringify(rows),before);
});
test('priority category comes first, with counts only for enabled matching groups',()=>{
 const rows=[row('Gold chest'),row('NPC'),row('Gold key'),row('Possible Santa'),row('Gift / other item'),row('Unrecognised')];
 const groups=summary(rows,{groups:{npc:false,gifts:false},priority:'keys'});
 assert.deepEqual(groups.map(g=>[g.key,g.priority,g.count]),[['keys',true,1],['chests',false,1],['santa',false,1]]);
 assert.deepEqual(summary([],{priority:'keys'}),[]);
 assert.deepEqual(summary(rows,{groups:{gifts:false,chests:false,keys:false,santa:false,npc:false}}),[]);
});
test('unknown chest and key types retain uncertainty and screen arrows are preserved',()=>{
 const groups=summary([{kind:'Unknown chest',region:{label:'Upper right',arrow:'NE'}},{kind:'Unknown key',region:{label:'Lower left',arrow:'SW'}}],{});
 assert.equal(groups[0].kinds[0].kind,'Unknown chest');
 assert.deepEqual(groups[0].kinds[0].regions,[{label:'Upper right',arrow:'NE',count:1}]);
 assert.equal(groups[1].kinds[0].kind,'Unknown key');
 assert.deepEqual(groups[1].kinds[0].regions,[{label:'Lower left',arrow:'SW',count:1}]);
});
test('radar presents filtered snapshot counts and textual priority without new game observation',()=>{
 const ui=src.slice(src.indexOf('function renderChristmasVisibleRadar('),src.indexOf('// BEGIN CHRISTMAS MANUAL WORD GAMES'));
 assert.match(ui,/fsCtRadarSummary\(filtered.rows,prefs\)/);
 assert.match(ui,/String\(group.count\)\+\(group.priority\?' \| Priority':''\)/);
 assert.match(ui,/region.arrow\+' '\+region.label/);
 assert.match(ui,/Screen regions only. Player-relative direction, map coordinates and tile distance are not verified/);
 assert.doesNotMatch(src.slice(src.indexOf('function fsCtRadarSummary('),b),/\b(?:document|window|fetch|localStorage|setTimeout)\b/);
});

const screenSummary=new Function(src.slice(a,b)+'return fsCtRadarScreenSummary')();
test('screen summary counts only enabled recognised markers in the nine existing regions',()=>{
 const rows=[row('Gold chest','Upper left'),row('Gold chest','Upper left'),row('Gold key','Centre'),row('NPC','Right'),row('Unknown chest','Invalid')];
 const original=JSON.stringify(rows),d=screenSummary(rows,{groups:{npc:false},priority:'keys'});
 assert.equal(d.cells.length,9);
 assert.deepEqual(d.cells[0],{label:'Upper left',count:2,priorityCount:0});
 assert.deepEqual(d.cells[4],{label:'Centre',count:1,priorityCount:1});
 assert.equal(d.cells[5].count,0);
 assert.deepEqual(d.categories.map(c=>[c.key,c.count]),[['keys',1],['gifts',0],['chests',2],['santa',0]]);
 assert.equal(JSON.stringify(rows),original);
});
test('empty regions and enabled category zero counts are scoped to the snapshot',()=>{
 const d=screenSummary([],{groups:{keys:false},priority:'keys'});
 assert.equal(d.cells.length,9);assert.ok(d.cells.every(c=>c.count===0&&c.priorityCount===0));
 assert.equal(d.categories.length,4);assert.ok(d.categories.every(c=>c.count===0&&!c.priority));
});
test('radar outlines and legend share category palette and use existing filtered snapshot only',()=>{
 const ui=src.slice(src.indexOf('function renderChristmasVisibleRadar('),src.indexOf('// BEGIN CHRISTMAS MANUAL WORD GAMES'));
 assert.ok(ui.includes('Object.entries(fsCtRadarPalette).map'));
 assert.ok(ui.includes("row.node.setAttribute('data-fs-ct-radar-mark',fsCtRadarGroup(row.kind))"));
 assert.ok(ui.includes('fsCtRadarScreenSummary(filtered.rows,prefs)'));
 assert.ok(ui.includes('grid-template-columns:repeat(3,minmax(0,1fr))'));
 assert.ok(ui.includes('Counts in nine screen regions, not a map'));
 assert.ok(ui.includes('Current screen snapshot (0 = no matching recognised markers)'));
});

test('radar polish is scoped to the companion and preserves marker palette and visibility',()=>{
 const block=src.split('// BEGIN CHRISTMAS RADAR UI POLISH')[1].split('// END CHRISTMAS RADAR UI POLISH')[0];
 const css=block.slice(block.indexOf('`')+1,block.lastIndexOf('`'));
 for(const line of css.split('\n').filter(x=>x.startsWith('#')))assert.ok(line.startsWith('#factionstaxx-root .fs-christmas-radar'));
 assert.doesNotMatch(css,/[{;]\s*(?:display|visibility|pointer-events|position|z-index|animation|background|color|opacity)\s*:/);
 assert.ok(css.includes('.fs-ct-radar-actions>button{min-height:44px!important'));
 assert.ok(css.includes('.fs-ct-radar-screen>div{min-width:0;min-height:44px'));
 assert.ok(css.includes('.fs-ct-radar-settings>label>input[type=checkbox]'));
 assert.ok(css.includes(':focus-visible'));
 assert.doesNotMatch(block,/\b(?:fetch|v3|setInterval|setTimeout|localStorage|dispatchEvent)\s*\(/);
});
test('radar results label precedes screen grid and presentation hooks do not change scan gating',()=>{
 const ui=src.slice(src.indexOf('function renderChristmasVisibleRadar('),src.indexOf('// BEGIN CHRISTMAS MANUAL WORD GAMES'));
 for(const [variable,name] of [['actions','actions'],['output','results'],['settings','settings'],['legend','legend'],['screenGrid','screen']])assert.ok(ui.includes(variable+".classList.add('fs-ct-radar-"+name+"')"));
 assert.ok(ui.indexOf("make('small','Current screen snapshot")<ui.indexOf("const screenGrid=make("));
 assert.ok(ui.includes('output.hidden=settingsOnly'));
 assert.ok(ui.includes('if(settingsOnly){settings.open=true;return clear;}'));
 assert.ok(ui.includes('if(!e.isTrusted)return;'));
 assert.ok(ui.includes("new MutationObserver(changes=>{if(changes.some(change=>!otherPlayerMotion(change)))clear('Map changed. Scan again.',true);"));
});
