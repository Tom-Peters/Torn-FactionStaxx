'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
test('enemy roster is lazy, permission gated, war scoped and paginated',()=>{
 const code=src.slice(src.indexOf('function renderEnemyRoster('),src.indexOf('function periodButtons('));
 for(const text of ["v3('war-enemies','GET',auth)","canViewWarReadiness(verified)","r?.phase?.warId!==warId","featureEpoch===epoch","!parent.open","rows.slice(0,limit)","warViewNodes.enemies?.tick()","token!==serial","serial++;busy=false;refresh.disabled=false;data=null","fsLazyDetails(item,live"])assert.ok(code.includes(text),text);
 assert.doesNotThrow(()=>new Function(src));assert.doesNotMatch(src,/[^\x00-\x7f]/);
});

test('enemy roster rows prioritise claims and assignments and distinguish potential hitters',()=>{
 const i=src.indexOf('function fsEnemyCoverageLabel('),j=src.indexOf('\nfunction ',i+1);
 const label=new Function(src.slice(i,j)+'\n;return fsEnemyCoverageLabel')();
 assert.equal(label({activeClaim:{},assignment:{locked:true},regularCandidates:10}).label,'Claimed');
 assert.equal(label({assignment:{locked:true},regularCandidates:2}).label,'Assigned / locked');
 assert.equal(label({heavy:'potential',regularCandidates:5}).label,'Potential heavy');
 assert.equal(label({regularCandidates:3,candidateCount:5}).label,'3 regular candidates');
 assert.equal(label({regularCandidates:0,candidateCount:2}).label,'2 specialist candidates');
 assert.equal(label({candidateCount:null}).label,'Unresolved');
 const code=src.slice(src.indexOf('function renderEnemyRoster('),src.indexOf('function fsEnemyMatchupCandidates('));
 for(const t of ['Potential hitters, not availability or permission','Reserved target - candidate counts do not authorise attacks.','Captured combat record','Enemy attacking us','Our attacks on enemy',"navigate('enemy','matchups',true,p.id)","Data sources & coverage","Release "])assert.ok(code.includes(t),t);
 assert.ok(src.includes("search.value=String(targetId)"));
});

test('enemy historical performance is visible, sortable and distinguishes missing evidence',()=>{
 const code=src.slice(src.indexOf('function renderEnemyRoster('),src.indexOf('function fsEnemyMatchupCandidates('));
 for(const t of ['Previous ranked war participants','Previous wars: score','Previous wars: attacks','Previous wars: score / attack','rankedOrder(a,b,k)','Previous ranked war performance','historyCoverage.collected','h.pairedWars','No collected participation record; not evidence of inactivity.'])assert.ok(code.includes(t),t);
 assert.doesNotThrow(()=>new Function(src));
});
