'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(require.resolve('../FactionStaxx.user.js'),'utf8');
const block=src.split('// BEGIN CHRISTMAS PARTICIPATION')[1].split('// END CHRISTMAS PARTICIPATION')[0];
const f=new Function(block+'return {fsEventLeadership,fsEventSharePayload,fsEventMemberLabel}')();
test('leadership participation view requires group and all required grants',()=>{assert.equal(f.fsEventLeadership({groups:['member'],permissions:['stats_all','activity_all','reports']}),false);assert.equal(f.fsEventLeadership({groups:['leadership'],permissions:['stats_all','activity_all','reports']}),true);assert.equal(f.fsEventLeadership({groups:['inner_circle'],permissions:['reports']}),false)});
test('unconfirmed event shares dates but not rewards; null is not zero',()=>{assert.deepEqual(f.fsEventSharePayload({phase:'preparation',event:{confirmed:false}},{startAt:1,endAt:2},{done:8}),{share:true,rewards:null,startAt:1,endAt:2});assert.equal(f.fsEventSharePayload({phase:'active',event:{confirmed:true}},null,{done:0}).rewards,0);assert.equal(f.fsEventMemberLabel({sharing:true,rewards:null}),'No report today');assert.equal(f.fsEventMemberLabel({sharing:true,rewards:0}),'0/8 reported')});
test('whole script compiles',()=>assert.doesNotThrow(()=>new Function(src)));
