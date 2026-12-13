'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(require.resolve('../FactionStaxx.user.js'),'utf8');
const code=src.slice(src.indexOf('function fsHubTodayProgress('),src.indexOf('function fsHubDrawToday('));
const model=new Function(code+'return fsHubTodayProgress')();
const now=Date.UTC(2026,11,13,12),day=Date.UTC(2026,11,13);
test('today summary preserves known zero and missing captured evidence',()=>{
 const result=model({at:now-1000,activity:{totals:{gymEnergy:200,attacks:0,xanax:null}}},{at:now-2000,data:{day,phase:'training',fields:[{target:100,actual:120,met:true},{target:3,actual:null,met:false}]}},now);
 assert.deepEqual(result.activity.metrics.map(m=>m.value),[200,0,null]);assert.deepEqual(result.targets,{at:now-2000,total:2,known:1,met:1});
});
test('expired, future, historical and paused observations are not represented as current',()=>{
 const log={at:now-120000,activity:{totals:{attacks:3}}},o={at:now-30000,data:{day,phase:'training',fields:[]}};
 assert.deepEqual(model(log,o,now),{activity:null,targets:null});
 assert.equal(model({...log,at:now+1},null,now).activity,null);
 assert.equal(model(null,{...o,at:now,data:{...o.data,day:day-86400000}},now).targets,null);
 assert.equal(model(null,{...o,at:now,data:{...o.data,phase:'war'}},now).targets,null);
});
test('home summary only consumes existing scoped snapshots and leaves war workspace alone',()=>{
 const body=src.slice(src.indexOf('function fsHubDrawToday('),src.indexOf('function fsUiDrawHome(){'));
 assert.match(body,/warWorkspaceActive\(\)/);assert.match(body,/ownItemCache.get\(identity.id/);assert.match(body,/readFeatureCache\('objectives','objectives\?period=today',auth\)/);
 assert.doesNotMatch(body,/\bv3\(|tornRead\(|readOwnItemUsage\(|fetchFeatureCached\(/);
 assert.ok(src.includes('fsHubDrawToday(featureBody)'));
});
