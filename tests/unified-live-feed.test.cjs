'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const select=new Function(src.slice(src.indexOf('function fsLiveFeedSection('),src.indexOf('async function fsReadUnifiedLiveFeed('))+'return fsLiveFeedSection')();
test('combined feed is scoped to current verified war and cannot substitute another lane',()=>{
 const war={warId:7,opponentId:8},section={status:'fresh'};
 const feed={version:1,...war,sections:{chain:section}};
 assert.equal(select(feed,'chain',war),section);
 assert.equal(select(feed,'score',war),null);
 assert.equal(select(feed,'chain',{...war,opponentId:9}),null);
 assert.equal(select({...feed,version:2},'chain',war),null);
});
test('poll requests one combined feed for due lanes and preserves independent fallbacks',()=>{
 const body=src.slice(src.indexOf('async function fsPollOfficialWar()'),src.indexOf('// Public roster reads are also needed in preparation'));
 assert.ok(body.includes("kind==='friendly'?'roster':kind"));
 assert.equal((body.match(/sharedFeed=fsReadUnifiedLiveFeed\(/g)||[]).length,1);
 assert.ok(body.includes('fsCoreLiveRosterSide(snapshot'));
 assert.ok(body.includes('fsCoreLiveTelemetryBody(snapshot'));
 assert.ok(body.includes('fsReadWarRoster(id'));
 assert.ok(body.includes('fsOfficialFactionRead(id,route)'));
});

test('roster-first requests opt in only for visible multi-lane polls, with one shared telemetry follow-up',()=>{
 const poll=src.slice(src.indexOf('async function fsPollOfficialWar()'),src.indexOf('// Public roster reads are also needed in preparation'));
 assert.ok(poll.includes('sections,visible&&sections.length>1'));
 assert.equal((poll.match(/sharedTelemetryFollowup\?\?=fsReadUnifiedLiveFeed\(/g)||[]).length,1);
 assert.ok(poll.includes('if(fsLiveContext()!==key)throw Error'));
 assert.ok(src.includes("preferRoster&&kinds.includes('roster')?'&prefer=roster':''"));
});
test('only same-war pending telemetry with missing or expired observations needs immediate shared retry',()=>{
 const slice=src.slice(src.indexOf('function fsPendingTelemetryKinds('),src.indexOf('async function fsPollOfficialWar('));
 const pending=new Function('fsLiveFeedSection',slice+'return fsPendingTelemetryKinds')(select);
 const w={warId:7,opponentId:8},now=1797173400000;
 const section=kind=>({...w,kind,status:'refreshing'});
 const feed={version:1,...w,sections:{roster:{...w,status:'fresh'},chain:section('chain'),score:section('score')}};
 assert.deepEqual(pending(feed,['roster','chain','score'],w,{chain:{value:{},observedAt:now-1000}},now),['score']);
 assert.deepEqual(pending(feed,['roster','chain','score'],w,{chain:{value:{},observedAt:now-15000}},now),['chain','score']);
 assert.deepEqual(pending({...feed,sections:{...feed.sections,score:{...section('score'),status:'budget-limited'}}},['score'],w,{},now),[]);
 assert.deepEqual(pending({...feed,warId:9},['chain'],w,{},now),[]);
 assert.deepEqual(pending({...feed,sections:{...feed.sections,roster:{status:'unavailable'}}},['chain'],w,{},now),[]);
});
