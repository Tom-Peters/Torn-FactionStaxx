'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(require.resolve('../FactionStaxx.user.js'),'utf8');
const block=src.split('// BEGIN CHRISTMAS PERSONAL WINDOW')[1].split('// END CHRISTMAS PERSONAL WINDOW')[0];
const f=new Function(block+'return {fsChristmasPersonalWindow,fsChristmasPersonalStatus}')();
const base={year:2026,start:'2026-12-19T14:15',end:'2026-12-31T14:15'};
test('manual personal dates validate TCT and cannot become verified evidence',()=>{
 const w=f.fsChristmasPersonalWindow({...base,confirmed:true,source:'official-verified'},2026);
 assert.equal(w.startAt,Date.parse('2026-12-19T14:15:00Z'));assert.equal(w.confirmed,false);assert.equal(w.source,'manual');
 for(const patch of [{year:2025},{start:'2026-12-32T10:00'},{end:'2026-12-19T14:15'},{end:'2027-01-16T00:00'},{start:'2026-11-30T23:00'}])assert.equal(f.fsChristmasPersonalWindow({...base,...patch},2026),null);
});
test('personal countdown handles boundaries without asserting live event access',()=>{
 const w=f.fsChristmasPersonalWindow(base,2026);
 assert.deepEqual(f.fsChristmasPersonalStatus(w,w.startAt-1),{phase:'before',remaining:1});
 assert.equal(f.fsChristmasPersonalStatus(w,w.startAt).phase,'within');
 assert.equal(f.fsChristmasPersonalStatus(w,w.endAt).phase,'after');
 assert.equal(f.fsChristmasPersonalStatus(null,w.startAt).phase,'unknown');
 assert.ok(src.includes("factionstaxx-christmas-personal-window-v1:"));
 assert.ok(src.includes("does not unlock rewards, prove eligibility or confirm official dates"));
 assert.doesNotThrow(()=>new Function(src));
});
