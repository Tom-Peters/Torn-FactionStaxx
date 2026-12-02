'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(require.resolve('../FactionStaxx.user.js'),'utf8');
const block=src.split('// BEGIN CHRISTMAS ORNAMENT OPTIMISER\n')[1].split('// END CHRISTMAS ORNAMENT OPTIMISER')[0];
const {fsOrnamentPlan:p,fsChristmasBudgetValue:v}=new Function(block+'return {fsOrnamentPlan,fsChristmasBudgetValue}')();
test('budget, reserve and equal speed upgrade efficiency',()=>{
 assert.equal(p({}).bucks,null);assert.equal(p({bucks:1000}).remainingCost,1000);
 assert.equal(p({bucks:1000}).plan.length,5);assert.equal(p({bucks:1000,reserve:900}).plan.length,1);
 assert.equal(p({bucks:29}).gap,1);assert.equal(p({bucks:0}).spendable,0);
 assert.equal(p({bucks:80,reserve:100}).spendable,0);assert.equal(p({bucks:-1}).bucks,null);
 assert.equal(v('1.5'),null);assert.equal(v(''),null);assert.equal(v('0'),0);
});
test('ownership is unique and spawn bonus is separate from speed',()=>{
 const s=p({owned:['snowshoes','snowshoes','t','unknown']},3);
 assert.equal(s.spawnBonus,5);assert.equal(s.globeBonus,3);assert.equal(s.speedBonus,5);
 assert.equal(s.remainingCost,970);assert.equal(s.owned.length,2);
 assert.equal(p({owned:s.speed.map(o=>o.id)}).next,null);
});
test('local UI, no automatic spending, source parses',()=>{
 assert.ok(src.includes('renderSeasonalOrnaments(parent,fresh)'));
 assert.ok(src.includes('factionstaxx-christmas-ornaments-v1:'));
 assert.ok(src.includes('marking ownership does not deduct Bucks'));
 assert.doesNotThrow(()=>new Function(src));
});
