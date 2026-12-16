'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const src=require('./support/readable-bundle.cjs').readReadableBundle();
const section=src.split('// BEGIN CHRISTMAS COORDINATE CATALOGUE')[1].split('// END CHRISTMAS COORDINATE CATALOGUE')[0];
const {parse,model,merge}=new Function(section+'\nreturn {parse:fsCtCatalogueParse,model:fsCtCatalogue,merge:fsCtCatalogueMerge};')();
const year=2026,now=Date.UTC(2026,11,23),row={map:'Town',name:'Checkpoint',category:'game',x:1,y:-2,axis:'down',source:'Manual source',observed:'2026-12-20',status:'verified'},data=locations=>({version:1,year,locations});
test('catalogue strips verification claims and keeps attributed observations',()=>{
 const r=model(data([row]),year,now).locations[0];
 assert.equal(r.status,'imported-unverified');assert.equal(r.source,row.source);assert.equal(r.observed,row.observed);
 assert.equal(r.y,-2);
});
test('catalogue rejects invalid dates, year, fields, duplicates and bounds',()=>{
 for(const change of [{observed:'2026-12-32'},{observed:'2026-12-24'},{observed:'2025-12-20'},{source:''},{axis:'unknown'},{x:1.2},{x:1000000},{category:'bad'}])assert.equal(model(data([{...row,...change}]),year,now),null);
 assert.equal(model(data([row,{...row,name:'checkpoint'}]),year,now),null);
 assert.equal(model(data([row]),year+1,now),null);
 assert.equal(parse('x'.repeat(150001),year,now),null);
 assert.equal(model(data(Array.from({length:201},(_,i)=>({...row,name:'N'+i}))),year,now),null);
});
test('merge preserves existing references and identifies duplicate/conflicting imports',()=>{
 const before=model(data([row]),year,now),p=merge(before,data([{...row,x:2},{...row,name:'Other'}]),year,now);
 assert.equal(p.added.length,1);assert.equal(p.conflicts.length,1);assert.equal(p.merged.locations.find(r=>r.name==='Checkpoint').x,1);
 assert.equal(merge(before,data([row]),year,now).same.length,1);
});
test('UI requires preview and current account, and does not auto fetch or promote coordinates',()=>{
 assert.ok(section.includes('pending.text!==input.value'));assert.ok(section.includes('JSON.stringify(before)!==pending.before'));
 assert.ok(section.includes('fsSeasonalOwnerCurrent(active,member,year)'));assert.ok(src.includes('function fsSeasonalOwnerCurrent(check,member,year){return check()&&verified?.id===member&&fsSeasonalContext().event.year===year;}'));assert.ok(section.includes('All unverified'));
 assert.doesNotMatch(section,/\b(?:fetch|v3|fsReadTornUrl|setInterval|MutationObserver|dispatchEvent)\s*\(/);
 assert.ok(src.includes("coordinateCatalogue:base+'coordinate-catalogue-v1:'+suffix"));
 assert.ok(src.includes('result.coordinateCatalogue=catalogue'));
});

