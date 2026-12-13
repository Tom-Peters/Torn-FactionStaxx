'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const helpers=new Function(src.slice(src.indexOf('function fsLiveLaneAge('),src.indexOf('async function fsPollOfficialWar('))+'return {fsLiveLaneInterval,fsRetainPendingLive,fsLiveObservationFresh}')();
const now=1797173400000,w={warId:7,opponentId:8};
const item=(value,age=1000,shared=true)=>({value,observedAt:now-age,shared});
test('only visible shared urgent lanes accelerate; personal fallback stays normal',()=>{
 const chain=item({count:25,timeout:60});
 assert.equal(helpers.fsLiveLaneInterval('chain',chain,true,now,30000),5000);
 assert.equal(helpers.fsLiveLaneInterval('chain',chain,false,now,30000),30000);
 assert.equal(helpers.fsLiveLaneInterval('chain',{...chain,shared:false},true,now,30000),30000);
 assert.equal(helpers.fsLiveLaneInterval('chain',item({count:25,timeout:200}),true,now,30000),30000);
 assert.equal(helpers.fsLiveLaneInterval('score',item({gap:-910,target:1000}),true,now,60000),10000);
 assert.equal(helpers.fsLiveLaneInterval('score',item({gap:800,target:1000}),true,now,60000),60000);
 const hospital=item(new Map([[1,{rawState:'Hospital',until:now+15000}]]));
 assert.equal(helpers.fsLiveLaneInterval('roster',hospital,true,now,15000),10000);
 assert.equal(helpers.fsLiveLaneInterval('friendly',hospital,true,now,15000),10000);
 assert.equal(helpers.fsLiveLaneInterval('roster',item(new Map([[1,{rawState:'Hospital',until:now+60000}]])),true,now,15000),15000);
});
test('pending worker results suppress direct fallback only while original observation remains valid',()=>{
 for(const status of ['refreshing','budget-limited']){
  const snapshot={...w,kind:'chain',status};
  assert.equal(helpers.fsRetainPendingLive(snapshot,item({count:30},14999),'chain',w,now),true);
  assert.equal(helpers.fsRetainPendingLive(snapshot,item({count:30},15000),'chain',w,now),false);
  assert.equal(helpers.fsRetainPendingLive(snapshot,item({count:30},-1),'chain',w,now),false);
  assert.equal(helpers.fsRetainPendingLive(snapshot,item(null),'chain',w,now),false);
  assert.equal(helpers.fsRetainPendingLive({...snapshot,warId:9},item({count:30}),'chain',w,now),false);
  assert.equal(helpers.fsRetainPendingLive({...snapshot,kind:'score'},item({count:30}),'chain',w,now),false);
 }
 assert.equal(helpers.fsRetainPendingLive({...w,status:'unavailable'},item(new Map()),'roster',w,now),false);
 assert.equal(helpers.fsRetainPendingLive({...w,status:'refreshing'},item(new Map()),'friendly',w,now),true);
});
test('pending retry uses its own deadline; retained observation is not repainted as fresh',()=>{
 const poll=src.slice(src.indexOf('async function fsPollOfficialWar('),src.indexOf('// Public roster reads are also needed in preparation'));
 assert.ok(poll.includes('item.pendingDue>0&&now>=item.pendingDue'));
 assert.ok(poll.includes('item.pendingDue=Date.now()+3000'));
 assert.ok(poll.includes('item.shared=false;'));
 assert.ok(poll.indexOf('if(!body){')<poll.indexOf('item.value=parsed;'));
 assert.doesNotThrow(()=>new Function(src));
});
