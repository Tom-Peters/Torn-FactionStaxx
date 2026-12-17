'use strict';
// Disconnected candidate; no game automation or direct storage.
function createIntentTracker({readScope,readRecord,writeRecord,newId,maxWaitMs=600000}={}){
 if([readScope,readRecord,writeRecord,newId].some(f=>typeof f!=='function')||!Number.isSafeInteger(maxWaitMs)||maxWaitMs<1000||maxWaitMs>3600000)throw TypeError('Invalid intent services');
 const id=v=>Number.isSafeInteger(v)&&v>0;
 const modes=['war','chain','mug','overseas','retaliation','manual','chain-save'];
 const text=v=>typeof v==='string'&&v.length>0&&v.length<=128;
 function scope(){
  const s=readScope();
  if(s?.permitted!==true||s.consent!==true||!id(s.actorId)||!text(s.deviceScope)||!Number.isFinite(s.now)||s.now<=0)return null;
  return s;
 }
 function valid(r,s){
  return r?.actorId===s.actorId&&r.deviceScope===s.deviceScope&&text(r.id)&&id(r.targetId)&&r.targetId!==r.actorId&&modes.includes(r.mode)&&['prepared','dispatched','bound','resolved','cancelled','unconfirmed'].includes(r.state)&&Number.isFinite(r.openedAt)&&r.openedAt<=s.now&&r.expiresAt===r.openedAt+maxWaitMs&&(r.warId===null||id(r.warId));
 }
 function read(s){const r=readRecord(s.actorId,s.deviceScope);return valid(r,s)?r:null;}
 function put(s,old,next){return writeRecord({actorId:s.actorId,deviceScope:s.deviceScope,expected:old,next})===true;}
 function prepare(request){
  const s=scope();if(!s||request?.actorId!==s.actorId||!id(request.targetId)||request.targetId===s.actorId||!modes.includes(request.mode)||!text(request.pageToken)||request.pageToken!==s.pageToken||request.source!==(request.mode==='chain-save'?'chain-save':'next')||request.warId!==null&&(!id(request.warId)||request.warId!==s.warId)||request.mode==='chain-save'&&(!id(request.warId)||s.activeWar!==true))return null;
  const old=read(s);
  // Do not replace an unresolved intent while its matching window is open.
  if(old&&['prepared','dispatched','bound'].includes(old.state)&&s.now<old.expiresAt)return null;
  const intentId=newId();if(!text(intentId)||old?.id===intentId)return null;
  const r={id:intentId,actorId:s.actorId,deviceScope:s.deviceScope,targetId:request.targetId,mode:request.mode,warId:request.warId,openedAt:s.now,expiresAt:s.now+maxWaitMs,state:'prepared',pageToken:request.pageToken};
  return put(s,old,r)?r.id:null;
 }
 function transition(intentId,state){
  const s=scope();if(!s)return false;const r=read(s);
  if(r?.id!==intentId||r.state!=='prepared'||s.now>=r.expiresAt||!['dispatched','cancelled'].includes(state))return false;
  return put(s,r,{...r,state});
 }
 function observe(proof){
  const s=scope();if(!s)return {state:'unavailable'};
  const r=read(s);if(!r)return {state:'unavailable'};
  if(['cancelled','resolved','unconfirmed'].includes(r.state))return {state:r.state};
  if(s.now>=r.expiresAt){put(s,r,{...r,state:'unconfirmed'});return {state:'unconfirmed'};}
  // A page URL, opponent match, FF value or time proximity is not a link.
  if(!['dispatched','bound'].includes(r.state)||proof?.verified!==true||proof.source!=='explicit-combat-id-link'||proof.actorId!==r.actorId||proof.targetId!==r.targetId||proof.intentId!==r.id||proof.warId!==r.warId||!id(proof.attackId)||!Number.isFinite(proof.startedAt)||proof.startedAt<r.openedAt||proof.startedAt>s.now||r.state==='bound'&&(r.attackId!==proof.attackId||r.startedAt!==proof.startedAt))return {state:r.state};
  const next={...r,state:'bound',attackId:proof.attackId,startedAt:proof.startedAt};
  return put(s,r,next)?{state:'bound'}:{state:'unavailable'};
 }
 function settle(history){
  const s=scope();if(!s)return {state:'unavailable'};
  const r=read(s);if(!r)return {state:'unavailable'};
  if(r.state==='resolved')return {state:'resolved',outcome:r.outcome};
  if(['cancelled','unconfirmed'].includes(r.state))return {state:r.state};
  if(r.state!=='bound'||!['complete','partial'].includes(history?.state)||!Array.isArray(history.records)){
   if(s.now>=r.expiresAt){put(s,r,{...r,state:'unconfirmed'});return {state:'unconfirmed'};}return {state:r.state};
  }
  const matches=history.records.filter(x=>x.attackId===r.attackId);
  const x=matches[0];
  if(matches.length!==1||history.conflicts?.includes(r.attackId)||x.actorId!==r.actorId||x.targetId!==r.targetId||x.outgoing!==true||!Number.isFinite(x.endedAt)||x.endedAt<r.startedAt||x.endedAt>Math.min(s.now,r.expiresAt)||!['win','loss','draw','interrupted'].includes(x.outcome)){
   if(s.now>=r.expiresAt){put(s,r,{...r,state:'unconfirmed'});return {state:'unconfirmed'};}return {state:'bound'};
  }
  const next={...r,state:'resolved',outcome:x.outcome,endedAt:x.endedAt};
  if(!put(s,r,next))return {state:'unavailable'};
  // Candidate receipt only. CoreStaxx must independently verify exact link and outcome.
  return {state:'resolved',outcome:x.outcome,receipt:{intentId:r.id,attackId:r.attackId,actorId:r.actorId,targetId:r.targetId,mode:r.mode,warId:r.warId,startedAt:r.startedAt,endedAt:x.endedAt,outcome:x.outcome}};
 }
 return {prepare,markDispatched:i=>transition(i,'dispatched'),cancel:i=>transition(i,'cancelled'),observe,settle};
}
module.exports={createIntentTracker};
