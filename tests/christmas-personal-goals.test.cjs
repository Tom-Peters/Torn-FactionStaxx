'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(require.resolve('../FactionStaxx.user.js'),'utf8');
const extract=name=>src.split('// BEGIN '+name)[1].split('// END '+name)[0];
const f=new Function(extract('CHRISTMAS SESSION ANALYTICS')+extract('CHRISTMAS PERSONAL GOALS')+'return {fsChristmasGoals,fsChristmasGoalRows,fsCtRewardHistory,fsCtRewardArchive,fsCtSeasonReview}')();
const t=Date.parse,year=2026,now=t('2026-12-23T12:00:00Z');
test('optional goals validate limits, are season-specific and cap progress without losing actual totals',()=>{
 const goals=f.fsChristmasGoals({year,targets:{globes:17,speed:6,presents:20,chests:0,minutes:'60',unknown:100}},year);
 assert.deepEqual(goals,{year,targets:{globes:17,presents:20,minutes:60}});
 assert.deepEqual(f.fsChristmasGoals(goals,2027).targets,{});
 const rows=f.fsChristmasGoalRows(goals,{globes:{owned:3},ornaments:{spawn:[],speed:[]},journal:{presents:24,chests:0,minutes:30}});
 assert.equal(rows.find(r=>r.key==='presents').done,24);
 assert.equal(rows.find(r=>r.key==='presents').percent,100);
 assert.equal(rows.find(r=>r.key==='presents').met,true);
 assert.equal(rows.find(r=>r.key==='minutes').percent,50);
 assert.equal(rows.find(r=>r.key==='speed').percent,null);
});
test('reward history migrates the previous daily record and retains distinct TCT days',()=>{
 const raw={day:'2026-12-22',coupons:5,santa:true,wheel:true,present:true};
 const current={day:'2026-12-23',coupons:2,santa:false,wheel:false,present:false};
 const saved=f.fsCtRewardArchive(raw,current,year,now);
 assert.equal(f.fsCtRewardHistory(saved,year,now).length,2);
 const updated=f.fsCtRewardArchive(saved,{...current,coupons:3},year,now);
 assert.equal(f.fsCtRewardHistory(updated,year,now).length,2);
 assert.equal(f.fsCtRewardHistory(updated,year,now)[1].coupons,3);
 assert.equal(f.fsCtRewardArchive(saved,{...current,day:'2026-12-24'},year,now),null);
 assert.deepEqual(f.fsCtRewardHistory(saved,2027,now),[]);
});
test('season review counts only recorded days and in-season nonfuture sessions',()=>{
 const row=(id,at)=>({id,at:t(at),map:'Christmas Town',minutes:30,presents:2,chests:1,bucks:0,coupons:0,value:null,cost:null});
 const daily={day:'2026-12-22',coupons:5,santa:true,wheel:true,present:true,history:{'2026-12-20':{day:'2026-12-20',coupons:1},'2026-12-24':{day:'2026-12-24',coupons:5},'2026-12-32':{day:'2026-12-32',coupons:5}}};
 const r=f.fsCtSeasonReview([row('a','2026-12-20'),row('b','2026-12-20T15:00:00Z'),row('c','2026-11-30'),row('d','2026-12-24')],daily,year,now);
 assert.equal(r.sessions.rows.length,2);assert.equal(r.sessionDays,1);assert.equal(r.recordedDays,2);assert.equal(r.fullDays,1);
 assert.equal(r.sessions.presents,4);assert.equal(r.sessions.valued,0);
 assert.doesNotThrow(()=>new Function(src));
});
