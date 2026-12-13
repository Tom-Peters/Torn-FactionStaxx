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
