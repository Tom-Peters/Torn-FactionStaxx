const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync('FactionStaxx.user.js','utf8');
const start=src.indexOf('function fsFactionReferenceHealthRows('),end=src.indexOf('function renderApiHealth(',start);
const rows=new Function(src.slice(start,end)+';return fsFactionReferenceHealthRows')();
const now=1797198500000;
const entry=(patch={})=>({enabled:true,status:'fresh',observedAt:now-1000,lastAttemptSlotAt:now-60000,collection:'eligible',...patch});
const get=(patch,t=now)=>rows({factionReferences:{gyms:entry(patch)}},t)[0];
test('missing old worker projection is unknown, never zero or disabled',()=>{
 assert.equal(rows(null,now).length,4);
 for(const r of rows({},now)){assert.equal(r.state,'Unknown');assert.equal(r.ageMs,null);assert.equal(r.lastAttemptSlotAt,null);}
});
test('reference state retains observation age, deferral and explicit disablement',()=>{
 assert.equal(get().state,'Fresh');assert.equal(get().ageMs,1000);
 assert.equal(get().lastAttemptSlotAt,now-60000);
 assert.equal(get({collection:'deferred-for-war'}).collection,'Deferred for war');
 assert.equal(get({enabled:false,status:'disabled',collection:'disabled'}).state,'Disabled');
 assert.equal(get({status:'unavailable',observedAt:null}).state,'Unavailable');
 assert.equal(get({observedAt:now+1}).state,'Unknown');
 assert.equal(get({lastAttemptSlotAt:now+1}).lastAttemptSlotAt,null);
 assert.equal(get({},now+86400000).state,'Stale');
 assert.equal(get({},now+604800000).state,'Unavailable');
 assert.equal(get({status:'stale'}).state,'Stale');
 assert.equal(get({collection:'__proto__'}).collection,'Collection status unknown');
});
test('reference monitoring uses existing leadership API health payload and polling',()=>{
 const render=src.slice(end,src.indexOf('function renderCircleHome(',end));
 assert.match(render,/fsFactionReferenceHealthRows\(report.catalogues,Date.now\(\)\)/);
 assert.match(render,/inner_circle/);
 assert.match(render,/stats_all/);
 assert.equal((render.match(/await v3\(/g)||[]).length,1);
 assert.match(render,/v3\('api-health','GET',auth\)/);
 assert.doesNotThrow(()=>new Function(src));
});

test('blood withdrawal log catalogue shares the same diagnostics without additional reads',()=>{
 const r=rows({factionReferences:{bloodlogtypes:entry()}},now).find(x=>x.kind==='bloodlogtypes');
 assert.equal(r.state,'Fresh');assert.equal(r.ageMs,1000);
});
