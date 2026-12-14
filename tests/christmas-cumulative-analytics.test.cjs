'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const a=src.indexOf('// BEGIN CHRISTMAS SESSION ANALYTICS'),b=src.indexOf('// END CHRISTMAS SESSION ANALYTICS');
assert.ok(a>=0&&b>a);
const cumulative=new Function(src.slice(a,b)+'\nreturn fsCtCumulativeTrend;')();
const session=(i,value,cost)=>({id:'s-'+i,map:'Town',at:Date.UTC(2026,11,15+i),minutes:60,presents:0,chests:0,bucks:0,coupons:0,value,cost});
test('cumulative estimates preserve unknowns, known zero and negative net',()=>{
 const d=cumulative([session(0,null,null),session(1,0,10),session(2,null,null),session(3,100,null),session(4,30,50)]);
 assert.deepEqual(d.map(x=>x.cumulativeValue),[null,0,0,100,130]);
 assert.deepEqual(d.map(x=>x.cumulativeNet),[null,-10,-10,-10,-30]);
 assert.deepEqual(d.map(x=>x.cumulativeValued),[0,1,1,2,3]);
 assert.deepEqual(d.map(x=>x.cumulativeCosted),[0,1,1,1,2]);
 assert.equal(d[4].cumulativeSessions,5);assert.deepEqual(cumulative([]),[]);
});
test('visible window includes earlier selected sessions and deduplicates IDs',()=>{
 const rows=Array.from({length:10},(_,i)=>session(i,10,2)),d=cumulative([...rows,rows[0]],7);
 assert.equal(d.length,7);assert.equal(d[0].cumulativeValue,40);
 assert.equal(d.at(-1).cumulativeValue,100);assert.equal(d.at(-1).cumulativeNet,80);
 assert.equal(d.at(-1).cumulativeSessions,10);
});
test('UI labels cumulative coverage and never calls estimated net realised profit',()=>{
 assert.ok(src.includes('Cumulative estimated loot'));assert.ok(src.includes('Cumulative estimated net'));
 assert.ok(src.includes('Partial coverage'));assert.ok(src.includes('not realised sale profit'));
 assert.ok(src.includes('fsCtCumulativeTrend(fsCtJournalFilter'));
});

const review=new Function(src.slice(a,b)+'\nreturn fsCtValuationReview;')();
test('valuation review separates overlapping gaps and counts known zero as complete',()=>{
 const rows=[session(0,null,null),session(1,0,0),session(2,null,10),session(3,100,null)];
 const before=JSON.stringify(rows),r=review(rows);
 assert.deepEqual(r.counts,{complete:1,missingValue:2,missingCost:2,missingBoth:1,needsReview:3});
 assert.equal(r.total,4);assert.equal(r.minutes,240);assert.equal(r.valuedMinutes,120);assert.equal(r.netMinutes,60);
 assert.equal(JSON.stringify(rows),before);
});
test('review filtering affects history only and preserves all selected coverage totals',()=>{
 const rows=[session(0,null,null),session(1,0,0),session(2,null,10),session(3,100,null)];
 for(const [mode,ids] of [['needs-review',['s-3','s-2','s-0']],['missing-value',['s-2','s-0']],['missing-cost',['s-3','s-0']],['complete',['s-1']]]){
  const r=review(rows,mode);
  assert.deepEqual(r.rows.map(x=>x.id),ids);
  assert.deepEqual(r.counts,review(rows).counts);assert.equal(r.minutes,240);
 }
 assert.deepEqual(review(rows,'invalid'),review(rows));
 assert.equal(review([...rows,rows[0]]).total,4);
 assert.deepEqual(review([]),{total:0,counts:{complete:0,missingValue:0,missingCost:0,missingBoth:0,needsReview:0},minutes:0,valuedMinutes:0,netMinutes:0,rows:[]});
});
test('journal review shortcut and history filter do not change earnings or trend denominators',()=>{
 const ui=src.slice(src.indexOf('function renderSeasonalSessions('),src.indexOf('function renderChristmasChecklist('));
 assert.ok(ui.includes("historyFilter.value='needs-review';historyPage=0;draw();history.open=true"));
 assert.ok(ui.includes('fsCtValuationReview(s.rows,historyFilter.value)'));
 assert.ok(ui.includes('fsCtHistoryPage(review.rows,historyPage)'));
 assert.ok(ui.includes('fsCtSummary(fsCtJournalFilter(raw,period.value,mapFilter.value))'));
 assert.ok(ui.includes('Recorded zero is a known value; blanks remain unknown.'));
 assert.ok(ui.includes("if(review.minutes){const p=make('progress'"));
});
