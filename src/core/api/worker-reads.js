// Coalesce equivalent concurrent reads; only bounded report routes reuse completed results.
const inFlightReads=new Map();
let accessEnvelopeMode=null;
const featureCache=new Map(),featurePending=new Map(),dashboardReads=new Map();let featureCacheRevision=0,featurePrefetchTimer=null;
function clearPageCache(purge=true){featureCacheRevision++;featureCache.clear();featurePending.clear();dashboardReads.clear();inFlightReads.clear();clearTimeout(featurePrefetchTimer);featurePrefetchTimer=null;if(purge)fsDashboardLocalClear();}
// Only these read-only reports may reuse a completed request; access envelopes,
// live readiness, commands, permission checks and mutations always go to the server.
function fsDashboardReadTTL(route){
 if(typeof route!=='string')return 0;
 const [path,query='']=route.split('?'),q=new URLSearchParams(query);
 if(q.has('withAccess'))return 0;
 if(path==='competition-home'&&!query)return 30000;
 if(path==='roster'&&q.has('xanax')&&[...q.keys()].every(k=>['xanax','energy'].includes(k)))return 15000;
 if(['resource-report','oc-report','leaderboard','development'].includes(path))return 15000;
 if(path==='war-contribution'&&[...q.keys()].length===1&&['all','members'].includes(q.get('scope')))return 5000;
 if(path==='war-opponent-history'&&(!query||([...q.keys()].length===1&&/^[1-9][0-9]*$/.test(q.get('report')||''))))return 30000;
 return 0;
}
function fsWorkerReadKey(route){
 if(typeof route!=='string'||route.includes('#'))return route;
 const i=route.indexOf('?');if(i<0)return route;
 const q=new URLSearchParams(route.slice(i+1)),keys=[...q.keys()];
 if(new Set(keys).size!==keys.length)return route;
 q.sort();return route.slice(0,i)+(keys.length?'?'+q.toString():'');
}
function fsDashboardReadScope(auth,route=''){
 if(!(session?.token&&session.token===auth&&session.expires>Date.now()&&verified?.id===identity?.id&&Array.isArray(verified?.permissions)))return '';
 const access=accessSignature(verified);
 if(!route.startsWith('war-'))return access;
 const w=verified.war,mode=warMode(w);
 return validId(w?.warId)&&validId(w?.opponentId)&&['preparing','stacking','war'].includes(mode)?JSON.stringify([access,w.warId,w.opponentId,mode]):'';
}
function fsDashboardReadMatches(route,result){
 if(!route.startsWith('war-'))return true;
 return result?.phase?.warId===verified?.war?.warId&&result?.phase?.opponentId===verified?.war?.opponentId;
}
async function v3(route,method='GET',auth=session?.token,body=null,onDispatch=null){
 if(method!=='GET'){const purge=route!=='session'||Boolean(verified);clearPageCache(purge);try{return await v3Request(route,method,auth,body)}finally{clearPageCache(purge)}}
 const scope=fsDashboardReadScope(auth,route),key=JSON.stringify([auth,fsWorkerReadKey(route),scope]),ttl=fsDashboardReadTTL(route),now=Date.now(),entry=dashboardReads.get(key);
 if(ttl&&scope&&entry?.scope===scope&&now>=entry.at&&now-entry.at<ttl&&Math.floor(now/86400000)===Math.floor(entry.at/86400000)){if(typeof fsApiMetric==='function')fsApiMetric('CoreStaxx','cached');return JSON.parse(entry.body);}
 if(inFlightReads.has(key)){if(typeof fsApiMetric==='function')fsApiMetric('CoreStaxx','shared');return JSON.parse(JSON.stringify(await inFlightReads.get(key)));}
 if(typeof fsApiMetric==='function')fsApiMetric('CoreStaxx','dispatched');
 const revision=featureCacheRevision;if(typeof onDispatch==='function')try{onDispatch();}catch{}
 const request=v3Request(route,method,auth,body);
 inFlightReads.set(key,request);
 try{const result=await request;if(ttl&&scope&&revision===featureCacheRevision&&scope===fsDashboardReadScope(auth,route)&&fsDashboardReadMatches(route,result)){try{const encoded=JSON.stringify(result);if(encoded.length<=300000){dashboardReads.set(key,{scope,at:now,body:encoded});while(dashboardReads.size>20)dashboardReads.delete(dashboardReads.keys().next().value);}}catch{}}return result;}catch(e){if(typeof fsApiMetric==='function')fsApiMetric('CoreStaxx','failed');throw e;}finally{if(inFlightReads.get(key)===request)inFlightReads.delete(key)}
}
