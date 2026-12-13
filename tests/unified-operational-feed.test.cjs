'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
test('native operational reads coalesce only within the same authenticated war and scope',async()=>{
 const start=src.indexOf('let fsOperationalRead='),end=src.indexOf('async function fsPollNativeImpact()',start);
 assert.ok(start>=0&&end>start);
 const session={token:'a'},verified={war:{warId:1,opponentId:2}};let context='war-a',calls=0,release;
 const v3=async url=>{calls++;if(calls===1)await new Promise(r=>release=r);return {operationalVersion:1,contributionScope:url.split('scope=')[1],phase:{...verified.war},asOf:Date.now()};};
 const read=new Function('session','verified','fsNativeCombatKey','v3','fsDashboardReadScope','featureCacheRevision',src.slice(start,end)+'return fsReadOperationalFeed')(session,verified,()=>context,v3,()=>context,0);
 const a=read('a','members'),b=read('a','members');assert.equal(calls,1);release();assert.deepEqual(await a,await b);
 await read('a','members');assert.equal(calls,1);
 await read('a','all');assert.equal(calls,2);
 session.token='b';context='war-b';assert.equal(await read('a','all'),null);
 await read('b','members');assert.equal(calls,3);
});
test('native consumers retain independent legacy fallbacks',()=>{
 assert.ok(src.includes("shared?.contributionStatus==='available'?shared:await v3('war-contribution?scope='+scope"));
 assert.ok(src.includes("shared||await v3('war-native-combat','GET',auth)"));
});
