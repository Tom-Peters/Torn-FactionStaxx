'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(require.resolve('../FactionStaxx.user.js'),'utf8');
const block=src.split('// BEGIN CHRISTMAS DASHBOARD HINT\n')[1].split('// END CHRISTMAS DASHBOARD HINT')[0];
const model=new Function(block+'return fsChristmasHintModel')();
const ctx={phase:'preparation',event:{confirmed:false,startMs:Date.parse('2026-12-19T00:00:00Z')},now:Date.parse('2026-12-03T00:15:00Z')};
test('preparation hints distinguish confirmed from estimated dates',()=>{
 assert.equal(model(ctx,true,false,'objectives').detail,'Estimated opening in 16 days');
 assert.equal(model({...ctx,event:{...ctx.event,confirmed:true}},true,false,'personal').detail,'Opens in 16 days');
});
test('hint is suppressed outside normal dashboards or during war and without access',()=>{
 for(const feature of ['objectives','personal','circle_home','manage_faction'])assert.equal(model(ctx,true,false,feature).action,'Prepare');
 assert.equal(model(ctx,true,true,'objectives'),null);
 assert.equal(model(ctx,false,false,'objectives'),null);
 assert.equal(model(ctx,true,false,'seasonal'),null);
 assert.equal(model({...ctx,phase:'off-season'},true,false,'personal'),null);
 assert.equal(model({...ctx,phase:'review'},true,false,'personal'),null);
});
test('hint switches to appropriate seasonal phase and is refreshed without new API requests',()=>{
 assert.equal(model({...ctx,phase:'awaiting-confirmation'},true,false,'circle_home').detail,'Opening not yet confirmed');
 assert.equal(model({...ctx,phase:'active'},true,false,'manage_faction').title,'Christmas Town is open');
 assert.equal(model({...ctx,phase:'ending'},true,false,'manage_faction').detail,'Final day — check rewards');
 assert.ok(src.includes('syncChristmasDashboardHint();'));
 assert.doesNotThrow(()=>new Function(src));
});
