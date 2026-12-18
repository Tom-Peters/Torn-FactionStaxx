'use strict';
// Composes the verified runtime transport and native Settings panel. The
// installer owner will own this bridge per admitted generation; no startup read.
const {createWarPolicySession,mountWarPolicyPanel}=require('./war-policy-panel.cjs');
function createWarPolicyBridge({runtime,readAuthority,readVisible,document,host,mount=mountWarPolicyPanel}={}){
 if(!runtime||[runtime.current,runtime.request,readAuthority,readVisible,mount].some(f=>typeof f!=='function'))throw TypeError('War policy bridge dependencies required');
 let view=null,viewEpoch=0,closed=false,opened=false;
 const id=x=>Number.isSafeInteger(x)&&x>0;
 const visible=()=>{try{return !closed&&readVisible()===true;}catch{return false;}};
 function scope(){
  try{
   const r=runtime.current(),a=readAuthority(),v=a?.verified,w=v?.war,t=a?.session;
   if(closed||!r?.foreground||a?.pilotEnabled!==true||a.pilotPlayerId!==r.actorId||a.featureConsent!==true||a.attackDeveloperOptIn!==true||a.connectionConsent!==true||a.identity?.member!==true||a.identity.id!==r.actorId||v?.id!==r.actorId||t?.id!==r.actorId||r.auth!==t.token||!id(a.factionId)||!Number.isSafeInteger(r.warGeneration)||!Number.isSafeInteger(r.now)||typeof r.epoch!=='string'||!r.epoch||!id(r.warId)||w?.mode!=='war'||w.warId!==r.warId||w.observed!==r.warAt||!id(w.opponentId)||w.opponentId===a.factionId||!Number.isSafeInteger(r.warAt)||r.warAt<=0||r.warAt>r.now||r.now-r.warAt>90000||!Array.isArray(v.permissions)||!Array.isArray(v.groups)||!v.groups.every(g=>typeof g==='string')||!v.permissions.every(p=>typeof p==='string')||!['personal','status_bar','war'].every(p=>v.permissions.includes(p))||r.permissions!==v.permissions.slice().sort().join(','))return null;
   return {actorId:r.actorId,factionId:a.factionId,warId:r.warId,auth:r.auth,epoch:JSON.stringify([r.epoch,r.warGeneration,r.connectionEpoch,r.consentEpoch,w.opponentId,v.groups.slice().sort()]),now:r.now,warAt:r.warAt,maxAge:90000,activeWar:true,available:true,permitted:true,consent:true,groups:v.groups.slice(),permissions:v.permissions.slice()};
  }catch{return null;}
 }
 const same=(a,b)=>!!a&&!!b&&['actorId','factionId','warId','auth','epoch'].every(k=>a[k]===b[k]);
 const session=createWarPolicySession({readScope:scope,request:(route,method,auth,body,fence)=>{
  const a=scope(),epoch=viewEpoch;
  const allowed=()=>opened&&visible()&&viewEpoch===epoch&&same(a,scope())&&fence()===true;
  if(route!=='attack-war-policy'||!['GET','PUT'].includes(method)||auth!==a?.auth||!allowed())throw Object.assign(Error('Policy Settings no longer active'),{status:403});
  // Pass the original operation fence all the way through runtime.request to
  // the existing scheduler; no direct fetch, alternate transport or polling.
  return runtime.request(route,method,auth,body,allowed);
 },onChange:()=>view?.refresh()});
 function drop(){
  if(!opened&&!view)return;
  const pending=session.snapshot().busy;
  opened=false;viewEpoch++;
  const old=view;view=null;try{old?.destroy();}finally{if(pending)session.transition();}
 }
 function refresh(){
  if(!scope()){drop();session.transition();return false;}
  if(!visible()){drop();return false;}
  if(!view){opened=true;viewEpoch++;try{view=mount({document,host,session});}catch{drop();return false;}}
  view.refresh();return true;
 }
 // The same admitted owner can read the last verified policy after leaving
 // Settings. A pending/canceled/error/stale/foreign-war policy never projects.
 function state(){
  const a=scope();
  if(!a){session.transition();return {projection:null,diagnostic:{status:'not-applicable',ageMs:null}};}
  const s=session.snapshot(),projection=s.projection?{...s.projection}:null;
  const status=s.busy?'loading':({READY:'ready',SAVED:'ready',CONFLICT:'ready',UNCHANGED:'ready',STALE:'stale',ACCESS_REQUIRED:'access-required',UNAVAILABLE:'unavailable',FAILED:'failed',INVALID:'failed'}[s.status]||'not-loaded');
  return {projection,diagnostic:{status,ageMs:projection&&Number.isSafeInteger(projection.at)?a.now-projection.at:null}};
 }
 function projection(){return state().projection;}
 return Object.freeze({refresh,drop,projection,state,dispose(){drop();closed=true;session.dispose();}});
}
module.exports={createWarPolicyBridge};
