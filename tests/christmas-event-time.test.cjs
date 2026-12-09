'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(require.resolve('../FactionStaxx.user.js'),'utf8');
const extract=name=>src.split('// BEGIN '+name)[1].split('// END '+name)[0];
const {fsChristmasEventState:state,fsChristmasEventProgress:progress}=new Function(extract('CHRISTMAS SESSION ANALYTICS')+extract('CHRISTMAS EVENT TIME')+'return {fsChristmasEventState,fsChristmasEventProgress}')();
const active={phase:'active',event:{confirmed:true}},now=Date.UTC(2026,11,20,10);
test('confirmed seasonal event replaces only ordinary display phases',()=>{
 for(const phase of ['training','peace','recovery'])assert.equal(state(active,phase,'normal',true),'event');
 for(const mode of ['preparing','stacking','war'])assert.equal(state(active,'training',mode,true),null);
 for(const phase of ['war','preparation','unknown'])assert.equal(state(active,phase,'normal',true),null);
 assert.equal(state(active,'training','normal',false),null);
});
test('estimated dates show preparation only; event ends restore normal phase',()=>{
 assert.equal(state({phase:'preparation',event:{confirmed:false}},'training','normal',true),'preview');
 assert.equal(state({phase:'awaiting-confirmation',event:{confirmed:false}},'training','normal',true),'preview');
 assert.equal(state({phase:'active',event:{confirmed:false}},'training','normal',true),null);
 for(const phase of ['review','off-season'])assert.equal(state({phase,event:{confirmed:true}},'training','normal',true),null);
});
test('daily progress uses UTC reset and first outstanding activity',()=>{
 assert.deepEqual(progress({day:'2026-12-20',coupons:3,present:true,wheel:true,santa:false},now),{done:5,total:8,next:'Collect 2 remaining coupons',complete:false});
 assert.equal(progress({day:'2026-12-19',coupons:5,present:true,wheel:true,santa:true},now).done,0);
 assert.equal(progress({day:'2026-12-20',coupons:5,present:true,wheel:true,santa:true},now).complete,true);
});
test('whole script compiles',()=>assert.doesNotThrow(()=>new Function(src)));
