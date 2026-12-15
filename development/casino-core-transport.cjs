'use strict';
// Source-only adapter for CoreStaxx #224/#225, using the existing uncached
// v3Request signature. No automatic dispatch, retries, storage or live wiring.
function createCasinoCoreTransport({readState,request,now=Date.now}={}){
 if(![readState,request,now].every(v=>typeof v==='function'))throw Error('Invalid Casino transport dependencies');
 const fail=status=>Object.assign(Error('Casino transport unavailable'),{status});
 const exact=(v,keys)=>v!==null&&typeof v==='object'&&[Object.prototype,null].includes(Object.getPrototypeOf(v))&&Reflect.ownKeys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
 const counter=v=>Number.isSafeInteger(v)&&v>=0;
 function capture(route,auth){
  try{
   const s=readState(),id=s?.identity?.id,t=s?.session;
   if(!Number.isSafeInteger(id)||id<=0||id>9999999999||s.identity.member!==true||s.verified?.id!==id||
    s.foreground!==true||s.connectionConsent!==true||t?.id!==id||t.token!==auth||typeof auth!=='string'||!/^[a-f0-9]{64}$/.test(auth)||
    !counter(t.expires)||t.expires<=now()||!counter(s.connectionEpoch))return null;
   if(route==='casino-settings-withdrawal'){if(s.privacyTransportEnabled!==true)return null;}
   else if(s.casinoEnabled!==true||!Array.isArray(s.verified.permissions)||!s.verified.permissions.includes('personal')||
    !counter(s.admissionEpoch)||!counter(s.settingsConsentEpoch))return null;
   return JSON.stringify([id,auth,t.expires,s.connectionEpoch,route==='casino-settings-withdrawal'?null:[s.admissionEpoch,s.settingsConsentEpoch]]);
  }catch{return null;}
 }
 let closed=false,generation=0;
 async function send(route,method,auth,body){
  if(closed)throw fail(403);
  if(!['casino-preferences','casino-settings-consent','casino-settings-withdrawal'].includes(route))throw fail(404);
  if(!['GET','PUT'].includes(method)||route==='casino-settings-withdrawal'&&method!=='PUT')throw fail(405);
  if(method==='GET'){if(body!==null)throw fail(400);}
  else if(route==='casino-settings-withdrawal'){
   if(!exact(body,['version','enabled'])||body.version!==1||body.enabled!==false)throw fail(400);
  }else{
   const field=route==='casino-preferences'?'preferences':'enabled';
   if(!exact(body,['version','expectedGeneration','expectedRevision',field])||body.version!==1||
    !counter(body.expectedGeneration)||!counter(body.expectedRevision)||
    (field==='enabled'?body.enabled!==true:!exact(body.preferences,['mode','theme','games','reportRange','inactivitySeconds'])))throw fail(400);
  }
  const key=capture(route,auth),ticket=generation;if(!key)throw fail(403);
  const live=()=>!closed&&ticket===generation&&capture(route,auth)===key;
  try{
   const response=await request(route,method,auth,body);
   if(!live())throw fail(403);
   return response;
  }catch(e){if(!live())throw fail(403);throw fail([400,401,403,404,405,409,413,429,503].includes(e?.status)?e.status:503);}
 }
 return Object.freeze({request:send,invalidate(){generation++;},dispose(){closed=true;generation++;}});
}
module.exports={createCasinoCoreTransport};
