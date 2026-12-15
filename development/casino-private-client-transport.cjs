'use strict';
// Development-only transport contract for the unregistered CoreStaxx route.
// No live wiring, timers, cache, local storage, or Torn gameplay.
// The state supplier must increment its connection/consent/admission epochs
// on every transition, including logout/reconnect to the same account.
const {normalizeCasinoSettings}=require('./casino-settings-candidate.cjs');
const plain=v=>v!==null&&typeof v==='object'&&[Object.prototype,null].includes(Object.getPrototypeOf(v));
const exact=(v,keys)=>plain(v)&&Reflect.ownKeys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const validId=n=>Number.isSafeInteger(n)&&n>0&&n<=9999999999;
const counter=n=>Number.isSafeInteger(n)&&n>=0;
const fields=['mode','theme','games','reportRange','inactivitySeconds'];
function cleanPreferences(input,owner){
 if(!exact(input,fields))throw Error('Invalid Casino preferences');
 const projected=normalizeCasinoSettings({version:1,owner,...input},owner);
 if(!projected)throw Error('Invalid Casino preferences');
 // Preserve sparse boolean values. Unknown/null UI rows are not saved.
 return Object.freeze({mode:projected.mode,theme:projected.theme,
  games:Object.freeze(Object.fromEntries(Object.keys(input.games).sort().map(k=>[k,input.games[k]]))),
  reportRange:projected.reportRange,inactivitySeconds:projected.inactivitySeconds});
}
function readCasinoPreferenceRecord(record,owner){
 if(!validId(owner)||!exact(record,['version','owner','generation','revision','preferences'])||
    record.version!==1||record.owner!==owner||!counter(record.generation)||!counter(record.revision)||
    (record.generation===0&&(record.revision!==0||record.preferences!==null))||
    (record.preferences!==null&&record.revision===0))throw Error('Invalid Casino preference response');
 return Object.freeze({version:1,owner,generation:record.generation,revision:record.revision,
  preferences:record.preferences===null?null:cleanPreferences(record.preferences,owner)});
}
const samePrefs=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const sameRecord=(a,b)=>a.generation===b.generation&&a.revision===b.revision&&samePrefs(a.preferences,b.preferences);
const status=(status,record=null)=>Object.freeze({status,record});
function createCasinoPreferenceTransport({readState,request,now=Date.now}={}){
 if(typeof readState!=='function'||typeof request!=='function'||typeof now!=='function')throw Error('Invalid Casino transport dependencies');
 let busy=false,disposed=false,epoch=0,lastKey='';
 // Explicit server admission and explicit personal-settings storage consent
 // are required. History collection consent is deliberately NOT used here.
 function capture(){
  if(disposed)return null;
  const s=readState(),id=s?.identity?.id,session=s?.session;
  const valid=s?.casinoEnabled===true&&s?.settingsAdmitted===true&&s?.settingsConsent===true&&
   s?.connectionConsent===true&&validId(id)&&s.identity.member===true&&s.verified?.id===id&&
   Array.isArray(s.verified.permissions)&&s.verified.permissions.includes('personal')&&
   session?.id===id&&typeof session.token==='string'&&/^[a-f0-9]{64}$/.test(session.token)&&
   Number.isSafeInteger(session.expires)&&session.expires>now()&&
   [s.connectionEpoch,s.settingsConsentEpoch,s.admissionEpoch].every(counter);
  const key=valid?JSON.stringify([id,session.token,session.expires,s.connectionEpoch,s.settingsConsentEpoch,s.admissionEpoch]):'';
  if(key!==lastKey){lastKey=key;epoch++;}
  return valid?{owner:id,auth:session.token,epoch}:null;
 }
 function live(scope){const current=capture();return !!current&&current.owner===scope.owner&&current.auth===scope.auth&&current.epoch===scope.epoch;}
 async function run(operation){
  if(disposed)return status('UNAVAILABLE');
  if(busy)return status('BUSY');
  let scope;try{scope=capture();}catch{return status('UNAVAILABLE');}
  if(!scope)return status('UNAVAILABLE');
  busy=true;
  try{return await operation(scope);}catch(e){
   try{if(!live(scope))return status('STALE');}catch{return status('STALE');}
   return status([401,403].includes(e?.status)?'ACCESS_REQUIRED':[404,503].includes(e?.status)?'UNAVAILABLE':'FAILED');
  }finally{busy=false;}
 }
 async function get(scope){
  if(!live(scope))return null;
  const response=await request('casino-preferences','GET',scope.auth,null);
  return live(scope)?readCasinoPreferenceRecord(response,scope.owner):null;
 }
 function load(){return run(async scope=>{const record=await get(scope);return record?status('READY',record):status('STALE');});}
 function save(base,preferences){return run(async scope=>{
  // Validate both arguments before sending any request. Full replacement
  // is intentional: never silently merge or retry conflicting edits.
  const original=readCasinoPreferenceRecord(base,scope.owner),next=cleanPreferences(preferences,scope.owner);
  const current=await get(scope);if(!current)return status('STALE');
  if(current.generation<original.generation||current.revision<original.revision)return status('FAILED');
  if(!sameRecord(original,current))return status('CONFLICT',current);
  if(samePrefs(current.preferences,next))return status('UNCHANGED',current);
  if(!live(scope))return status('STALE');
  const write={version:1,expectedGeneration:current.generation,expectedRevision:current.revision,preferences:next};
  try{
   const response=await request('casino-preferences','PUT',scope.auth,write);
   if(!live(scope))return status('STALE');
   const saved=readCasinoPreferenceRecord(response,scope.owner);
   if(saved.generation!==(current.generation===0?1:current.generation)||saved.revision!==current.revision+1||!samePrefs(saved.preferences,next))
    return status('FAILED');
   return status('SAVED',saved);
  }catch(e){
   if(!live(scope))return status('STALE');
   if(e?.status!==409)throw e;
   // Existing uncached v3Request throws on 409 without retaining body.
   // One fresh read; no automatic write retry.
   const record=await get(scope);
   if(!record)return status('STALE');
   if(record.generation<current.generation||record.revision<current.revision)return status('FAILED');
   return status('CONFLICT',record);
  }
 });}
 return Object.freeze({load,save,dispose(){disposed=true;lastKey='';epoch++;}});
}
module.exports={createCasinoPreferenceTransport,readCasinoPreferenceRecord};
