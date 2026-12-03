'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(require.resolve('../FactionStaxx.user.js'),'utf8');
const block=(a,b)=>src.split(a)[1].split(b)[0];
const review=new Function(block('// BEGIN CHRISTMAS ROUTE BOOKMARKS','// END CHRISTMAS ROUTE BOOKMARKS')+'return fsGlobeReviewRows')();
const budget=new Function(block('// BEGIN CHRISTMAS ORNAMENT OPTIMISER','// END CHRISTMAS ORNAMENT OPTIMISER')+'return {fsOrnamentPlan,fsChristmasBudgetSummary}')();
test('saved checkpoints include notes without progress flag and search matches checkpoint text',()=>{
 const s={rows:[{id:'a',map:'Alpha',name:'A',owned:false},{id:'b',map:'Beta',name:'B',owned:false,reportedUnavailable:true},{id:'c',map:'Gamma',name:'C',owned:true},{id:'d',map:'Delta',name:'D',owned:false}]};
 const marks={a:{checkpoint:'Bridge',inProgress:false},b:{inProgress:true},c:{inProgress:true}};
 assert.deepEqual(review(s,marks,'progress').map(x=>x.id),['a','b']);
 assert.deepEqual(review(s,marks,'progress','bridge').map(x=>x.id),['a']);
 assert.deepEqual(review(s,marks,'missing').map(x=>x.id),['a','d']);
});
test('Bucks budget preview preserves reserve and distinguishes unknown balance',()=>{
 const m=budget.fsOrnamentPlan({bucks:150,reserve:35,owned:[]});
 assert.deepEqual(budget.fsChristmasBudgetSummary(m),{spent:115,missing:5,affordable:2,projectedSpeed:10,balanceAfter:35,remainingGap:885});
 assert.equal(budget.fsChristmasBudgetSummary(budget.fsOrnamentPlan({})).balanceAfter,null);
 const held=budget.fsOrnamentPlan({bucks:100,reserve:100,owned:['snowshoes']});
 assert.equal(budget.fsChristmasBudgetSummary(held).projectedSpeed,5);
 assert.equal(budget.fsChristmasBudgetSummary(held).spent,0);
 assert.doesNotThrow(()=>new Function(src));
});
