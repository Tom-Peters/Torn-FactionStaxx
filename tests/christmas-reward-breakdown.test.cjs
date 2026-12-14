'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const a=src.indexOf('// BEGIN CHRISTMAS REWARD CLASSIFICATION'),b=src.indexOf('// END CHRISTMAS REWARD CLASSIFICATION');
assert.ok(a>=0&&b>a);
const {breakdown,estimate}=new Function(src.slice(a,b)+'\nreturn {breakdown:fsCtRewardBreakdown,estimate:fsCtRewardEstimate};')();
const now=100000000,snapshot={source:'CoreStaxx',at:now-1,items:[{id:1,price:100}]};
const row=(id,title)=>({id,details:{title}});
const annotation=(kind,id=1,coupons=null,bucks=null)=>({kind,items:[{id,quantity:2}],coupons,bucks});
const rows=[row('a','Present'),row('b','Present'),row('c','Purchase'),row('d','Chest'),row('e','Santa'),row('f','Hangman')];
const manual={a:annotation('present',1,0,3),c:annotation('shop'),d:annotation('chest',2),e:annotation('game'),f:annotation('game')};
test('reward groups preserve review coverage, overrides and unknown prices',()=>{
 const d=breakdown(rows,manual,snapshot,now),p=d.find(x=>x.kind==='present'),c=d.find(x=>x.kind==='chest'),g=d.find(x=>x.kind==='game');
 assert.equal(p.activities,2);assert.equal(p.reviewed,1);assert.equal(p.value,200);
 assert.equal(p.coupons,0);assert.equal(p.couponRecords,1);assert.equal(p.bucks,3);
 assert.equal(c.value,null);assert.equal(c.unknown,1);
 assert.equal(g.activities,2);assert.equal(g.value,400);assert.equal(d.some(x=>x.kind==='santa'),false);
 assert.equal(d.find(x=>x.kind==='shop').value,null);assert.equal(d.find(x=>x.kind==='shop').excluded,true);
 assert.equal(d.reduce((sum,x)=>sum+(x.value??0),0),estimate(manual,snapshot,now).value);
});
test('missing or stale prices stay unknown while counts survive',()=>{
 for(const prices of [null,{...snapshot,at:now-86400000},{...snapshot,source:'Torn'}]){
  const d=breakdown(rows,manual,prices,now);
  assert.ok(d.every(x=>x.value===null));assert.equal(d.reduce((n,x)=>n+x.activities,0),rows.length);
  assert.equal(d.find(x=>x.kind==='present').bucks,3);
 }
 assert.deepEqual(breakdown([],{},snapshot,now),[]);
 assert.equal(breakdown(rows,null,snapshot,now),null);
});
test('duplicate activities and orphaned or invalid annotations fail closed',()=>{
 assert.equal(breakdown([...rows,rows[0]],manual,snapshot,now),null);
 assert.equal(breakdown(rows,{...manual,missing:annotation('present')},snapshot,now),null);
 assert.equal(breakdown(rows,{...manual,a:{kind:'invalid'}},snapshot,now),null);
 const special=JSON.parse('{"__proto__":{"kind":"present","items":[],"coupons":0,"bucks":null}}');
 assert.equal(breakdown([row('__proto__','Gift')],special,snapshot,now)[0].reviewed,1);
});
test('UI labels estimates and keeps journal and competition separate',()=>{
 const ui=src.slice(src.indexOf('function renderChristmasRewardEvidence('),src.indexOf('// END CHRISTMAS REWARD EVIDENCE LEDGER'));
 assert.ok(ui.includes('Rewards by activity type (manual)'));
 assert.ok(ui.includes('Never add these totals to the session journal'));
 assert.ok(ui.includes('Partial estimated item value'));
 assert.ok(ui.includes('Excluded from earnings estimates'));
 assert.ok(ui.includes('fsCtRewardBreakdown(rows,manual,snapshot,Date.now())'));
 assert.equal((ui.match(/\bv3\(/g)||[]).length,1);
 assert.doesNotMatch(ui,/\b(?:setInterval|setTimeout|MutationObserver|GM_xmlhttpRequest|dispatchEvent)\s*\(/);
});
