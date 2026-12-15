'use strict';
// Fixture-only owner admission handshake for CoreStaxx's proposed
// casino-settings-consent route. No automatic polling, persistence or
// live binding. A response is evidence of settings access only, never
// history permission, game-page admission, or a server-issued token.
// Caller must invoke invalidate on every connection/privacy transition.
const plain=v=>v!==null&&typeof v==='object'&&[Object.prototype,null].includes(Object.getPrototypeOf(v));
const validId=n=>Number.isSafeInteger(n)&&n>0&&n<=9999999999;
const counter=n=>Number.isSafeInteger(n)&&n>=0;
const keys=['version','owner','generation','revision','enabled'];
function readCasinoConsentRecord(value,owner){
 if(!validId(owner)||!plain(value)||Reflect.ownKeys(value).length!==keys.length||
  !keys.every(k=>Object.hasOwn(value,k))||value.version!==1||value.owner!==owner||
  !counter(value.generation)||!counter(value.revision)||typeof value.enabled!=='boolean'||
  (value.generation===0&&(value.revision!==0||value.enabled))||
  (value.enabled&&value.revision===0))throw Error('Invalid Casino consent response');
 return Object.freeze({version:1,owner,generation:value.generation,revision:value.revision,enabled:value.enabled});
}
const sameRecord=(a,b)=>a.generation===b.generation&&a.revision===b.revision&&a.enabled===b.enabled;
function createCasinoOwnerAdmission({readState,request,now=Date.now,elapsedNow=()=>performance.now(),maxAge=30000}={}){
 if(![readState,request,now,elapsedNow].every(v=>typeof v==='function')||!Number.isSafeInteger(maxAge)||maxAge<1000||maxAge>60000)
  throw Error('Invalid Casino admission dependencies');
 let evidence=null,pending=null,serial=0,lastClock=null,closed=false;
 function invalidate(){evidence=null;pending=null;lastClock=null;serial++;}
 function observe(){
  if(closed)return null;
  try{
   const wall=now(),elapsed=elapsedNow(),s=readState(),owner=s?.identity?.id,session=s?.session;
   if(!counter(wall)||!Number.isFinite(elapsed)||elapsed<0||
    (lastClock&&(wall<lastClock.wall||elapsed<lastClock.elapsed))||
    s?.casinoEnabled!==true||s.foreground!==true||s.connectionConsent!==true||
    !validId(owner)||s.identity.member!==true||s.verified?.id!==owner||
    !Array.isArray(s.verified.permissions)||!s.verified.permissions.includes('personal')||
    session?.id!==owner||typeof session.token!=='string'||!(/^[a-f0-9]{64}$/).test(session.token)||
    !counter(session.expires)||session.expires<=wall||
    ![s.connectionEpoch,s.admissionEpoch,s.settingsConsentEpoch].every(counter)){
     invalidate();return null;
   }
   const key=JSON.stringify([owner,session.token,session.expires,s.connectionEpoch,s.admissionEpoch,s.settingsConsentEpoch]);
   const live=r=>!r||(r.key===key&&wall-r.wall<maxAge&&elapsed-r.elapsed<maxAge&&wall<r.expires);
   if(!live(pending)||!live(evidence)){invalidate();return null;}
   lastClock={wall,elapsed};
   return {key,owner,auth:session.token,expires:session.expires,wall,elapsed};
  }catch{invalidate();return null;}
 }
 function model(){
  const current=observe();
  if(!current||!evidence)return Object.freeze({available:false,settingsConsent:null,settingsAdmitted:false,record:null,remainingMs:0});
  const remainingMs=Math.max(0,Math.floor(Math.min(maxAge-(current.wall-evidence.wall),maxAge-(current.elapsed-evidence.elapsed),evidence.expires-current.wall)));
  return Object.freeze({available:true,settingsConsent:evidence.record.enabled,settingsAdmitted:evidence.record.enabled,record:evidence.record,remainingMs});
 }
 const result=(status,record=null)=>Object.freeze({status,record});
 async function dispatch(method,base,enabled){
  if(closed)return result('UNAVAILABLE');
  if(pending){observe();if(pending)return result('BUSY');}
  const current=observe();if(!current)return result('UNAVAILABLE');
  if(method==='PUT'){
   try{base=readCasinoConsentRecord(base,current.owner);}catch{return result('FAILED');}
   if(typeof enabled!=='boolean'||!evidence||!sameRecord(base,evidence.record))return result('CONFLICT');
   if(base.enabled===enabled)return result('UNCHANGED',base);
  }
  // A request or explicit withdrawal revokes previous local evidence immediately.
  // Never continue using old admission while refreshing or mutating.
  evidence=null;
  const ticket={...current,serial:++serial};pending=ticket;
  try{
   const body=method==='PUT'?{version:1,expectedGeneration:base.generation,expectedRevision:base.revision,enabled}:null;
   const raw=await request('casino-settings-consent',method,current.auth,body);
   const after=observe();
   if(!after||pending!==ticket||after.key!==ticket.key)return result('STALE');
   const record=readCasinoConsentRecord(raw,current.owner);
   if(method==='PUT'&&(record.enabled!==enabled||record.generation!==(base.generation===0?1:base.generation)||record.revision!==base.revision+1))
    throw Error('Invalid Casino consent acknowledgement');
   evidence={key:ticket.key,wall:ticket.wall,elapsed:ticket.elapsed,expires:ticket.expires,record};
   return result(method==='PUT'?'SAVED':'READY',record);
  }catch(e){
   const after=observe();
   if(!after||pending!==ticket)return result('STALE');
   evidence=null;
   return result(e?.status===409?'CONFLICT':[401,403].includes(e?.status)?'ACCESS_REQUIRED':[404,503].includes(e?.status)?'UNAVAILABLE':'FAILED');
  }finally{if(pending===ticket)pending=null;}
 }
 return Object.freeze({load:()=>dispatch('GET'),change:(base,enabled)=>dispatch('PUT',base,enabled),model,invalidate,dispose(){closed=true;invalidate();}});
}
module.exports={readCasinoConsentRecord,createCasinoOwnerAdmission};
