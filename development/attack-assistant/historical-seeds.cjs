'use strict';
// Historical seeds are non-actionable until independently verified.
const {outsideTargetEligibility}=require('./discovery.cjs');
function historicalChainSeeds(input){
 const {now,actor,war,chain,leadership,preferences,limits,seeds,current,existingIds=[]}=input||{};
 const id=v=>Number.isSafeInteger(v)&&v>0;
 const fresh=(at,age)=>Number.isFinite(now)&&Number.isFinite(at)&&Number.isFinite(age)&&age>0&&at>0&&at<=now&&now-at<=age;
 const result={state:'unavailable',feed:null,statusDemand:[]};
 if(!id(actor?.id)||actor.authorized!==true||!fresh(actor.authorizationAt,limits?.authorizationMs)||!fresh(actor.locationAt,limits?.locationMs)||actor.travelling!==false||typeof actor.location!=='string'||!actor.location||preferences?.enabled!==true||preferences.showTopBar!==true||preferences.chainSave?.enabled!==true)return result;
 if(war?.active!==true||war.order!=='attack'||!id(war.id)||!id(war.opponentFactionId)||!fresh(war.at,limits?.orderMs)||chain?.actorId!==actor.id||chain.active!==true||!fresh(chain.at,limits?.chainMs)||!Number.isFinite(chain.endsAt)||chain.endsAt<=now)return result;
 if(leadership?.verified!==true||leadership.warId!==war.id||!fresh(leadership.at,limits?.orderMs)||!['always','below'].includes(leadership.mode)||leadership.mode==='below'&&(!Number.isSafeInteger(leadership.maxSeconds)||leadership.maxSeconds<1||leadership.maxSeconds>300||chain.endsAt-now>leadership.maxSeconds*1000))return result;
 if(seeds?.verified!==true||seeds.actorId!==actor.id||!fresh(seeds.at,limits?.seedMs)||seeds.value?.state!=='available'||seeds.value.source!=='personal-faction-archive'||seeds.value.actionable!==false||seeds.value.coverage!=='partial'||!Array.isArray(seeds.value.candidates)||seeds.value.candidates.length>50)return result;
 const budget=Number.isSafeInteger(limits?.maxStatusDemand)&&limits.maxStatusDemand>=0&&limits.maxStatusDemand<=50?limits.maxStatusDemand:0;
 const counts=new Map(),existing=new Set(existingIds),rows=[];
 for(const s of seeds.value.candidates)if(id(s?.id))counts.set(s.id,(counts.get(s.id)||0)+1);
 const validCurrent=current?.verified===true&&current.actorId===actor.id&&current.warId===war.id&&fresh(current.at,limits?.discoveryMs)&&current.rows instanceof Map;
 for(const s of seeds.value.candidates){
  if(!id(s?.id)||s.id===actor.id||existing.has(s.id)||counts.get(s.id)!==1||s.source!=='own-outgoing-win'||s.historicalAwardedFF!==1||s.requiresCurrentVerification!==true||!fresh(s.lastObservedAt,30*86400000)||s.lastObservedAt>seeds.at)continue;
  if(typeof preferences.outsideTargets?.blacklist==='string'&&preferences.outsideTargets.blacklist.split(',').some(x=>x.trim()===String(s.id)))continue;
  const t=validCurrent?current.rows.get(s.id):null;
  if(!t||t.id!==s.id||!fresh(t.statusAt,limits?.statusMs)||!fresh(t.relationshipAt,limits?.relationshipMs)||!fresh(t.factionAt,limits?.relationshipMs)||!fresh(t.activityAt,limits?.relationshipMs)||t.activityKnown!==true||!Number.isSafeInteger(t.lastActionAt)||t.lastActionAt<=0||t.lastActionAt>t.activityAt||((preferences.outsideTargets?.minLevel??1)>1&&(t.levelKnown!==true||!fresh(t.levelAt,limits?.relationshipMs)||t.levelAt>current.at))||!fresh(t.reservation?.at,limits?.reservationMs)||[t.statusAt,t.relationshipAt,t.factionAt,t.activityAt,t.reservation?.at].some(at=>at>current.at)){
   if(result.statusDemand.length<budget)result.statusDemand.push(s.id);continue;
  }
  if(t.relationship!=='opponent'||t.excluded!==false||outsideTargetEligibility({mode:'chain-save',target:t,now,limits,preferences})||t.reservation.blocked!==false||t.location!==actor.location||t.difficulty!=='standard'||!['ready','hospital'].includes(t.status)||t.statusAt<=s.lastObservedAt)continue;
  rows.push({id:t.id,relationship:t.relationship,relationshipAt:t.relationshipAt,excluded:false,factionKnown:true,factionId:t.factionId,factionAt:t.factionAt,activityKnown:true,activityAt:t.activityAt,lastActionAt:t.lastActionAt,levelKnown:t.levelKnown,levelAt:t.levelAt,level:t.level,reservation:{blocked:false,at:t.reservation.at},location:t.location,status:t.status,statusAt:t.statusAt,releaseAt:t.releaseAt,difficulty:'standard'});
 }
 return {...result,state:'available',feed:{actorId:actor.id,verified:true,at:validCurrent?current.at:seeds.at,complete:false,rows}};
}
module.exports={historicalChainSeeds};
