'use strict';
// Explicit native observation projection; no live producer or provider calls.
function projectNativeObservations(input,helpers){
 const {now,actorId,epoch,pageToken,identity,verified,session,scope,limits,skips,sources={}}=input||{};
 const id=x=>Number.isSafeInteger(x)&&x>0;
 const fresh=(at,age)=>Number.isFinite(now)&&Number.isFinite(at)&&Number.isFinite(age)&&age>0&&at>0&&at<=now&&now-at<age;
 if(!id(actorId)||identity?.id!==actorId||identity.member!==true||verified?.id!==actorId||session?.id!==actorId||typeof session.token!=='string'||!session.token||session.expires<=now||!Number.isFinite(session.expires)||typeof epoch!=='string'||!epoch||typeof pageToken!=='string'||!pageToken||scope?.actorId!==actorId||scope.epoch!==epoch||scope.pageToken!==pageToken||scope.permitted!==true||scope.consent!==true||!fresh(scope.at,limits?.authorizationMs))return null;
 const out={actorId,epoch,pageToken,identity:{id:actorId,member:true},verified,session,scope,limits,observations:new Map(),diagnostics:[]};
 // Skips are local account preferences, never evidence or cross-account state.
 const modes=['war','chain','mug','overseas','retaliation','manual','chain-save'];
 out.skips=(Array.isArray(skips)?skips:[]).filter(s=>s?.actorId===actorId&&modes.includes(s.mode)&&id(s.targetId)&&s.targetId!==actorId&&Number.isFinite(s.until)&&s.until>now).map(({mode,targetId,until})=>({actorId,mode,targetId,until}));
 const admitted=(s,age)=>s?.actorId===actorId&&s.epoch===epoch&&s.verified===true&&fresh(s.at,age);
 const warId=verified.war?.warId,opponent=verified.war?.opponentId;
 const warActive=verified.war?.mode==='war'&&id(warId)&&id(opponent);
 if(fresh(verified.war?.observed,limits.orderMs)&&['war','peace','preparing','stacking','recovery'].includes(verified.war?.mode)&&(verified.war.mode!=='war'||warActive)){
  out.warActive=warActive;out.scope={...scope,warAt:verified.war.observed};
 }
 const e=sources.energy;
 // Source timestamp must represent the actual native observation/API result,
 // never the render time or a timestamp added by a cached-response parser.
 if(admitted(e,limits.energyMs)&&['native-energy','torn-bars'].includes(e.source)&&Number.isSafeInteger(e.value?.current)&&e.value.current>=0)out.energy={actorId,verified:true,at:e.at,value:e.value.current};
 const loc=sources.friendly;
 const own=admitted(loc,limits.locationMs)&&loc.warId===warId&&loc.rows instanceof Map?loc.rows.get(actorId):null;
 if(warActive&&own&&fresh(own.observedAt,limits.locationMs)&&typeof helpers.place==='function'){
  const p=helpers.place(own),at=Math.min(loc.at,own.observedAt,Number.isFinite(own.placeObservedAt)?own.placeObservedAt:own.observedAt);
  if(fresh(at,limits.locationMs)&&p?.country&&p.country!=='Unknown'&&['present','flight'].includes(p.phase)){
   out.location={actorId,verified:true,at,name:p.country,travelling:p.phase==='flight',availability:p.phase==='flight'?'travelling':own.status==='ready'?'ready':own.status==='hospital'?'hospital':'unknown'};
  }
 }
 // The owner sample also supports an agreed future match. Never displace a
 // ranked-war roster or infer a country from travelling/abroad/hospital.
 const self=sources.ownLocation;
 const future=verified.outsideSchedule===true&&verified.war?.phase==='preparation'&&
  ['preparing','stacking'].includes(verified.war.mode)&&id(warId)&&id(opponent)&&verified.war.startAt>now;
 if(out.warActive===false&&(verified.war?.mode==='peace'||future)&&self?.source==='torn-own-basic'&&admitted(self,limits.locationMs)&&self.state==='ready'){
  out.location={actorId,verified:true,at:self.at,name:'Torn',travelling:false,availability:'ready'};
 }
 const c=sources.chain;
 if(admitted(c,limits.chainMs)&&c.warId===warId&&['native','api'].includes(c.value?.source)&&Number.isSafeInteger(c.value.count)&&c.value.count>0&&c.value.cooldown===0&&Number.isFinite(c.value.remaining)&&c.value.remaining>0)out.chain={actorId,verified:true,at:c.at,value:{count:c.value.count,cooldown:0,remaining:c.value.remaining,source:c.value.source}};
 const ff=sources.ff;
 if(admitted(ff,limits.authorizationMs)&&ff.keyOwnerId===actorId&&ff.ownerVerified===true&&ff.keyGenerationVerified===true&&ff.rows instanceof Map){
  const rows=new Map();
  for(const [target,r] of ff.rows){
   if(!id(target)||target===actorId||!Number.isFinite(r?.ff)||r.ff<1||!fresh(r.at,limits.ffMs)||r.updatedAt!=null&&r.updatedAt!==0&&!fresh(r.updatedAt,limits.ffSourceMs))continue;
   rows.set(target,{ff:r.ff,at:r.at,updatedAt:r.updatedAt||undefined});
  }
  out.ff={actorId,keyOwnerId:actorId,ownerVerified:true,ownerAt:ff.at,rows};
 }else out.diagnostics.push('FF_OWNER_UNVERIFIED');
 const fight=sources.combat;
 if(admitted(fight,limits.fightMs)&&fight.pageToken===pageToken&&fight.source==='explicit-native-combat-state'&&['active','idle','finished'].includes(fight.state)&&(fight.state!=='active'||id(fight.targetId)))out.combat={actorId,verified:true,at:fight.at,state:fight.state,targetId:fight.targetId};
 else out.diagnostics.push('COMBAT_STATE_UNVERIFIED');
 const history=sources.history;
 if(admitted(history,limits.historyMs)&&history.source==='torn-personal-attacks-raw'&&Array.isArray(history.records)){
  const records=[];let complete=history.complete===true;
  for(const r of history.records){
   if(!id(r?.attackId)||!id(r.attackerId)||!id(r.defenderId)||r.attackerId===r.defenderId||!Number.isFinite(r.endedAt)||r.endedAt<=0||r.endedAt>history.at||typeof r.result!=='string'){complete=false;continue;}
   if(r.attackerId===actorId||r.defenderId===actorId)records.push({attackId:r.attackId,attackerId:r.attackerId,defenderId:r.defenderId,endedAt:r.endedAt,result:r.result});
  }
  out.attackEvidence={actorId,verified:true,at:history.at,complete,records};
 }
 const advice=sources.advice,decision=sources.decision,enemies=sources.enemies,reservations=sources.reservations;
 if(!warActive||out.warActive!==true||!admitted(advice,limits.orderMs)||advice.warId!==warId||advice.data?.receivedAt!==advice.at)return out;
 out.warAdvice={actorId,warId,verified:true,data:advice.data};
 if(!admitted(decision,3000)||decision.warId!==warId||decision.pageToken!==pageToken||decision.value?.advice!==advice.data||decision.value?.at!==decision.at||!(decision.personalRows instanceof Map)||!admitted(enemies,limits.statusMs)||enemies.warId!==warId||!(enemies.rows instanceof Map)||!admitted(reservations,limits.reservationMs)||reservations.warId!==warId||!(reservations.rows instanceof Map)||!out.location)return out;
 out.localDecision=decision.value;out.personalRows=new Map();
 for(const [target,p] of decision.personalRows){
  const row=enemies.rows.get(target),r=reservations.rows.get(target);
  if(!id(target)||target===actorId||p?.status!=='ready'||p.match?.recommended!==true||p.reservation?.blocked!==false||row?.status!=='ready'||row.factionId!==opponent||row.excluded!==false||!['standard','hard'].includes(row.difficulty)||!fresh(row.observedAt,limits.statusMs)||!fresh(row.relationshipAt,limits.relationshipMs)||r?.blocked!==false||!fresh(r.at,limits.reservationMs))continue;
  const place=helpers.place(row);if(place?.phase!=='present'||place.country!==out.location.name)continue;
  const at=Math.min(enemies.at,row.observedAt,Number.isFinite(row.placeObservedAt)?row.placeObservedAt:row.observedAt);
  if(!fresh(at,limits.statusMs))continue;
  out.personalRows.set(target,{status:'ready',match:{recommended:true},reservation:{blocked:false}});
  out.observations.set(target,{verified:true,actorId,warId,factionId:opponent,at,relationshipAt:Math.min(enemies.at,row.relationshipAt),reservationAt:Math.min(reservations.at,r.at),location:place.country,excluded:false,difficulty:row.difficulty});
 }
 return out;
}
module.exports={projectNativeObservations};
