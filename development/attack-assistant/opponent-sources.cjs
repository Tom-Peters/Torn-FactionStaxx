'use strict';
// Read-only projection of existing, explicitly scoped roster/policy/FF evidence.
// The shell must supply original provider observations, never display-only rows.
function projectOpponentSources({scope,now,limits,roster,policy,reservations,ff}={}){
 const id=v=>Number.isSafeInteger(v)&&v>0;
 const out={diagnostics:[]};
 if(!id(scope?.actorId)||typeof scope.epoch!=='string'||!scope.epoch||!Number.isFinite(now))return out;
 const fresh=(at,age)=>Number.isFinite(at)&&Number.isFinite(age)&&age>0&&at>0&&at<=now&&now-at<age;
 const matches=(v,age)=>id(scope.warId)&&id(scope.opponentId)&&v?.verified===true&&v.actorId===scope.actorId&&v.epoch===scope.epoch&&v.warId===scope.warId&&fresh(v.at,age)&&v.rows instanceof Map;
 const meta=v=>({actorId:scope.actorId,epoch:scope.epoch,warId:scope.warId,verified:true,at:v.at});
 const rows=new Map(),claims=new Map();
 if(matches(roster,limits?.statusMs)&&roster.factionId===scope.opponentId&&['official-war-roster','core-war-roster'].includes(roster.source)&&matches(policy,limits?.relationshipMs)&&policy.opponentId===scope.opponentId&&policy.source==='verified-war-target-policy'){
  for(const [target,r] of roster.rows){
   const p=policy.rows.get(target);
   if(!id(target)||target===scope.actorId||r?.status!=='ready'||r.locationProvisional===true||r.placeCached===true||!fresh(r.observedAt,limits.statusMs)||r.observedAt>roster.at||p?.excluded!==false||!['standard','hard'].includes(p.difficulty)||p.factionId!==scope.opponentId||!fresh(p.relationshipAt,limits.relationshipMs)||p.relationshipAt>policy.at)continue;
   const placeAt=r.placeObservedAt??r.observedAt;
   if(!fresh(placeAt,limits.statusMs)||placeAt>roster.at)continue;
   rows.set(target,{status:r.status,rawState:r.rawState,description:r.description,details:r.details,location:r.location,destination:r.destination,observedAt:r.observedAt,placeObservedAt:placeAt,factionId:p.factionId,excluded:false,difficulty:p.difficulty,relationshipAt:p.relationshipAt});
  }
  out.enemies={...meta(roster),rows};
 }else out.diagnostics.push('OPPONENT_EVIDENCE_UNAVAILABLE');
 if(matches(reservations,limits?.reservationMs)&&reservations.source==='verified-personal-reservations'&&reservations.ownerId===scope.actorId&&reservations.opponentId===scope.opponentId){
  for(const [target,r] of reservations.rows){
   if(!id(target)||target===scope.actorId||typeof r?.blocked!=='boolean'||!fresh(r.at,limits.reservationMs)||r.at>reservations.at)continue;
   // A claim expiry does not prove a reservation has cleared.
   claims.set(target,{blocked:r.blocked,at:r.at});
  }
  out.reservations={...meta(reservations),rows:claims};
 }else out.diagnostics.push('RESERVATION_EVIDENCE_UNAVAILABLE');
 // A registered key, device-cache slot or current account alone does not
 // establish actual FF key ownership. Require independently verified owner
 // and the same opaque key generation as the cache; never expose the key.
 if(ff?.verified===true&&ff.actorId===scope.actorId&&ff.epoch===scope.epoch&&ff.keyOwnerId===scope.actorId&&ff.ownerVerified===true&&typeof scope.ffGeneration==='string'&&scope.ffGeneration&&ff.ownerGeneration===scope.ffGeneration&&ff.cacheGeneration===scope.ffGeneration&&fresh(ff.at,limits?.authorizationMs)&&ff.rows instanceof Map){
  const estimates=new Map();
  for(const [target,r] of ff.rows){
   if(!id(target)||target===scope.actorId||!Number.isFinite(r?.ff)||r.ff<1||!fresh(r.at,limits.ffMs)||r.updatedAt!=null&&r.updatedAt!==0&&!fresh(r.updatedAt,limits.ffSourceMs))continue;
   estimates.set(target,{ff:r.ff,at:r.at,updatedAt:r.updatedAt||undefined});
  }
  out.ff={actorId:scope.actorId,epoch:scope.epoch,verified:true,at:ff.at,keyOwnerId:scope.actorId,ownerVerified:true,keyGenerationVerified:true,rows:estimates};
 }else out.diagnostics.push('FF_OWNER_UNVERIFIED');
 return out;
}
module.exports={projectOpponentSources};
