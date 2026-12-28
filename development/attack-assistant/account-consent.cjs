'use strict';
// Account/device consent boundary. Optional caller-owned exact-session choice restoration; no network,
// timers, UI or automatic activation. The transport's independent server grant
// is still required. Only a current, explicitly opened settings view may edit.
function createAttackAccountConsent({readAuthority,now=Date.now,onInvalidate=()=>{},readSaved=()=>null,saveChoices=()=>{},defaultUseOnConsent=false}={}){
 if([readAuthority,now,onInvalidate].some(f=>typeof f!=='function'))throw TypeError('Attack consent dependencies required');
 let restorePending=true,usageChosen=false,owner=null,ticket=null,featureConsent=false,attackDeveloperOptIn=false,consentEpoch=0,closed=false,lastTime=null;
 const required=['personal','status_bar','war'];
 const same=(a,b)=>!!a&&!!b&&['id','token','expires','connectionEpoch','permissions'].every(k=>a[k]===b[k]);
 function invalidate(){
  ticket=null;
  if(consentEpoch===Number.MAX_SAFE_INTEGER){closed=true;featureConsent=false;attackDeveloperOptIn=false;return false;}
  consentEpoch++;
  try{onInvalidate();return true;}catch{closed=true;featureConsent=false;attackDeveloperOptIn=false;return false;}
 }
 function clear(){
  const previous=owner!==null||ticket!==null||featureConsent||attackDeveloperOptIn;
  owner=null;ticket=null;usageChosen=false;featureConsent=false;attackDeveloperOptIn=false;
  if(previous)invalidate();
 }
 function observe(){
  if(closed)return null;
  try{
   const s=readAuthority(),wall=now(),id=s?.identity?.id,t=s?.session,v=s?.verified,p=v?.permissions;
   if(!Number.isFinite(wall)||wall<0||lastTime!==null&&wall<lastTime){clear();closed=true;return null;}
   lastTime=wall;
   if(!Number.isSafeInteger(id)||id<=0||s.identity.member!==true||v?.id!==id||t?.id!==id||
      typeof t.token!=='string'||!/^[a-f0-9]{64}$/.test(t.token)||!Number.isFinite(t.expires)||t.expires<=wall||
      s.connectionConsent!==true||!Number.isSafeInteger(s.connectionEpoch)||s.connectionEpoch<0||
      !Array.isArray(p)||p.some(x=>typeof x!=='string')||!required.every(x=>p.includes(x))){clear();return null;}
   const current={id,token:t.token,expires:t.expires,connectionEpoch:s.connectionEpoch,permissions:JSON.stringify([...new Set(p)].sort())};
   if(owner&&!same(owner,current))clear();
   if(closed)return null;
   owner=current;
  if(restorePending){restorePending=false;try{const saved=readSaved(s,current);usageChosen=!!saved;featureConsent=saved?.featureConsent===true;attackDeveloperOptIn=saved?.attackDeveloperOptIn===true;}catch{}}
  return {s,current};
  }catch{clear();return null;}
 }
 function snapshot(){
  const c=observe();
  return Object.freeze({available:!!c,actorId:c?.current.id??null,featureConsent:!!c&&featureConsent,attackDeveloperOptIn:!!c&&attackDeveloperOptIn,consentEpoch});
 }
 function openSettings(){
  if(!observe())return null;
  ticket=Object.freeze({});
  return ticket;
 }
 function closeSettings(view){if(ticket===view)ticket=null;}
 function setChoice(view,choice,value){
  const observed=observe();if(!observed||!ticket||ticket!==view||typeof value!=='boolean'||!['featureConsent','attackDeveloperOptIn'].includes(choice))return false;
  const previous=choice==='featureConsent'?featureConsent:attackDeveloperOptIn;
  if(previous===value)return true;
  if(choice==='featureConsent'){featureConsent=value;if(value&&defaultUseOnConsent&&!usageChosen){attackDeveloperOptIn=true;usageChosen=true;}}else{attackDeveloperOptIn=value;usageChosen=true;}
  try{saveChoices(observed.s,observed.current,{featureConsent,attackDeveloperOptIn});}catch{}
  return invalidate();
 }
 function readState(){
  const c=observe();
  if(!c)return {connectionConsent:false,featureConsent:false,attackDeveloperOptIn:false,consentEpoch};
  // Only this boundary supplies feature consent, opt-in and their epoch.
  return {...c.s,featureConsent,attackDeveloperOptIn,consentEpoch};
 }
 function transition(){clear();}
 // A lifecycle transition alone never restores consent. Only the shell's
 // explicit return path can re-read a matching verified session.
 function restore(){if(!closed&&!owner)restorePending=true;}
 function close(){closed=true;clear();}
 return Object.freeze({snapshot,openSettings,closeSettings,setChoice,readState,transition,restore,close});
}
module.exports={createAttackAccountConsent};
