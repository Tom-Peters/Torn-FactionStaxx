function featureCacheKey(k,route){return k+'|'+route}
function accessSignature(a){return JSON.stringify([a?.id,[...(a?.groups||[])].sort(),[...(a?.permissions||[])].sort(),a?.competitionsEnabled===true])}
function cacheableFeature(k){return ['circle_home','circle_summary','stats_all','circle_development','circle_resources','circle_oc','reports','leaderboard','development','objectives','personal'].includes(k)}
function readFeatureCache(k,route,auth){
 const entry=featureCache.get(featureCacheKey(k,route))||fsDashboardLocalLoad(k,route,auth),age=Date.now()-Number(entry?.at);
  if(entry&&Math.floor(entry.at/86400000)!==Math.floor(Date.now()/86400000))return null;
 if(!entry||!cacheableFeature(k)||entry.auth!==auth||session?.token!==auth||age<0||age>=PAGE_CACHE_MS||entry.signature!==accessSignature(verified)||!allowedFeature(k))return null;
 return entry;
}
function fetchFeatureCached(k,route,auth){
 const key=featureCacheKey(k,route),pending=featurePending.get(key);
 if(pending?.auth===auth)return pending.task;
 const revision=featureCacheRevision,requestDay=Math.floor(Date.now()/86400000);
 const task=(async()=>{
  const result=await loadFeatureRead(k,auth,route);
  if(revision===featureCacheRevision&&requestDay===Math.floor(Date.now()/86400000)&&cacheableFeature(k)&&session?.token===auth&&allowedFeature(k)&&!document.hidden&&accessSignature(result.me)===accessSignature(verified)){
   const at=Date.now();featureCache.set(key,{...result,auth,at,signature:accessSignature(result.me)});fsDashboardLocalSave(k,route,result.data,at);
   if(featureCache.size>12)featureCache.delete(featureCache.keys().next().value);
  }
  return result;
 })();
 featurePending.set(key,{auth,task});
 const clean=()=>{if(featurePending.get(key)?.task===task)featurePending.delete(key)};
 task.then(clean,clean);
 return task;
}
function backgroundFeatureCheck(k,route,auth){
 // A very recent verified dashboard read needs no second immediate request.
 // Persisted snapshots still receive a fresh access check on first display.
 const entry=featureCache.get(featureCacheKey(k,route));
 if(entry&&entry.auth===auth&&entry.signature===accessSignature(verified)&&Date.now()>=entry.at&&Date.now()-entry.at<10000)return Promise.resolve();
 const revision=featureCacheRevision;
 return fetchFeatureCached(k,route,auth).then(({me})=>{
  if(session?.token!==auth||revision!==featureCacheRevision)return;
  if(!me||!Array.isArray(me.permissions)||accessSignature(me)!==accessSignature(verified)){invalidateConnection();drawIdentity();return}
 },e=>{
  if(session?.token===auth&&revision===featureCacheRevision&&(e.status===401||e.status===403)){invalidateConnection();drawIdentity()}
 });
}
function queueFeaturePrefetch(current,auth){
 if(featurePrefetchTimer||!innerCircleMember(verified)||document.hidden||panel.hidden||warWorkspaceActive())return;
 featurePrefetchTimer=setTimeout(()=>{
  featurePrefetchTimer=null;
  if(session?.token!==auth||panel.hidden||document.hidden||warWorkspaceActive())return;
  if(activeFeature!==current)return;
  const candidate=['stats_all','circle_home','reports'].find(k=>k!==current&&allowedFeature(k)&&!readFeatureCache(k,featureRoute(k),auth)&&!featurePending.has(featureCacheKey(k,featureRoute(k))));
  if(candidate)void backgroundFeatureCheck(candidate,featureRoute(candidate),auth);
 },300);
}
