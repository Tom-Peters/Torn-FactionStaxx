'use strict';
// Only schedules fresh bearer reads; the transport admission lifecycle remains
// the sole authority. All state is memory-only and scoped to one connection.
function createTrainingPilotRefresh({readState,isAdmitted,request,now=Date.now,setTimer,clearTimer,foreground=()=>true}){
 const interval=45000;
 let record=null,timer=null,pending=null;
 const validId=id=>Number.isSafeInteger(id)&&id>0&&id<=9999999999;
 function scope(){
  const s=readState(),id=s?.identity?.id,session=s?.session,at=now();
  if(!validId(id)||s.identity.member!==true||s.verified?.id!==id||session?.id!==id||
   !/^[a-f0-9]{64}$/.test(session.token||'')||!Number.isFinite(at)||!Number.isFinite(session.expires)||session.expires<=at||
   !Number.isSafeInteger(s.connectionEpoch)||s.connectionEpoch<0||s.connectionConsent!==true||
   !Array.isArray(s.verified.permissions)||!['personal','status_bar'].every(p=>s.verified.permissions.includes(p)))return null;
  return {id,auth:session.token,epoch:s.connectionEpoch,consent:s.preferenceConsent===true,verified:s.verified};
 }
 const same=(a,b)=>!!a&&!!b&&a.id===b.id&&a.auth===b.auth&&a.epoch===b.epoch;
 function cancel(){if(timer){clearTimer(timer.handle);timer=null;}}
 function transition(){cancel();record=null;pending=null;}
 function current(){
  const s=scope();
  if(!same(record,s)){transition();return null;}
  return s;
 }
 function admitted(s){return !!s&&isAdmitted()===s.id;}
 function dispatch(s){
  if(!same(record,s)||pending||!foreground())return Promise.resolve(false);
  const at=now();
  if(record.lastAttempt!==null&&(at<record.lastAttempt||at-record.lastAttempt<interval))return Promise.resolve(false);
  cancel();record.lastAttempt=at;
  const ticket={record,grantRevision:record.grantRevision};pending=ticket;
  let result;
  try{result=request('me','GET',s.auth);}catch{result=Promise.reject(Error('Admission refresh unavailable'));}
  return Promise.resolve(result).then(()=>pending===ticket&&admitted(current()),()=>false).finally(()=>{
   if(pending!==ticket)return;
   pending=null;
   // If the real transport did not establish fresh authority, never retry.
   if(admitted(current())&&record.grantRevision!==ticket.grantRevision)arm();
  });
 }
 function arm(){
  cancel();
  const s=current();
  if(!s?.consent||!foreground()||pending||!admitted(s)||record.grantedAt===null)return;
  const at=now(),started=record.grantedAt;
  if(!Number.isFinite(at)||at<started)return;
  const deadline=Math.max(started+interval,(record.lastAttempt??started)+interval);
  const t={handle:null};timer=t;
  t.handle=setTimer(()=>{if(timer!==t)return;timer=null;const live=current();if(live?.consent&&foreground()&&admitted(live))void dispatch(live);},Math.max(0,deadline-at));
 }
 function hint(payload){
  const grant=payload?.modulePreferencePilot;
  return payload?.modulePreferencePilotHint===1||
   (grant?.version===1&&grant.enabled===true&&Array.isArray(grant.modules)&&grant.modules.length===1&&grant.modules[0]==='training.gym-summary');
 }
 // Call only after the live connection path assigns the exact verified response.
 // The hint may schedule one read; it must never make isAdmitted return true.
 function verified(payload){
  const s=scope();
  if(!s||s.verified!==payload||!hint(payload)){if(!admitted(s))transition();return Promise.resolve(false);}
  if(!same(record,s))record={id:s.id,auth:s.auth,epoch:s.epoch,grantRevision:0,grantedAt:null,lastAttempt:null,bootstrap:false};
  if(admitted(s)){arm();return Promise.resolve(true);}
  if(record.bootstrap)return Promise.resolve(false);
  record.bootstrap=true;
  return dispatch(s);
 }
 // Call only on a successful real transport ticket completion, not a payload
 // read from storage or a coalesced promise. Use dispatch-start time.
 function granted(started){
  const s=scope(),at=now();
  if(!admitted(s)||!Number.isFinite(started)||started>at||at-started>=60000)return;
  if(!same(record,s))record={id:s.id,auth:s.auth,epoch:s.epoch,grantRevision:0,grantedAt:null,lastAttempt:null,bootstrap:true};
  record.grantedAt=started;record.grantRevision++;
  record.lastAttempt=Math.max(record.lastAttempt??started,started);
  arm();
 }
 function lost(){
  cancel();
  // A missed/failed admission must not silently schedule another attempt.
  if(record)record.grantedAt=null;
 }
 function available(){return !!current();}
 function retry(){
  const s=current();
  if(!s||admitted(s))return Promise.resolve(false);
  return dispatch(s);
 }
 return Object.freeze({verified,granted,lost,transition,changed:arm,available,retry});
}
module.exports={createTrainingPilotRefresh};
