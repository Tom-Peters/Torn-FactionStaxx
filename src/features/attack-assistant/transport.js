// Generated Attack Assistant transport lifecycle; no automatic activation.
function fsCreateAttackTransportLifecycle(dependencies){
 const part0=(()=>{
'use strict';
// Isolated resource lifetime prototype. Not loaded by the installed userscript.
function createResourceScope(makeController=()=>new AbortController()){
 const controller=makeController(),stack=[];
 let closed=false,disposing=false;
 const isCurrent=()=>!closed;
 const assertOpen=()=>{if(closed)throw Error("Resource scope closed");};
 const own=cleanup=>{
  assertOpen();
  if(typeof cleanup!=="function")throw Error("Invalid resource cleanup");
  stack.push(cleanup);
 };
 const close=()=>{
  if(closed)return;
  closed=true;
  controller.abort();
 };
 const guard=fn=>{
  assertOpen();
  if(typeof fn!=="function")throw Error("Invalid guarded callback");
  return function(...args){if(isCurrent())return Reflect.apply(fn,this,args);};
 };
 const dispose=async()=>{
  if(disposing)throw Error("Resource disposal already running");
  disposing=true;
  try{
   close();
   while(stack.length){
    try{await stack[stack.length-1]();}catch{return snapshot("CLEANUP_FAILED");}
    stack.pop();
   }
   return snapshot(null);
  }finally{disposing=false;}
 };
 const snapshot=(error=null)=>Object.freeze({closed,pendingCleanup:stack.length,error});
 return Object.freeze({signal:controller.signal,isCurrent,own,guard,close,dispose,snapshot:()=>snapshot()});
}
return {createResourceScope};
 })();
 const part1=(()=>{
'use strict';
// Proposed Attack Assistant developer grant, distinct from Training admission.
// No request, timer, local storage or automatic activation.
function createAttackPilotAdmission({readState,now=Date.now,elapsedNow=()=>performance.now(),maxAge=60000,onRetire=()=>{}}={}){
 if([readState,now,elapsedNow,onRetire].some(f=>typeof f!=='function')||!Number.isSafeInteger(maxAge)||maxAge<=0||maxAge>60000)throw TypeError('Invalid attack admission dependencies');
 let evidence=null,pending=null,last=null,closed=false,failed=false;
 const required=['personal','status_bar','war'];
 const permitted=v=>Array.isArray(v)&&required.every(p=>v.includes(p));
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
  if(me?.id!==c.owner.id||!permitted(me.permissions)||g?.version!==1||g.enabled!==true||g.audience!=='developer'||g.playerId!==c.owner.id||!Array.isArray(g.modules)||g.modules.length!==1||g.modules[0]!=='feature.attack-assistant')return false;
  evidence={wall:request.wall,elapsed:request.elapsed,owner:{...c.owner,expires:Math.min(c.owner.expires,request.owner.expires)}};
  return true;
 }
 function failDispatch(ticket){if(!pending||pending.ticket!==ticket)return false;retire('REQUEST_FAILED');return true;}
 function approvedPlayer(){const c=observe();return c&&evidence?c.owner.id:null;}
 function guardedState(){
  const c=observe();if(!c)return {pilotEnabled:false,pilotPlayerId:null};
  const id=evidence?c.owner.id:null;
  return {...c.state,pilotEnabled:id!==null,pilotPlayerId:id,featureConsent:id!==null&&c.state.featureConsent===true};
 }
 function remainingMs(){const c=observe();return c&&evidence?Math.max(0,Math.min(maxAge-(c.wall-evidence.wall),maxAge-(c.elapsed-evidence.elapsed),evidence.owner.expires-c.wall,c.owner.expires-c.wall)):0;}
 function transition(){retire('TRANSITION');}
 function retryCleanup(){if(!failed)return true;try{if(onRetire('CLEANUP_RETRY')===true)failed=false;}catch{}return !failed;}
 function close(){closed=true;retire('CLOSED');}
 return Object.freeze({beginDispatch,completeDispatch,failDispatch,approvedPlayer,guardedState,remainingMs,transition,retryCleanup,close});
}
return {createAttackPilotAdmission};
 })();
 const part2=(()=>{
'use strict';
// Candidate connection to the existing uncached workerHttp dispatch boundary.
// Owns one expiry callback, no repeating timer or provider request.
const {createAttackPilotAdmission}=part1;
const {createResourceScope}=part0;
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
 return part2.createAttackTransportLifecycle(dependencies);
}
function fsAttackTransportOwner(){return null;}
function fsAttackTransportDispatch(route,method,auth,send){const owner=fsAttackTransportOwner();return owner?owner.dispatch(route,method,auth,send):send();}
function fsAttackTransportTransition(){const owner=fsAttackTransportOwner();if(owner)owner.transition();}
