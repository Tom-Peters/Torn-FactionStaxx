const test=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'../FactionStaxx.user.js'),'utf8');
test('OC planning distinguishes captured rewards, conditional scenarios and capacity proxy',()=>{
 const a=source.indexOf("if(ocView==='planning')"),b=source.indexOf("if(ocView==='optimise')",a);
 assert.ok(a>=0&&b>a);
 const body=source.slice(a,b);
 for(const text of ['Captured daily gross','7-day pace scenario','Gross / slot-day','Higher-level development opportunities','Gross before payouts','not guaranteed earnings','ocPlanFresh'])assert.ok(body.includes(text),text);
 assert.match(body,/p.dailyGross===null/);
 assert.doesNotMatch(body,/v3\(|fetch\(|XMLHttpRequest/);
});

test('full userscript compiles after planning changes',()=>assert.doesNotThrow(()=>new Function(source)));

test('OC next actions are the default and require fresh complete evidence',()=>{
 assert.match(source,/ocView='readiness'/);
 const a=source.indexOf("if(ocView==='readiness')"),b=source.indexOf("if(ocView==='planning')",a);
 assert.ok(a>=0&&b>a);
 const body=source.slice(a,b);
 for(const text of ['!liveSnapshot','!ocPlanFresh','Array.isArray(c.actions)','cpr-low','item-missing','member-unavailable','Expires within 24 hours','Faction allocation first','No automatic joining'])assert.ok(body.includes(text),text);
 assert.doesNotMatch(body,/v3\(|fetch\(|XMLHttpRequest/);
 assert.doesNotThrow(()=>new Function(source));
});

test('OC bottlenecks distinguish current shortages from historical evidence and expiry warnings',()=>{
 const a=source.indexOf("if(ocView==='bottlenecks')"),b=source.indexOf("if(ocView==='planning')",a);
 assert.ok(a>=0&&b>a);
 const body=source.slice(a,b);
 for(const text of ['!liveSnapshot','!ocPlanFresh','Vacancies without eligible CPR','Role development priorities','not predicted failure probabilities','not a vacancy history','Do not join below 60%','minimumSamples'])assert.ok(body.includes(text),text);
 assert.doesNotMatch(body,/v3\(|fetch\(|XMLHttpRequest/);
 assert.doesNotThrow(()=>new Function(source));
});
