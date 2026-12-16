'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const src=require('./support/readable-bundle.cjs').readReadableBundle();
const section=name=>src.split('// BEGIN '+name)[1].split('// END '+name)[0];
const {plans,order}=new Function(section('CHRISTMAS MANUAL COORDINATE GUIDE')+section('CHRISTMAS SAVED MAP ROUTES')+'\nreturn {plans:fsCtRoutePlans,order:fsCtRouteOrder};')();
const year=2026,entry={map:'Town',axis:'down',targets:'A | 3, 0\nB | 0, 2\nC | 4, 0'};
test('saved plans are bounded, season scoped and always manual',()=>{
 const p=plans({year,maps:[{...entry,map:' Town ',source:'verified'}]},year);
 assert.equal(p.maps[0].map,'Town');assert.equal(p.maps[0].source,'manual');
 assert.equal(plans({year,maps:[entry]},year+1),null);
 assert.equal(plans({year,maps:[entry,{...entry,map:'town'}]},year),null);
 assert.equal(plans({year,maps:Array.from({length:21},(_,i)=>({...entry,map:'M'+i}))},year),null);
 assert.equal(plans({year,maps:[{...entry,targets:'A | 1, 1\nB | 1, 1'}]},year),null);
 assert.equal(plans({year,maps:[{...entry,axis:'unknown'}]},year),null);
});
test('nearest-next geometric sequence uses each point once and sums legs',()=>{
 const p=plans({year,maps:[entry]},year).maps[0],r=order(p,{x:0,y:0},'down',true);
 assert.deepEqual(r.steps.map(x=>x.label),['B','A','C']);assert.equal(r.total,8);
 assert.deepEqual(r.steps.map(x=>x.gridDistance),[2,5,1]);
 assert.equal(order(p,{x:0,y:0},'up',true),null);assert.equal(order(p,{x:0,y:0},'down',false),null);
 assert.equal(order(p,null,'down',true),null);
});
test('planner is explicitly manual, account scoped and backed up without live reads',()=>{
 const ui=section('CHRISTMAS SAVED MAP ROUTES');
 assert.ok(ui.includes('not an optimal route'));
 assert.ok(ui.includes('Current coordinates (not saved)'));
 assert.ok(ui.includes('fsSeasonalOwnerCurrent(active,member,year)'));assert.ok(src.includes('function fsSeasonalOwnerCurrent(check,member,year){return check()&&verified?.id===member&&fsSeasonalContext().event.year===year;}'));
 assert.ok(ui.includes('map-routes-v1:'));
 assert.doesNotMatch(ui,/\b(?:fetch|v3|fsReadTornUrl|querySelector|setInterval|MutationObserver|dispatchEvent)\s*\(/);
 assert.ok(src.includes('renderChristmasSavedRoutes(locations,active,member,year)'));
 assert.ok(src.includes("mapRoutes:base+'map-routes-v1:'+suffix"));
 assert.ok(src.includes("const plans=fsCtRoutePlans(raw,year);if(!plans)return null;result.mapRoutes=plans;"));
});

