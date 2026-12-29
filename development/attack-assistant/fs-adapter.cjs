'use strict';
const {agreedKickoff}=require('./discovery.cjs');
// Existing FS helper-shape adapter, no direct shell access or network.
function adaptExistingFS(input,helpers){
 const {now,identity,verified,session,scope,limits,warActive,warAdvice,localDecision,personalRows,observations,energy,location,chain,ff,combat,retaliation,outsideFeeds}=input||{};
 const id=v=>Number.isSafeInteger(v)&&v>0;
 const fresh=(at,age)=>Number.isFinite(now)&&Number.isFinite(at)&&Number.isFinite(age)&&age>0&&at<=now&&now-at<=age;
 const actorId=Number(identity?.id);
 const result={state:'unavailable',actor:null,war:null,chain:null,feeds:{},ffCache:null,combat:null,diagnostics:[]};
 const auth=scope?.actorId===actorId&&scope.permitted===true&&scope.consent===true&&fresh(scope.at,limits?.authorizationMs)&&typeof scope.pageToken==='string'&&scope.pageToken&&identity?.member===true&&id(actorId)&&Number(verified?.id)===actorId&&session?.authenticated===true&&Number.isFinite(session.expires)&&session.expires>now&&Array.isArray(verified.permissions)&&verified.permissions.includes('personal');
 if(!auth)return result;
 result.state='available';
 const actor={id:actorId,authorized:true,authorizationAt:scope.at,energyKnown:false};
 if(energy?.actorId===actorId&&energy.verified===true&&fresh(energy.at,limits?.energyMs)&&Number.isSafeInteger(energy.value)&&energy.value>=0){actor.energy=energy.value;actor.energyKnown=true;actor.energyAt=energy.at;}
 if(location?.actorId===actorId&&location.verified===true&&fresh(location.at,limits?.locationMs)&&typeof location.name==='string'&&location.name&&typeof location.travelling==='boolean'){actor.location=location.name;actor.locationAt=location.at;actor.travelling=location.travelling;}
 result.actor=actor;
 result.scope={actorId,permitted:true,consent:true,at:scope.at,pageToken:scope.pageToken};
 if(combat?.actorId===actorId&&combat.verified===true&&fresh(combat.at,limits?.fightMs)&&['active','idle','finished'].includes(combat.state)&&(combat.state!=='active'||id(combat.targetId)))result.combat={actorId,verified:true,at:combat.at,state:combat.state,targetId:combat.targetId};
 if(chain?.actorId===actorId&&chain.verified===true&&fresh(chain.at,limits?.chainMs)){
  const c=chain.value;
  if(['native','api'].includes(c?.source)&&Number.isSafeInteger(c.count)&&c.count>0&&c.cooldown===0&&Number.isFinite(c.remaining)&&c.remaining>0){
   // Snapshot remaining was calculated at capture, never reset expiry at read time.
   const endsAt=chain.at+Math.max(0,c.remaining-1)*1000;
   if(endsAt>now)result.chain={actorId,active:true,at:chain.at,endsAt};
  }
 }
 // Verify the actual FF key owner, not just the device slot/active member.
 if(ff?.actorId===actorId&&ff.keyOwnerId===actorId&&ff.ownerVerified===true&&fresh(ff.ownerAt,limits?.authorizationMs)&&ff.rows instanceof Map){
  const rows=new Map();
  for(const [target,v] of ff.rows)if(id(target)&&target!==actorId&&Number.isFinite(v?.ff)&&v.ff>=1&&fresh(v.at,limits?.ffMs)&&(!Number.isFinite(v.updatedAt)||fresh(v.updatedAt,limits?.ffSourceMs)))rows.set(target,{ff:v.ff,at:v.at,updatedAt:v.updatedAt});
  result.ffCache={actorId,keyOwnerId:actorId,verified:true,rows};
 }
 if(retaliation?.actorId===actorId&&retaliation.verified===true&&retaliation.source==='verified-faction-retaliation'&&fresh(retaliation.at,limits?.discoveryMs)&&Array.isArray(retaliation.rows))result.feeds.retaliation={actorId,verified:true,at:retaliation.at,complete:false,rows:retaliation.rows};
 for(const mode of ['chain','mug']){const f=outsideFeeds?.[mode];if(f?.verified===true&&f.actorId===actorId&&fresh(f.at,limits?.discoveryMs)&&Array.isArray(f.rows))result.feeds[mode]=f;}
 const w=verified.war;
 const kickoff=warActive===false&&w?.observed===scope.warAt?agreedKickoff(verified,now):null;
 if(typeof warActive!=='boolean'||!fresh(scope.warAt,kickoff?(limits?.scheduleMs??limits?.orderMs):limits?.orderMs)||
    verified.outsideSchedule===true&&!kickoff){
  if(['stale','waiting','preparing','stacking'].includes(verified.phaseHint))result.phaseHint=verified.phaseHint;
  result.diagnostics.push('WAR_PHASE_UNCONFIRMED');return result;
 }
 if(!warActive&&['preparing','stacking'].includes(verified.phaseHint))result.phaseHint=verified.phaseHint;
 if(!warActive){result.war={active:false,at:scope.warAt,...(kickoff?{kickoff}:{})};return result;}
 if(!verified.permissions.includes('war')||!id(Number(w?.warId))||!id(Number(w?.opponentId))){result.diagnostics.push('WAR_SCOPE_UNAVAILABLE');return result;}
 const warId=Number(w.warId),opponentFactionId=Number(w.opponentId);
 const adviceFresh=warAdvice?.actorId===actorId&&warAdvice.warId===warId&&warAdvice.verified===true&&fresh(warAdvice.data?.receivedAt,limits?.orderMs);
 const data=warAdvice?.data;
 const order=adviceFresh&&['attack','hold','travel','turtle'].includes(data.order)?data.order:'unknown';
 // Effective base decision includes own status/energy; final queue hold is separate.
 const base=adviceFresh?helpers.baseDecision(data,actor.energyKnown?actor.energy:null,location?.availability):null;
 result.war={active:true,id:warId,opponentFactionId,at:adviceFresh?Math.min(scope.warAt,data.receivedAt):scope.warAt,order:order==='attack'&&base?.order==='attack'?'attack':order==='attack'?'hold':order};
 if(result.war.order!=='attack')return result;
 const live=localDecision?.advice===data&&fresh(localDecision.at,3000)&&Array.isArray(localDecision.eligibleIds)&&Array.isArray(localDecision.queueIds)?localDecision:null;
 // Existing coordinated primary/backup ordering must remain authoritative.
 const queue=helpers.personalQueue(data,now,live);
 if(!queue?.fresh||!Array.isArray(queue.primary)||!(personalRows instanceof Map)||!(observations instanceof Map)||!live){result.diagnostics.push('LIVE_WAR_ROWS_UNAVAILABLE');return result;}
 const allowed=new Set(live.eligibleIds),seen=new Set(),rows=[];
 for(const t of queue.primary){
  if(!id(t?.id)||seen.has(t.id)||!allowed.has(t.id))continue;seen.add(t.id);
  const p=personalRows.get(t.id),o=observations.get(t.id);
  if(p?.match?.recommended!==true||p.status!=='ready'||p.reservation?.blocked!==false||o?.verified!==true||o.actorId!==actorId||o.warId!==warId||o.factionId!==opponentFactionId||!fresh(o.at,limits?.statusMs)||!fresh(o.relationshipAt,limits?.relationshipMs)||!fresh(o.reservationAt,limits?.reservationMs)||o.location!==actor.location||o.excluded!==false||!['standard','hard'].includes(o.difficulty))continue;
  rows.push({id:t.id,relationship:'opponent',relationshipAt:o.relationshipAt,excluded:false,location:o.location,status:'ready',statusAt:o.at,reservation:{blocked:false,at:o.reservationAt},difficulty:o.difficulty,factionKnown:true,factionId:opponentFactionId,factionAt:o.relationshipAt,warEligible:true,warId});
 }
 result.feeds.war={actorId,warId,verified:true,at:Math.min(localDecision.at,data.receivedAt),complete:false,rows};
 return result;
}
module.exports={adaptExistingFS};
