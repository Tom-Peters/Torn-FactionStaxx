'use strict';
// Candidate adapter for existing authenticated v3Request; no shell registration.
function createAttackRuntimeServices({readState,request,policy,clock=Date.now,onChange=()=>{}}={}){
 if([readState,request,clock].some(f=>typeof f!=='function')||typeof policy?.record!=='function')throw TypeError('Runtime services required');
 let owner=null,generation=0,warGeneration=0,warScope=null,records={},failures={},pending=new Map(),closed=false;
 const id=v=>Number.isSafeInteger(v)&&v>0;
 const routes=Object.freeze({'attack-preferences':['GET','PUT'],'attack-war-policy':['GET','PUT'],'attack-receipt-consent':['GET','PUT'],'attack-receipts':['POST'],'attack-discovery':['GET'],'attack-outside-targets':['POST'],'attack-contribution':['GET'],'attack-contribution?scope=all':['GET']});
 const denied=()=>Object.assign(Error('Attack Assistant scope unavailable'),{status:403});
 function capture(){
  const s=readState(),now=clock(),a=s?.identity,v=s?.verified,t=s?.session;
  if(closed||s?.pilotEnabled!==true||!id(s.pilotPlayerId)||a?.id!==s.pilotPlayerId||a.member!==true||v?.id!==a.id||t?.id!==a.id||typeof t.token!=='string'||!/^[a-f0-9]{64}$/.test(t.token)||!Number.isFinite(t.expires)||t.expires<=now||s.connectionConsent!==true||s.featureConsent!==true||!Number.isSafeInteger(s.connectionEpoch)||s.connectionEpoch<0||!Number.isSafeInteger(s.consentEpoch)||s.consentEpoch<0||!Array.isArray(v.permissions)||!['personal','status_bar','war'].every(p=>v.permissions.includes(p)))return null;
  return {actorId:a.id,auth:t.token,connectionEpoch:s.connectionEpoch,consentEpoch:s.consentEpoch,permissions:v.permissions.slice().sort().join(','),foreground:s.foreground===true,pageToken:s.pageToken,authorizationAt:s.authorizationAt,warId:v.war?.mode==='war'&&id(v.war.warId)?v.war.warId:null,warAt:v.war?.observed,now};
 }
 const same=(a,b)=>!!a&&!!b&&['actorId','auth','connectionEpoch','consentEpoch','permissions'].every(k=>a[k]===b[k]);
 function current(){
  const s=capture();
  if(!same(s,owner)){if(s||owner){generation++;records={};failures={};pending.clear();}owner=s;}
  const nextWar=s?.warId??null;
  if(nextWar!==warScope){warScope=nextWar;warGeneration++;for(const kind of ['policy','seeds','contribution']){delete records[kind];delete failures[kind];pending.delete(kind);}}
  return s?{...s,epoch:String(generation),warGeneration}:null;
 }
 const notify=()=>{try{onChange();}catch{}};
 function fresh(at,now,age){return Number.isSafeInteger(at)&&at>0&&at<=now&&now-at<=age;}
 async function guardedRequest(route,method,auth,body,beforeSend=()=>true){
  const s=current();if(!s||auth!==s.auth||!s.foreground||!Object.hasOwn(routes,route)||!routes[route].includes(method))throw denied();
  const outsideScoped=route==='attack-outside-targets';
  if(outsideScoped&&(!body||body.version!==1||!['read','refresh','claim','list','queue','recheck','war-board','war-pick','war-finish'].includes(body.action)||typeof beforeSend!=='function'||typeof s.pageToken!=='string'||!s.pageToken))throw denied();
  const warAction=outsideScoped&&body.action.startsWith('war-');
  if(warAction&&(s.warId!==body.warId||!fresh(s.authorizationAt,s.now,60000)))throw denied();
  const warScoped=warAction||outsideScoped&&body?.action==='claim'&&body.mode==='chain-save'||route==='attack-war-policy'||route==='attack-discovery'||route.startsWith('attack-contribution');
  if(warScoped&&(!s.warId||!fresh(s.warAt,s.now,600000)))throw denied();
  if(route==='attack-contribution?scope=all'&&!['stats_all','reports'].every(p=>s.permissions.split(',').includes(p)))throw denied();
  const stillAuthorized=()=>{const t=current();return beforeSend()===true&&!!t&&same(s,t)&&s.epoch===t.epoch&&t.foreground&&(!outsideScoped||t.pageToken===s.pageToken)&&(!warScoped||s.warId===t.warId&&s.warGeneration===t.warGeneration&&fresh(t.warAt,t.now,600000));};
  if(!stillAuthorized())throw denied();
  const result=await request(route,method,auth,body,stillAuthorized);
  if(!stillAuthorized())throw denied();
  const after=current();if(!after||!same(s,after)||s.epoch!==after.epoch||!after.foreground||warScoped&&(s.warId!==after.warId||s.warGeneration!==after.warGeneration||!fresh(after.warAt,after.now,600000)))throw denied();
  return result;
 }
 async function load(kind){
  const s=current();if(!s||!s.foreground)return false;
  const route={preferences:'attack-preferences',policy:'attack-war-policy',seeds:'attack-discovery',contribution:'attack-contribution'}[kind];
  if(!route||pending.has(kind))return false;
  const op={warId:kind==='preferences'?null:s.warId};pending.set(kind,op);delete failures[kind];
  try{
   const raw=await guardedRequest(route,'GET',s.auth,null),latest=current();
   if(!latest||latest.epoch!==s.epoch||pending.get(kind)!==op)return false;
   if(kind==='preferences'){
    const record=policy.record(raw,s.actorId),prior=records.preferences;
    // A navigation refresh can finish after a new explicit selection.
    if(prior&&!prior.provisional&&prior.record.revision>record.revision)return false;
    records.preferences={record,at:s.now};
   }
   else if(kind==='policy'){
    const p=raw?.policy;
    if(raw?.warId!==s.warId||!Number.isSafeInteger(raw.revision)||raw.revision<0||typeof raw.canEdit!=='boolean'||(raw.revision===0)!==(p===null)||p!==null&&(!['never','always','below'].includes(p?.mode)||p.mode==='below'&&(!Number.isSafeInteger(p.maxSeconds)||p.maxSeconds<1||p.maxSeconds>300)))throw Error('Invalid policy');
    records.policy={warId:s.warId,at:s.now,policy:p===null?null:p.mode==='below'?{mode:p.mode,maxSeconds:p.maxSeconds}:{mode:p.mode}};
   }else if(kind==='seeds'){
    const v=raw?.value;
    if(raw?.actorId!==s.actorId||raw.warId!==s.warId||!fresh(raw.at,latest.now,600000)||v?.state!=='available'||v.source!=='personal-faction-archive'||v.actionable!==false||v.coverage!=='partial'||!Array.isArray(v.candidates)||v.candidates.length>25)throw Error('Invalid seeds');
    records.seeds={verified:true,actorId:s.actorId,warId:s.warId,at:Math.min(s.now,raw.at),value:v};
   }else{
    if(raw?.warId!==s.warId||raw.scope!=='mine'||raw.intentAttribution!=='unavailable'||!fresh(raw.at,latest.now,600000)||!Array.isArray(raw.rows)||raw.rows.some(r=>r.player!==s.actorId))throw Error('Invalid report');
    records.contribution={...raw,at:Math.min(s.now,raw.at)};
   }
   return true;
  }catch(e){if(pending.get(kind)===op){
   const status=[401,403].includes(e?.status)?'access-required':[404,503].includes(e?.status)?'unavailable':'failed';
   // Only a temporary outage may retain a previously verified preference
   // record. Never extend its original lifetime or retain tactical evidence.
   if(kind!=='preferences'||records.preferences?.provisional||![429,502,503,504].includes(e?.status))delete records[kind];
   failures[kind]={warId:op.warId,status};
  }return false;}
  finally{if(pending.get(kind)===op){pending.delete(kind);notify();}}
 }
 function acceptPreferences(raw,at,provisional=false){
  const s=current();if(!s||!s.foreground||!fresh(at,s.now,300000))return false;
  try{
   const record=policy.record(raw,s.actorId),prior=records.preferences;
   if(provisional&&(prior||!fresh(at,s.now,30000)))return false;
   if(prior&&(at<prior.at||record.revision<prior.record.revision))return false;
   if(prior&&record.revision===prior.record.revision){
    const a=policy.resolve(prior.record.values),b=policy.resolve(record.values);
    if(Object.keys(a).some(k=>a[k]!==b[k]))return false;
   }
   const next=current();if(!same(s,next)||next.epoch!==s.epoch||!next.foreground)return false;
   records.preferences={record,at,provisional};delete failures.preferences;notify();return true;
  }catch{return false;}
 }
 function snapshot(){
  const s=current();if(!s)return null;
  if(records.preferences?.provisional&&!fresh(records.preferences.at,s.now,30000))delete records.preferences;
  const pref=records.preferences,p=records.policy,seed=records.seeds,report=records.contribution;
  const diagnostic=(kind,entry,age,usable=true)=>{
   const warId=kind==='preferences'?null:s.warId,op=pending.get(kind),failure=failures[kind];
   if(kind!=='preferences'&&!warId)return {status:'not-applicable',ageMs:null};
   if(op?.warId===warId)return {status:'loading',ageMs:null};
   if(failure?.warId===warId){const retained=kind==='preferences'&&fresh(entry?.at,s.now,age);return {status:failure.status,ageMs:retained?s.now-entry.at:null,retained};}
   if(!entry)return {status:'not-loaded',ageMs:null};
   const ageMs=Number.isSafeInteger(entry.at)&&entry.at>0&&entry.at<=s.now?s.now-entry.at:null;
   return {status:!fresh(entry.at,s.now,age)||!usable?'stale':'ready',ageMs};
  };
  const diagnostics={actorId:s.actorId,epoch:s.epoch,at:s.now,sources:{preferences:diagnostic('preferences',pref,300000),policy:diagnostic('policy',p,90000,fresh(s.warAt,s.now,600000)),seeds:diagnostic('seeds',seed,300000),contribution:diagnostic('contribution',report,90000)}};
  return {actorId:s.actorId,epoch:s.epoch,pageToken:s.pageToken,diagnostics,preferenceRecord:pref&&fresh(pref.at,s.now,300000)?pref.record:null,leadership:p?.policy&&fresh(p.at,s.now,90000)&&fresh(s.warAt,s.now,600000)?{verified:true,warId:p.warId,at:Math.min(p.at,s.warAt),...p.policy}:null,historicalSeeds:seed&&fresh(seed.at,s.now,300000)?seed:null,contribution:report&&fresh(report.at,s.now,90000)?report:null};
 }
 return {current,request:guardedRequest,load,acceptPreferences,snapshot,invalidate(){records={};failures={};pending.clear();generation++;notify();},dispose(){closed=true;owner=null;records={};failures={};pending.clear();}};
}
module.exports={createAttackRuntimeServices};
