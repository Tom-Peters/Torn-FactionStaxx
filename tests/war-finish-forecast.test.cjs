'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const finishSrc=src.slice(src.indexOf('const fsFinishHour='),src.indexOf('function fsFinishElapsed('));
const chooseSrc=src.slice(src.indexOf('function fsFinishScoreChoice('),src.indexOf('function fsPaintWarFinish('));
const fixed=new Function(finishSrc+';return fsFixedWarFinish')();
const choose=new Function(chooseSrc+';return fsFinishScoreChoice')();
const H=3600000,start=1700000000000;
test('standard decay first step, later steps and maximum nonzero lead',()=>{
 assert.deepEqual(fixed(start,9900,10000,start+23*H),{side:'Win',end:start+24*H});
 assert.deepEqual(fixed(start,-5000,10000,start+24*H),{side:'Loss',end:start+73*H});
 assert.deepEqual(fixed(start,1,10000,start+24*H),{side:'Win',end:start+123*H});
 assert.equal(fixed(start,9900,10000,start+24*H).text,'Checking result');
 assert.equal(fixed(start,0,10000,start+24*H).text,'Tied');
 assert.equal(fixed(start,100,0,start+24*H).text,'Awaiting target');
});
test('score and forecast agree on a signed native snapshot or verified API fallback',()=>{
 const api={ours:100,theirs:80,gap:20};
 assert.deepEqual(choose(api,{nativeSigned:true,ours:125,theirs:80,net:45,lead:45}),{ours:125,theirs:80,gap:45,source:'native'});
 assert.equal(choose(api,{nativeSigned:false,lead:45}),null);
 assert.equal(choose(null,{nativeSigned:false,lead:20}),null);
 assert.deepEqual(choose(api,{nativeSigned:false,lead:20}),{...api,source:'api'});
 assert.deepEqual(choose(api,null),{...api,source:'api'});
});
test('only confirmed opening target is persisted and native/API conflict blocks score',()=>{
 assert.match(src,/fsFinishOpening&&fsFinishOpeningConfirmed/);
 assert.match(src,/Object\.hasOwn\(finish,'snapshot'\)\?finish\.snapshot/);
 assert.match(src,/fsFinishOpeningConfirmed=false/);
});

test('toolbar distinguishes pace from unchanged-lead scenarios and does not show a past finish',()=>{
 const short=new Function(src.slice(src.indexOf('function fsFinishShort('),src.indexOf('function fsPaintWarFinish('))+'return fsFinishShort')();
 assert.deepEqual(short({side:'Win',end:start+73*H},start),{text:'Win ~73h 00m held',side:'Win',mode:'held'});
 assert.deepEqual(short({side:'Win',end:start+73*H,projected:{side:'Loss',end:start+2*H}},start),{text:'Loss ~2h 00m pace',side:'Loss',mode:'pace'});
 assert.equal(short({side:'Win',end:start-1},start).mode,'unknown');
 assert.equal(short({text:'Tied'},start).text,'Tied');
});

test('inferred opening target can recover confirmation and rounding drift without overwriting confirmed target',()=>{
 const choice=new Function(src.slice(src.indexOf('function fsFinishOpeningChoice('),src.indexOf('function fsFinishForecast('))+'return fsFinishOpeningChoice')();
 assert.deepEqual(choice(null,false,5000,null,50,.5),{opening:10000,confirmed:false});
 assert.deepEqual(choice(10000,false,4900,10000,51,.49),{opening:10000,confirmed:true});
 assert.deepEqual(choice(10000,false,4802,null,52,.48),{opening:4802/.48,confirmed:false});
 assert.deepEqual(choice(10000,true,4802,null,52,.48),{opening:10000,confirmed:true});
 assert.deepEqual(choice(null,false,null,10000,0,1),{opening:10000,confirmed:true});
 assert.deepEqual(choice(10000,false,1,null,100,0),{opening:10000,confirmed:false});
});
