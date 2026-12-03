'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(require.resolve('../FactionStaxx.user.js'),'utf8');
const extract=name=>src.split('// BEGIN '+name)[1].split('// END '+name)[0];
const f=new Function(extract('SNOW GLOBE CATALOG')+extract('CHRISTMAS ORNAMENT OPTIMISER')+'return {fsGlobeSummary,fsOrnamentPlan,fsChristmasCollectionRoadmap}')();
test('goal-specific upgrade plan respects protected reserve and buys no unnecessary upgrades',()=>{
 const state=f.fsOrnamentPlan({owned:['snowshoes'],bucks:250,reserve:100}),globes=f.fsGlobeSummary([]);
 const plan=f.fsChristmasCollectionRoadmap(state,globes,{speed:3});
 assert.equal(plan.speedNeeded,2);assert.equal(plan.cost,205);assert.equal(plan.gap,55);
 assert.deepEqual(plan.affordable.map(x=>x.id),['skis']);assert.equal(plan.remaining,65);assert.equal(plan.projectedSpeed,10);
 const done=f.fsChristmasCollectionRoadmap(state,globes,{speed:1});assert.equal(done.cost,0);assert.equal(done.affordable.length,0);
});
test('unknown balances do not imply affordability; reserve is never spent',()=>{
 const globes=f.fsGlobeSummary([]),unknown=f.fsChristmasCollectionRoadmap(f.fsOrnamentPlan({}),globes,{speed:1});
 assert.equal(unknown.gap,null);assert.equal(unknown.affordable.length,0);
 const reserved=f.fsChristmasCollectionRoadmap(f.fsOrnamentPlan({bucks:10,reserve:100}),globes,{speed:1});
 assert.equal(reserved.gap,30);assert.equal(reserved.remaining,0);
});
test('spawn rewards are ranked by historical bonus and inaccessible globes are not suggested',()=>{
 const g=f.fsGlobeSummary([]),plan=f.fsChristmasCollectionRoadmap(f.fsOrnamentPlan({owned:['t']}),g,{ornaments:3,globes:17});
 assert.equal(plan.spawnNeeded,2);assert.equal(plan.spawnPotential,10);assert.equal(plan.wantedSpawn.length,2);
 assert.ok(plan.suggestedGlobes.every(x=>!x.reportedUnavailable&&!x.owned));
 assert.equal(plan.globeShortfall,17-plan.suggestedGlobes.length);
 assert.doesNotThrow(()=>new Function(src));
});
