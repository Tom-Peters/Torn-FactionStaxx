'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const between=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i+a.length);assert.ok(i>=0&&j>i);return src.slice(i,j)};
const tactical=new Function(between('function tacticalWorkerRoute(route){','async function v3Request(')+'return tacticalWorkerRoute')();
test('live war, session validation and resources bypass background queue',()=>{
 for(const route of ['war-advice','war-command-centre','war-orders','war-stacking','me','me?details','resources','resources?x'])assert.equal(tactical(route),true,route);
 for(const route of ['objectives?period=today','competitions','stats-all','admin?view=attention'])assert.equal(tactical(route),false,route);
});
test('background reporting stays within one lane during war',()=>{
 assert.match(src,/method==='GET'&&warWorkspaceActive\(\)&&!tacticalWorkerRoute\(route\)/);
 assert.match(src,/if\(background\)await beginBackgroundWorkerRead\(\)/);
 assert.match(src,/finally\{if\(background\)finishBackgroundWorkerRead\(\);?\}/);
 assert.match(src,/if\(backgroundWorkerReads<1\)/);
});
test('a temporary API fault shows a subtle reconnect warning only for an unexpired matching session',()=>{
 assert.match(src,/const valid=identity\?\.member&&verified\?\.id===identity\.id&&session\?\.expires>Date\.now\(\)/);
 assert.match(src,/connectionStatus\.dataset\.state=state/);
 assert.match(src,/const state=live&&\(identityWarning\|\|cooling\)\?'degraded'/);
 assert.match(src,/barRetryNotice\.hidden=!show/);
 assert.match(src,/lastWarUpdateLabel\(\)/);
 assert.match(src,/setReliabilityWarning\(e\.message\|\|'Torn API temporarily unavailable'\)/);
});
test('cached orders retain timestamp but expire normally and never survive auth revocation',()=>{
 assert.match(src,/const cachedOrders=!!\(ordersLastAt&&verified\?\.id===identity\?\.id&&session\?\.expires>Date\.now\(\)/);
 assert.match(src,/cachedOrders&&res\.status!==401&&res\.status!==403/);
 assert.match(src,/clearTimeout\(expiry\);expiry=setTimeout/);
 const revoke=between('function invalidateConnection(){','async function recognize(');
 assert.match(revoke,/fsClearWarDisplay\(\)/);
 assert.match(revoke,/lastWarDataAt=0;ordersLastAt=0/);
 assert.match(revoke,/session=null;verified=null/);
 assert.match(revoke,/clearOrders\('Faction access must be verified\.'\)/);
 const load=between('async function load(currentWar=false){','const briefingButton=');
 assert.match(load,/Date\.now\(\)-ordersLastAt<60000/);
 assert.match(load,/if\(verified&&!verified\.permissions\.includes\('war'\)\)/);
});
test('stale war-command snapshot is read only until a successful refresh',()=>{
 assert.match(src,/if\(data&&temporaryWorkerError\(e\)\)\{dataStale=true;issue\.disabled=true/);
 assert.match(src,/if\(dataStale\)return/); assert.match(src,/if\(!live\(\)\|\|mutating\|\|busy\|\|!data\?\.summary\)return/);
 assert.match(src,/function mutateIssue\(\)\{\s*if\(dataStale\)return/);
 assert.match(src,/data=r;dataStale=false;lastGood=Date\.now\(\);draw\(\)/);
 assert.doesNotThrow(()=>new Function(src));
});
