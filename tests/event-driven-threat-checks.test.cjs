'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const a=src.indexOf('function fsPersonalThreatSchedule('),b=src.indexOf('async function fsPollPersonalFights(',a);
const schedule=new Function(src.slice(a,b)+'return fsPersonalThreatSchedule')();
const now=1000000,cache=(state='ready',attempt=now)=>({ownState:state,attempt,busy:false,threatDue:0});
test('hospital transition requests an early refresh but respects minimum interval',()=>{
 const c=cache();assert.equal(schedule(c,'hospital',now+1000),false);
 assert.equal(c.threatDue,now+301000);
 assert.equal(schedule(c,'hospital',now+59999),false);
 assert.equal(schedule(c,'hospital',now+60000),true);
 c.attempt=now+60000;c.threatDue=0;
 assert.equal(schedule(c,'hospital',now+120000),false);
});
test('release triggers refresh, temporary unknown status does not create false transitions',()=>{
 const c=cache('hospital',now-60000);
 assert.equal(schedule(c,'unknown',now),false);assert.equal(c.ownState,'hospital');
 assert.equal(schedule(c,'ready',now),true);
 const d=cache('unknown',now-60000);
 assert.equal(schedule(d,'hospital',now),false);assert.equal(d.threatDue,0);
});
test('pending transitions survive in-flight request and ordinary polling remains five minutes',()=>{
 const c=cache('ready',now-60000);c.busy=true;
 assert.equal(schedule(c,'hospital',now),false);assert.ok(c.threatDue>now);
 c.busy=false;assert.equal(schedule(c,'hospital',now+100),true);
 const d=cache();assert.equal(schedule(d,'ready',now+299999),false);assert.equal(schedule(d,'ready',now+300000),true);
 assert.equal(schedule(cache('unknown',0),'unknown',now),true);
});
test('response refreshes all tactical views and keeps private history on device',()=>{
 assert.match(src,/fsPersonalThreatSchedule\(cache,fsOwnWarAvailability\(now\),now\)/);
 assert.match(src,/cache\.busy=true;cache\.attempt=now;cache\.threatDue=0/);
 assert.match(src,/finally\{cache\.busy=false;if\(cache===fsPersonalFights&&key===fsPersonalFightKey\(\)\)fsQueueLiveTacticalRefresh\(\);\}/);
 assert.match(src,/api\.torn\.com\/v2\/user\/attacksfull/);
 assert.doesNotThrow(()=>new Function(src));
});
