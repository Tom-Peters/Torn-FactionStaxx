'use strict';
// Isolated composition; no live callers, timers, storage, or requests other
// than explicitly injected fixture transport. One instance per connection scope.
const {createCasinoOwnerAdmission}=require('./casino-owner-admission-handshake.cjs');
const {createCasinoPreferenceTransport}=require('./casino-private-client-transport.cjs');
const {createCasinoNavigationLifecycle}=require('./casino-navigation-lifecycle.cjs');
const {createCasinoWithdrawal}=require('./casino-privacy-withdrawal.cjs');
const {createCasinoPrivacyFence}=require('./casino-privacy-fence.cjs');
function createCasinoPrivateScope({readState,request,readRegistry,mountDashboard,mountSettings,now=Date.now,elapsedNow=()=>performance.now()}={}){
 if(![readState,request,readRegistry,mountDashboard,mountSettings,now,elapsedNow].every(x=>typeof x==='function'))throw Error('Invalid Casino scope dependencies');
 const denied=()=>Object.freeze({status:'UNAVAILABLE'});
 let fence,withdrawal,invalid=false;
 const epoch=n=>Number.isSafeInteger(n)&&n>=0;
 function capture(){
  try{
   const s=readState(),id=s?.identity?.id,t=s?.session,w=now();
   if(!Number.isSafeInteger(id)||id<=0||id>9999999999||s.identity.member!==true||s.verified?.id!==id||
    s.connectionConsent!==true||s.foreground!==true||t?.id!==id||typeof t.token!=='string'||!/^[a-f0-9]{64}$/.test(t.token)||
    !epoch(w)||!epoch(t.expires)||t.expires<=w||![s.connectionEpoch,s.admissionEpoch,s.settingsConsentEpoch,s.consentEpoch].every(epoch))return null;
   return {s,key:JSON.stringify([id,t.token,t.expires,s.connectionEpoch,s.admissionEpoch,s.settingsConsentEpoch,s.consentEpoch])};
  }catch{return null;}
 }
 const initial=capture();if(!initial)throw Error('Unavailable Casino scope');
 function pinned(){
  const c=capture();
  if(invalid||!c||c.key!==initial.key){invalid=true;return {};}
  return c.s;
 }
 const privateState=()=>fence?fence.readState():pinned();
 const admission=createCasinoOwnerAdmission({readState:privateState,request,now,elapsedNow});
 const preferences=createCasinoPreferenceTransport({readState:()=>{
  const s=privateState(),a=admission.model();
  return {...s,settingsConsent:a.settingsConsent===true,settingsAdmitted:a.settingsAdmitted===true};
 },request,now});
 // Admission evidence never supplies or substitutes for the separate history grant.
 const navigation=createCasinoNavigationLifecycle({readState:privateState,readRegistry,now,mountDashboard,mountSettings});
 fence=createCasinoPrivacyFence({readState:pinned,admission,preferences,navigation});
 withdrawal=createCasinoWithdrawal({readState:pinned,request,blockPrivateAccess:fence.blockPrivateAccess,now,elapsedNow});
 function check(){
  const s=pinned();
  if(invalid){withdrawal.invalidate();fence.blockPrivateAccess();return false;}
  if(s.casinoEnabled!==true||!Array.isArray(s.verified?.permissions)||!s.verified.permissions.includes('personal')){
   fence.blockPrivateAccess();return false;
  }
  return !fence.model().blocked;
 }
 function run(fn){return check()?fn():Promise.resolve(denied());}
 return Object.freeze({
  loadConsent:()=>run(admission.load),
  enableConsent:base=>run(()=>admission.change(base,true)),
  loadPreferences:()=>run(preferences.load),
  savePreferences:(base,prefs)=>run(()=>preferences.save(base,prefs)),
  navigate:(route,host)=>check()?navigation.transition(route,host):denied(),
  model(){check();return Object.freeze({privacy:fence.model(),settings:admission.model(),navigation:navigation.model()});},
  // Explicit caller notification is mandatory for EVERY scope transition;
  // the old instance must never reopen, including same-account reconnect.
  invalidate(){invalid=true;withdrawal.invalidate();return fence.blockPrivateAccess();},
  withdraw(){
   pinned();
   if(!fence.blockPrivateAccess())return Promise.resolve(Object.freeze({status:'FAILED'}));
   if(invalid){withdrawal.invalidate();return Promise.resolve(denied());}
   return withdrawal.withdraw();
  },
  dispose(){invalid=true;withdrawal.dispose();return fence.blockPrivateAccess();}
 });
}
module.exports={createCasinoPrivateScope};
