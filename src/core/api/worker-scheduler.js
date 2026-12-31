// Reserve the fast lane for live war telemetry and writes. Background reports
// use one concurrent Worker read during war; outside war there is no extra delay.
let backgroundWorkerReads=0;
const pendingBackgroundWorkerReads=[];
function beginBackgroundWorkerRead(){
 if(backgroundWorkerReads<1){backgroundWorkerReads++;return Promise.resolve();}
 return new Promise(resolve=>pendingBackgroundWorkerReads.push(resolve));
}
function finishBackgroundWorkerRead(){
 const next=pendingBackgroundWorkerReads.shift();
 if(next)next();else backgroundWorkerReads=Math.max(0,backgroundWorkerReads-1);
}
function tacticalWorkerRoute(route){return (route==='attack-preferences'&&typeof fsAttackHeaderRoute==='function'&&!!fsAttackHeaderRoute())||route.startsWith('war-')||route==='me'||route.startsWith('me?')||route==='resources'||route.startsWith('resources?');}
async function v3Request(route,method,auth,body,beforeSend=null){
 if(route==='attack-preferences'&&method==='PUT'&&typeof fsForgetWarPrefs==='function')fsForgetWarPrefs();
 const background=method==='GET'&&warWorkspaceActive()&&!tacticalWorkerRoute(route);
 if(background)await beginBackgroundWorkerRead();
 let pilotHandle=null,developerHandle=null;
 try{
  pilotHandle=fsModulePilotTransportBegin(route,method,auth);
  const send=()=>{if(beforeSend!==null&&beforeSend()!==true)throw Error('Request authority changed');developerHandle=fsDeveloperBegin(route,method,auth);return workerHttp(V3+route,method,{Authorization:(route==='session'?'ApiKey ':'Bearer ')+auth,Accept:'application/json',...(body?{'Content-Type':'application/json'}:{})},body?JSON.stringify(body):undefined);};
  const res=await (typeof fsAttackTransportDispatch==='function'?fsAttackTransportDispatch(route,method,auth,send):send());
  const data=res.data;
  if(!res.ok){
   const e=Error(data?.error||'Faction service unavailable');e.status=res.status;
   if(route==='session'&&e.status===429&&/\bretry in five minutes[.!]?$/i.test(e.message.trim()))e.sessionRetryMs=300000;
   else if(route==='session'&&(e.status===429||/rate limit|too many requests/i.test(e.message))){e.apiCode=5;fsTornRecordLimit(e);}
   throw e;
  }
  if(method==='GET'&&/^war-/.test(route)&&session?.token===auth&&verified?.war?.warId){lastWarDataAt=Date.now();if(identityWarning)updateReliabilityUI();}
  fsModulePilotTransportComplete(pilotHandle,data);fsDeveloperComplete(developerHandle,data);
  return data;
 }catch(e){fsModulePilotTransportFail(pilotHandle);fsDeveloperFail(developerHandle);if(e?.status===401&&route!=='session'&&auth===session?.token)fsModulePilotTransportTransition();throw e;}finally{if(background)finishBackgroundWorkerRead();}
}
