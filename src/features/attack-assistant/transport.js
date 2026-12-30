// Generated Attack Assistant transport lifecycle; no automatic activation.
function fsCreateAttackTransportFactories(){
 const shared=fsCreateSharedModuleFactories();
 const part0=(()=>{
'use strict';
// Dedicated Attack Assistant member/developer grant, distinct from Training admission.
// No request, timer, local storage or automatic activation.
function createAttackPilotAdmission({readState,now=Date.now,elapsedNow=()=>performance.now(),maxAge=60000,onRetire=()=>{}}={}){
 if([readState,now,elapsedNow,onRetire].some(f=>typeof f!=='function')||!Number.isSafeInteger(maxAge)||maxAge<=0||maxAge>60000)throw TypeError('Invalid attack admission dependencies');
 let evidence=null,pending=null,last=null,closed=false,failed=false;
 const required=['personal','status_bar','war'];
 const permitted=v=>Array.isArray(v)&&v.every(p=>typeof p==='string')&&required.every(p=>v.includes(p));
 const same=(a,b)=>!!a&&!!b&&['id','token','connectionEpoch','consentEpoch','permissions'].every(k=>a[k]===b[k]);
 function retire(reason){
  const old=evidence;evidence=null;pending=null;last=null;
  if(old){failed=true;try{if(onRetire(reason)===true)failed=false;}catch{}}
 }
 function observe(){
  if(closed||failed)return null;
  try{
   const state=readState(),wall=now(),elapsed=elapsedNow(),id=state?.identity?.id,t=state?.session,v=state?.verified;
   if(!Number.isFinite(wall)||wall<0||!Number.isFinite(elapsed)||elapsed<0||last&&(wall<last.wall||elapsed<last.elapsed)||!Number.isSafeInteger(id)||id<=0||state.identity.member!==true||v?.id!==id||t?.id!==id||typeof t.token!=='string'||!/^[a-f0-9]{64}$/.test(t.token)||!Number.isFinite(t.expires)||t.expires<=wall||state.connectionConsent!==true||state.featureConsent!==true||state.attackDeveloperOptIn!==true||!Number.isSafeInteger(state.connectionEpoch)||state.connectionEpoch<0||!Number.isSafeInteger(state.consentEpoch)||state.consentEpoch<0||!permitted(v.permissions)){retire('AUTHORITY_LOST');return null;}
   const owner={id,token:t.token,expires:t.expires,connectionEpoch:state.connectionEpoch,consentEpoch:state.consentEpoch,permissions:[...v.permissions].sort().join(',')};
   for(const r of [pending,evidence])if(r&&(!same(owner,r.owner)||wall>=r.owner.expires||wall-r.wall>=maxAge||elapsed-r.elapsed>=maxAge)){retire('EXPIRED_OR_CHANGED');return null;}
   last={wall,elapsed};return {state,owner,wall,elapsed};
  }catch{retire('AUTHORITY_LOST');return null;}
 }
 function beginDispatch(route,method,auth){
  if(route!=='me'||method!=='GET')return null;
  const before=observe();if(!before||auth!==before.owner.token)return null;
  // Only a real authenticated uncached dispatch may invoke this hook.
  retire('RECHECK');
  const c=observe();if(!c||!same(before.owner,c.owner))return null;
  const ticket=Object.freeze({});pending={...c,ticket};return ticket;
 }
 function completeDispatch(ticket,me){
  const c=observe();if(!c||!pending||pending.ticket!==ticket)return false;
  const request=pending;pending=null;
  const g=me?.attackAssistantPilot;
  if(me?.id!==c.owner.id||!permitted(me.permissions)||[...me.permissions].sort().join(',')!==c.owner.permissions||g?.version!==1||g.enabled!==true||!['developer','member'].includes(g.audience)||g.playerId!==c.owner.id||!Array.isArray(g.modules)||g.modules.length!==1||g.modules[0]!=='feature.attack-assistant')return false;
  evidence={wall:request.wall,elapsed:request.elapsed,owner:{...c.owner,expires:Math.min(c.owner.expires,request.owner.expires)}};
  return true;
 }
 function failDispatch(ticket){if(!pending||pending.ticket!==ticket)return false;retire('REQUEST_FAILED');return true;}
 function approvedPlayer(){const c=observe();return c&&evidence?c.owner.id:null;}
 function guardedState(){
  const c=observe();if(!c)return {pilotEnabled:false,pilotPlayerId:null};
  const id=evidence?c.owner.id:null;
  return {...c.state,pilotEnabled:id!==null,pilotPlayerId:id,featureConsent:id!==null&&c.state.featureConsent===true,authorizationAt:evidence?.wall??null};
 }
 function remainingMs(){const c=observe();return c&&evidence?Math.max(0,Math.min(maxAge-(c.wall-evidence.wall),maxAge-(c.elapsed-evidence.elapsed),evidence.owner.expires-c.wall,c.owner.expires-c.wall)):0;}
 function transition(){retire('TRANSITION');}
 function retryCleanup(){if(!failed)return true;try{if(onRetire('CLEANUP_RETRY')===true)failed=false;}catch{}return !failed;}
 function close(){closed=true;retire('CLOSED');}
 return Object.freeze({beginDispatch,completeDispatch,failDispatch,approvedPlayer,guardedState,remainingMs,transition,retryCleanup,close});
}
return {createAttackPilotAdmission};
 })();
 const part1=(()=>{
'use strict';
// Candidate connection to the existing uncached workerHttp dispatch boundary.
// Owns one expiry callback, no repeating timer or provider request.
const {createAttackPilotAdmission}=part0;
const {createResourceScope}=shared;
function createAttackTransportLifecycle({setTimer,clearTimer,onChange=()=>{},...dependencies}={}){
 if([setTimer,clearTimer,onChange].some(f=>typeof f!=='function'))throw TypeError('Attack transport dependencies required');
 let owner=null,retiring=null,cleanupFailed=false,closed=false,expiry=null;
 function notify(){try{onChange();}catch{}}
 function clearExpiry(){const old=expiry;expiry=null;if(old?.handle!=null)try{clearTimer(old.handle);}catch{}}
 function drain(){
  if(retiring)return retiring;
  if(!owner?.retired)return Promise.resolve(!cleanupFailed);
  const entry=owner;
  retiring=Promise.resolve().then(()=>entry.scope.dispose()).then(r=>{
   if(r.error||r.pendingCleanup!==0){cleanupFailed=true;return false;}
   if(owner===entry)owner=null;cleanupFailed=false;return true;
  },()=>{cleanupFailed=true;return false;}).finally(()=>{retiring=null;notify();});
  return retiring;
 }
 function retire(){
  clearExpiry();
  if(owner&&!owner.retired){owner.retired=true;owner.scope.close();}
  void drain();notify();return true;
 }
 const gate=createAttackPilotAdmission({...dependencies,onRetire:retire});
 const blocked=()=>closed||cleanupFailed||!!retiring||!!owner?.retired;
 function approvedPlayer(){const id=gate.approvedPlayer();return blocked()?null:id;}
 function guardedState(){const s=gate.guardedState();return blocked()?{...s,pilotEnabled:false,pilotPlayerId:null,featureConsent:false}:s;}
 function acquireScope(){
  const id=approvedPlayer();if(id===null)return null;
  if(owner)return owner.id===id?owner.publicScope:null;
  const scope=createResourceScope(),entry={id,scope,retired:false,publicScope:null};
  const isCurrent=()=>owner===entry&&!entry.retired&&scope.isCurrent()&&approvedPlayer()===id;
  entry.publicScope=Object.freeze({signal:scope.signal,isCurrent,guard(fn){if(typeof fn!=='function')throw Error('Invalid callback');return function(...args){if(isCurrent())return Reflect.apply(fn,this,args);};},own(fn){if(!isCurrent())throw Error('Attack scope retired');scope.own(fn);}});
  owner=entry;return entry.publicScope;
 }
 function beginDispatch(route,method,auth){return blocked()?null:gate.beginDispatch(route,method,auth);}
 function completeDispatch(ticket,body){
  if(!ticket)return false;
  if(blocked()){gate.failDispatch(ticket);return false;}
  if(!gate.completeDispatch(ticket,body))return false;
  const ms=gate.remainingMs();if(ms<=0){gate.transition();return false;}
  clearExpiry();const record={handle:null};expiry=record;
  try{
   const handle=setTimer(()=>{if(expiry===record)gate.transition();},Math.ceil(ms));
   if(expiry!==record){if(handle!=null)clearTimer(handle);return false;}
   if(handle==null){gate.transition();return false;}
   record.handle=handle;notify();return approvedPlayer()!==null;
  }catch{gate.transition();return false;}
 }
 // Use exclusively at the actual workerHttp boundary, after any background
 // queue wait. Cache hits and joined requests never call this function.
 async function dispatch(route,method,auth,send){
  if(typeof send!=='function')throw TypeError('Transport required');
  let ticket=null;try{ticket=beginDispatch(route,method,auth);}catch{}
  try{
   const response=await send();
   if(ticket)try{if(response?.ok===true)completeDispatch(ticket,response.data);else gate.failDispatch(ticket);}catch{gate.transition();}
   return response;
  }catch(error){if(ticket)try{gate.failDispatch(ticket);}catch{}throw error;}
 }
 function transition(){gate.transition();retire();}
 function close(){closed=true;gate.close();retire();return drain();}
 return Object.freeze({dispatch,beginDispatch,completeDispatch,approvedPlayer,guardedState,acquireScope,transition,close,retryCleanup:drain,whenSettled:()=>retiring||Promise.resolve(!cleanupFailed)});
}
return {createAttackTransportLifecycle};
 })();
 const part2=(()=>{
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
return {createAttackAccountConsent};
 })();
 const part3=(()=>{
'use strict';
// Shell binding: created only by a future explicit Settings opening. The
// existing transport gate still owns server admission; no provider access here.
const {createAttackAccountConsent}=part2;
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
return {createAttackShellAccount};
 })();
 return {createTransport:part1.createAttackTransportLifecycle,createAccount:part3.createAttackShellAccount};
}
function fsCreateAttackTransportLifecycle(dependencies){return fsCreateAttackTransportFactories().createTransport(dependencies);}
let fsAttackAccountOwner=null,fsAttackTransportTransitioning=false,fsAttackTransportInstance=null,fsAttackSettingsRefreshQueued=false,fsAttackPageHref=null,fsAttackPageEpoch=0;
function fsAttackAdvancePageEpoch(){if(fsAttackPageEpoch<Number.MAX_SAFE_INTEGER)fsAttackPageEpoch++;else fsAttackPageEpoch=NaN;}
function fsAttackReadPageToken(){try{const href=location.href;if(typeof href!=='string'||!href)return null;if(href!==fsAttackPageHref){fsAttackPageHref=href;fsAttackAdvancePageEpoch();}return fsAttackPageEpoch>0&&Number.isSafeInteger(fsAttackPageEpoch)?String(fsAttackPageEpoch):null;}catch{return null;}}
function fsAttackReadAccountAuthority(){const pageToken=fsAttackReadPageToken();return {identity,verified,session,connectionEpoch,foreground:!document.hidden&&!connecting&&!!pageToken,pageToken,connectionConsent:!!identity?.id&&!connecting&&!document.hidden&&consentFor(identity.id)};}
function fsAttackEnsureAccountOwner(){try{if(!fsAttackAccountOwner)fsAttackAccountOwner=fsCreateAttackTransportFactories().createAccount({readAuthority:fsAttackReadAccountAuthority,onInvalidate:()=>{if(typeof fsAttackDropCombatSettings==='function')fsAttackDropCombatSettings();if(!fsAttackTransportTransitioning)fsAttackTransportOwner()?.transition();},window,document,storage:localStorage,onContextChange:fsAttackAdvancePageEpoch,defaultUseOnConsent:true,readSaved:typeof fsAttackReadSavedChoices==='function'?fsAttackReadSavedChoices:undefined,saveChoices:typeof fsAttackSaveChoices==='function'?fsAttackSaveChoices:undefined,clearSaved:typeof fsAttackClearSavedChoices==='function'?fsAttackClearSavedChoices:undefined});return fsAttackAccountOwner;}catch{return null;}}
function fsAttackOpenAccountSettings(){return fsAttackEnsureAccountOwner()?.openSettings()??null;}
function fsAttackAccountSnapshot(){return fsAttackAccountOwner?.snapshot()??{available:false,actorId:null,featureConsent:false,attackDeveloperOptIn:false,consentEpoch:0};}
function fsAttackSetAccountChoice(ticket,choice,value){return fsAttackAccountOwner?.setChoice(ticket,choice,value)===true;}
function fsAttackCloseAccountSettings(ticket){fsAttackAccountOwner?.closeSettings(ticket);}
function fsAttackReadAdmissionState(){return fsAttackAccountOwner?.readState()??{connectionConsent:false,featureConsent:false,attackDeveloperOptIn:false,consentEpoch:0};}
function fsAttackTransportOwner(){return fsAttackTransportInstance;}
function fsAttackQueueSettingsRefresh(){if(fsAttackSettingsRefreshQueued)return;fsAttackSettingsRefreshQueued=true;void Promise.resolve().then(()=>{fsAttackSettingsRefreshQueued=false;if(typeof fsAttackRenewCommand==='function')fsAttackRenewCommand();if(typeof fsAttackSyncCombatSettings==='function')fsAttackSyncCombatSettings();}).catch(()=>{});}
function fsAttackEnsureTransport(route,method,auth){if(fsAttackTransportInstance)return fsAttackTransportInstance;if(route!=='me'||method!=='GET'||!fsAttackAccountOwner)return null;try{const s=fsAttackReadAdmissionState(),g=s.verified?.attackAssistantPilot,id=s.identity?.id;if(s.featureConsent!==true||s.attackDeveloperOptIn!==true||s.session?.token!==auth||g?.version!==1||g.enabled!==true||!['developer','member'].includes(g.audience)||g.playerId!==id||!Array.isArray(g.modules)||g.modules.length!==1||g.modules[0]!=='feature.attack-assistant')return null;fsAttackTransportInstance=fsCreateAttackTransportLifecycle({readState:fsAttackReadAdmissionState,now:Date.now,elapsedNow:()=>performance.now(),setTimer:(fn,ms)=>setTimeout(fn,ms),clearTimer:handle=>clearTimeout(handle),onChange:fsAttackQueueSettingsRefresh});return fsAttackTransportInstance;}catch{return null;}}
function fsAttackTransportDispatch(route,method,auth,send){const owner=fsAttackEnsureTransport(route,method,auth);return owner?owner.dispatch(route,method,auth,send):send();}
function fsAttackTransportTransition(){if(fsAttackTransportTransitioning)return;fsAttackTransportTransitioning=true;try{if(typeof fsAttackDropCombatSettings==='function')fsAttackDropCombatSettings();fsAttackAccountOwner?.transition();fsAttackTransportOwner()?.transition();}finally{fsAttackTransportTransitioning=false;}}
