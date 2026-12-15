'use strict';
// Candidate producer adapters for existing FS reads. No requests or DOM reads.
// A producer must capture scope before the original observation/transport.
function createNativeProducerAdapters({current}={}){
 if(typeof current!=='function')throw TypeError('Native producer scope required');
 const id=v=>Number.isSafeInteger(v)&&v>0;
 const same=(a,b)=>!!a&&!!b&&a.actorId===b.actorId&&a.epoch===b.epoch&&a.pageToken===b.pageToken&&a.auth===b.auth&&a.warId===b.warId;
 function capture(){
  const s=current();
  return s?.foreground===true&&id(s.actorId)&&typeof s.epoch==='string'&&s.epoch&&typeof s.pageToken==='string'&&s.pageToken&&typeof s.auth==='string'&&s.auth&&Number.isFinite(s.now)?{actorId:s.actorId,epoch:s.epoch,pageToken:s.pageToken,auth:s.auth,warId:s.warId,now:s.now}:null;
 }
 function admit(scope,at){
  const s=capture();
  if(!same(s,scope)||!Number.isFinite(at)||at<=0||at<scope.now||at>s.now)return null;
  return {actorId:s.actorId,epoch:s.epoch,verified:true,at};
 }
 // Use only a fresh, explicitly scoped read of the existing native energy
 // observer or uncached Torn bars result, not the merged war display value.
 function energy(scope,{at,source,value}={}){
  const m=admit(scope,at);
  return m&&['native-energy','torn-bars'].includes(source)&&Number.isSafeInteger(value?.current)&&value.current>=0?{...m,source,value:{current:value.current}}:null;
 }
 // fsLiveReads.chain.value.timeout is the original API timeout.
 // Never use fsChainSnapshot(now).remaining with an earlier timestamp.
 function apiChain(scope,{at,value}={}){
  const m=admit(scope,at);
  if(!m||!id(scope.warId)||!Number.isSafeInteger(value?.count)||value.count<0||!Number.isFinite(value.cooldown)||value.cooldown<0||!Number.isFinite(value.timeout)||value.timeout<0)return null;
  return {...m,warId:scope.warId,value:{source:'api',count:value.count,cooldown:value.cooldown,remaining:value.timeout}};
 }
 // Raw personal attack response, prior to the legacy compact history parser.
 // Bounded/delta pages do not establish complete historical coverage.
 function personalHistory(scope,{at,body}={}){
  const m=admit(scope,at);
  if(!m||!Array.isArray(body?.attacks)||body.attacks.length>1000)return null;
  const records=[],number=v=>typeof v==='number'?v:typeof v==='string'&&/^\d+$/.test(v)?Number(v):NaN;
  for(const a of body.attacks){
   const attackId=number(a?.id??a?.attack_id),attackerId=number(a?.attacker?.id??a?.attacker_id),defenderId=number(a?.defender?.id??a?.defender_id);
   const raw=number(a?.timestamp_ended??a?.ended),endedAt=raw<1e12?raw*1000:raw;
   if(!id(attackId)||!id(attackerId)||!id(defenderId)||attackerId===defenderId||!(attackerId===scope.actorId||defenderId===scope.actorId)||!Number.isSafeInteger(endedAt)||endedAt<=0||endedAt>at||typeof a?.result!=='string'||!a.result.trim())continue;
   // Preserve duplicate records for downstream conflict detection; never
   // silently choose a result or infer a completed attack from started time.
   records.push({attackId,attackerId,defenderId,endedAt,result:a.result.trim()});
  }
  return {...m,source:'torn-personal-attacks-raw',complete:false,records};
 }
 // Roster is availability evidence only; never infer relationship, FF or claims.
 function roster(scope,{at,source,factionId,rows}={}){
  const m=admit(scope,at);
  if(!m||!id(scope.warId)||!id(factionId)||!['official-war-roster','core-war-roster'].includes(source)||!(rows instanceof Map)||rows.size<1||rows.size>250)return null;
  const clean=[];
  for(const [target,r] of rows){
   if(!id(target)||!r||!['ready','hospital','away','jail','unknown','unavailable'].includes(r.status)||r.placeCached===true||r.locationProvisional===true)continue;
   const text=k=>typeof r[k]==='string'?r[k].slice(0,250):'';
   clean.push([target,{status:r.status,rawState:text('rawState'),description:text('description'),details:text('details'),location:text('location'),destination:text('destination'),until:Number.isSafeInteger(r.until)&&r.until>0?r.until:null,observedAt:at,placeObservedAt:at}]);
  }
  return {...m,warId:scope.warId,factionId,source,rows:clean};
 }
 return Object.freeze({capture,energy,apiChain,personalHistory,roster});
}
module.exports={createNativeProducerAdapters};
