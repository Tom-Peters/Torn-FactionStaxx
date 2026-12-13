'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const shared=new Function(src.slice(src.indexOf('function fsSharedWarPace('),src.indexOf('// Find the earliest signed lead crossing'))+'return fsSharedWarPace')();
const M=60000,now=1700000000000;
const p={ours:120,theirs:60,net:60,minutes:15,from:now-16*M,at:now-M,samples:4,last:{ours:130,theirs:65},source:'CoreStaxx'};
const score={ours:140,theirs:70};
test('shared momentum works without waiting for local observations and expires by source timestamp',()=>{
 assert.equal(shared(p,now,score),p);
 assert.equal(shared(p,now+7*M,score),null);
 assert.equal(shared({...p,at:now+1},now,score),null);
 assert.equal(shared({...p,minutes:1},now,score),null);
 assert.equal(shared({...p,net:99},now,score),null);
 assert.equal(shared({...p,samples:2},now,score),null);
 assert.equal(shared(p,now,null),null);
});
test('score corrections invalidate shared momentum and live pace takes precedence',()=>{
 assert.equal(shared(p,now,{ours:129,theirs:70}),null);
 assert.equal(shared(p,now,score,[{at:now,ours:129,theirs:70}]),null);
 assert.equal(shared(p,now,score,[{at:now-10*M,ours:110,theirs:55}]),p);
 assert.match(src,/fsWarPace\(fsFinishPaceSamples,now,snapshot\)\?\?shared/);
 const poll=src.slice(src.indexOf('async function fsPollNativeCombatFeed('),src.indexOf('function fsNativeMemberKey('));
 const reset=poll.indexOf('fsFinishSharedMomentum={key,data:null}');
 const keyCheck=poll.indexOf('if(fsNativeCombatKey()!==key)return;');
 const matchCheck=poll.indexOf("if(r?.phase?.warId!==verified.war.warId||!Array.isArray(r.rows)||!Array.isArray(r.friendly)||!r.energy)throw Error('Combat summary unavailable')");
 const update=poll.indexOf('fsFinishSharedMomentum={key,data:r.momentum??null}');
 assert.ok(reset>=0&&reset<keyCheck&&keyCheck<matchCheck&&matchCheck<update);
 assert.ok(update<poll.indexOf('cache.data='));
});
