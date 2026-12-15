'use strict';
// Fixture-only historical workspace. Explicit open/load; no polling, storage,
// game controls, or direct provider calls. All dependencies are trusted.
const {createCasinoRrHistoryClient}=require('./casino-rr-history-client.cjs');
const {createRrHistoricalDashboard}=require('./casino-rr-history-dashboard.cjs');
function createRrHistoryWorkspace({authority,request,make,toolbar,metricCard,setWorkspaceState,now=Date.now,elapsedNow=()=>performance.now(),scheduleExpiry,cancelExpiry}={}){
 if(![authority?.readState,authority?.subscribe,request,make,toolbar,metricCard,setWorkspaceState,now,elapsedNow,scheduleExpiry,cancelExpiry].every(x=>typeof x==='function'))
  throw Error('Invalid history workspace dependencies');
 const integer=x=>Number.isSafeInteger(x)&&x>=0;
 const result=status=>Object.freeze({status});
 function capture(){
  try{
   const s=authority.readState(),id=s?.identity?.id,t=s?.session,g=s?.casinoGrant,w=now();
   if(s?.casinoEnabled!==true||s.foreground!==true||s.connectionConsent!==true||s.historyConsent!==true||
    !integer(id)||id===0||id>9999999999||s.identity.member!==true||s.verified?.id!==id||
    !Array.isArray(s.verified.permissions)||!s.verified.permissions.includes('personal')||t?.id!==id||
    typeof t.token!=='string'||!/^[a-f0-9]{64}$/.test(t.token)||g?.owner!==id||g.allowed!==true||
    ![t.expires,g.expiresAt,s.historyGeneration,s.connectionEpoch,s.admissionEpoch,s.consentEpoch,w].every(integer)||
    s.historyGeneration===0||Math.min(t.expires,g.expiresAt)<=w)return null;
   return {key:JSON.stringify([id,t.token,t.expires,g.expiresAt,s.historyGeneration,s.connectionEpoch,s.admissionEpoch,s.consentEpoch]),token:t.token,deadline:Math.min(t.expires,g.expiresAt)};
  }catch{return null;}
 }
 let active=null,closed=false;
 function retire(slot){
  if(!slot)return true;
  slot.closed=true;
  slot.client?.dispose();
  slot.view?.dispose();slot.view=null;
  let clean=true;
  if(slot.timer!==null){try{cancelExpiry(slot.timer);slot.timer=null;}catch{clean=false;}}
  if(slot.stop){try{slot.stop();slot.stop=null;}catch{clean=false;}}
  if(clean&&active===slot)active=null;
  return clean;
 }
 function open(host){
  if(closed||!retire(active))return result('UNAVAILABLE');
  if(!host||typeof host.appendChild!=='function')return result('UNAVAILABLE');
  const first=capture();if(!first)return result('UNAVAILABLE');
  const slot={closed:false,first,host,client:null,view:null,timer:null,stop:null,busy:false};
  active=slot;
  const live=()=>active===slot&&!slot.closed&&capture()?.key===first.key;
  const deny=()=>Object.assign(Error('Casino history unavailable'),{status:403});
  // Independent fixed GET route, canonical numeric range, no owner selector.
  async function guardedRequest(route,method,token,body){
   const match=typeof route==='string'&&/^casino-rr-history\?from=([1-9][0-9]{0,11})&to=([1-9][0-9]{0,11})&groupBy=(day|month)&inactivitySeconds=([1-9][0-9]{0,4})$/.exec(route);
   if(!live()||token!==first.token||method!=='GET'||body!==null||!match||match[0]!==route)throw deny();
   const from=Number(match[1]),to=Number(match[2]),gap=Number(match[4]);
   if(from>to||to>253402300799||to>Math.floor(now()/1000)||to-from+1>366*86400||gap<60||gap>86400)throw deny();
   try{
    const response=await request(route,'GET',token,null);
    if(!live())throw deny();
    return response;
   }catch(e){if(!live())throw deny();throw Object.assign(Error('Casino history unavailable'),{status:[400,401,403,404,405,413,429,503].includes(e?.status)?e.status:503});}
  }
  try{
   const stop=authority.subscribe(()=>retire(slot));
   if(typeof stop!=='function')throw Error('Invalid subscription');
   slot.stop=stop;
   if(!live()){retire(slot);return result('STALE');}
   // Schedule at the earlier of session and grant expiry; no network/tick loop.
   const timer=scheduleExpiry(()=>retire(slot),Math.min(2147483647,Math.max(0,first.deadline-now())));
   if(timer===null||timer===undefined)throw Error('Invalid expiry handle');
   slot.timer=timer;
   if(!live()){retire(slot);return result('STALE');}
   slot.client=createCasinoRrHistoryClient({readState:()=>live()?authority.readState():{},request:guardedRequest,now,elapsedNow});
   const dashboard=createRrHistoricalDashboard({make,toolbar,metricCard,setWorkspaceState,authority:{readState:()=>live()?authority.readState():{},subscribe:fn=>authority.subscribe(fn)},now});
   async function load(query){
    if(!live()){retire(slot);return result('STALE');}
    if(slot.busy)return result('BUSY');
    slot.busy=true;slot.view?.dispose();slot.view=null;
    try{
     const response=await slot.client.load(query);
     if(!live()){retire(slot);return result('STALE');}
     if(response.status!=='READY')return result(response.status);
     // Use canonical immutable query echoed by the validated report.
     const view=dashboard.mount(host,response.record,response.record.query);
     if(!live()){view.dispose?.();retire(slot);return result('STALE');}
     if(view.status!=='MOUNTED')return result(view.status);
     slot.view=view;return result('MOUNTED');
    }catch{retire(slot);return result('FAILED');}
    finally{slot.busy=false;}
   }
   return Object.freeze({status:'OPEN',load,dispose:()=>retire(slot)});
  }catch{retire(slot);return result('UNAVAILABLE');}
 }
 return Object.freeze({open,close(){closed=true;return result(retire(active)?'CLOSED':'CLEANUP_REQUIRED');}});
}
module.exports={createRrHistoryWorkspace};
