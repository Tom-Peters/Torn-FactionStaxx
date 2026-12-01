'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
test('contribution view keeps official scores and traced respect distinct and gates leadership access',()=>{
 const code=src.slice(src.indexOf('function renderWarContribution('),src.indexOf('function periodButtons('));
 for(const t of ["v3('war-contribution'+(all?'?scope=all':'')","canViewWarReadiness(verified)","r?.phase?.warId!==warId","Points & attacks","Energy & flights","Same-faction attack E","Official minus traced","warViewNodes.contributionAll?.tick()","unknown values sorted last"])assert.ok(code.includes(t),t);
 assert.doesNotThrow(()=>new Function(src));assert.doesNotMatch(src,/[^\x00-\x7f]/);
});

test('energy mix preserves unknown categories and known zero values',()=>{
 const i=src.indexOf('function fsContributionEnergyMix('),j=src.indexOf('\nfunction renderWarContribution(',i);const mix=new Function(src.slice(i,j)+';return fsContributionEnergyMix')();const p={war:{energy:100},outside:{energy:0},friendly:{energy:25},unknown:{energy:null}};const r=mix(p);assert.equal(r.total,125);assert.equal(r.complete,false);assert.equal(r.known.length,3);assert.equal(mix({}).known.length,0);assert.equal(mix({...p,unknown:{energy:0}}).complete,true);
});
