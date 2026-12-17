'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createIntentJournal,createReceiptDelivery}=require('../development/attack-assistant/intent-journal.cjs');
const {createIntentTracker}=require('../development/attack-assistant/intent-tracker.cjs');
async function fixtures(factory,delivery,tracker,check){
 function setup(){
  let now=100000,s={actorId:1,deviceScope:'tab-a',pageToken:'p1',warId:5,activeWar:true,permitted:true,consent:true,shareReceipts:true,sharingRevision:1,sharingEnabledAt:99000,foreground:true,providerAvailable:true,epoch:'e1',now},seq=0,fail=false;
  const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem(k,v){if(fail)throw Error('quota');map.set(k,v)},removeItem:k=>map.delete(k)};
  const make=()=>factory({storage,readScope:()=>s});
  let j=make();const t=()=>tracker({readScope:()=>s,readRecord:j.readRecord,writeRecord:j.writeRecord,newId:()=>`intent-${++seq}`});
  let tr=t();
  const complete=()=>{const k=tr.prepare({actorId:1,targetId:20,source:'chain-save',mode:'chain-save',warId:5,pageToken:'p1'});tr.markDispatched(k);tr.observe({verified:true,source:'explicit-combat-id-link',actorId:1,targetId:20,intentId:k,warId:5,attackId:80,startedAt:s.now});return tr.settle({state:'complete',records:[{attackId:80,actorId:1,targetId:20,outgoing:true,endedAt:s.now,outcome:'win'}]});};
  const count=()=>j.count(1,'tab-a'),claim=()=>j.claim(1,'tab-a'),ack=(c,extra={})=>({status:'durably-recorded',actorId:1,intentId:c.receipt.intentId,attackId:c.receipt.attackId,...extra});
  return {complete,count,claim,ack,get j(){return j},get tr(){return tr},map,scope:()=>s,set:x=>s={...s,...x},advance:ms=>s={...s,now:s.now+ms},fail:()=>fail=true,reload(){j=make();tr=t();}};
 }
 const cases=[
 ['lost acknowledgement retries same receipt and clears only on durable ack',async()=>{const x=setup();x.complete();const sent=[];const d=delivery({journal:x.j,readScope:x.scope,offer:async({receipt})=>{sent.push(receipt);if(sent.length===1)throw Error('response lost');return {status:'durably-recorded',actorId:receipt.actorId,intentId:receipt.intentId,attackId:receipt.attackId}}});if(await d.tick()!=='deferred'||x.count()!==1||await d.tick()!=='idle')return false;x.advance(60000);return await d.tick()==='recorded'&&x.count()===0&&sent.length===2&&JSON.stringify(sent[0])===JSON.stringify(sent[1])}],
 ['parallel delivery ticks cannot duplicate dispatch',async()=>{const x=setup();x.complete();let release,sends=0;const d=delivery({journal:x.j,readScope:x.scope,offer:({receipt})=>{sends++;return new Promise(resolve=>release=()=>resolve({status:'durably-recorded',actorId:receipt.actorId,intentId:receipt.intentId,attackId:receipt.attackId}))}});const pending=d.tick();const second=await d.tick();release();return second==='idle'&&await pending==='recorded'&&sends===1&&x.count()===0}],
 ['resolved record and outbox committed together',()=>{const x=setup();return x.complete().state==='resolved'&&x.count()===1}],
 ['reload preserves receipt and resolved state',()=>{const x=setup();x.complete();x.reload();return x.count()===1&&x.tr.settle({}).state==='resolved'}],
 ['receipt excludes page and device identifiers',()=>{const x=setup();x.complete();const c=x.claim();return !Object.hasOwn(c.receipt,'deviceScope')&&!Object.hasOwn(c.receipt,'pageToken')}],
 ['claim backoff before dispatch',()=>{const x=setup();x.complete();return x.claim().attempt===1&&x.claim()===null}],
 ['retry same receipt id after deadline',()=>{const x=setup();x.complete();const a=x.claim();x.advance(60000);const b=x.claim();return b.attempt===2&&b.receipt.intentId===a.receipt.intentId}],
 ['matching durable ack clears receipt',()=>{const x=setup();x.complete();const c=x.claim();return x.j.acknowledge(1,'tab-a',c,x.ack(c))&&x.count()===0}],
 ['wrong attack ack not deleted',()=>{const x=setup();x.complete();const c=x.claim();return !x.j.acknowledge(1,'tab-a',c,x.ack(c,{attackId:81}))&&x.count()===1}],
 ['unverified success not durable ack',()=>{const x=setup();x.complete();const c=x.claim();return !x.j.acknowledge(1,'tab-a',c,x.ack(c,{status:'ok'}))}],
 ['old attempt ack cannot remove newer attempt',()=>{const x=setup();x.complete();const c=x.claim();x.advance(60000);x.claim();return !x.j.acknowledge(1,'tab-a',c,x.ack(c))}],
 ['local tracking without sharing no upload',()=>{const x=setup();x.set({shareReceipts:false});return x.complete().state==='resolved'&&x.claim()===null}],
 ['withdrawal stops delivery',()=>{const x=setup();x.complete();x.set({shareReceipts:false});return x.claim()===null}],
 ['erase available after withdrawal',()=>{const x=setup();x.complete();x.set({consent:false});return x.j.erase(1,'tab-a')&&x.map.size===0}],
 ['expired receipts unavailable',()=>{const x=setup();x.complete();x.advance(86400001);return x.count()===0&&x.claim()===null}],
 ['record retention boundary permits a fresh intent after reload without writing on read',()=>{const x=setup();x.complete();const saved=x.j.readRecord(1,'tab-a');x.advance(saved.expiresAt+86400000-x.scope().now-1);x.reload();if(x.j.readRecord(1,'tab-a')?.id!==saved.id)return false;x.advance(1);const raw=[...x.map.values()][0];if(x.j.readRecord(1,'tab-a')!==null||[...x.map.values()][0]!==raw)return false;const k=x.tr.prepare({actorId:1,targetId:21,source:'chain-save',mode:'chain-save',warId:5,pageToken:'p1'});return !!k&&k!==saved.id&&x.j.readRecord(1,'tab-a')?.targetId===21}],
 ['account separation',()=>{const x=setup();x.complete();x.set({actorId:2});return x.count()===null&&x.j.readRecord(1,'tab-a')===null}],
 ['quota failure not mistaken for saved',()=>{const x=setup();x.fail();return x.tr.prepare({actorId:1,targetId:20,source:'chain-save',mode:'chain-save',warId:5,pageToken:'p1'})===null}],
 ['corrupt journal fails closed',()=>{const x=setup();x.complete();x.map.set([...x.map.keys()][0],'{');return x.claim()===null&&x.count()===null}],
 ['explicit tick sends one receipt',async()=>{const x=setup();x.complete();let sent=0;const d=delivery({journal:x.j,readScope:x.scope,offer:async r=>{sent++;return {status:'durably-recorded',actorId:1,intentId:r.receipt.intentId,attackId:r.receipt.attackId}}});return sent===0&&await d.tick()==='recorded'&&sent===1&&x.count()===0}],
 ['failed upload leaves receipt',async()=>{const x=setup();x.complete();const d=delivery({journal:x.j,readScope:x.scope,offer:async()=>{throw Error('offline')}});return await d.tick()==='deferred'&&x.count()===1}],
 ['account change during delivery discards ack',async()=>{const x=setup();x.complete();const d=delivery({journal:x.j,readScope:x.scope,offer:async r=>{x.set({epoch:'e2'});return {status:'durably-recorded',actorId:1,intentId:r.receipt.intentId,attackId:r.receipt.attackId}}});return await d.tick()==='deferred'&&x.count()===1}],
 ['acknowledgement requires exact claimed payload',()=>{const x=setup();x.complete();const c=x.claim();return !x.j.acknowledge(1,'tab-a',{...c,receipt:{...c.receipt,outcome:'loss'}},x.ack(c))&&x.count()===1&&x.j.acknowledge(1,'tab-a',c,x.ack(c))}],
 ['mutable session object cannot disguise authority change during delivery',async()=>{const x=setup();x.complete();const d=delivery({journal:x.j,readScope:x.scope,offer:async({receipt})=>{x.scope().epoch='e2';return {status:'durably-recorded',actorId:1,intentId:receipt.intentId,attackId:receipt.attackId}}});return await d.tick()==='deferred'&&x.count()===1}],
 ['consent revision or authorization change invalidates pending acknowledgement',async()=>{for(const patch of [{sharingRevision:2},{sharingEnabledAt:99999},{auth:'replacement'}]){const x=setup();x.set({sharingRevision:1,sharingEnabledAt:99000,auth:'original'});x.complete();const d=delivery({journal:x.j,readScope:x.scope,offer:async({receipt})=>{x.set(patch);return {status:'durably-recorded',actorId:1,intentId:receipt.intentId,attackId:receipt.attackId}}});if(await d.tick()!=='deferred'||x.count()!==(patch.sharingRevision?0:1))return false}return true}],
 ['unclaimed receipt cannot be acknowledged with attempt zero',()=>{const x=setup(),r=x.complete();const c={receipt:r.receipt,attempt:0};return !x.j.acknowledge(1,'tab-a',c,x.ack(c))&&x.count()===1}],
 ['same timestamp new consent revision cannot relabel old receipt',()=>{const x=setup();x.complete();x.set({sharingRevision:2});return x.claim()===null&&x.count()===0}],
 ['consent change between intent and settlement never queues old intent',()=>{const x=setup();const k=x.tr.prepare({actorId:1,targetId:20,source:'chain-save',mode:'chain-save',warId:5,pageToken:'p1'});x.tr.markDispatched(k);x.tr.observe({verified:true,source:'explicit-combat-id-link',actorId:1,targetId:20,intentId:k,warId:5,attackId:80,startedAt:x.scope().now});x.set({sharingRevision:2});return x.tr.settle({state:'complete',records:[{attackId:80,actorId:1,targetId:20,outgoing:true,endedAt:x.scope().now,outcome:'win'}]}).state==='resolved'&&x.count()===0}],
 ['background no delivery',async()=>{const x=setup();x.complete();x.set({foreground:false});const d=delivery({journal:x.j,readScope:x.scope,offer:async()=>{throw Error('should not send')}});return await d.tick()==='unavailable'&&x.count()===1}]
 ];for(const [n,f] of cases)await check(n,f);
}
test('intent journal and delivery',async t=>{await fixtures(createIntentJournal,createReceiptDelivery,createIntentTracker,async(n,f)=>{await t.test(n,async()=>assert.equal(await f(),true));});});
