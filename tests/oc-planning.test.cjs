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
