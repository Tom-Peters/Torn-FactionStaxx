'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const select=new Function(src.slice(src.indexOf('function fsCoreLiveRosterSide('),src.indexOf('async function fsReadCoreLiveRosters('))+'return fsCoreLiveRosterSide')();
const now=1797173400000,friendly={timestamp:now-1000,members:[{id:1}]},enemy={timestamp:now-10000,members:[{id:3}]};
const data={status:'fresh',warId:2,opponentId:3,friendly,enemy};
test('shared roster requires exact war and side with original fresh observation',()=>{
 assert.equal(select(data,2,3,1,1,now),friendly);
 assert.equal(select(data,2,3,1,3,now),enemy);
 assert.equal(select(data,2,3,1,3,now+5000),null);
 assert.equal(select(data,4,3,1,3,now),null);
 assert.equal(select(data,2,4,1,3,now),null);
 assert.equal(select(data,2,3,1,9,now),null);
 assert.equal(select({...data,status:'budget-limited'},2,3,1,1,now),null);
 assert.equal(select({...data,friendly:{...friendly,timestamp:now+1}},2,3,1,1,now),null);
 assert.equal(select({...data,friendly:{...friendly,members:[]}},2,3,1,1,now),null);
});
test('both live consumers share the same backend read with bounded wait and direct fallback',()=>{
 const loop=src.slice(src.indexOf('async function fsPollOfficialWar('),src.indexOf('let fsPrewarRosterScope'));
 assert.ok(loop.includes('sharedRosters??=fsReadCoreLiveRosters'));
 assert.ok(loop.includes('return body||fsReadWarRoster'));
 assert.ok(loop.includes('if(roster)body=await readRoster(id)'));
 assert.ok(loop.includes("fsLiveFeedSection(feed,kind,w)"));
 assert.ok(loop.includes('fsReadCoreLiveTelemetry(kind,w,id,route,key)'));
 assert.ok(loop.includes('fsOfficialFactionRead(id,route)'));
 assert.ok(src.includes("v3('war-native-roster?view=live'"));
 assert.ok(src.includes('timer=setTimeout(()=>resolve(null),2500)'));
});

test('shared chain and score preserve freshness independently and reject mismatched war',()=>{
 const read=new Function('faction','fsParseOfficialChain','fsParseOfficialScore',src.slice(src.indexOf('function fsCoreLiveTelemetryBody('),src.indexOf('async function fsReadCoreLiveTelemetry('))+'return fsCoreLiveTelemetryBody')(1,b=>b.chain,b=>b.rankedwars);
 const body={timestamp:now-14000,chain:{current:30,timeout:60}};
 const chain={status:'fresh',kind:'chain',warId:2,opponentId:3,body};
 assert.equal(read(chain,'chain',2,3,now),body);
 assert.equal(read(chain,'chain',2,3,now+1000),null);
 assert.equal(read(chain,'chain',2,4,now),null);
 assert.equal(read(chain,'score',2,3,now),null);
 const scoreBody={timestamp:now-29000,rankedwars:[{}]};
 const score={...chain,kind:'score',body:scoreBody};
 assert.equal(read(score,'score',2,3,now),scoreBody);
 assert.equal(read(score,'score',2,3,now+1000),null);
 assert.equal(read({...score,body:{timestamp:now+1}},'score',2,3,now),null);
 assert.ok(src.includes("v3('war-native-roster?view=live-telemetry&kind='+kind"));
 assert.ok(src.includes('||fsOfficialFactionRead(id,route)'));
});
