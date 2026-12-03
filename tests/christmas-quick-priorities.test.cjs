'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(require.resolve('../FactionStaxx.user.js'),'utf8');
const block=src.split('// BEGIN CHRISTMAS QUICK PRIORITIES')[1].split('// END CHRISTMAS QUICK PRIORITIES')[0];
const priorities=new Function(block+'return fsChristmasQuickPriorities')();
const m={prep:{done:1,total:4},globes:{next:{map:'Example map'}},ornaments:{next:{name:'Skis',cost:85},bucks:null},rewards:{coupons:2,santa:true,wheel:false,present:false}};
test('preparation prioritises checklist and collection without active reward prompts',()=>{
 const rows=priorities('preparation',m);
 assert.deepEqual(rows.map(r=>r.view),['prep','collection','collection']);
 assert.equal(rows[0].detail,'3 remaining');
 assert.equal(rows[2].detail,'Enter your Bucks balance');
 assert.equal(priorities('preparation',{...m,prep:{done:4,total:4}}).some(r=>r.view==='prep'),false);
});
test('active priorities show incomplete manual rewards and completion',()=>{
 const rows=priorities('active',m);
 assert.deepEqual(rows.map(r=>r.label),['Prize coupons','Spin the Wheel','Pick Your Present','Log completed loot session']);
 assert.equal(rows[0].detail,'3 remaining');
 assert.equal(priorities('ending',{...m,rewards:{coupons:5,santa:true,wheel:true,present:true}})[0].label,'Daily rewards complete');
});
test('unconfirmed opening and review cannot display active reward priorities',()=>{
 assert.deepEqual(priorities('awaiting-confirmation',m).map(r=>r.view),['guide']);
 assert.deepEqual(priorities('review',m).map(r=>r.label),['Review your loot journal','Review collection progress']);
 assert.deepEqual(priorities('off-season',m),[]);
});
test('manual reward writes gated by current phase and collection progress is accessible',()=>{
 assert.ok(src.includes("if(!fresh()||!['active','ending'].includes(fsSeasonalContext().phase))return;"));
 assert.ok(src.includes("bar.setAttribute('aria-label',label+' progress')"));
 assert.ok(src.includes('prepTitle.textContent='));
 assert.doesNotThrow(()=>new Function(src));
});
