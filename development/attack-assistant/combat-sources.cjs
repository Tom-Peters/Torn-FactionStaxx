'use strict';
// Candidate source adapter: caller supplies independently verified opportunity,
// target status and explicit native combat evidence. Never polls or clicks.
function projectCombatSources({scope,now,limits,combat,retaliation,targets}={}){
 const id=v=>Number.isSafeInteger(v)&&v>0;
 const out={diagnostics:[]};
 if(!id(scope?.actorId)||!id(scope.factionId)||typeof scope.epoch!=='string'||!scope.epoch||typeof scope.pageToken!=='string'||!scope.pageToken||!Number.isFinite(now))return out;
 const fresh=(at,age)=>Number.isFinite(at)&&Number.isFinite(age)&&age>0&&at>0&&at<=now&&now-at<age;
 const matches=(x,age)=>x?.verified===true&&x.actorId===scope.actorId&&x.epoch===scope.epoch&&fresh(x.at,age);
 const meta=x=>({actorId:scope.actorId,epoch:scope.epoch,verified:true,at:x.at});
 if(matches(combat,limits?.fightMs)&&combat.pageToken===scope.pageToken&&combat.source==='explicit-native-combat-state'&&['idle','active','finished'].includes(combat.state)&&(combat.state==='idle'||id(combat.targetId)&&combat.targetId!==scope.actorId)){
  out.combat={...meta(combat),pageToken:scope.pageToken,source:combat.source,state:combat.state,targetId:combat.state==='idle'?undefined:combat.targetId};
 }else out.diagnostics.push('COMBAT_STATE_UNVERIFIED');
 if(!matches(retaliation,limits?.discoveryMs)||retaliation.factionId!==scope.factionId||retaliation.source!=='verified-faction-retaliation'||!Array.isArray(retaliation.rows)||!matches(targets,limits?.statusMs)||targets.source!=='verified-retaliation-targets'||!(targets.rows instanceof Map)){
  out.diagnostics.push('RETALIATION_EVIDENCE_UNAVAILABLE');return out;
 }
 const rows=[],counts=new Map();
 for(const r of retaliation.rows)if(id(r?.targetId))counts.set(r.targetId,(counts.get(r.targetId)||0)+1);
 for(const r of retaliation.rows){
  const target=r?.targetId,t=targets.rows.get(target);
  if(!id(target)||target===scope.actorId||counts.get(target)!==1||!id(r.opportunityId)||r.eligible!==true||!fresh(r.at,limits.discoveryMs)||r.at>retaliation.at||!Number.isFinite(r.until)||r.until<=now||r.until<=r.at||t?.relationship!=='opponent'||t.excluded!==false||!fresh(t.relationshipAt,limits.relationshipMs)||t.relationshipAt>targets.at||!fresh(t.statusAt,limits.statusMs)||t.statusAt>targets.at||t.status!=='ready'||typeof t.location!=='string'||!t.location||t.location==='Unknown'||t.reservation?.blocked!==false||!fresh(t.reservation.at,limits.reservationMs)||t.reservation.at>targets.at||!['standard','hard'].includes(t.difficulty))continue;
  rows.push({id:target,relationship:'opponent',relationshipAt:t.relationshipAt,excluded:false,location:t.location,status:'ready',statusAt:t.statusAt,reservation:{blocked:false,at:t.reservation.at},difficulty:t.difficulty,retaliationUntil:r.until,opportunityId:r.opportunityId});
 }
 out.retaliation={...meta(retaliation),factionId:scope.factionId,source:retaliation.source,complete:false,rows};
 return out;
}
module.exports={projectCombatSources};
