'use strict';
// Development-only evidence handoff for existing read boundaries.
// No transport, polling, storage, DOM or gameplay actions.
const {createNativeProducerAdapters}=require('./native-producers.cjs');
function createNativeEvidenceBuffer({current}={}){
 if(typeof current!=='function')throw TypeError('Native evidence scope required');
 const producer=createNativeProducerAdapters({current});
 let active=null,issued=new WeakMap(),records=Object.create(null),settled=Object.create(null),sequence=0,closed=false,adviceReference=null,decisionReference=null;
 const same=(a,b)=>!!a&&!!b&&a.actorId===b.actorId&&a.epoch===b.epoch&&a.pageToken===b.pageToken&&a.auth===b.auth&&a.warId===b.warId;
 function clear(){active=null;issued=new WeakMap();records=Object.create(null);settled=Object.create(null);sequence=0;adviceReference=null;decisionReference=null;}
 function scope(){
  if(closed)return null;
  let next=null;try{next=producer.capture();}catch{}
  if(!next){clear();return null;}
  if(!same(active,next)){clear();active=next;}
  return next;
 }
 function capture(){
  const s=scope();if(!s)return null;
  const ticket=Object.freeze({});issued.set(ticket,{...s,sequence:++sequence});return ticket;
 }
 const methods={ownLocation:'ownLocation',energy:'energy',chain:'apiChain',history:'personalHistory',roster:'roster',friendly:'roster',reservations:'reservations',advice:'advice',decision:'decision',combat:'combat'};
 function record(kind,ticket,input){
  const s=scope(),original=issued.get(ticket);
  if(!s||!same(s,original)||!Object.hasOwn(methods,kind))return false;
  if(kind==='advice'&&(!input?.reference||typeof input.reference!=='object')||kind==='decision'&&(!adviceReference||input?.value?.advice!==adviceReference))return false;
  let value;try{value=producer[methods[kind]](original,input);}catch{return false;}
  if(!value||!same(s,scope()))return false;
  const prior=records[kind];
  // A delayed dispatch must not overwrite a newer accepted reservation,
  // even if its response envelope has a later timestamp.
  if(original.sequence<=(settled[kind]||0))return false;
  if(prior&&value.at<prior.at)return false;
  if(prior&&value.at===prior.at){
   if(kind!=='reservations'&&kind!=='combat')return false;
   settled[kind]=original.sequence;
   if(JSON.stringify(value)===JSON.stringify(prior))return false;
   // Conflicting decisions with the same provider timestamp cannot be
   // ordered reliably. Withdraw eligibility until a newer observation.
   records[kind]=kind==='combat'?{actorId:value.actorId,epoch:value.epoch,pageToken:value.pageToken,source:value.source,at:value.at,verified:false,state:'unknown'}:{...value,rows:[]};return true;
  }
  settled[kind]=original.sequence;
  if(kind==='advice'){adviceReference=input.reference;decisionReference=null;delete records.decision;}
  if(kind==='decision')decisionReference=input.value;
  records[kind]=value;return true;
 }
 function snapshot(reference,decision){
  const s=scope();if(!s)return {};
  // Producer output is normalized plain data. Never return credentials,
  // capture tickets, mutable internal references or render timestamps.
  const out=JSON.parse(JSON.stringify(records));
  for(const kind of ['roster','friendly'])if(out[kind])out[kind].rows=new Map(out[kind].rows);
  if(out.reservations)out.reservations.rows=new Map(out.reservations.rows.filter(([,r])=>r.validUntil===null||r.validUntil>s.now).map(([id,r])=>[id,{blocked:r.blocked,at:r.at}]));
  if(!reference||reference!==adviceReference){delete out.advice;delete out.decision;}
  else if(decision!==decisionReference)delete out.decision;
  else if(out.decision&&out.advice){out.decision.value.advice=out.advice.data;out.decision.personalRows=new Map(out.decision.personalRows);}
  if(out.advice?.targetPolicy)out.advice.targetPolicy.rows=new Map(out.advice.targetPolicy.rows);
  return out;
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
  const evidence=buffer.snapshot(raw?.adviceReference,raw?.decisionReference);
  if(!raw||!same(s,current()))return null;
  const {ownLocation,energy,chain,history,friendly,advice,decision,...other}=raw.sources||{};
  const {roster,ff,policy,reservations,...remaining}=raw.opponentEvidence||{};
  const {roster:capturedRoster,friendly:capturedFriendly,reservations:capturedReservations,advice:capturedAdvice,decision:capturedDecision,combat:capturedCombat,...personal}=evidence;
  const {combat,...otherCombat}=raw.combatEvidence||{};
  const own=raw.sourceScope?.factionId,opponent=raw.verified?.war?.opponentId;
  const {adviceReference,decisionReference,...safe}=raw;
  const currentAdvice=capturedAdvice?.opponentId===opponent?capturedAdvice:undefined;
  return {...safe,combatEvidence:{...otherCombat,combat:capturedCombat?.verified===true?capturedCombat:undefined},sources:{...other,...personal,advice:currentAdvice,decision:currentAdvice?capturedDecision:undefined,friendly:capturedFriendly?.factionId===own?capturedFriendly:undefined},opponentEvidence:{...remaining,ff,policy:currentAdvice?.targetPolicy??undefined,reservations:capturedReservations?.opponentId===opponent?capturedReservations:undefined,roster:capturedRoster?.factionId===opponent?capturedRoster:undefined}};
 }
 return Object.freeze({read,capture:buffer.capture,record:buffer.record,transition:buffer.transition,close:buffer.close});
}
module.exports={createNativeEvidenceBuffer,createNativeEvidenceInput};
