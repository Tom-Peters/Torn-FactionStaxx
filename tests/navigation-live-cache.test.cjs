'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const section=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i+a.length);assert.ok(i>=0&&j>i);return src.slice(i,j)};
const pure=new Function(section('function fsNavFresh(','function fsNavForVerified(')+'return {fsNavFresh,fsNavMatches,fsNavScore,fsNavChain,fsNavEnergy,fsNavRadar,fsNavSample}')();
const now=1760000000000,id=123,warId=45,opponentId=67,expires=now+600000;
const scope={v:1,id,warId,opponentId,expires},session={id,expires},resume={id,warId,opponentId,activeWar:true,bar:true,at:now-1000};
test('navigation snapshot is restricted to the same valid account, session and active war',()=>{
 assert.equal(pure.fsNavMatches(scope,id,session,resume,now),true);
 for(const bad of [{id:124},{warId:46},{opponentId:68},{expires:expires+1},{v:2}])assert.equal(pure.fsNavMatches({...scope,...bad},id,session,resume,now),false);
 for(const bad of [{activeWar:false},{bar:false},{at:now-300000},{at:now+1}])assert.equal(pure.fsNavMatches(scope,id,session,{...resume,...bad},now),false);
 assert.equal(pure.fsNavMatches(scope,id,session,resume,expires),false);
});
test('zero remains known; missing, malformed, future or expired readings are rejected',()=>{
 const sample=(value,age=0)=>({at:now-age,value});
 assert.equal(pure.fsNavScore(sample({ours:0,theirs:0,gap:0}),now).value.ours,0);
 assert.equal(pure.fsNavScore(sample({ours:1,theirs:2,gap:0}),now),null);
 assert.equal(pure.fsNavScore(sample({ours:0,theirs:0,gap:0},120001),now),null);
 assert.equal(pure.fsNavChain(sample({count:0,timeout:0}),now).value.count,0);
 assert.equal(pure.fsNavChain(sample({count:1,timeout:3},90001),now),null);
 assert.equal(pure.fsNavEnergy(sample({ours:0,theirs:null}),now).value.ours,0);
 assert.equal(pure.fsNavEnergy(sample({ours:null,theirs:null}),now),null);
 assert.equal(pure.fsNavEnergy(sample({ours:1,theirs:1},180001),now),null);
 assert.equal(pure.fsNavFresh(sample(0,-1),now,100),null);
});
test('older or failed results never replace the last successful observation or extend its age',()=>{
 const original={at:now-1000,value:5};
 assert.equal(pure.fsNavSample(original,9,now-2000,now,90000),original);
 assert.equal(pure.fsNavSample(original,null,now,now,90000),original);
 assert.equal(pure.fsNavSample(original,null,now,now+90001,90000),null);
 assert.deepEqual(pure.fsNavSample(original,0,now,now,90000),{at:now,value:0});
});
test('cached radar remains labelled and countdowns use original deadlines',()=>{
 const sample={at:now,value:{ready:2,unknown:1,hosp:[now+10000,now+600000,null]}};
 assert.match(pure.fsNavRadar(sample,now),/^Cached: 2 ready/);
 assert.match(pure.fsNavRadar(sample,now),/>=1 H/);
 assert.match(pure.fsNavRadar(sample,now+11000),/\? H/);
 assert.equal(pure.fsNavRadar(sample,now+90001),null);
});
test('verified restore preserves observation and poll timestamps without restoring private tactical feeds',()=>{
 const oldScore={at:now-15000,attempt:now-14000,value:{ours:10,theirs:2,gap:8}},oldChain={at:now-10000,value:{count:3,timeout:60,cooldown:0}};
 const record={...scope,score:oldScore,chain:oldChain,energy:{at:now,value:{ours:25,theirs:50}}};
 const reads={score:{at:0,value:null,observedAt:0},chain:{at:0,value:null,observedAt:0}};
 const restore=new Function('Date','statusBarAllowed','warMode','validId','fsReadNavSnapshot','readSession','resumeCache','fsResetLiveContext','fsLiveReads','fsNavScore','fsNavChain','fsNavRecord','fsNavHydrated','fsNavSerial','fsClearNavSnapshot','writeSession','fsNavSlot','session',
 section('function fsRestoreNavSnapshot(','function fsPaintNavResume(')+'return fsRestoreNavSnapshot')({now:()=>now},()=>true,()=> 'war',n=>Number.isSafeInteger(n)&&n>0,()=>record,()=>resume,'resume',()=>{},reads,pure.fsNavScore,pure.fsNavChain,null,{},'',()=>{},()=>{},'nav',session);
 restore({id,permissions:['war','status_bar'],war:{warId,opponentId}});
 assert.deepEqual(reads.score,{at:oldScore.attempt,value:oldScore.value,observedAt:oldScore.at});
 assert.deepEqual(reads.chain,{at:oldChain.at,value:oldChain.value,observedAt:oldChain.at});
 assert.equal(reads.energy,undefined);
});
test('navigation uses cached read-only state before connect and keeps the real API verification',()=>{
 const boot=section('async function resumeOrRecognize(){','compactSkin.textContent+=');
 assert.match(boot,/identityKeyProof===resume\.proof/);
 assert.ok(boot.indexOf('fsReadNavSnapshot')<boot.indexOf('await connect()'));
 assert.match(src,/barText\.textContent='CACHED'/);
 assert.match(src,/function invalidateConnection\(\)\{[^\n]*fsClearNavSnapshot\(\)/);
 assert.match(src,/fsNavForVerified\(\)\?\.energy/);
 assert.doesNotThrow(()=>new Function(src));
});
