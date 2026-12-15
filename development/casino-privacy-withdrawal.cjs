'use strict';
// Privacy-only, explicit action. Independent of Casino availability and
// settings/history consent. The caller owns the shared local access fence:
// block admission and dispose private views synchronously on withdrawal,
// and do not restore them automatically, including after a failed request.
function createCasinoWithdrawal({readState,request,blockPrivateAccess,now=Date.now,elapsedNow=()=>performance.now()}={}){
 if(![readState,request,blockPrivateAccess,now,elapsedNow].every(v=>typeof v==='function'))throw Error('Invalid Casino withdrawal dependencies');
 let closed=false,pending=null;
 const result=status=>Object.freeze({status});
 function capture(){
  if(closed)return null;
  try{
   const s=readState(),id=s?.identity?.id,session=s?.session,wall=now(),elapsed=elapsedNow();
   if(s?.privacyTransportEnabled!==true||s.foreground!==true||s.connectionConsent!==true||
    !Number.isSafeInteger(id)||id<=0||id>9999999999||s.identity.member!==true||
    s.verified?.id!==id||session?.id!==id||typeof session.token!=='string'||!(/^[a-f0-9]{64}$/).test(session.token)||
    !Number.isSafeInteger(wall)||wall<0||!Number.isFinite(elapsed)||elapsed<0||
    !Number.isSafeInteger(session.expires)||session.expires<=wall||
    !Number.isSafeInteger(s.connectionEpoch)||s.connectionEpoch<0)return null;
   return {key:JSON.stringify([id,session.token,session.expires,s.connectionEpoch]),auth:session.token,wall,elapsed};
  }catch{return null;}
 }
 function current(ticket){
  const s=capture();
  return pending===ticket&&s&&s.key===ticket.key&&s.wall>=ticket.wall&&s.elapsed>=ticket.elapsed&&s.wall-ticket.wall<30000&&s.elapsed-ticket.elapsed<30000;
 }
 async function withdraw(){
  if(pending)return result('BUSY');
  const first=capture();if(!first)return result('UNAVAILABLE');
  // Must succeed before dispatch; no personal state is re-enabled here.
  try{if(blockPrivateAccess()!==true)return result('FAILED');}catch{return result('FAILED');}
  const scope=capture();if(!scope||scope.key!==first.key)return result('STALE');
  const ticket=scope;pending=ticket;
  try{
   const data=await request('casino-settings-withdrawal','PUT',scope.auth,{version:1,enabled:false});
   if(!current(ticket))return result('STALE');
   if(!data||typeof data!=='object'||Array.isArray(data)||Reflect.ownKeys(data).length!==2||
    !Object.hasOwn(data,'version')||!Object.hasOwn(data,'withdrawn')||data.version!==1||data.withdrawn!==true)return result('FAILED');
   return result('WITHDRAWN');
  }catch(e){
   if(!current(ticket))return result('STALE');
   return result([401,403].includes(e?.status)?'ACCESS_REQUIRED':[404,503].includes(e?.status)?'UNAVAILABLE':'FAILED');
  }finally{if(pending===ticket)pending=null;}
 }
 return Object.freeze({withdraw,invalidate(){pending=null;},dispose(){closed=true;pending=null;}});
}
module.exports={createCasinoWithdrawal};
