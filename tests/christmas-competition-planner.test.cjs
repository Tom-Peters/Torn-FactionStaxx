'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(require.resolve('../FactionStaxx.user.js'),'utf8');
const block=src.slice(src.indexOf('const fsChristmasChallenges='),src.indexOf('function renderChristmasCompetitionPlanner'));
const draft=new Function(block+'return fsChristmasDraft')();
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
