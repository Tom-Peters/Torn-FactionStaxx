'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createNativeProducerAdapters}=require('../development/attack-assistant/native-producers.cjs');
const {projectNativeObservations}=require('../development/attack-assistant/native-observations.cjs');
function setup(){
 const now=2000000000000,s={actorId:1,epoch:'1',pageToken:'p1',auth:'fixture',warId:5,foreground:true,now:now-1000},p=createNativeProducerAdapters({current:()=>s}),scope=p.capture();s.now=now;
 return {s,p,scope,now,at:now-500};
}
test('raw energy producer keeps original timestamp and only current value',()=>{const {p,scope,at}=setup();assert.deepEqual(p.energy(scope,{at,source:'native-energy',value:{current:125,maximum:150}}),{actorId:1,epoch:'1',verified:true,at,source:'native-energy',value:{current:125}})});
test('cached display energy is not source evidence',()=>{const {p,scope,at}=setup();assert.equal(p.energy(scope,{at,source:'resource-cache-render',value:{current:125}}),null)});
test('pre-capture or future timestamp is rejected',()=>{const {p,scope,now}=setup();for(const at of [scope.now-1,now+1])assert.equal(p.energy(scope,{at,source:'torn-bars',value:{current:25}}),null)});
test('chain preserves original timeout and observation timestamp',()=>{const {p,scope,at}=setup();assert.deepEqual(p.apiChain(scope,{at,value:{count:50,cooldown:0,timeout:60}}),{actorId:1,epoch:'1',verified:true,at,warId:5,value:{source:'api',count:50,cooldown:0,remaining:60}});assert.equal(p.apiChain(scope,{at,value:{count:50,cooldown:0,remaining:60}}),null)});
test('changed account session page war or foreground denies response',()=>{for(const [k,v] of [['actorId',2],['auth','other'],['epoch','2'],['pageToken','p2'],['warId',6],['foreground',false]]){const {p,scope,at,s}=setup();s[k]=v;assert.equal(p.apiChain(scope,{at,value:{count:50,cooldown:0,timeout:60}}),null)}});
test('personal history uses completed timestamp only and is always partial',()=>{const {p,scope,at}=setup();const row={id:7,attacker:{id:1},defender:{id:2},timestamp_ended:1999999999,result:'Hospitalized',respect:3};const out=p.personalHistory(scope,{at,body:{attacks:[row,{...row,id:8,timestamp_ended:undefined,timestamp_started:1999999999},{...row,id:9,attacker:{id:3}}]}});assert.equal(out.complete,false);assert.deepEqual(out.records,[{attackId:7,attackerId:1,defenderId:2,endedAt:1999999999000,result:'Hospitalized'}])});
test('conflicting duplicates survive for downstream evidence reconciliation',()=>{const {p,scope,at}=setup();const row={id:7,attacker_id:1,defender_id:2,ended:1999999999,result:'Lost'};assert.equal(p.personalHistory(scope,{at,body:{attacks:[row,{...row,result:'Attacked'}]}}).records.length,2)});
test('projection receives original evidence, not current display time',()=>{const {p,scope,at,now}=setup();const chain=p.apiChain(scope,{at,value:{count:50,cooldown:0,timeout:60}}),energy=p.energy(scope,{at,source:'native-energy',value:{current:125}});const out=projectNativeObservations({now,actorId:1,epoch:'1',pageToken:'p1',identity:{id:1,member:true},verified:{id:1,war:{mode:'war',warId:5,opponentId:9,observed:at}},session:{id:1,token:'fixture',expires:now+1000},scope:{actorId:1,epoch:'1',pageToken:'p1',permitted:true,consent:true,at},limits:{authorizationMs:10000,orderMs:10000,chainMs:10000,energyMs:10000},sources:{chain,energy}},{});assert.equal(out.chain.at,at);assert.equal(out.chain.value.remaining,60);assert.equal(out.energy.at,at)});

test('bounded provider observations may predate capture only on chain and roster',()=>{
 const {p,scope,now}=setup(),value={count:50,cooldown:0,timeout:60},rows=new Map([[2,{status:'ready'}]]);
 const roster=at=>p.roster(scope,{at,source:'core-war-roster',factionId:9,rows});
 for(const at of [scope.now-1,now-14999]){assert.equal(p.apiChain(scope,{at,value}).at,at);assert.equal(roster(at).at,at);assert.equal(roster(at).rows[0][1].observedAt,at);}
 for(const at of [now-15000,now-15001,now+1]){assert.equal(p.apiChain(scope,{at,value}),null);assert.equal(roster(at),null);}
 const at=scope.now-1;
 assert.equal(p.energy(scope,{at,source:'native-energy',value:{current:25}}),null);
 assert.equal(p.personalHistory(scope,{at,body:{attacks:[]}}),null);
 assert.equal(p.reservations(scope,{at,opponentId:9,body:{asOf:at,phase:{mode:'war',warId:5,opponentId:9},roster:{rows:[]}}}),null);
});

test('combat requires explicit current native proof for the same player and page',()=>{
 const {p,scope,at}=setup(),base={at,source:'explicit-native-combat-state',actorId:1,pageToken:'p1'};
 const read=patch=>p.combat(scope,{...base,...patch});
 for(const state of ['active','finished'])assert.equal(read({state,targetId:2,marker:'native-'+state+'-confirmed'}).state,state);
 assert.equal(read({state:'idle',marker:'native-idle-confirmed'}).verified,true);
 for(const patch of [{state:'idle',marker:'start-button'},{state:'idle',marker:'native-idle-confirmed',targetId:2},{state:'active',marker:'native-active-confirmed',targetId:1},{state:'finished',marker:'native-finished-confirmed'},{state:'unknown'}])assert.equal(read(patch).verified,false);
 for(const patch of [{actorId:2},{pageToken:'p2'},{source:'history'},{at:scope.now-1},{at:at+0.5}])assert.equal(read(patch),null);
});
