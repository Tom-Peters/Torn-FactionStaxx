'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const view=new Function(src.slice(src.indexOf('function fsWarEfficiencyView('),src.indexOf('function fsRenderWarEfficiency('))+'return fsWarEfficiencyView')();
test('ranked efficiency retains unknowns and distinguishes traced conceded respect',()=>{
 const v=view({ours:{respectPer25:0,winPct:0,energy:75,tracedRespect:0},theirs:{respectPer25:3,winPct:50,energy:50,tracedRespect:6},advantage:'theirs',energyDelta:25});
 assert.equal(v.rows[0].ours,0);assert.equal(v.rows[4].ours,6);assert.equal(v.rows[4].theirs,0);
 assert.equal(v.label,'Enemy captured attacks are more efficient');assert.equal(v.delta,25);
 const missing=view(null);assert.equal(missing.rows[0].ours,null);assert.equal(missing.delta,null);assert.equal(missing.comparable,false);
 assert.equal(view({ours:{respectPer25:1},theirs:{respectPer25:null},advantage:'ours'}).label,'Efficiency evidence incomplete');
});
test('comparison appears in the existing leadership-only contribution block',()=>{
 const block=src.slice(src.indexOf('function renderWarContribution('),src.indexOf('// A war workspace is one task'));
 assert.match(block,/if\(all\)\{[\s\S]*?fsRenderWarEfficiency\(score,data\.efficiency,n\)/);
 assert.match(block,/scope=all/);
});
