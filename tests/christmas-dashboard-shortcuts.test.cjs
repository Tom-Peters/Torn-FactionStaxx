'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(require.resolve('../FactionStaxx.user.js'),'utf8');
const section=src.split('// BEGIN CHRISTMAS DASHBOARD SHORTCUTS')[1].split('// END CHRISTMAS DASHBOARD SHORTCUTS')[0];
const shortcuts=new Function(section+'\nreturn fsCtDashboardShortcuts;')();
const m={done:3,globes:{owned:5,total:17}};
test('dashboard presents existing personal destinations without enabling helpers or leader access',()=>{
 const rows=shortcuts({phase:'active',event:{confirmed:true}},m);
 assert.equal(rows.length,6);assert.equal(rows[0].detail,'3/8 rewards recorded');
 assert.deepEqual(rows.map(x=>x.view),['rewards','tools','tools','tools','collection','goals']);
 assert.deepEqual(rows.filter(x=>x.target).map(x=>x.target),['locations','games','radar']);
 assert.ok(rows.find(x=>x.id==='radar').detail.includes('manual scans'));
});
test('unconfirmed and inactive event does not imply active reward availability',()=>{
 for(const context of [{phase:'active',event:{confirmed:false}},{phase:'preparation',event:{confirmed:true}},{phase:'review',event:{confirmed:true}}])assert.equal(shortcuts(context,m)[0].detail,'Reward journal and history');
});
test('shortcuts mount existing sections with guarded targets and no new network or gameplay',()=>{
 assert.ok(section.includes('if(fresh())open(item.view,item.target)'));
 assert.doesNotMatch(section,/\b(?:fetch|v3|fsReadTornUrl|setInterval|setTimeout|localStorage|dispatchEvent)\s*\(/);
 for(const key of ['locations','games','radar'])assert.ok(src.includes("dataset.ctToolDestination='"+key+"'"));
 const shell=src.slice(src.indexOf('function renderSeasonalPreparation('),src.indexOf('// END CHRISTMAS WORKSPACE'));
 assert.ok(shell.includes('if(target&&selected===view&&current())'));
 assert.ok(shell.includes('renderChristmasReadiness(section,active);renderChristmasVisibleRadar(section,active,true);renderChristmasManualAssistant(section,active)'));
 assert.ok(shell.includes('Advent, challenges, achievements & prizes'));
 assert.ok(shell.indexOf('renderChristmasDashboardShortcuts(section')<shell.indexOf('renderChristmasDailyGuide(section'));
 assert.ok(shell.indexOf('renderChristmasDailyGuide(section')<shell.indexOf('renderChristmasAdvent(extras'));
});
