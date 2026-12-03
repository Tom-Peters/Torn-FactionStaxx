'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(require.resolve('../FactionStaxx.user.js'),'utf8');
const block=src.split('// BEGIN CHRISTMAS SESSION ANALYTICS\n')[1].split('// END CHRISTMAS SESSION ANALYTICS')[0];
const f=new Function(block+'return {fsCtInt,fsCtSession,fsCtSessions,fsCtSummary,fsCtDaily,fsCtDay,fsCtEditSession,fsCtDailyTrend,fsCtJournalFilter,fsCtMapComparison}')();
const base={id:'a',map:'Map',at:1766188800000,minutes:30,presents:2,chests:1,bucks:3,coupons:2,value:1000,cost:100};
test('valued hours exclude sessions with unknown valuation; costs independently covered',()=>{
 const s=f.fsCtSummary([base,{...base,id:'b',map:'map',minutes:60,value:null,cost:null},{...base,id:'c',map:'Other',minutes:15,value:500,cost:null}]);
 assert.equal(s.minutes,105);assert.equal(s.value,1500);assert.equal(s.net,900);assert.equal(s.netCount,1);
 assert.equal(s.valued,2);assert.equal(s.hourly,2000);assert.equal(s.maps.length,2);
 assert.equal(s.maps.find(g=>g.map==='Map').hourly,2000);
});
test('validation, duplicates and unknowns',()=>{
 assert.equal(f.fsCtSummary([base,base]).rows.length,1);assert.equal(f.fsCtSession({...base,minutes:0}),null);
 assert.equal(f.fsCtSession({...base,value:'bad'}),null);assert.equal(f.fsCtSummary([]).hourly,null);
 assert.equal(f.fsCtSession({...base,value:0}).value,0);
});
test('TCT day changes reset manual rewards',()=>{
 const raw={day:'2026-12-20',coupons:5,santa:true};
 assert.equal(f.fsCtDaily(raw,'2026-12-21').coupons,0);
 assert.equal(f.fsCtDaily(raw,'2026-12-20').santa,true);
 assert.equal(f.fsCtDay(Date.parse('2026-12-20T23:59:59Z')),'2026-12-20');
});
test('local journal and no automatic scoring',()=>{assert.ok(src.includes('factionstaxx-christmas-sessions-v1:'));assert.ok(src.includes('renderSeasonalSessions(parent,fresh)'));assert.doesNotThrow(()=>new Function(src));});

test('journal corrections preserve original identity and time, recalculate, reject stale and invalid edits',()=>{
 const corrected=f.fsCtEditSession([base],base,{...base,id:'replacement',at:0,minutes:60,value:2000,cost:null});
 assert.equal(corrected.length,1);assert.equal(corrected[0].id,base.id);assert.equal(corrected[0].at,base.at);
 assert.equal(f.fsCtSummary(corrected).hourly,2000);assert.equal(f.fsCtSummary(corrected).netCount,0);
 assert.equal(f.fsCtEditSession(corrected,base,base),null);
 assert.equal(f.fsCtEditSession([],base,base),null);
 assert.equal(f.fsCtEditSession([base],base,{...base,minutes:0}),null);
});

test('daily trend groups by TCT, deduplicates, and distinguishes zero from unknown',()=>{
 const a={...base,at:Date.parse('2026-12-20T23:59:00Z'),value:100,cost:200};
 const b={...a,id:'b',at:a.at+120000,value:null,cost:null};
 const c={...b,id:'c',value:0,cost:0};
 const days=f.fsCtDailyTrend([a,b,c,a]);
 assert.equal(days.length,2);assert.equal(days[0].day,'2026-12-20');assert.equal(days[1].day,'2026-12-21');
 assert.equal(days[0].hourly,200);assert.equal(days[1].hourly,0);assert.equal(days[1].minutes,60);assert.equal(days[1].valued,1);
 assert.equal(f.fsCtDailyTrend([b])[0].value,null);assert.equal(f.fsCtDailyTrend([b])[0].hourly,null);
 assert.equal(f.fsCtSummary([a,b,c]).maps[0].netHourly,-100);
 assert.equal(f.fsCtSummary([b]).maps[0].netHourly,null);
});
test('daily trend limits to recent recorded days without inserting fake days',()=>{
 const rows=Array.from({length:32},(_,i)=>({...base,id:'d-'+i,at:base.at+i*172800000}));
 assert.equal(f.fsCtDailyTrend(rows,7).length,7);
 assert.equal(f.fsCtDailyTrend(rows,14).length,14);
 assert.equal(f.fsCtDailyTrend(rows,30).length,30);
 assert.equal(f.fsCtDailyTrend(rows,7).at(-1).day,f.fsCtDay(rows.at(-1).at));
});

test('journal periods use TCT calendar days, exclude future records and match map case-insensitively',()=>{
 const now=Date.parse('2026-12-25T12:00:00Z');
 const rows=[{...base,id:'a',at:Date.parse('2026-12-19T00:00:00Z')},{...base,id:'b',at:Date.parse('2026-12-18T23:59:59Z')},{...base,id:'c',map:'Other',at:now-1000},{...base,id:'d',at:now+1}];
 assert.deepEqual(f.fsCtJournalFilter(rows,'7','map',now).map(x=>x.id),['a']);
 assert.deepEqual(f.fsCtJournalFilter(rows,'today','',now).map(x=>x.id),['c']);
 assert.equal(f.fsCtJournalFilter(rows,'all','',now).length,3);
});
test('net trends retain losses and zero and exclude unknown costs from costed hours',()=>{
 const rows=[{...base,value:100,cost:200},{...base,id:'b',value:500,cost:null},{...base,id:'c',value:0,cost:0}];
 const s=f.fsCtSummary(rows),d=f.fsCtDailyTrend(rows)[0];
 assert.equal(s.netHourly,-100);assert.equal(d.net,-100);assert.equal(d.netHourly,-100);assert.equal(d.netCount,2);
 assert.equal(f.fsCtDailyTrend([rows[1]])[0].net,null);
});
test('map comparisons rank negative known returns before unknown and use time-normalised loot counts',()=>{
 const rows=[{...base,map:'Loss',value:0,cost:100},{...base,id:'b',map:'Unknown',value:null,cost:null,minutes:15},{...base,id:'c',map:'Zero',value:100,cost:100}];
 const maps=f.fsCtSummary(rows).maps;
 assert.deepEqual(f.fsCtMapComparison(maps,'netHourly').map(x=>x.map),['Zero','Loss','Unknown']);
 assert.equal(f.fsCtMapComparison(maps,'presents')[0].comparison,8);
 assert.equal(f.fsCtMapComparison(maps,'chests')[0].comparison,4);
});
