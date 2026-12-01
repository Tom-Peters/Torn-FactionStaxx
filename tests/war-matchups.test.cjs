'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
test('enemy-first matchups are lazy, war scoped, permission gated and paginated',()=>{
 const code=src.slice(src.indexOf('function renderWarMatchups('),src.indexOf('function periodButtons('));
 for(const text of ["v3('war-matchups'+query,'GET',auth)","canViewWarReadiness(verified)","r?.phase?.warId!==warId","featureEpoch===epoch","!parent.open","serial!==requestSerial","?side=enemy&player=","Suggested hitters","All hitters & evidence","warViewNodes.matchups?.tick()","rows.slice(0,limit)"])assert.ok(code.includes(text),text);
 const view=code.slice(0,code.indexOf('function fsPreferredActivityMetric('));
 assert.doesNotMatch(view,/Select player for all matchups|Matchup perspective|sideSelect/);
 assert.doesNotThrow(()=>new Function(src));assert.doesNotMatch(src,/[^\x00-\x7f]/);
});
test('target coverage transposes the compact matrix, ranks evidence and preserves reserved / unknown',()=>{
 const i=src.indexOf('function fsEnemyMatchupCandidates('),j=src.indexOf('function renderWarMatchups(',i);
 const candidates=new Function(src.slice(i,j)+';return fsEnemyMatchupCandidates')();
 const matrix={enemies:[{id:10},{id:20}],friendly:[{id:1,name:'Z',skull:false,cells:'AP'},{id:2,name:'A',skull:true,cells:'PE'},{id:3,name:'B',skull:false,cells:'RP'},{id:4,name:'C',skull:false,cells:'UU'}]};
 assert.deepEqual(candidates(matrix,10).map(x=>[x.player.id,x.code]),[[2,'P'],[3,'R'],[4,'U'],[1,'A']]);
 assert.deepEqual(candidates(matrix,20).map(x=>[x.player.id,x.code]),[[3,'P'],[1,'P'],[2,'E'],[4,'U']]);
 assert.deepEqual(candidates(matrix,999),[]);
});
