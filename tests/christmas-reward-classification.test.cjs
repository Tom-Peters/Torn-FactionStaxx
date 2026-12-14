'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const a=src.indexOf('// BEGIN CHRISTMAS REWARD CLASSIFICATION'),b=src.indexOf('// END CHRISTMAS REWARD CLASSIFICATION');
assert.ok(a>=0&&b>a);
const {kind,items,annotation,annotations,estimate}=new Function(src.slice(a,b)+'\nreturn {kind:fsCtActivityKind,items:fsCtRewardItems,annotation:fsCtRewardAnnotation,annotations:fsCtRewardAnnotations,estimate:fsCtRewardEstimate};')();
const sample=(kind='chest',coupons=null,bucks=null)=>({kind,items:[{id:206,quantity:2},{id:100,quantity:3}],coupons,bucks});
test('activity labels are suggestions; spending and collection take precedence',()=>{
 for(const [title,k] of [['Christmas town gift','present'],['Combination chest','chest'],['Gold key','key'],['Santa gift','santa'],['Santa Clawz','game'],['Spin the Wheel','wheel'],['Coupon exchange','shop'],['Christmas Bucks spent','shop'],['Snow globe','collection'],['Prize coupon','coupon'],['Christmas Bucks','bucks'],['Unrecognised event','unknown']])assert.equal(kind(title),k);
});
test('manual item lines combine quantities and reject malformed or oversized inputs',()=>{
 assert.deepEqual(items('2 x 206\n3 X 206\n1 x 100'),[{id:100,quantity:1},{id:206,quantity:5}]);
 for(const text of ['0 x 206','1 x 0','-1 x 206','1.5 x 206','99999 x 206\n2 x 206','1 x Xanax'])assert.equal(items(text),null);
 assert.deepEqual(items(''),[]);
 assert.equal(annotation({...sample(),coupons:-1}),null);
 assert.equal(annotation({...sample(),items:[{id:206,quantity:1},{id:206,quantity:1}]}),null);
 assert.equal(annotation({...sample(),source:'verified'}).source,'manual');
});
test('annotations link only to existing ledger IDs and safely preserve unknowns',()=>{
 const rows=[{id:'log-1'}];
 assert.equal(annotations({'log-2':sample()},rows),null);
 assert.equal(annotations({'log-1':sample()},rows)['log-1'].bucks,null);
 const special=annotations(JSON.parse('{"__proto__":'+JSON.stringify(sample())+'}'),[{id:'__proto__'}]);
 assert.equal(Object.getPrototypeOf(special),null);
 assert.equal(special.__proto__.source,'manual');
});
test('fresh shared prices are estimated, missing prices stay unknown and spending is excluded',()=>{
 const now=100000000,snapshot={source:'CoreStaxx',at:now-1,items:[{id:206,price:100}]};
 const data={one:sample('chest',0,3),two:sample('shop',5,6),three:sample('unknown',2,3)};
 const r=estimate(data,snapshot,now);
 assert.equal(r.value,200);assert.equal(r.priced,1);assert.equal(r.unknown,1);assert.equal(r.excluded,2);
 assert.equal(r.coupons,0);assert.equal(r.bucks,3);
 for(const s of [null,{...snapshot,source:'Torn API'},{...snapshot,at:now-86400000},{...snapshot,at:now+1}])assert.equal(estimate(data,s,now).value,null);
 assert.equal(estimate({},snapshot,now).coupons,null);
});
test('ledger UI does not treat manual values as competition evidence or fall back to direct prices',()=>{
 const ui=src.slice(src.indexOf('function renderChristmasRewardEvidence('),src.indexOf('// END CHRISTMAS REWARD EVIDENCE LEDGER'));
 assert.match(ui,/Suggested category:/);
 assert.match(ui,/current\[editing\]=entry/);
 assert.match(ui,/excluded from competition scores/);
 assert.match(ui,/fsChristmasSharedPrices\(await v3\('item-prices','GET',auth\)/);
 assert.match(ui,/No direct fallback/);
 assert.doesNotMatch(ui,/fsChristmasLoadPrices\(/);
});

test('manual review coverage never treats empty item lists as known zero or complete event totals',()=>{
 const coverage=new Function(src.slice(a,b)+'\nreturn fsCtRewardCoverage;')();
 const rows=[{id:'one'},{id:'two'},{id:'three'},{id:'four'}];
 const manual=annotations({one:sample('chest',0,null),two:{...sample('present',null,3),items:[]},three:sample('shop',2,2)},rows);
 assert.deepEqual(coverage(rows,manual),{activities:4,annotated:3,remaining:1,eligible:2,items:1,coupons:1,bucks:1});
 assert.equal(coverage(rows,null),null);
 assert.deepEqual(coverage([],{}),{activities:0,annotated:0,remaining:0,eligible:0,items:0,coupons:0,bucks:0});
});
test('manual annotations can be removed without deleting imported activity or affecting scores',()=>{
 const ui=src.slice(src.indexOf('function renderChristmasRewardEvidence('),src.indexOf('// END CHRISTMAS REWARD EVIDENCE LEDGER'));
 assert.match(ui,/Remove manual annotation/);
 assert.match(ui,/!e\.isTrusted\|\|!active\(\)/);
 assert.match(ui,/The imported activity will be retained/);
 assert.match(ui,/JSON\.stringify\(latest\[id\]\)!==JSON\.stringify\(current\[id\]\)/);
 assert.match(ui,/delete latest\[id\];localStorage\.setItem\(annotationKey/);
 assert.match(ui,/Partial self-reported totals only/);
 assert.match(ui,/Needs manual review/);
 assert.match(ui,/Manually reviewed/);
});
