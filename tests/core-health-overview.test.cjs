'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const begin=src.indexOf('function fsCoreHealthOverview('),end=src.indexOf('function renderApiHealth(',begin);
const get=new Function(src.slice(begin,end)+'return fsCoreHealthOverview')();
const now=1797208000000;
const report=()=>({asOf:now-1000,feedFreshness:{roster:{status:'fresh',at:now-1000,maxAgeMs:15000},chain:{status:'fresh',at:now-15000,maxAgeMs:15000},score:{status:'not-applicable',at:null},medical:{status:'fresh',at:now+1,maxAgeMs:1000}},collector:{at:now-1000,ok:false},sharedBudgetEnabled:true,overview:{collectorBudget:{status:'cooldown',observedAt:now-1000,cooldownUntil:now+10000}},usage:{scope:'worker-isolate-and-transport',windowStart:now-60000,observedAt:now-1000,providers:{torn:{attempted:8,cacheHits:3,deduplicated:1,locallyThrottled:2,failed:1,providerLimited:0},ffscouter:{attempted:0,cacheHits:0,deduplicated:0,locallyThrottled:0,failed:0,providerLimited:0}}}});
test('health overview re-evaluates freshness and keeps unknown distinct from not applicable',()=>{
 const r=get(report(),now);assert.deepEqual(r.data,{fresh:1,stale:1,unknown:5,notApplicable:1});assert.equal(r.collector.state,'Last run incomplete');assert.equal(r.budget,'cooldown');
 const late=get(report(),now+61000);assert.equal(late.state,'Previous diagnostics');assert.equal(late.data.fresh,0);assert.equal(late.data.stale,3);assert.equal(late.budget,'Unknown');
});
test('reuse denominator includes local blocks and never presents unobserved activity as zero percent',()=>{
 const r=get(report(),now);assert.equal(r.providers[0].reused,4);assert.equal(r.providers[0].percent,28.6);assert.equal(r.providers[1].percent,null);
 const bad=report();bad.usage.providers.torn.cacheHits=null;assert.equal(get(bad,now).providers[0].percent,null);
 bad.usage.scope='account';assert.equal(get(bad,now).providers[0].attempted,null);
});
test('old, invalid or disabled reports remain distinct and future collector timestamp is unknown',()=>{
 const old=get({},now);assert.equal(old.data.unknown,8);assert.equal(old.state,'Unknown');assert.equal(old.budget,'Unknown');assert.equal(old.providers[0].reused,null);
 const r=report();r.collector.at=now+1;r.sharedBudgetEnabled=false;assert.equal(get(r,now).collector.state,'Unknown');assert.equal(get(r,now).budget,'Disabled');
 r.sharedBudgetEnabled=true;r.overview.collectorBudget.cooldownUntil=now-1;assert.equal(get(r,now).budget,'Unknown');
});
test('leadership summary uses the same single diagnostics request and no new polling',()=>{
 const render=src.slice(end,src.indexOf('\nfunction ',end+1));
 assert.match(render,/fsCoreHealthOverview\(report,Date.now\(\)\)/);assert.match(render,/inner_circle/);assert.match(render,/stats_all/);
 assert.equal((render.match(/await v3\(/g)||[]).length,1);assert.match(render,/v3\('api-health','GET',auth\)/);
 assert.doesNotThrow(()=>new Function(src));
});
