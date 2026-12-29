'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createNativeProducerAdapters,createOwnLocationSampler}=require('./native-producers.cjs');
const {createNativeEvidenceInput}=require('./native-evidence-buffer.cjs');
const {projectRuntimeInput}=require('./runtime-input.cjs');
const now=1700000000000,actor=12;
function fixture(offer){
 let s={actorId:actor,epoch:'1',pageToken:'p',auth:'a'.repeat(64),warId:null,foreground:true,enabled:true,phase:'peace',revision:1,mode:'chain',now};
 const limits={authorizationMs:60000,locationMs:15000,orderMs:90000};
 const raw=()=>({now:s.now,actorId:s.actorId,epoch:s.epoch,pageToken:s.pageToken,identity:{id:actor,member:true},verified:{id:actor,permissions:['personal'],war:{mode:s.phase,observed:now,warId:s.warId,opponentId:19}},session:{id:actor,token:s.auth,expires:now+600000},scope:{actorId:actor,epoch:s.epoch,pageToken:s.pageToken,permitted:true,consent:true,at:now},sourceScope:{actorId:actor,epoch:s.epoch,pageToken:s.pageToken,factionId:10},limits,sources:{ownLocation:{actorId:actor,epoch:s.epoch,verified:true,source:'torn-own-basic',state:'ready',at:s.now}}});
 const input=createNativeEvidenceInput({runtime:{current:()=>s},isAdmitted:()=>true,readInput:raw});
 let body={profile:{id:actor,status:{state:'Okay',until:null},name:'not retained'}},calls=[];
 const sampler=createOwnLocationSampler({current:()=>s,capture:input.capture,record:input.record,offer:async(path,live)=>{calls.push(path);return offer?offer(path,live):{status:200,original:true,at:s.now,body};}});
 const project=()=>projectRuntimeInput(input.read(s),{place:()=>({country:'Torn',phase:'present'})});
 return {sampler,input,project,calls,state:()=>s,change:v=>s={...s,...v},body:v=>body=v};
}
test('only original own basic ready evidence projects local Torn availability, raw input ignored',async()=>{
 const f=fixture();assert.equal(f.project().location,undefined);
 assert.equal(await f.sampler.tick(),true);assert.deepEqual(f.calls,['/v2/user/basic?timestamp=1700000000']);
 assert.deepEqual(f.project().location,{actorId:actor,verified:true,at:now,name:'Torn',travelling:false,availability:'ready'});
 const raw=f.input.read(f.state());assert.equal(raw.sources.ownLocation.name,undefined);assert.equal(raw.sources.ownLocation.body,undefined);
 f.change({now:now+14999});assert.equal(f.project().location.at,now);
 f.change({now:now+15000});assert.equal(f.project().location,undefined);
});
test('unavailable and ambiguous statuses never become ready, or infer location',async()=>{
 for(const state of ['Hospital','Traveling','Abroad','Jail','Federal','Fallen','Unknown','okay']){
  const f=fixture();await f.sampler.tick();f.change({now:now+12000});f.body({profile:{id:actor,status:{state,until:null}}});assert.equal(await f.sampler.tick(),true);assert.equal(f.project().location,undefined);
 }
 for(const body of [{profile:{id:42,status:{state:'Okay',until:null}}},{profile:{id:actor,status:{state:'Okay',until:123}}},{profile:{id:actor,status:{state:'Okay'}}},{error:{code:5}},{}]){
  const f=fixture();f.body(body);await f.sampler.tick();assert.equal(f.project().location,undefined);
 }
});
test('sampler is bounded and fails closed on cached response, expiry, and new scope',async()=>{
 let f=fixture();await f.sampler.tick();for(let i=0;i<20;i++){f.change({now:now+i*400});assert.equal(await f.sampler.tick(),false);}assert.equal(f.calls.length,1);
 f.change({now:now+12000,phase:'war',warId:35});assert.equal(await f.sampler.tick(),false);assert.equal(f.project().location,undefined);
 let g=fixture(async()=>({status:200,original:false,at:now,body:{profile:{id:actor,status:{state:'Okay',until:null}}}}));await g.sampler.tick();assert.equal(g.project().location,undefined);g.change({now:now+20000});assert.equal(await g.sampler.tick(),false);
 let h;h=fixture(async(_path,live)=>{h.change({pageToken:'changed'});assert.equal(live(),false);return {status:200,original:true,at:now,body:{profile:{id:actor,status:{state:'Okay',until:null}}}};});assert.equal(await h.sampler.tick(),false);assert.equal(h.project().location,undefined);
});
test('rate limit withdraws still-fresh previous positive evidence and does not retry early',async()=>{
 let f,attempt=0;f=fixture(async()=>++attempt===1?{status:200,original:true,at:now,body:{profile:{id:actor,status:{state:'Okay',until:null}}}}:{status:429,retryAfterMs:90000});
 await f.sampler.tick();assert.equal(f.project().location.name,'Torn');f.change({now:now+12000});await f.sampler.tick();assert.equal(f.project().location,undefined);f.change({now:now+101999});assert.equal(await f.sampler.tick(),false);assert.equal(attempt,2);
});
test('owner evidence is separate from war and rejects wrong account, timestamps and unauthorised scope',()=>{
 let s={actorId:actor,epoch:'1',pageToken:'p',auth:'a'.repeat(64),warId:null,foreground:true,now};
 const p=createNativeProducerAdapters({current:()=>s}),ticket=p.capture(),body={profile:{id:actor,status:{state:'Okay',until:null}}};
 assert.equal(p.ownLocation(ticket,{at:now,body,original:true}).state,'ready');
 assert.equal(p.ownLocation(ticket,{at:now-15000,body,original:true}),null);
 assert.equal(p.ownLocation(ticket,{at:now+1,body,original:true}),null);
 s={...s,warId:35};assert.equal(p.ownLocation(ticket,{at:now,body,original:true}),null);assert.equal(p.ownLocation(p.capture(),{at:now,body,original:true}),null);
});
test('own status accepts one matching basic wrapper and rejects mixed evidence',async()=>{
 const basic={id:actor,status:{state:'Okay',until:0}};
 const f=fixture();f.body({basic});await f.sampler.tick();assert.equal(f.project().location.name,'Torn');
 for(const body of [{basic,profile:{...basic,id:42}},{profile:basic,basic:{...basic,id:42}},{basic:{...basic,status:{state:'Hospital',until:null}}}]){
  const g=fixture(),notices=[];g.body(body);await g.sampler.tick('chain',msg=>notices.push(msg));
  assert.equal(g.project().location,undefined);assert.deepEqual(notices,[body.profile?'Status unknown':'In hospital']);
 }
});
test('only an undispatched local budget denial can release a manual lookup before normal spacing',async()=>{
 for(const dispatched of [false,true,undefined]){
  const f=fixture(async()=>({status:429,reason:'API budget',retryAfterMs:3500,dispatched}));
  const delay=dispatched===false?3500:12000,notices=[];
  await f.sampler.tick('chain',(...args)=>notices.push(args));
  assert.deepEqual(notices,[['API budget',now+delay]]);
  f.change({now:now+delay-1});assert.equal(await f.sampler.tick('chain'),false);
  assert.equal(f.calls.length,1);
  f.change({now:now+delay});await f.sampler.tick('chain');assert.equal(f.calls.length,2);
 }
});

test('a declined automatic preview leaves the reserved manual lookup available',async()=>{
 let n=0;
 const f=fixture(async()=>++n===1?{status:429,reason:'API budget',retryAfterMs:27000,dispatched:false}:
  {status:200,original:true,at:now,body:{profile:{id:actor,status:{state:'Okay',until:null}}}});
 const notices=[];
 await f.sampler.tick('chain',(...args)=>notices.push(args),true,true);
 assert.deepEqual(notices,[['API budget',now+27000]]);
 assert.equal(f.project().location,undefined);
 assert.equal(await f.sampler.tick('chain'),true);
 assert.equal(f.project().location.name,'Torn');
 assert.equal(n,2);
});
