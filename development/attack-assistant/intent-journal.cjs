'use strict';
// Single-writer tab-session storage candidate. No transport or scheduler registration.
function createIntentJournal({storage,readScope,receiptRetentionMs=86400000,maxReceipts=50}={}){
 if(!storage||typeof readScope!=='function'||!Number.isSafeInteger(receiptRetentionMs)||receiptRetentionMs<60000||receiptRetentionMs>7*86400000||!Number.isSafeInteger(maxReceipts)||maxReceipts<1||maxReceipts>100)throw TypeError('Invalid journal services');
 const id=x=>Number.isSafeInteger(x)&&x>0;
 const token=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(x);
 const modes=['war','chain','mug','overseas','retaliation','manual','chain-save'];
 const outcomes=['win','loss','draw','interrupted'];
 const key=(a,d)=>'fs-aa-intents-v1:'+a+':'+d;
 function scope(a,d,sharing=false){
  const s=readScope();
  return s?.permitted===true&&s.consent===true&&(!sharing||s.shareReceipts===true&&id(s.sharingRevision)&&id(s.sharingEnabledAt)&&s.sharingEnabledAt<=s.now)&&id(s.actorId)&&token(s.deviceScope)&&s.actorId===a&&s.deviceScope===d&&Number.isSafeInteger(s.now)&&s.now>0?s:null;
 }
 function cleanRecord(r,a,d){
  if(!r||r.actorId!==a||r.deviceScope!==d||!token(r.id)||!id(r.targetId)||r.targetId===a||!modes.includes(r.mode)||!['prepared','dispatched','bound','resolved','cancelled','unconfirmed'].includes(r.state)||!Number.isSafeInteger(r.openedAt)||r.openedAt<=0||!Number.isSafeInteger(r.expiresAt)||r.expiresAt<=r.openedAt||r.expiresAt-r.openedAt>3600000||!(r.warId===null||id(r.warId))||r.mode==='chain-save'&&!id(r.warId)||typeof r.pageToken!=='string'||!r.pageToken||r.pageToken.length>128)throw Error('Invalid record');
  const out={id:r.id,actorId:a,deviceScope:d,targetId:r.targetId,mode:r.mode,warId:r.warId,openedAt:r.openedAt,expiresAt:r.expiresAt,state:r.state,pageToken:r.pageToken,consentRevision:id(r.consentRevision)?r.consentRevision:null};
  if(['bound','resolved'].includes(r.state)){
   if(!id(r.attackId)||!Number.isSafeInteger(r.startedAt)||r.startedAt<r.openedAt||r.startedAt>r.expiresAt)throw Error('Invalid bound record');
   Object.assign(out,{attackId:r.attackId,startedAt:r.startedAt});
  }
  if(r.state==='resolved'){
   if(!outcomes.includes(r.outcome)||!Number.isSafeInteger(r.endedAt)||r.endedAt<r.startedAt||r.endedAt>r.expiresAt)throw Error('Invalid resolved record');
   Object.assign(out,{endedAt:r.endedAt,outcome:r.outcome});
  }
  return out;
 }
 function cleanReceipt(r,a){
  if(!r||!id(r.consentRevision)||r.actorId!==a||!token(r.intentId)||!id(r.attackId)||!id(r.targetId)||r.targetId===a||!modes.includes(r.mode)||!(r.warId===null||id(r.warId))||r.mode==='chain-save'&&!id(r.warId)||!Number.isSafeInteger(r.startedAt)||r.startedAt<=0||!Number.isSafeInteger(r.endedAt)||r.endedAt<r.startedAt||!outcomes.includes(r.outcome))throw Error('Invalid receipt');
  return {intentId:r.intentId,attackId:r.attackId,actorId:a,targetId:r.targetId,mode:r.mode,warId:r.warId,startedAt:r.startedAt,endedAt:r.endedAt,outcome:r.outcome,consentRevision:r.consentRevision};
 }
 function decode(raw,a,d){
  if(raw===null)return {version:1,actorId:a,deviceScope:d,revision:0,record:null,outbox:[]};
  if(typeof raw!=='string'||raw.length>100000)throw Error('Invalid journal');
  const j=JSON.parse(raw);
  if(j?.version!==1||j.actorId!==a||j.deviceScope!==d||!Number.isSafeInteger(j.revision)||j.revision<1||!Array.isArray(j.outbox)||j.outbox.length>maxReceipts)throw Error('Invalid journal');
  const outbox=j.outbox.map(e=>{
   if(!Number.isSafeInteger(e?.attempts)||e.attempts<0||!Number.isSafeInteger(e.nextAt)||e.nextAt<0||!Number.isSafeInteger(e.expiresAt))throw Error('Invalid delivery metadata');
   const receipt=cleanReceipt(e.receipt,a);
   if(e.expiresAt!==receipt.endedAt+receiptRetentionMs)throw Error('Invalid retention');
   return {receipt,attempts:e.attempts,nextAt:e.nextAt,expiresAt:e.expiresAt};
  });
  if(new Set(outbox.map(e=>e.receipt.intentId)).size!==outbox.length||new Set(outbox.map(e=>e.receipt.attackId)).size!==outbox.length)throw Error('Duplicate receipt');
  return {...j,record:j.record===null?null:cleanRecord(j.record,a,d),outbox};
 }
 function normalize(j,now){
  j.outbox=j.outbox.filter(e=>e.expiresAt>now);
  if(j.record&&j.record.expiresAt+receiptRetentionMs<=now)j.record=null;
  return j;
 }
 function transact(a,d,fn,sharing=false){
  try{
   const s=scope(a,d,sharing);if(!s)return null;
   const k=key(a,d),raw=storage.getItem(k),j=normalize(decode(raw,a,d),s.now);
   const result=fn(j,s);if(!result)return null;
   if(!scope(a,d,sharing)||storage.getItem(k)!==raw||j.revision>=Number.MAX_SAFE_INTEGER)return null;
   const next=JSON.stringify({version:1,actorId:a,deviceScope:d,revision:j.revision+1,record:j.record,outbox:j.outbox});
   storage.setItem(k,next);
   return result;
  }catch{return null;}
 }
 function readRecord(a,d){
  try{const s=scope(a,d);return s?normalize(decode(storage.getItem(key(a,d)),a,d),s.now).record:null;}catch{return null;}
 }
 function writeRecord({actorId:a,deviceScope:d,expected,next}){
  return transact(a,d,(j,s)=>{
   const same=JSON.stringify(j.record)===JSON.stringify(expected);
   if(!same)return null;
   const r=cleanRecord(next,a,d);
   if(r.id!==j.record?.id){r.consentRevision=s.shareReceipts===true&&id(s.sharingRevision)&&id(s.sharingEnabledAt)&&r.openedAt>=s.sharingEnabledAt?s.sharingRevision:null;}
   else if(r.consentRevision!==j.record.consentRevision)return null;
   if(r.openedAt>s.now||r.state==='resolved'&&r.endedAt>s.now)return null;
   if(r.state==='resolved'&&j.record?.state!=='resolved'){
    if(j.record?.state!=='bound'||j.record.id!==r.id||j.record.attackId!==r.attackId||j.record.targetId!==r.targetId||j.record.mode!==r.mode||j.record.warId!==r.warId||j.record.startedAt!==r.startedAt)return null;
    if(s.shareReceipts===true&&id(s.sharingRevision)&&r.consentRevision===s.sharingRevision&&id(s.sharingEnabledAt)&&r.startedAt>=s.sharingEnabledAt&&r.endedAt+receiptRetentionMs>s.now){
     const receipt=cleanReceipt({intentId:r.id,...r},a);
     if(j.outbox.some(e=>e.receipt.intentId===receipt.intentId||e.receipt.attackId===receipt.attackId)||j.outbox.length>=maxReceipts)return null;
     j.outbox.push({receipt,attempts:0,nextAt:s.now,expiresAt:receipt.endedAt+receiptRetentionMs});
    }
   }
   j.record=r;return true;
  })===true;
 }
 function claim(a,d){
  return transact(a,d,(j,s)=>{
   const e=j.outbox.find(e=>e.receipt.consentRevision===s.sharingRevision&&e.receipt.startedAt>=s.sharingEnabledAt&&e.nextAt<=s.now);
   if(!e)return null;
   e.attempts++;e.nextAt=s.now+Math.min(3600000,60000*2**Math.min(6,e.attempts-1));
   return {receipt:e.receipt,attempt:e.attempts};
  },true);
 }
 function acknowledge(a,d,claim,ack){
  return transact(a,d,(j,s)=>{
   if(!Number.isSafeInteger(claim?.attempt)||claim.attempt<1)return null;
   const receipt=cleanReceipt(claim.receipt,a);
   if(receipt.consentRevision!==s.sharingRevision||receipt.startedAt<s.sharingEnabledAt)return null;
   const i=j.outbox.findIndex(e=>e.attempts===claim.attempt&&JSON.stringify(e.receipt)===JSON.stringify(receipt));
   if(i<0||ack?.status!=='durably-recorded'||ack.intentId!==j.outbox[i].receipt.intentId||ack.attackId!==j.outbox[i].receipt.attackId||ack.actorId!==a)return null;
   j.outbox.splice(i,1);return true;
  },true)===true;
 }
 function count(a,d){
  try{const s=scope(a,d,true);return s?decode(storage.getItem(key(a,d)),a,d).outbox.filter(e=>e.expiresAt>s.now&&e.receipt.consentRevision===s.sharingRevision&&e.receipt.startedAt>=s.sharingEnabledAt).length:null;}catch{return null;}
 }
 // Privacy withdrawal must be callable even after permission/consent was revoked;
 // trusted shell supplies the exact former account/device scope.
 function erase(a,d){try{if(!id(a)||!token(d))return false;storage.removeItem(key(a,d));return storage.getItem(key(a,d))===null;}catch{return false;}}
 return {readRecord,writeRecord,claim,acknowledge,count,erase};
}
function createReceiptDelivery({journal,readScope,offer}={}){
 if(!journal||typeof readScope!=='function'||typeof offer!=='function')throw TypeError('Delivery services required');
 let busy=false,disposed=false;
 function scope(){
  const s=readScope();
  return !disposed&&s?.permitted===true&&s.consent===true&&s.shareReceipts===true&&Number.isSafeInteger(s.sharingRevision)&&s.sharingRevision>0&&Number.isSafeInteger(s.sharingEnabledAt)&&s.sharingEnabledAt>0&&s.sharingEnabledAt<=s.now&&s.foreground===true&&s.providerAvailable===true&&Number.isSafeInteger(s.actorId)&&s.actorId>0&&typeof s.deviceScope==='string'&&typeof s.epoch==='string'&&s.epoch?{...s}:null;
 }
 const same=(a,b)=>!!a&&!!b&&a.actorId===b.actorId&&a.deviceScope===b.deviceScope&&a.epoch===b.epoch&&a.auth===b.auth&&a.sharingRevision===b.sharingRevision&&a.sharingEnabledAt===b.sharingEnabledAt;
 async function tick(){
  if(busy||disposed)return 'idle';
  try{
   const s=scope();if(!s)return 'unavailable';
   busy=true;
   const claim=journal.claim(s.actorId,s.deviceScope);if(!claim)return 'idle';
   if(!same(s,scope()))return 'deferred';
   const reply=await offer({receipt:claim.receipt,epoch:s.epoch,priority:'normal'});
   if(!same(s,scope()))return 'deferred';
   return journal.acknowledge(s.actorId,s.deviceScope,claim,reply)?'recorded':'deferred';
  }catch{return 'deferred';}finally{busy=false;}
 }
 return {tick,dispose(){disposed=true;}};
}
module.exports={createIntentJournal,createReceiptDelivery};
