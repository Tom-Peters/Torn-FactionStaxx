'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(require.resolve('../FactionStaxx.user.js'),'utf8');
const extract=name=>src.split('// BEGIN '+name)[1].split('// END '+name)[0];
const {plans,order,keep,dir,progress}=new Function(['CHRISTMAS MANUAL COORDINATE GUIDE','CHRISTMAS SAVED MAP ROUTES','CHRISTMAS LOCATION DIRECTORY'].map(extract).join('\n')+'\nreturn {plans:fsCtRoutePlans,order:fsCtRouteOrder,keep:fsCtRouteKeepProgress,dir:fsCtLocationDirectory,progress:fsCtRouteProgressView};')();
const year=2026,entry={map:'Town',axis:'down',targets:'A | 3, 0\nB | 0, 2\nC | 4, 0'};
test('old saved plans gain empty completion lists; invalid or orphaned progress is rejected',()=>{
 assert.deepEqual(plans({year,maps:[entry]},year).maps[0].completed,[]);
 for(const completed of [['99,99'],['0,2','0,2'],null,'0,2'])assert.equal(plans({year,maps:[{...entry,completed}]},year),null);
});
test('completed checkpoints are excluded from manual routes, including all-complete case',()=>{
 const p=plans({year,maps:[{...entry,completed:['0,2']}]},year).maps[0];
 const r=order(p,{x:0,y:0},'down',true);
 assert.deepEqual(r.steps.map(x=>x.label),['A','C']);assert.equal(r.total,4);
 assert.deepEqual(order({...p,completed:['0,2','3,0','4,0']},{x:0,y:0},'down',true),{steps:[],total:0});
 assert.equal(order({...p,completed:['99,99']},{x:0,y:0},'down',true),null);
});
test('only unchanged named points retain progress when a route is edited',()=>{
 const p=plans({year,maps:[{...entry,completed:['0,2']}]},year).maps[0];
 assert.deepEqual(keep(p,entry),['0,2']);
 assert.deepEqual(keep(p,{...entry,axis:'up'}),[]);
 assert.deepEqual(keep(p,{...entry,map:'Another'}),[]);
 assert.deepEqual(keep(p,{...entry,targets:'A | 3, 0\nChanged | 0, 2'}),[]);
 assert.deepEqual(keep(p,{...entry,targets:'A | 3, 0\nB | 0, 3'}),[]);
});
test('directory filters names and categories without treating references as verified',()=>{
 const rows=[['Hangman',82,25],['Present Pick',60,24],['Gingerbread Men',68,28]];
 assert.equal(dir(rows,'hang')[0].name,'Hangman');
 assert.equal(dir(rows,'60, 24')[0].name,'Present Pick');
 assert.deepEqual(dir(rows,'','other').map(x=>x.name),['Gingerbread Men']);
 assert.ok(dir(rows).every(x=>x.status==='historical'));
});
test('UI scopes manual progress, invalidates results, and uses the existing backup model',()=>{
 const ui=extract('CHRISTMAS SAVED MAP ROUTES');
 assert.ok(ui.includes('!e.isTrusted||!current()'));assert.ok(ui.includes('JSON.stringify(stored)!==JSON.stringify(p)'));
 assert.ok(ui.includes('completed checkpoints excluded'));assert.ok(ui.includes('Unsaved or changed plan'));
 assert.ok(src.includes('result.mapRoutes=plans'));assert.ok(src.includes('0 verified for 2026'));
 assert.doesNotMatch(ui,/\b(?:fetch|v3|fsReadTornUrl|setInterval|MutationObserver|dispatchEvent)\s*\(/);
});

test('checkpoint progress filters preserve totals and put remaining points first',()=>{
 const p=plans({year,maps:[{...entry,completed:['0,2']}]},year).maps[0];
 const before=JSON.stringify(p),all=progress(p);
 assert.deepEqual([all.total,all.done,all.remaining],[3,1,2]);
 assert.deepEqual(all.rows.map(x=>[x.label,x.done]),[['A',false],['C',false],['B',true]]);
 assert.deepEqual(progress(p,'remaining').rows.map(x=>x.label),['A','C']);
 assert.deepEqual(progress(p,'completed').rows.map(x=>x.label),['B']);
 assert.deepEqual(progress(p,'invalid'),all);
 assert.equal(JSON.stringify(p),before);
});
test('all-complete routes and invalid completion data are handled explicitly',()=>{
 const p=plans({year,maps:[{...entry,completed:['0,2','3,0','4,0']}]},year).maps[0];
 assert.deepEqual(progress(p,'remaining'),{total:3,done:3,remaining:0,rows:[]});
 assert.equal(progress({...p,completed:['99,99']}),null);
 assert.equal(progress({...p,completed:['0,2','0,2']}),null);
 assert.equal(progress(null),null);
});
test('checkpoint list filters only presentation and saved map labels show remaining count',()=>{
 const ui=extract('CHRISTMAS SAVED MAP ROUTES');
 assert.ok(ui.includes("['remaining','Remaining checkpoints']"));
 assert.ok(ui.includes('fsCtRouteProgressView(p,progressFilter.value)'));
 assert.ok(ui.includes("progressFilter.onchange=()=>{if(current())paintProgress(read());}"));
 assert.ok(ui.includes("v.remaining+' remaining'"));
 assert.ok(ui.includes('JSON.stringify(stored)!==JSON.stringify(p)'));
 assert.ok(ui.includes('fsCtRouteOrder(stored||plan,fsCtCoordinate(from.value),axis.value,confirm.checked)'));
 assert.ok(src.indexOf('renderChristmasSavedRoutes(locations,active,member,year)')<src.indexOf('renderChristmasLocationDirectory(locations,active)'));
});
