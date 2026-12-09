'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(require.resolve('../FactionStaxx.user.js'),'utf8');
const extract=name=>src.split('// BEGIN '+name)[1].split('// END '+name)[0];
const f=new Function(extract('CHRISTMAS SESSION ANALYTICS')+extract('CHRISTMAS PERSONAL GOALS')+extract('CHRISTMAS DAILY FACTION CHALLENGES')+'return fsChristmasChallengeCalendar')();
const day=86400000,start=Date.UTC(2026,11,19,10),now=start+day;
const ctx={event:{startMs:start,endMs:start+3*day,confirmed:true},now,phase:'active'};
const reward={day:'2026-12-20',coupons:0,history:{'2026-12-19':{day:'2026-12-19',coupons:5}}};
const row={id:'a',map:'Christmas Town',at:now-1,minutes:30,presents:5,chests:0,bucks:0,coupons:0,value:null,cost:null};
test('confirmed calendar uses UTC dates, archived rewards and deduplicated past sessions',()=>{
 const rows=f(ctx,reward,[row,row,{...row,id:'future',at:now+1}]);
 assert.equal(rows.length,4);assert.equal(rows[0].complete,true);assert.equal(rows[1].progress,5);assert.equal(rows[1].complete,true);assert.equal(rows[2].progress,null);
});
test('provisional dates never award progress and unknown past days stay unrecorded',()=>{
 assert.ok(f({...ctx,event:{...ctx.event,confirmed:false},phase:'awaiting-confirmation'},reward,[row]).every(d=>d.state==='provisional'&&d.progress===null));
 assert.equal(f(ctx,{},[])[0].progress,null);
 assert.equal(f(ctx,{},[])[1].progress,0);
 assert.deepEqual(f({...ctx,phase:'review'},reward,[row]),[]);
});
test('midnight closing excludes an extra day and calendar crosses New Year',()=>{
 const e={startMs:Date.UTC(2026,11,31,10),endMs:Date.UTC(2027,0,2),confirmed:true};
 assert.deepEqual(f({event:e,now:e.startMs,phase:'active'},{},[]).map(d=>d.day),['2026-12-31','2027-01-01']);
});
test('whole script compiles',()=>assert.doesNotThrow(()=>new Function(src)));
