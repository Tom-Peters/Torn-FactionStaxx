'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const start=src.indexOf('function renderOpponentScouting('),end=src.indexOf('\nfunction ',start+1),section=src.slice(start,end);
const load=section.slice(section.indexOf('async function load(force=false)'),section.indexOf('\n void load();'));
function fixture(){
 let active=true,release;const pending=new Promise(r=>release=r),draws=[],calls=[],selections=[];
 const status={textContent:''},refresh={disabled:false},matrix={replaceChildren(){}},playerActivity={replaceChildren(){}},prefs={target:7};
 const match={warId:12,opponentId:34},member={id:7,name:'Fixture',level:50},history={phase:match,history:{opponentId:34,at:1,wars:[{warId:56}]},scoutingRoster:{members:[member]}};
 const deps={live:()=>active,v3:async route=>{calls.push(route);if(route.includes('includeRoster'))return history;if(route.includes('report='))return pending;throw Error('unexpected route '+route);},fsScoutingSharedRoster:r=>r?.scoutingRoster?{members:r.scoutingRoster.members,source:'CoreStaxx',observedAt:1}:null,fsOfficialFactionRead:async()=>{throw Error('unexpected direct request');},fsScoutingWars:w=>w,fsScoutingRows:(m,w,reports)=>[{id:m[0].id,known:reports.size}],status,refresh,matrix,playerActivity,prefs,selectPlayer:id=>selections.push(id),draws,warId:12,opponentId:34,auth:'fixture'};
 const run=new Function(...Object.keys(deps),'let busy=false,estimateBusy=false,reportsLoading=false,rows=[],wars=[],reports=new Map(),estimates=new Map(),estimateAccess=null;function draw(){draws.push({loading:reportsLoading,known:rows[0]?.known,text:status.textContent});}'+load+'return load;')(...Object.values(deps));
 return {run,draws,calls,selections,refresh,finish:()=>release({phase:match,report:{warId:56,opponentId:34,members:[member]}}),invalidate:()=>active=false};
}
test('scouting displays roster before historical reports finish, then replaces pending scores',async()=>{
 const f=fixture(),run=f.run();await new Promise(setImmediate);
 assert.equal(f.draws.length,1);assert.equal(f.draws[0].loading,true);assert.equal(f.draws[0].known,0);assert.match(f.draws[0].text,/Roster available.*Loading/);
 assert.equal(f.refresh.disabled,true);assert.deepEqual(f.selections,[]);
 f.finish();await run;
 assert.equal(f.draws.length,2);assert.equal(f.draws[1].loading,false);assert.equal(f.draws[1].known,1);assert.deepEqual(f.selections,[7]);assert.equal(f.refresh.disabled,false);
 assert.deepEqual(f.calls,['war-opponent-history?includeRoster=1','war-opponent-history?report=56']);
});
test('context invalidation prevents a late historical result repaint',async()=>{
 const f=fixture(),run=f.run();await new Promise(setImmediate);assert.equal(f.draws.length,1);f.invalidate();f.finish();await run;assert.equal(f.draws.length,1);assert.deepEqual(f.selections,[]);
});
test('pending scores are not presented as unavailable or interactive estimates',()=>{
 assert.match(section,/reportsLoading\?'Report loading':'Report unavailable'/);
 assert.match(section,/estimate.disabled=estimateBusy\|\|reportsLoading/);
 assert.match(section,/choose.disabled=reportsLoading/);
 assert.match(section,/Historical scores are loading; question marks are pending/);
 assert.doesNotThrow(()=>new Function(src));
});
