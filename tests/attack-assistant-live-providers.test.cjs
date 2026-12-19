'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {createAttackBrowserCandidate}=require('../development/attack-assistant/browser-entry.cjs');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
function fixture(){
 let admitted=true,now=2000000000000,s={actorId:1,epoch:'e',pageToken:'p',auth:'auth',warId:5,foreground:true},f={key:'owner-key',cacheScope:'slot',combatEpoch:1,consent:true,enabled:true,busy:false,cooldownUntil:0,rows:new Map()},offers=0,run=()=>{};
 const entry=createAttackBrowserCandidate({manager:{snapshot:()=>({contexts:[],foreground:true}),subscribe:()=>()=>{}},isAdmitted:()=>admitted,isHostAvailable:()=>false,runtime:{current:()=>({...s,now}),snapshot:()=>null},document:{},readInput:()=>null,readStatusHost:()=>null,readFFState:()=>f,offerNativeFF:async req=>{offers++;assert.equal(req.live(),true);await run(req);}});
 return {entry,f,s,request:{actorId:1,epoch:'e',ids:[2],priority:'normal'},proof:()=>entry.confirmFFOwner(entry.captureFFOwner(f.key),{playerId:1,at:now,source:'torn-basic'}),setRun:x=>run=x,advance:n=>now+=n,get now(){return now},get offers(){return offers},retire:()=>{admitted=false;}};
}
test('FF provider requires owner proof, filters credentials and shares governor',async()=>{
 const x=fixture();assert.equal(x.entry.readVerificationProviders().ffEnabled,false);assert.equal((await x.entry.offerFF(x.request)).status,'unavailable');assert.equal(x.offers,0);assert.equal(x.proof(),true);
 const p=x.entry.readVerificationProviders();assert.equal(p.providers.ff.ownerVerified,true);assert.equal(p.providers.status.available,false);assert.doesNotMatch(JSON.stringify(p),/owner-key|slot|auth/);
 x.setRun(()=>x.f.rows.set(2,{ff:1.1,at:x.now}));assert.equal((await x.entry.offerFF(x.request)).status,'completed');assert.equal(x.offers,1);
});
test('cooldown, busy, duplicate target and another actor cannot dispatch',async()=>{
 const x=fixture();x.proof();x.f.busy=true;assert.equal((await x.entry.offerFF(x.request)).status,'deferred');x.f.busy=false;x.f.cooldownUntil=x.now+90000;assert.equal((await x.entry.offerFF(x.request)).retryAfterMs,90000);x.f.cooldownUntil=0;
 for(const request of [{...x.request,actorId:2},{...x.request,ids:[2,2]},{...x.request,ids:[1]},{...x.request,priority:'urgent'}])assert.equal((await x.entry.offerFF(request)).status,'unavailable');
 assert.equal(x.offers,0);
});
test('void or stale response never certifies target; key rotation invalidates pending offer',async()=>{
 const x=fixture();x.proof();assert.equal((await x.entry.offerFF(x.request)).status,'unknown');x.f.rows.set(2,{ff:1.1,at:x.now-86400000});assert.equal((await x.entry.offerFF(x.request)).status,'unknown');x.setRun(req=>{x.f.key='new';assert.equal(req.live(),false);});assert.equal((await x.entry.offerFF(x.request)).status,'unavailable');assert.equal(x.entry.readVerificationProviders().ffEnabled,false);
});
test('proof expiry and permission loss are fail closed',async()=>{const x=fixture();x.proof();x.advance(60000);assert.equal((await x.entry.offerFF(x.request)).status,'unavailable');x.proof();x.retire();assert.equal(x.entry.readVerificationProviders(),null);assert.equal((await x.entry.offerFF(x.request)).status,'unavailable');assert.equal(x.offers,0);});
test('installed bars evidence is exact-route, owner-key and original generation only',()=>{
 const src=read('src/features/attack-assistant/owner.js'),from=src.indexOf('function fsAttackCaptureTornBars('),to=src.indexOf('function fsAttackOfferNativeFF(',from),now=2000000000000,identity={id:1,member:true},verified={id:1},ticket={},records=[];
 const make=(epoch=7,proof='proof')=>new Function('PDA_KEY','identityKeyProof','identity','verified','connectionEpoch','fsAttackCaptureNativeEvidence','fsAttackRecordNativeEvidence','Date',src.slice(from,to)+'\nreturn {capture:fsAttackCaptureTornBars,record:fsAttackRecordTornBars};')('key',proof,identity,verified,epoch,()=>ticket,(...a)=>{records.push(a);return true},{now:()=>now});
 const x=make(),url='https://api.torn.com/v2/user/bars',body={bars:{energy:{current:125}}};
 assert.equal(x.capture(url,'other'),null);assert.equal(x.capture(url+'?x=1','key'),null);const capture=x.capture(url,'key');assert.equal(x.record(capture,body,now,'key'),true);assert.deepEqual(records[0],['energy',ticket,{at:now,source:'torn-bars',value:{current:125}}]);
 assert.equal(x.record(capture,body,now,'other'),false);assert.equal(make(8).record(capture,body,now,'key'),false);assert.equal(make(7,'changed').record(capture,body,now,'key'),false);assert.equal(x.record(capture,body,now-10000,'key'),false);assert.equal(x.record(capture,{...body,timestamp:now+1},now,'key'),false);
 const transport=read('src/core/api/torn-transport.js');assert(transport.indexOf('if(fsTornPending.has(key))')<transport.indexOf('fsAttackCaptureTornBars(url,apiKey)'));assert(transport.indexOf('fsAttackCaptureTornBars(url,apiKey)')<transport.indexOf('body=await fsFetchTornUrl'));
});
