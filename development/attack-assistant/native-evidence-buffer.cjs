'use strict';
// Development-only evidence handoff for existing read boundaries.
// No transport, polling, storage, DOM or gameplay actions.
const {createNativeProducerAdapters}=require('./native-producers.cjs');
function createNativeEvidenceBuffer({current}={}){
 if(typeof current!=='function')throw TypeError('Native evidence scope required');
 const producer=createNativeProducerAdapters({current});
 let active=null,issued=new WeakMap(),records=Object.create(null),closed=false;
 const same=(a,b)=>!!a&&!!b&&a.actorId===b.actorId&&a.epoch===b.epoch&&a.pageToken===b.pageToken&&a.auth===b.auth&&a.warId===b.warId;
 function clear(){active=null;issued=new WeakMap();records=Object.create(null);}
 function scope(){
  if(closed)return null;
  let next=null;try{next=producer.capture();}catch{}
  if(!next){clear();return null;}
  if(!same(active,next)){clear();active=next;}
  return next;
 }
 function capture(){
  const s=scope();if(!s)return null;
  const ticket=Object.freeze({});issued.set(ticket,s);return ticket;
 }
 const methods={energy:'energy',chain:'apiChain',history:'personalHistory'};
 function record(kind,ticket,input){
  const s=scope(),original=issued.get(ticket);
  if(!s||!same(s,original)||!Object.hasOwn(methods,kind))return false;
  let value;try{value=producer[methods[kind]](original,input);}catch{return false;}
  if(!value||!same(s,scope()))return false;
  const prior=records[kind];
  if(prior&&value.at<=prior.at)return false;
  records[kind]=value;return true;
 }
 function snapshot(){
  if(!scope())return {};
  // Producer output is normalized plain data. Never return credentials,
  // capture tickets, mutable internal references or render timestamps.
  return JSON.parse(JSON.stringify(records));
 }
 return Object.freeze({capture,record,snapshot,transition:clear,close(){closed=true;clear();}});
}

// The admitted browser candidate owns this handoff. Only captured producer
// evidence may supply energy, chain or personal history to its projection.
function createNativeEvidenceInput({runtime,isAdmitted,readInput}={}){
 if([runtime?.current,isAdmitted,readInput].some(f=>typeof f!=='function'))throw TypeError('Native evidence input dependencies required');
 const current=()=>{try{return isAdmitted()===true?runtime.current():null;}catch{return null;}};
 const buffer=createNativeEvidenceBuffer({current});
 const same=(a,b)=>!!a&&!!b&&a.actorId===b.actorId&&a.epoch===b.epoch&&a.pageToken===b.pageToken&&a.auth===b.auth&&a.warId===b.warId&&b.foreground===true;
 function read(s){
  if(!same(s,current())){buffer.snapshot();return null;}
  const raw=readInput(s);
  const evidence=buffer.snapshot();
  if(!raw||!same(s,current()))return null;
  const {energy,chain,history,...other}=raw.sources||{};
  return {...raw,sources:{...other,...evidence}};
 }
 return Object.freeze({read,capture:buffer.capture,record:buffer.record,transition:buffer.transition,close:buffer.close});
}
module.exports={createNativeEvidenceBuffer,createNativeEvidenceInput};
