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

test('event timings distinguish future windows, stale observations and elapsed estimates across midnight',()=>{
 const get=n=>{const i=src.indexOf('function '+n+'(');return src.slice(i,src.indexOf('\nfunction ',i+1))+'\n';};
 const timing=new Function(get('warTime')+get('fsWarEventTiming')+'return fsWarEventTiming')();const now=Date.UTC(2026,11,1,23,55);
 assert.deepEqual(timing(now+600000,now+1200000,true,now),{clock:'12-02 00:05 TCT - 12-02 00:15 TCT',relative:'In 10m - 20m',tone:'normal'});
 assert.equal(timing(now-60000,now-60000,true,now).relative,'Estimate elapsed - verify');assert.equal(timing(now+60000,now+60000,false,now).relative,'Stale observation');assert.equal(timing(null,null,true,now).tone,'unknown');assert.equal(timing(now+60000,null,true,now).relative,'In 1m or later');
});
test('pair evidence distribution separates proven, estimated, avoid, reserved and unknown codes',()=>{
 const i=src.indexOf('function fsMatchupCodeCounts('),j=src.indexOf('\nfunction ',i+1);const count=new Function(src.slice(i,j)+'\n;return fsMatchupCodeCounts')();assert.deepEqual(count(['P','F','E','C','A','R','U','invalid'].map(code=>({code}))),{P:1,F:1,E:1,C:1,A:1,U:2,R:1});assert.deepEqual(count([]),{P:0,F:0,E:0,C:0,A:0,U:0,R:0});
});
