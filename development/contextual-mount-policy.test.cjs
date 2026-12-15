'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {planContextualMounts}=require('./contextual-mount-policy.cjs');
const rule=(id,contexts,overrides={})=>({id,contexts,permitted:true,available:true,enabled:true,...overrides});
const state=(contexts,foreground=true)=>({contexts,foreground});
test('page mounts are selected only for their relevant contexts',()=>{
 const rules=[rule('training',['gym']),rule('war',['war']),rule('faction',['faction'])];
 assert.deepEqual(planContextualMounts(rules,state(['gym'])).filter(x=>x.selected).map(x=>x.id),['training']);
 assert.deepEqual(planContextualMounts(rules,state(['faction','war'])).filter(x=>x.selected).map(x=>x.id),['war','faction']);
 assert.equal(planContextualMounts(rules,state([])).some(x=>x.selected),false);
});
test('permission, availability, explicit preference and foreground take priority over matching context',()=>{
 const rules=[rule('permission',['gym'],{permitted:undefined}),rule('flag',['gym'],{available:false}),rule('disabled',['gym'],{enabled:false}),rule('enabled',['gym'])];
 assert.deepEqual(planContextualMounts(rules,state(['gym'],false)).map(x=>x.reason),['PERMISSION_REQUIRED','FEATURE_UNAVAILABLE','DISABLED','BACKGROUND']);
 assert.deepEqual(planContextualMounts(rules,state(['gym'])).map(x=>x.reason),['PERMISSION_REQUIRED','FEATURE_UNAVAILABLE','DISABLED','SELECTED']);
});
test('mount rules reject invalid and duplicate IDs and results are immutable',()=>{
 assert.throws(()=>planContextualMounts([rule('a',['gym']),rule('a',['war'])],state(['gym'])),/Invalid mount rule/);
 assert.throws(()=>planContextualMounts([rule('a',[])],state(['gym'])),/Invalid mount rule/);
 assert.throws(()=>planContextualMounts([],state([null])),/Invalid context/);
 const result=planContextualMounts([rule('a',['gym'])],state(['gym']));
 assert.equal(Object.isFrozen(result),true);assert.equal(Object.isFrozen(result[0]),true);
});
