'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const start=src.indexOf('function fsNativeFriendlyNet('),end=src.indexOf('function fsNativeFriendlyMetric(',start);
assert.ok(start>=0&&end>start,'friendly net fallback implementation exists');
const friendlyNet=new Function('fsNativeEarned',src.slice(start,end)+'return fsNativeFriendlyNet')(
 row=>Number.isFinite(row?.earned)?row.earned:null);

test('21 earned and nine hits, with no reported given, shows provisional 21 net',()=>{
 const result=friendlyNet({earned:21},{war:{hits:9},conceded:{respect:null}});
 assert.deepEqual(result,{value:21,assumed:true});
});
test('explicit zero given yields 21 net without fallback marker',()=>{
 assert.deepEqual(friendlyNet({earned:21},{war:{hits:9},conceded:{respect:0}}),{value:21,assumed:false});
});
test('recorded conceded respect is deducted from official earned score',()=>{
 assert.deepEqual(friendlyNet({earned:21},{war:{hits:9},conceded:{respect:3},netRespect:99}),{value:18,assumed:false});
});
test('roster-only rows do not assume zero conceded when attribution is missing',()=>{
 assert.deepEqual(friendlyNet({earned:21},{id:123,name:'Member'}),{value:null,assumed:false});
 assert.deepEqual(friendlyNet({earned:21},null),{value:null,assumed:false});
});
test('existing backend net remains available when official earned is unknown',()=>{
 assert.deepEqual(friendlyNet({earned:null},{netRespect:4}),{value:4,assumed:false});
});
test('native row, sorting and expanded detail use one net calculation',()=>{
 assert.match(src,/if\(key==='net'\)return fsNativeFriendlyNet\(row,p\)\.value/);
 assert.match(src,/const net=fsNativeFriendlyNet\(row,impact\)/);
 assert.match(src,/net\.assumed\?'\*'/);
 assert.match(src,/net:enemy\?null:fsNativeFriendlyNet\(row,impact\)/);
 const part=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)+1));
 const summary=new Function(part('function fsNativeImpactNumber(','function fsNativeFriendlyNet(')+part('function fsExpandedCombatSummary(','function fsRenderExpandedCombat(')+'return fsExpandedCombatSummary')();
 const row={earned:21},impact={war:{hits:9},conceded:{respect:null}};
 const m=summary({enemy:false,earned:row.earned,impact,net:friendlyNet(row,impact),place:{country:'Torn'},last:null});
 assert.equal(m.metrics.find(x=>x[0]==='Net')[1],'21*');
 assert.match(m.note,/Provisional/);
 assert.doesNotThrow(()=>new Function(src));
 assert.doesNotMatch(src,/[^\x00-\x7f]/);
});
