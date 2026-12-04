'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const part=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i+1);assert.ok(i>=0&&j>i);return src.slice(i,j);};
const code=part('function effectiveWarOrder(',' const adviceLabel=');
const setup=(rows=[],official=null,verified=true,local=null)=>new Function('document','location','identity','adviceContext','fsLiveValue','fsCombatPlayerId','fsLocalWarDecision',code+'return {state:fsOwnAvailabilityState,availability:fsOwnWarAvailability,base:fsWarBaseDecision,repeated:fsLocalRepeatedThreat,hold:fsLocalDefensiveHold,shared:fsSharedWarDecision}')({querySelectorAll:()=>rows},{pathname:'/factions.php',hash:'#/war'},{id:7},()=>verified?'session':null,()=>official?new Map([[7,official]]):null,()=>null,local);
const row=(id,status)=>({getAttribute:()=>String(id),querySelector:()=>({textContent:status})});
test('live personal availability identifies the authenticated member and prioritises native status',()=>{
 const api=setup([row(8,'In hospital'),row(7,'Okay')],{rawState:'Hospital'});
 assert.equal(api.availability(1000),'ready');
 assert.equal(setup([row(7,'Hospital')],{rawState:'Okay'}).availability(1000),'hospital');
 assert.equal(setup([row(7,'Traveling to Japan')]).availability(1000),'travelling');
 assert.equal(setup([row(7,'Abroad in Japan')]).availability(1000),'abroad');
 assert.equal(setup([row(7,'Jail')]).availability(1000),'unavailable');
 assert.equal(setup([row(7,'Okay'),row(7,'Hospital')]).availability(1000),'conflict');
 assert.equal(setup([],{rawState:'Traveling'}).availability(1000),'travelling');
 assert.equal(setup([row(7,'Okay')],null,false).availability(1000),'unknown');
});
test('unavailability holds offensive, travel and turtle actions, with other orders intact',()=>{
 const api=setup(),attack={order:'attack',reason:'Server order',override:{order:'attack'}};
 for(const s of ['hospital','travelling','unavailable','conflict']){
  for(const order of ['attack','travel','turtle'])assert.equal(api.base({...attack,order},150,s).order,'hold');
 }
 assert.equal(api.base(attack,25,'ready').order,'attack');
 assert.equal(api.base(attack,25,'abroad').order,'attack');
 assert.equal(api.base(attack,24,'ready').order,'hold');
 assert.equal(api.base({order:'hold',reason:'Leadership hold'},150,'ready').reason,'Leadership hold');
 assert.equal(api.base(null,150,'hospital').order,'unknown');
});
test('repeated personal incoming wins are limited to a known war opponent and the rolling five-minute window',()=>{
 const api=setup(),now=1000000,hit=at=>({at,outgoing:false,win:true});
 const cache={at:now,rows:new Map([[1,[hit(now-1000),hit(now-2000)]],[2,[hit(now-500)]]])};
 assert.equal(api.repeated(cache,new Set([1]),now),true);
 assert.equal(api.repeated(cache,new Set([2]),now),false);
 assert.equal(api.repeated(cache,new Set([1]),now+300000),false);
 assert.equal(api.repeated({...cache,at:now-300001},new Set([1]),now),false);
 assert.equal(api.repeated(cache,new Set([9]),now),false);
});
test('local turtle advice requires repeated hits, no eligible target and no override or specialist duty',()=>{
 const now=1000000,data={order:'attack',reason:'attack',enemyAt:now,defence:{activeDuty:false}};
 const decision=(data,eligible,repeated,state='Okay')=>setup([row(7,state)],null,true,{advice:data,at:now,eligible,repeated}).shared(data,150,now);
 assert.equal(decision(data,false,true).order,'turtle');
 assert.equal(decision(data,true,true).order,'attack');
 assert.equal(decision(data,false,false).order,'hold');
 assert.equal(decision({...data,override:{order:'attack'}},false,true).order,'hold');
 assert.equal(decision({...data,defence:{activeDuty:true}},false,true).order,'hold');
 assert.equal(decision(data,false,true,'Hospital').order,'hold');
 assert.equal(decision(data,false,true,'Traveling').order,'hold');
 assert.match(src,/reservation\?\.blocked===true\|\|Boolean\(fsOwnWarBlock\(ownState\)\)/);
 assert.doesNotThrow(()=>new Function(src));
});
