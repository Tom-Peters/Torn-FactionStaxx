'use strict';
// Shell binding: created only by a future explicit Settings opening. The
// existing transport gate still owns server admission; no provider access here.
const {createAttackAccountConsent}=require('./account-consent.cjs');
function createAttackShellAccount({readAuthority,onInvalidate,window,document,storage,now=Date.now,onContextChange=()=>{},readSaved,saveChoices,clearSaved=()=>{},defaultUseOnConsent=false}={}){
 if(!window||!document||typeof readAuthority!=='function'||typeof onInvalidate!=='function'||typeof onContextChange!=='function')throw TypeError('Attack shell account dependencies required');
 let disposed=false,ready=false;
 const consent=createAttackAccountConsent({readAuthority,now,onInvalidate,readSaved,saveChoices,defaultUseOnConsent});
 const listeners=[];
 function add(target,type,fn){target.addEventListener(type,fn);listeners.push([target,type,fn]);}
 function revoke(){consent.transition();}
 function storageChange(event){
  try{
   if(event.storageArea!==storage)return;
   const id=readAuthority()?.identity?.id;
   if(event.key===null||(Number.isSafeInteger(id)&&(event.key==='factionstaxx-consent-'+id||event.key==='factionstaxx-attack-choices-v1:'+id))){clearSaved();revoke();}
  }catch{revoke();}
 }
 function retire(){if(document.hidden)revoke();}
 function close(){
  disposed=true;ready=false;consent.close();
  for(const [target,type,fn] of listeners.splice(0).reverse())try{target.removeEventListener(type,fn);}catch{}
 }
 try{
  add(window,'storage',storageChange);
  add(window,'offline',()=>{clearSaved();revoke();});
  add(window,'pagehide',revoke);
  add(window,'hashchange',onContextChange);
  add(window,'popstate',onContextChange);
  add(document,'visibilitychange',retire);
  ready=true;
 }catch{close();}
 return Object.freeze({
  snapshot:()=>consent.snapshot(),
  openSettings:()=>ready&&!disposed?consent.openSettings():null,
  closeSettings:consent.closeSettings,
  setChoice:(...args)=>ready&&!disposed&&consent.setChoice(...args),
  readState:consent.readState,restore:consent.restore,transition:revoke,close
 });
}
module.exports={createAttackShellAccount};
