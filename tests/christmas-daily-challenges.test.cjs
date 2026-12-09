'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(require.resolve('../FactionStaxx.user.js'),'utf8');
const session=src.split('// BEGIN CHRISTMAS SESSION ANALYTICS')[1].split('// END CHRISTMAS SESSION ANALYTICS')[0];
const block=src.split('// BEGIN CHRISTMAS DAILY FACTION CHALLENGES')[1].split('// END CHRISTMAS DAILY FACTION CHALLENGES')[0];
const f=new Function(session+block+'return fsChristmasDailyChallenge')();
const start=Date.UTC(2026,11,19,10),day=86400000;
const context=(n=0,phase='active',confirmed=true)=>({event:{startMs:start,confirmed},phase,now:start+n*day});
const reward={day:'2026-12-19',coupons:5,santa:true};
test('shared calendar uses TCT date and no premature progress',()=>{
 const a=f(context(),reward,[]);assert.equal(a.title,'Coupon collector');assert.equal(a.complete,true);
 assert.equal(f(context(0,'awaiting-confirmation',false),reward,[]).progress,0);
 assert.equal(f(context(0,'active',false),reward,[]).live,false);
 assert.equal(f(context(0,'review'),reward,[]),null);
 assert.equal(f(context(7),{},[]).id,'coupons');
});
test('today-only session totals exclude duplicates and future entries',()=>{
 const c=context(1),a={id:'a',map:'Christmas Town',at:c.now-1,minutes:30,presents:5,chests:0,bucks:0,coupons:0,value:null,cost:null};
 const v=f(c,{},[a,a,{...a,id:'future',at:c.now+1},{...a,id:'old',at:c.now-day}]);
 assert.equal(v.id,'presents');assert.equal(v.progress,5);assert.equal(v.complete,true);
});
test('practice challenge has no server scoring or publication',()=>{
 assert.doesNotMatch(block,/\bfetch\(|\bv3\(/);
 assert.match(block,/local practice, not verified faction standings/);
 assert.doesNotThrow(()=>new Function(src));
});
