'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(require.resolve('../FactionStaxx.user.js'),'utf8');
const extract=name=>src.split('// BEGIN '+name)[1].split('// END '+name)[0];
const m=new Function(['CHRISTMAS MANUAL COORDINATE GUIDE','CHRISTMAS SAVED MAP ROUTES','CHRISTMAS COORDINATE CATALOGUE'].map(extract).join('\n')+'\nreturn {cat:fsCtCatalogue,merge:fsCtCatalogueMerge,status:fsCtCatalogueReviewStatus,add:fsCtCatalogueAddRoute,allowed:fsCtCatalogueReviewAllowed};')();
const year=2026,now=Date.UTC(year,11,24),row={map:'Town',name:'Gate',category:'landmark',x:1,y:2,axis:'down',source:'Guide',observed:'2026-12-19',review:{decision:'checked',day:'2026-12-23',source:'verified'}},data={version:1,year,locations:[row]};
const checked=m.cat(data,year,now,true).locations[0];
test('external imports cannot promote review claims; local review is self-reported',()=>{
 assert.equal(m.cat(data,year,now).locations[0].review,undefined);
 assert.equal(checked.review.source,'personal');assert.equal(checked.status,'imported-unverified');
 for(const day of ['2026-12-18','2026-12-25','2026-12-32'])assert.equal(m.cat({...data,locations:[{...row,review:{decision:'checked',day}}]},year,now,true),null);
 assert.equal(m.merge(m.cat(data,year,now,true),data,year,now).same.length,1);
});
test('personal review freshness and event gates',()=>{
 assert.equal(m.status(checked,now),'checked');assert.equal(m.status(checked,Date.UTC(year,11,30)),'outdated');
 assert.equal(m.status({...checked,review:{...checked.review,decision:'mismatch'}},now),'mismatch');
 assert.equal(m.status(row,now),'checked');
 const event={year,confirmed:true,startMs:Date.UTC(year,11,19),endMs:Date.UTC(year+1,0,1)};
 assert.equal(m.allowed(event,year,now),true);assert.equal(m.allowed({...event,confirmed:false},year,now),false);
 assert.equal(m.allowed(event,year,event.endMs),false);assert.equal(m.allowed(event,year+1,now),false);
});
test('manual route transfer preserves progress and rejects conflicts and stale reviews',()=>{
 const routes={year,maps:[{map:'Town',axis:'down',targets:'Old | 4, 5',completed:['4,5']}]},next=m.add(routes,checked,year,now);
 assert.deepEqual(next.maps[0].completed,['4,5']);assert.match(next.maps[0].targets,/Gate \| 1, 2/);
 assert.equal(m.add(next,checked,year,now),null);assert.equal(m.add(routes,{...checked,x:4,y:5},year,now),null);
 assert.equal(m.add(routes,{...checked,axis:'up'},year,now),null);assert.equal(m.add(routes,checked,year,Date.UTC(year,11,30)),null);
 assert.equal(m.add(routes,m.cat(data,year,now).locations[0],year,now),null);
});
test('UI distinguishes conflicts, checks current event and does not automate transfers',()=>{
 const ui=extract('CHRISTMAS COORDINATE CATALOGUE');
 assert.ok(ui.includes('Existing reference kept:'));assert.ok(ui.includes('Have you personally checked'));
 assert.ok(ui.includes('!e.isTrusted||!canReview()'));assert.ok(ui.includes('JSON.stringify(readRoutes())!==JSON.stringify(routes)'));
 assert.doesNotMatch(ui,/\b(?:fetch|v3|fsReadTornUrl|setInterval|MutationObserver|dispatchEvent)\s*\(/);
 assert.ok(src.includes('fsCtCatalogue(raw,year,now,true)'));
});
