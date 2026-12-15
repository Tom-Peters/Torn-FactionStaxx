'use strict';
// Fixture-only navigation and lifecycle candidate. The caller must supply
// server-verified admission and notify transition on EVERY account/session,
// permission, visibility, route and host change. Never attaches listeners or
// performs a request. No live casino-page mount is admitted in this phase.
const {classifyCasinoCandidate}=require('./casino-module-foundation.cjs');
const validId=n=>Number.isSafeInteger(n)&&n>0&&n<=9999999999;
const counter=n=>Number.isSafeInteger(n)&&n>=0;
const exactRoute=r=>r&&typeof r==='object'&&!Array.isArray(r)&&
 Reflect.ownKeys(r).every(k=>k==='key'||k==='tab')&&r.key==='@casino'&&
 (r.tab===undefined||r.tab==='history'||r.tab==='settings');
const canonicalRoute=r=>exactRoute(r)?Object.freeze({key:'@casino',tab:r.tab??'history'}):null;
const routes=Object.freeze([
 Object.freeze({key:'@casino',tab:'history',label:'Casino history'}),
 Object.freeze({key:'@casino',tab:'settings',label:'Casino settings'})
]);
// This evidence is supplied exclusively by the eventual verified server
// lifecycle adapter, not a Torn page, preference payload or role name.
function casinoNavigationScope(state,registry,now){
 const m=registry?.get?.('feature.casino'),id=state?.identity?.id,session=state?.session,grant=state?.casinoGrant;
 if(m?.id!=='feature.casino'||m.version!=='0.1.0'||state?.casinoEnabled!==true||
  state.foreground!==true||state.connectionConsent!==true||!validId(id)||
  state.identity.member!==true||state.verified?.id!==id||
  !Array.isArray(state.verified.permissions)||!state.verified.permissions.includes('personal')||
  session?.id!==id||typeof session.token!=='string'||!/^[a-f0-9]{64}$/.test(session.token)||
  !Number.isSafeInteger(session.expires)||session.expires<=now||
  !grant||grant.owner!==id||grant.allowed!==true||!Number.isSafeInteger(grant.expiresAt)||grant.expiresAt<=now||
  ![state.connectionEpoch,state.admissionEpoch,state.consentEpoch].every(counter))return null;
 // Key is internal only. Never expose the session credential to route history,
 // DOM, status messages or renderer arguments.
 return JSON.stringify([id,session.token,session.expires,grant.expiresAt,state.connectionEpoch,state.admissionEpoch,state.consentEpoch]);
}
function createCasinoNavigationLifecycle({readState,readRegistry,now=Date.now,mountDashboard,mountSettings}={}){
 if(![readState,readRegistry,now,mountDashboard,mountSettings].every(x=>typeof x==='function'))throw Error('Invalid Casino navigation dependencies');
 let active=null,cleanup=null,closing=false,disposed=false;
 const capture=()=>disposed?null:casinoNavigationScope(readState(),readRegistry(),now());
 const result=(status)=>Object.freeze({status});
 function safeClose(){
  if(closing)return false;
  if(active){cleanup=active;active=null;}
  if(!cleanup)return true;
  closing=true;
  try{
   // Remove private UI immediately, even if the disposer throws.
   let ok=true;
   try{cleanup.root.remove();}catch{ok=false;}
   if(!cleanup.released){
    try{if(cleanup.handle.dispose()!==undefined)ok=false;else cleanup.released=true;}catch{ok=false;}
   }
   if(ok&&cleanup.released){cleanup=null;return true;}
   return false;
  }finally{closing=false;}
 }
 function model(){
  let admitted=false,context=null;
  try{admitted=!cleanup&&!closing&&!!capture();context=classifyCasinoCandidate(readState()?.href);}catch{}
  return Object.freeze({available:admitted,entries:admitted?routes:Object.freeze([]),
   context,contextControlVisible:false});
 }
 function transition(route,host){
  if(disposed)return result('CLOSED');
  if(closing)return result('FAILED');
  let key;try{key=capture();}catch{}
  const r=canonicalRoute(route);
  if(!key||!r||!host?.ownerDocument||typeof host.appendChild!=='function'){
   return result(safeClose()?'UNAVAILABLE':'FAILED');
  }
  if(active&&active.key===key&&active.tab===r.tab&&active.host===host&&active.root.parentNode===host)
   return result('UNCHANGED');
  if(!safeClose())return result('FAILED');
  let root;
  try{
   root=host.ownerDocument.createElement('div');
   root.setAttribute('data-fs-casino-workspace','1');
   host.appendChild(root);
   // A mount owns only this disposable child. It never receives credentials,
   // owner ID, account data, or the unverified original route.
   const handle=(r.tab==='history'?mountDashboard:mountSettings)(root);
   if(!handle||typeof handle.dispose!=='function')throw Error('Invalid Casino view handle');
   active={key,tab:r.tab,host,root,handle};
   if(capture()!==key){return result(safeClose()?'STALE':'FAILED');}
   return result('MOUNTED');
  }catch{
   safeClose();root?.remove();return result('FAILED');
  }
 }
 return Object.freeze({model,transition,close:()=>result(safeClose()?'CLOSED':'FAILED'),
  dispose(){disposed=true;return result(safeClose()?'CLOSED':'FAILED');}});
}
module.exports={createCasinoNavigationLifecycle,canonicalRoute};
