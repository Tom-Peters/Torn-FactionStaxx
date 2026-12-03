'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(require.resolve('../FactionStaxx.user.js'),'utf8');
const block=src.split('// BEGIN CHRISTMAS SESSION ANALYTICS\n')[1].split('// END CHRISTMAS SESSION ANALYTICS')[0];
const f=new Function(block+'return {fsCtInt,fsCtSession,fsCtSessions,fsCtSummary,fsCtDaily,fsCtDay,fsCtEditSession}')();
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
