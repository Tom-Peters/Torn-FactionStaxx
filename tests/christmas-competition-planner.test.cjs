'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(require.resolve('../FactionStaxx.user.js'),'utf8');
const block=src.slice(src.indexOf('const fsChristmasChallenges='),src.indexOf('function renderChristmasCompetitionPlanner'));
const f=new Function(block+'return {fsChristmasDraft,fsChristmasSplit,fsChristmasDraftAnnouncement}')();
const draft=f.fsChristmasDraft;
test('seasonal draft is raw scoring, pauses for war, validates proposed cash prizes',()=>{
 const base={title:'Christmas',metric:'christmas_presents',start:'2026-12-19T00:00:00Z',end:'2027-01-01T00:00:00Z',prizes:[600000,300000,100000]};
 assert.equal(draft(base,2026).pauseForWar,true);assert.equal(draft(base,2026).mode,'standard');
 assert.equal(draft({...base,metric:'gym_energy'},2026),null);
 assert.equal(draft({...base,end:'2027-01-02T00:00:00Z'},2026),null);
 assert.equal(draft({...base,prizes:[-1]},2026),null);
});
test('planner does not submit scores or schedule competitions',()=>{
 const planner=src.split('// BEGIN CHRISTMAS COMPETITION PLANNER')[1].split('// END CHRISTMAS COMPETITION PLANNER')[0];
 assert.ok(planner.includes('if(!canManage||!fresh())return'));
 assert.doesNotMatch(planner,/\bv3\(|\bfetch\(|GM_xmlhttpRequest/);
 assert.ok(src.includes('renderChristmasCompetitionPlanner(out,me,fresh,canManage)'));
 assert.doesNotThrow(()=>new Function(src));
});

test('cash split preserves whole dollars including maximum safe integer',()=>{
 assert.deepEqual(f.fsChristmasSplit(1000000),[600000,300000,100000]);
 assert.deepEqual(f.fsChristmasSplit(11),[7,3,1]);
 assert.equal(f.fsChristmasSplit(Number.MAX_SAFE_INTEGER).reduce((a,b)=>a+b,0),Number.MAX_SAFE_INTEGER);
 assert.equal(f.fsChristmasSplit(-1),null);
});
test('item prize drafts preserve placement and reject mixed cash or malformed items',()=>{
 const base={title:'Christmas',metric:'christmas_chests',start:'2026-12-19T00:00:00Z',end:'2027-01-01T00:00:00Z',prizes:[],itemPrizes:[{name:'Xanax',quantity:10},null,{name:'Drug Pack',quantity:1},null]};
 const d=draft(base,2026);
 assert.equal(d.itemPrizes.length,3);assert.equal(d.itemPrizes[1],null);
 assert.equal(draft({...base,prizes:[1]},2026),null);
 assert.equal(draft({...base,itemPrizes:[{name:'Xanax',quantity:0}]},2026),null);
 assert.equal(draft({...base,start:'2026-12-19T00:00:00+00:00'},2026),null);
 const msg=f.fsChristmasDraftAnnouncement(d);
 assert.match(msg,/DRAFT ONLY - NOT SCHEDULED/);assert.match(msg,/3rd: 1 x Drug Pack/);
 assert.doesNotMatch(msg,/2nd:/);assert.match(msg,/war pauses scoring/i);
});
