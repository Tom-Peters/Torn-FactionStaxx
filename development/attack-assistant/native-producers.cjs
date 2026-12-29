'use strict';
// Candidate producer adapters for existing FS reads. No requests or DOM reads.
// A producer must capture scope before the original observation/transport.
function ownProfile(body){
 // The identity reader supports both wrappers. Never combine records.
 if(!body||body.error||body.profile!=null&&body.basic!=null)return null;
 return body.profile??body.basic;
}
function createNativeProducerAdapters({current}={}){
 if(typeof current!=='function')throw TypeError('Native producer scope required');
 const id=v=>Number.isSafeInteger(v)&&v>0;
 const same=(a,b)=>!!a&&!!b&&a.actorId===b.actorId&&a.epoch===b.epoch&&a.pageToken===b.pageToken&&a.auth===b.auth&&a.warId===b.warId;
 function capture(){
  const s=current();
  return s?.foreground===true&&id(s.actorId)&&typeof s.epoch==='string'&&s.epoch&&typeof s.pageToken==='string'&&s.pageToken&&typeof s.auth==='string'&&s.auth&&Number.isFinite(s.now)?{actorId:s.actorId,epoch:s.epoch,pageToken:s.pageToken,auth:s.auth,warId:s.warId,now:s.now}:null;
 }
 // Match the existing official/shared telemetry freshness window. Only chain
 // and roster adapters may accept provider observations predating capture.
 const LIVE_PROVIDER_MS=15000;
 function admit(scope,at,providerAge=0){
  const s=capture();
  if(!same(s,scope)||!Number.isFinite(scope.now)||s.now<scope.now||!Number.isFinite(at)||at<=0||at>s.now)return null;
  if(providerAge>0?s.now-at>=providerAge:at<scope.now)return null;
  return {actorId:s.actorId,epoch:s.epoch,verified:true,at};
 }
 // Use only a fresh, explicitly scoped read of the existing native energy
 // observer or uncached Torn bars result, not the merged war display value.
 function energy(scope,{at,source,value}={}){
  const m=admit(scope,at);
  return m&&['native-energy','torn-bars'].includes(source)&&Number.isSafeInteger(value?.current)&&value.current>=0?{...m,source,value:{current:value.current}}:null;
 }
 // Own account only: stable v2 basic response, captured at an original
 // cache-bypassing dispatch. Never use profile links, DOM or player name.
 function ownLocation(scope,{at,body,original}={}){
  const m=admit(scope,at,LIVE_PROVIDER_MS);
  if(!m||scope.warId!==null)return null;
  const unknown={...m,verified:false,source:'torn-own-basic',state:'unknown'};
  const p=ownProfile(body),status=p?.status;
  if(original!==true||body?.error||p?.id!==scope.actorId||!status||typeof status.state!=='string')return unknown;
  const states={Okay:'ready',Hospital:'hospital',Traveling:'travelling',Abroad:'abroad',Jail:'jail',Federal:'unavailable',Fallen:'unavailable'};
  const state=Object.hasOwn(states,status.state)?states[status.state]:'unknown';
  // A ready status with a positive timeout is contradictory; no inference.
  if(state==='ready'&&![null,0].includes(status.until))return unknown;
  return state==='unknown'?unknown:{...m,source:'torn-own-basic',state};
 }
 // fsLiveReads.chain.value.timeout is the original API timeout.
 // Never use fsChainSnapshot(now).remaining with an earlier timestamp.
 function apiChain(scope,{at,value}={}){
  const m=admit(scope,at,LIVE_PROVIDER_MS);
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
  const m=admit(scope,at,LIVE_PROVIDER_MS);
  if(!m||!id(scope.warId)||!id(factionId)||!['official-war-roster','core-war-roster'].includes(source)||!(rows instanceof Map)||rows.size>250)return null;
  const clean=[];
  for(const [target,r] of rows){
   if(!id(target)||!r||!['ready','hospital','away','jail','unknown','unavailable'].includes(r.status)||r.placeCached===true||r.locationProvisional===true)continue;
   // An explicitly dated row may be older than the response envelope.
   // Keep that age; never renew cached status or location on delivery.
   const observedAt=Object.hasOwn(r,'observedAt')?r.observedAt:at;
   const placeObservedAt=Object.hasOwn(r,'placeObservedAt')?r.placeObservedAt:observedAt;
   if(![observedAt,placeObservedAt].every(t=>Number.isSafeInteger(t)&&t>0&&t<=at))continue;
   const text=k=>typeof r[k]==='string'?r[k].slice(0,250):'';
   clean.push([target,{status:r.status,rawState:text('rawState'),description:text('description'),details:text('details'),location:text('location'),destination:text('destination'),until:Number.isSafeInteger(r.until)&&r.until>0?r.until:null,observedAt,placeObservedAt}]);
  }
  return {...m,warId:scope.warId,factionId,source,rows:clean};
 }
 // The authenticated member-safe CoreStaxx route supplies viewer-relative
 // reservations. Null means unknown, including ordinary unassigned opponents.
 function reservations(scope,{at,body,opponentId}={}){
  const m=admit(scope,at);
  if(!m||!id(scope.warId)||!id(opponentId)||body?.asOf!==at||body?.phase?.mode!=='war'||body.phase.warId!==scope.warId||body.phase.opponentId!==opponentId||!Array.isArray(body?.roster?.rows)||body.roster.rows.length>250)return null;
  const rows=[],seen=new Set(),duplicates=new Set();
  if(body.roster.rosterFresh===true&&body.roster.planAvailable===true)for(const r of body.roster.rows){
   const target=r?.id;if(!id(target)||target===scope.actorId)continue;
   if(seen.has(target)){duplicates.add(target);continue;}seen.add(target);
   if(typeof r.reservation!=='boolean')continue;
   const claim=r.claim,role=r.assignmentRole;
   const hasClaim=claim!==null&&claim!==undefined;
   if(hasClaim&&(typeof claim.mine!=='boolean'||!Number.isSafeInteger(claim.expires)||claim.expires<=at))continue;
   const blocked=r.reservation===true||hasClaim&&claim.mine===false||role==='backup';
   if(!blocked&&role!=='primary'&&!(hasClaim&&claim.mine===true))continue;
   rows.push([target,{blocked,at,validUntil:hasClaim?claim.expires:null}]);
  }
  return {...m,warId:scope.warId,opponentId,source:'verified-personal-reservations',ownerId:scope.actorId,rows:rows.filter(([target])=>!duplicates.has(target))};
 }
 // Explicit current authenticated advice, not a display timestamp. Only
 // bounded fields used by the existing decision/queue adapter are retained.
 function advice(scope,{at,body,opponentId}={}){
  const m=admit(scope,at);
  if(!m||!id(scope.warId)||!id(opponentId)||body?.phase?.warId!==scope.warId||body.phase.opponentId!==opponentId||Object.hasOwn(body.phase,'mode')&&body.phase.mode!=='war'||!['attack','hold','travel','turtle','unknown'].includes(body.order)||!Array.isArray(body.targets)||body.targets.length>250||!Array.isArray(body.upcoming)||body.upcoming.length>250)return null;
  const targets=body.targets.filter(t=>id(t?.id)&&t.id!==scope.actorId).map(t=>({id:t.id}));
  if(new Set(targets.map(t=>t.id)).size!==targets.length)return null;
  const plan=body.allocation;
  let allocation=null;
  if(plan!=null){
   if(!['coordinated','personal'].includes(plan.source)||!Number.isSafeInteger(plan.asOf)||plan.asOf<=0||plan.asOf>capture().now||!Array.isArray(plan.backups)||plan.backups.length>250)return null;
   allocation={source:plan.source,asOf:plan.asOf,primary:id(plan.primary?.id)?{id:plan.primary.id}:null,backups:plan.backups.filter(t=>id(t?.id)).map(t=>({id:t.id}))};
  }
  const enemyAt=Number.isSafeInteger(body.enemyAt)&&body.enemyAt>0&&body.enemyAt<=capture().now?body.enemyAt:null;
  const policyBody=body.attackTargetPolicy,s=capture(),allowed=new Set(targets.map(t=>t.id));
  let targetPolicy=null;
  // Versions, identity and original provider observation must all agree.
  // Legacy advice, estimates and priority tiers cannot establish eligibility.
  if(s&&body.order==='attack'&&body.phase.mode==='war'&&policyBody?.version===1&&policyBody.source==='verified-war-target-policy'&&policyBody.actorId===scope.actorId&&policyBody.warId===scope.warId&&policyBody.opponentId===opponentId&&Number.isSafeInteger(enemyAt)&&policyBody.at===enemyAt&&s.now-enemyAt<LIVE_PROVIDER_MS&&Number.isSafeInteger(body.asOf)&&enemyAt<=body.asOf&&body.asOf<=s.now&&Array.isArray(policyBody.rows)&&policyBody.rows.length<=250){
   const rows=[],seen=new Set();let valid=true;
   for(const r of policyBody.rows){
    if(!id(r?.id)||!allowed.has(r.id)||seen.has(r.id)||r.factionId!==opponentId||r.excluded!==false||r.relationshipAt!==enemyAt||!['standard','hard'].includes(r.difficulty)||r.basis!==(r.difficulty==='standard'?'estimated-weaker':'observed-win-close')){valid=false;break;}
    seen.add(r.id);rows.push([r.id,{factionId:opponentId,excluded:false,difficulty:r.difficulty,relationshipAt:enemyAt}]);
   }
   if(valid)targetPolicy={actorId:scope.actorId,epoch:scope.epoch,warId:scope.warId,opponentId,verified:true,at:enemyAt,source:'verified-war-target-policy',rows};
  }
  return {...m,warId:scope.warId,opponentId,data:{receivedAt:at,order:body.order==='attack'&&enemyAt===null?'unknown':body.order,enemyAt,targets,allocation},targetPolicy};
 }
 function decision(scope,{at,value,personalRows}={}){
  const m=admit(scope,at);
  if(!m||!id(scope.warId)||value?.at!==at||!Array.isArray(value.eligibleIds)||!Array.isArray(value.queueIds)||value.eligibleIds.length>250||value.queueIds.length>250||!(personalRows instanceof Map)||personalRows.size>250)return null;
  const ids=xs=>[...new Set(xs.filter(v=>id(v)&&v!==scope.actorId))];
  const rows=[];
  for(const [target,r] of personalRows)if(id(target)&&target!==scope.actorId&&r?.status==='ready'&&r.match?.recommended===true&&r.reservation?.blocked===false)rows.push([target,{status:'ready',match:{recommended:true},reservation:{blocked:false}}]);
  return {...m,warId:scope.warId,pageToken:scope.pageToken,value:{at,eligibleIds:ids(value.eligibleIds),queueIds:ids(value.queueIds)},personalRows:rows};
 }
 // A future verified native reader must capture before examining the focused
 // page. No URL, history, timer or click can establish this evidence.
 function combat(scope,{at,source,actorId,pageToken,state,targetId,marker}={}){
  const m=admit(scope,at);
  if(!m||!Number.isSafeInteger(at)||source!=='explicit-native-combat-state'||actorId!==scope.actorId||pageToken!==scope.pageToken)return null;
  const unknown={...m,verified:false,pageToken,source,state:'unknown'};
  if(state==='unknown')return unknown;
  // State markers describe an explicit native observation contract; the
  // installed caller must not supply a marker without verified native proof.
  const markers={idle:'native-idle-confirmed',active:'native-active-confirmed',finished:'native-finished-confirmed'};
  if(!Object.hasOwn(markers,state)||marker!==markers[state]||state==='idle'&&targetId!=null||state!=='idle'&&(!id(targetId)||targetId===actorId))return unknown;
  return {...m,pageToken,source,state,...(state==='idle'?{}:{targetId})};
 }
 return Object.freeze({capture,energy,ownLocation,apiChain,personalHistory,roster,reservations,advice,decision,combat});
}
// Reuses the existing shell pulse and request governor; no timer or polling
// loop of its own. The candidate stays dark until the host is admitted.
function createOwnLocationSampler({current,capture,record,offer}={}){
 if([current,capture,record,offer].some(f=>typeof f!=='function'))throw TypeError('Own location dependencies required');
 let closed=false,busy=null,last=-Infinity,cooldown=0;
 const same=(a,b)=>!!a&&!!b&&['actorId','epoch','pageToken','auth','warId','revision','mode','phase','schedule'].every(k=>a[k]===b[k]);
 const read=()=>{try{const s=closed?null:current();return s?.foreground===true&&s.enabled===true&&s.warId===null&&(s.phase==='peace'||['preparing','stacking'].includes(s.phase)&&Number.isSafeInteger(s.schedule)&&s.schedule>0)&&Number.isSafeInteger(s.now)&&s.now>0&&Number.isSafeInteger(s.actorId)&&s.actorId>0?s:null;}catch{return null;}};
 async function tick(manualMode=null,notice=()=>{},verifyOwner=false,automatic=false){
  const s=read();if(!s||s.phase!=='peace'&&s.mode!==manualMode||busy)return false;
  if(s.now<cooldown||s.now-last<12000){notice('Wait',Math.max(cooldown,last+12000));return false;}
  const ticket=capture();if(!ticket||!same(s,read()))return false;
  const op={},previous=last;busy=op;last=s.now;
  const live=()=>busy===op&&same(s,read());
  try{
   const r=await offer('/v2/user/basic?timestamp='+Math.floor(s.now/1000),live,manualMode===s.mode,manualMode===s.mode&&verifyOwner,automatic);
   const after=read();if(!live()||!after||after.now<s.now)return false;
   if(r?.status!==200||r.original!==true||!Number.isSafeInteger(r.at)||r.at<s.now||r.at>after.now||after.now-r.at>=15000){
    // A denied local reservation made no call. A transport fallback
    // denied after dispatch still owes the regular spacing.
    const budget=r?.reason==='API budget',setup=['Wrong FFS key','FFS unverified','FFS key error'].includes(r?.reason);
    if(budget&&r.dispatched===false)last=previous;
    // Passive reads have a smaller allowance. An undispatched preview
    // must not delay a subsequent user lookup with its own budget.
    if(automatic&&budget&&r.dispatched===false){
     notice('API budget',after.now+Math.max(1000,Number(r.retryAfterMs)||60000));
     return false;
    }
    cooldown=setup?0:Math.max(last+12000,after.now+Math.min(600000,Math.max(budget?1000:60000,Number(r?.retryAfterMs)||0)));
    notice(r?.reason||'Location failed',cooldown||undefined);
    return record('ownLocation',ticket,{at:after.now,original:false})===true;
   }
   // Optional timestamp may make a result older, never newer.
   let at=r.at,body=r.body;
   if(Object.hasOwn(body||{},'timestamp')){
    const ts=body.timestamp,provider=Number.isSafeInteger(ts)&&ts>0?(ts<1e12?ts*1000:ts):0;
    if(!provider||provider>after.now||after.now-provider>=15000)body=null;
    else at=Math.min(at,provider);
   }
   const accepted=record('ownLocation',ticket,{at,body,original:true})===true;
   const p=ownProfile(body),state=p?.status?.state;
   if(!accepted||p?.id!==s.actorId)notice('Status unknown');
   else if(state!=='Okay'||![null,0].includes(p.status.until)){
    const label={Hospital:'In hospital',Abroad:'Abroad',Traveling:'Travelling',Jail:'In jail'};
    notice(Object.hasOwn(label,state)?label[state]:'Status unknown');
   }
   return accepted;
  }catch{
   const after=read();if(!live()||!after)return false;
   cooldown=after.now+60000;notice('Status failed',cooldown);return record('ownLocation',ticket,{at:after.now,original:false})===true;
  }finally{if(busy===op)busy=null;}
 }
 return Object.freeze({tick,close(){closed=true;busy=null;}});
}
module.exports={createNativeProducerAdapters,createOwnLocationSampler};
