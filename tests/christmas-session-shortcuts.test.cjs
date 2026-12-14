'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(require.resolve('../FactionStaxx.user.js'),'utf8');
const block=src.split('// BEGIN CHRISTMAS SESSION ANALYTICS')[1].split('// END CHRISTMAS SESSION ANALYTICS')[0];
const f=new Function(block+'return {fsCtRecentMaps,fsCtHistoryPage}')();
const now=Date.parse('2026-12-22T12:00:00Z');
const row=(id,map,at)=>({id,map,at,minutes:30,presents:0,chests:0,bucks:0,coupons:0,value:null,cost:null});
test('recent maps are bounded, case-insensitive, newest-first and exclude future records',()=>{
 const names=['North','South','East','West','Central','Other'];
 const rows=names.map((name,i)=>row('map-'+i,name,now-i*1000));
 rows.push(row('duplicate','north',now-500),row('future','Future',now+1000),row('invalid','',now));
 assert.deepEqual(f.fsCtRecentMaps(rows,now),names.slice(0,5));
 assert.deepEqual(f.fsCtRecentMaps([],now),[]);
});
test('history pagination clamps invalid or stale page requests without losing rows',()=>{
 const rows=Array.from({length:29},(_,i)=>i);
 assert.deepEqual(f.fsCtHistoryPage(rows,1),{page:1,pages:3,total:29,rows:rows.slice(12,24)});
 assert.deepEqual(f.fsCtHistoryPage(rows,9).rows,rows.slice(24));
 assert.equal(f.fsCtHistoryPage(rows,-1).page,0);
 assert.deepEqual(f.fsCtHistoryPage([],9),{page:0,pages:1,total:0,rows:[]});
});
test('overview and journal expose manual shortcuts, with full totals independent of page',()=>{
 assert.ok(src.includes("dispatchEvent(new Event('fs:ct-open-session'))"));
 assert.ok(src.includes("parent.addEventListener('fs:ct-open-session',openEditor)"));
 assert.ok(src.includes('for(const r of page.rows)'));
 assert.ok(src.includes('fsCtValuationReview(s.rows,historyFilter.value)'));
 assert.ok(src.includes('fsCtHistoryPage(review.rows,historyPage)'));
 assert.ok(src.includes("for(const n of [15,30,45,60,90,120])"));
 assert.doesNotThrow(()=>new Function(src));
});
