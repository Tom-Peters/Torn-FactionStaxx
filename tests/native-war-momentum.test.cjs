'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const part=src.slice(src.indexOf('function fsWarPaceSamples('),src.indexOf('function fsFinishElapsed('));
const {samples,pace,finish}=new Function(part+'return {samples:fsWarPaceSamples,pace:fsWarPace,finish:fsPaceWarFinish}')();
const H=3600000,M=60000,start=1700000000000;
test('official samples require sufficient fresh observations, dedupe and reset on correction or long gaps',()=>{
 let rows=[];for(let i=0;i<=10;i++)rows=samples(rows,{ours:100+i*2,theirs:80+i},start+i*M,start+i*M);
 const now=start+10*M;
 assert.deepEqual(pace(rows,now,{ours:120,theirs:90}),{ours:120,theirs:60,net:60,minutes:10});
 assert.equal(pace(rows,now+121000,{ours:120,theirs:90}),null);
 assert.equal(pace(rows,now,{ours:119,theirs:90}),null);
 assert.equal(samples(rows,{ours:120,theirs:90},now,now).length,rows.length);
 assert.equal(samples(rows,{ours:119,theirs:91},now+M,now+M).length,1);
 assert.equal(samples(rows,{ours:121,theirs:91},now+6*M,now+6*M).length,1);
 assert.equal(pace(rows.slice(-3),now,{ours:120,theirs:90}),null);
});
test('pace projection handles wins, reversals, target decay and horizon',()=>{
 assert.deepEqual(finish(start,800,1000,start+H,100),{side:'Win',end:start+3*H});
 assert.deepEqual(finish(start,100,1000,start+H,-550),{side:'Loss',end:start+3*H});
 assert.deepEqual(finish(start,990,1000,start+23*H,0),{side:'Win',end:start+24*H});
 assert.equal(finish(start,0,1000,start+H,0),null);
 assert.equal(finish(start,100,1000,start+H,10),null);
 assert.equal(finish(start,1000,1000,start+H,10),null);
});
