'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createVerificationBridge}=require('../development/attack-assistant/verification-bridge.cjs');
async function fixtures(factory,check){
 const now=100000,provider={available:true,ownerVerified:true,actorId:1,busy:false,cooldownUntil:0,retryMs:60000};
 function setup(){
  let s={actorId:1,epoch:'e1',now,authorizationAt:now,authorizationMs:1000,demandMs:1000,permitted:true,consent:true,enabled:true,foreground:true,ffEnabled:true,maxStatus:2,maxFF:2,providers:{status:{...provider,available:false},ff:provider}};
  let d={actorId:1,epoch:'e1',at:now,statusDemand:[20,21,22],ffDemand:[30,31,32,30,1]},offers=[],refresh=0,handler=async()=>({status:'completed'});
  const b=factory({read:()=>s,readDemand:()=>d,offerStatus:r=>{offers.push(['status',r]);return handler(r)},offerFF:r=>{offers.push(['ff',r]);return handler(r)},onRefresh:()=>refresh++});
  return {b,offers,get refresh(){return refresh},get s(){return s},set:x=>s={...s,...x},demand:x=>d={...d,...x},handler:f=>handler=f,advance:t=>{s={...s,now:s.now+t,authorizationAt:s.now+t};d={...d,at:s.now};}};
 }
 const cases=[
 ['no work until explicit scheduler tick',()=>setup().offers.length===0],
 ['existing FF offer bounded deduped',async()=>{const x=setup();const r=await x.b.tick();return r.kind==='ff'&&x.offers[0][1].ids.join()==='30,31'&&x.offers[0][1].priority==='normal'}],
 ['no invented status provider',async()=>{const x=setup();x.demand({ffDemand:[]});await x.b.tick();return x.offers.length===0}],
 ['status provider first if available',async()=>{const x=setup();x.set({providers:{...x.s.providers,status:provider}});return (await x.b.tick()).kind==='status'}],
 ['duplicate offers suppressed during retry',async()=>{const x=setup();x.demand({ffDemand:[30]});await x.b.tick();await x.b.tick();return x.offers.length===1}],
 ['retry after deadline',async()=>{const x=setup();x.demand({ffDemand:[30]});await x.b.tick();x.advance(60001);await x.b.tick();return x.offers.length===2}],
 ['provider cooldown respected',async()=>{const x=setup();x.set({providers:{...x.s.providers,ff:{...provider,cooldownUntil:now+1000}}});await x.b.tick();return x.offers.length===0}],
 ['provider busy respected',async()=>{const x=setup();x.set({providers:{...x.s.providers,ff:{...provider,busy:true}}});await x.b.tick();return x.offers.length===0}],
 ['owner proof required',async()=>{const x=setup();x.set({providers:{...x.s.providers,ff:{...provider,ownerVerified:false}}});await x.b.tick();return x.offers.length===0}],
 ['wrong provider actor blocked',async()=>{const x=setup();x.set({providers:{...x.s.providers,ff:{...provider,actorId:2}}});await x.b.tick();return x.offers.length===0}],
 ['FF disabled blocked',async()=>{const x=setup();x.set({ffEnabled:false});await x.b.tick();return x.offers.length===0}],
 ['background blocked',async()=>{const x=setup();x.set({foreground:false});await x.b.tick();return x.offers.length===0}],
 ['consent revoked blocked',async()=>{const x=setup();x.set({consent:false});await x.b.tick();return x.offers.length===0}],
 ['stale authorization blocked',async()=>{const x=setup();x.set({authorizationAt:now-1001});await x.b.tick();return x.offers.length===0}],
 ['stale demand blocked',async()=>{const x=setup();x.demand({at:now-1001});await x.b.tick();return x.offers.length===0}],
 ['wrong demand account blocked',async()=>{const x=setup();x.demand({actorId:2});await x.b.tick();return x.offers.length===0}],
 ['wrong demand epoch blocked',async()=>{const x=setup();x.demand({epoch:'e2'});await x.b.tick();return x.offers.length===0}],
 ['single in-flight',async()=>{const x=setup();let done;x.handler(()=>new Promise(r=>done=r));const p=x.b.tick();const second=await x.b.tick();done({status:'completed'});await p;return second.state==='idle'&&x.offers.length===1}],
 ['account switch discards completion',async()=>{const x=setup();x.handler(async()=>{x.set({actorId:2});return {status:'completed'}});return (await x.b.tick()).state==='discarded'&&x.refresh===0}],
 ['page or connection epoch changes discard completion',async()=>{const x=setup();x.handler(async()=>{x.set({epoch:'e2'});return {status:'completed'}});return (await x.b.tick()).state==='discarded'&&x.refresh===0}],
 ['disposed bridge discards completion',async()=>{const x=setup();x.handler(async()=>{x.b.dispose();return {status:'completed'}});return (await x.b.tick()).state==='discarded'&&x.refresh===0}],
 ['void return never claims completion',async()=>{const x=setup();x.handler(async()=>undefined);return (await x.b.tick()).state==='unknown'&&x.refresh===0}],
 ['completed offer rereads cache only',async()=>{const x=setup();return (await x.b.tick()).state==='offered'&&x.refresh===1}],
 ['provider retry extends suppression',async()=>{const x=setup();x.demand({ffDemand:[30]});x.handler(async()=>({status:'deferred',retryAfterMs:300000}));await x.b.tick();x.advance(60001);await x.b.tick();return x.offers.length===1}],
 ['failure releases in-flight but suppresses retry',async()=>{const x=setup();x.demand({ffDemand:[30]});x.handler(async()=>{throw Error()});await x.b.tick();await x.b.tick();return !x.b.snapshot().busy&&x.offers.length===1}],
 ['disposed no new work',async()=>{const x=setup();x.b.dispose();await x.b.tick();return x.offers.length===0}]
 ];for(const [n,f] of cases)await check(n,f);
}
test('verification bridge',async t=>{await fixtures(createVerificationBridge,async(n,f)=>{await t.test(n,async()=>assert.equal(await f(),true));});});
