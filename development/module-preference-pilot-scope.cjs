'use strict';
// Development-only bridge to existing verified identity/session, consent and
// uncached v3Request transport. No actual runtime binding or network on creation.
const PILOT_ID='training.gym-summary';
const validId=id=>Number.isSafeInteger(id)&&id>0&&id<=9999999999;
function createPreferencePilotScope({readState,request,now=Date.now}){
 if(typeof readState!=='function'||typeof request!=='function'||typeof now!=='function')throw Error('Invalid preference pilot dependencies');
 let previous='',epoch=0;
 function capture(){
  const s=readState(),id=s?.identity?.id,session=s?.session,verified=s?.verified;
  const permitted=Array.isArray(verified?.permissions)&&['personal','status_bar'].every(p=>verified.permissions.includes(p));
  // The caller must advance its connection/consent generations on every
  // transition, even if an intermediate state is not observed by this view.
  const valid=s?.pilotEnabled===true&&s?.pilotPlayerId===id&&validId(id)&&s.identity.member===true&&verified?.id===id&&session?.id===id&&typeof session.token==='string'&&/^[a-f0-9]{64}$/.test(session.token)&&Number.isFinite(session.expires)&&session.expires>now()&&s.connectionConsent===true&&s.preferenceConsent===true&&Number.isSafeInteger(s.connectionEpoch)&&s.connectionEpoch>=0&&Number.isSafeInteger(s.consentEpoch)&&s.consentEpoch>=0&&permitted;
  const key=valid?JSON.stringify([id,session.token,s.connectionEpoch,s.consentEpoch]):'';
  if(key!==previous){previous=key;epoch++;}
  return valid?Object.freeze({userId:String(id),auth:session.token,epoch,enabled:true,consent:true}):null;
 }
 function currentScope(){return capture();}
 function currentAuthority(){
  const scope=capture(),allowed=!!scope;
  return Object.freeze({[PILOT_ID]:Object.freeze({permitted:allowed,available:allowed})});
 }
 async function guardedRequest(route,method,auth,body){
  const scope=capture();
  if(!scope||auth!==scope.auth)throw Object.assign(Error('Preference access unavailable'),{status:403});
  if(route!=='module-preferences'||!['GET','PUT'].includes(method))throw Error('Unsupported preference request');
  // Inject v3Request directly, not cached/deduplicated v3(). The existing
  // workerHttp implementation selects PDA POST when native PUT is unavailable.
  const response=await request(route,method,auth,body);
  const latest=capture();
  if(!latest||latest.epoch!==scope.epoch||latest.auth!==scope.auth||latest.userId!==scope.userId)throw Object.assign(Error('Preference scope changed'),{status:403});
  return response;
 }
 return Object.freeze({currentScope,currentAuthority,request:guardedRequest});
}
module.exports={createPreferencePilotScope,PILOT_ID};
