'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
function functionSource(name){
 const start=src.indexOf('function '+name+'(');
 assert.ok(start>=0,name+' must exist');
 const end=src.indexOf('\n}',start);
 assert.ok(end>=0,name+' must close');
 return src.slice(start,end+2);
}
const ordinal=new Function(functionSource('competitionOrdinal')+';return competitionOrdinal;')();
const summary=new Function('competitionChallengeName',functionSource('competitionBarSummary')+';return competitionBarSummary;')(metric=>metric);
test('war competition position label uses correct ordinal suffixes',()=>{
 for(const [n,label] of [[1,'1st'],[2,'2nd'],[3,'3rd'],[4,'4th'],[10,'10th'],[11,'11th'],[12,'12th'],[13,'13th'],[21,'21st'],[22,'22nd'],[23,'23rd'],[101,'101st'],[111,'111th']])
  assert.equal(ordinal(n),label);
 for(const invalid of [0,-1,1.5,null,undefined,'3'])assert.equal(ordinal(invalid),null);
});
test('personal rank belongs to the correct active competition and expires',()=>{
 const now=Date.now(),id='a'.repeat(32),other='b'.repeat(32);
 const comp={id,title:'Verified competition',metric:'ranked_war',status:'active'};
 const position={competitionId:id,rank:10,rankedCount:34,partial:true,asOf:now};
 const data={position,competitions:[{...comp,id:other},comp],receivedAt:now};
 assert.match(summary(data,now).text,/^#10 \/ 34\*/);
 assert.equal(summary(data,now).rank,10);
 assert.equal(summary({...data,competitions:[{...comp,id:other}]},now),null);
 assert.equal(summary({...data,competitions:[{...comp,status:'finished'}]},now),null);
 assert.equal(summary({...data,receivedAt:now-600001},now),null);
 assert.equal(summary({...data,position:{...position,rank:null}},now).text,'Unranked');
});
test('war status row has a single accessible rank button with no new Torn API call',()=>{
 const bar=src.slice(src.indexOf('const barPlan=make('),src.indexOf('function paintStatusBar('));
 assert.match(bar,/fsWarCompetitionPosition=button\('',barMain/);
 assert.match(bar,/fsWarCompetitionPosition\.hidden=!comp/);
 assert.match(bar,/competitionOrdinal\(comp\.rank\)/);
 assert.match(bar,/open competition leaderboard/);
 assert.match(bar,/barCompCell\.hidden=true;barData\.classList\.remove\('fs-has-comp'\)/);
 assert.match(src,/needComp=canComp&&now-barCompetitionAt>=300000/);
});
test('competition rank opens overview leaderboard even during War Mode',()=>{
 const jump=src.slice(src.indexOf('function openCompetitionLeaderboardFromBar('),src.indexOf('function statusBarAllowed('));
 assert.match(jump,/if\(!allowedFeature\('competitions'\)\)return/);
 if(jump.includes('fsUiGo(')){
  const calls=[],open=v=>calls.push(['open',v]),route=r=>calls.push(['route',r]);
  const run=new Function('allowedFeature','fsUiAllowed','open','fsUiGo','barCompetition','let competitionLeaderboardJump=null;'+jump+';openCompetitionLeaderboardFromBar();return competitionLeaderboardJump;');
  const id='a'.repeat(32),bar={position:{competitionId:id}};
  assert.equal(run(()=>true,()=>true,open,route,bar),id);
  assert.deepEqual(calls,[['open',true],['route',{key:'competitions',tab:'overview',id}]]);
  calls.length=0;run(()=>false,()=>true,open,route,bar);assert.deepEqual(calls,[]);
  run(()=>true,()=>false,open,route,bar);assert.deepEqual(calls,[['open',true]]);
  assert.ok(src.includes("usualWarView=k!=='@war'"));
  assert.ok(src.includes("if(k==='competitions'&&r.tab)"));
 }else{
  assert.match(jump,/if\(warWorkspaceActive\(\)&&!usualWarView\)\{usualWarView=true;renderFeatureAccess\(\);\}/);
  assert.match(jump,/prefs\.tab='overview'/);
  assert.match(jump,/void selectFeature\('competitions'\)/);
 }
 const navigation=src.slice(src.indexOf('function renderCompetitions('),src.indexOf('function featureRoute('));
 assert.match(navigation,/const wanted=competitionLeaderboardJump/);
 assert.match(navigation,/current\?\.id===wanted\?host\.querySelector\('\.fs-comp-rank-list/);
 assert.match(navigation,/target\.scrollIntoView\(\{block:'start'\}\)/);
 assert.doesNotThrow(()=>new Function(src));
});

test('captured progress is visible without inventing a rank; provisional rank remains marked',()=>{
 const now=Date.now(),id='a'.repeat(32),comp={id,title:'War contest',metric:'ranked_war',status:'paused'};
 const data={position:{competitionId:id,rank:null,score:null,capturedScore:32,scoreStatus:'captured-pending',awaitingResults:true,asOf:now},competitions:[comp],receivedAt:now};
 const captured=summary(data,now);assert.equal(captured.rank,null);assert.equal(captured.text,'32 captured');assert.match(captured.title,/verification pending; no rank/);
 assert.equal(summary({...data,position:{...data.position,capturedScore:-1}},now).text,'Pending');
 assert.equal(summary({...data,position:{...data.position,scoreStatus:undefined}},now).text,'Pending');
 assert.equal(summary({...data,receivedAt:now+1},now),null);
 const provisional=summary({...data,position:{...data.position,rank:2,scoreStatus:'provisional',rankedCount:8}},now);
 assert.equal(provisional.text,'#2 / 8*');assert.equal(provisional.partial,true);
});
