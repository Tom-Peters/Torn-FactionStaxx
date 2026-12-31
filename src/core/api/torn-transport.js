function fsTornResponseTTL(url){
 const u=new URL(url),p=u.pathname;
 if(u.origin!=='https://api.torn.com')return 0;
 // Chain countdowns must be sampled live; never replay a relative timer.
 if(/^\/v2\/faction\/(?:\d+\/)?(?:members|wars)$/.test(p))return 10000;
 if(/^\/v2\/faction\/(?:\d+\/)?rankedwars$/.test(p))return 120000;
 if(/^\/v2\/torn\/(?:gyms|rankedwartemplates)$/.test(p)||p==='/torn/'&&['items','education','logtypes'].includes(u.searchParams.get('selections')))return 3600000;
 if(p==='/v2/torn/attacklog')return 3600000;
 if(/^\/v2\/faction\/(?:\d+\/)?inventory$/.test(p))return 60000;
 if(/^\/v2\/faction\/(?:\d+\/)?attacks$/.test(p))return 10000;
 return 0;
}
// A refused PDA lookup may need the first available slot after its
// countdown. This page-local hint never reserves or grants a request.
let fsManualRetryWindow=null;
function fsManualRetryPending(now){
 return !!fsManualRetryWindow&&fsManualRetryWindow.epoch===connectionEpoch&&
  now>=fsManualRetryWindow.at&&now<fsManualRetryWindow.until&&warMode(verified?.war)!=='war';
}
async function fsReadTornUrl(url,apiKey=PDA_KEY,fresh=false,onDispatchedObservation=null,beforeDispatch=null,purpose='',identityTransport=null){
 if(beforeDispatch&&beforeDispatch()!==true)throw Error('Torn request scope changed');
 const key=apiKey+'|'+url,ttl=fresh?0:fsTornResponseTTL(url),now=Date.now(),cached=fsTornResponseCache.get(key);
 if(ttl&&cached&&Number.isFinite(cached.at)&&cached.at<=now&&now-cached.at<ttl){if(typeof fsApiMetric==='function')fsApiMetric('Torn','cached');return JSON.parse(cached.body);}
 if(fsTornPending.has(key)){if(typeof fsApiMetric==='function')fsApiMetric('Torn','shared');return JSON.parse(JSON.stringify(await fsTornPending.get(key)));}

 const identityRoute=/^https:\/\/api\.torn\.com\/v2\/user\/(?:basic|faction)$/.test(url);
 const warRoute=/^https:\/\/api\.torn\.com\/v2\/faction\/\d+\/(?:chain|members|rankedwars)(?:\?|$)/.test(url);
 // Explicit PDA lookups can use the personal-read allowance. Never use
 // identity slots or promote a background location poll or war lookup.
 const viewer=purpose==='ff-war-viewer';
 const proofRead=viewer||purpose==='ff-owner'||purpose==='ff-preview';
 const ffOwner=proofRead&&fresh&&typeof beforeDispatch==='function'&&
  /^https:\/\/api\.torn\.com\/v2\/user\/basic\?timestamp=[1-9]\d{9,10}$/.test(url)&&
  typeof fsAttackReadFFState==='function'&&fsAttackReadFFState()?.key===apiKey;
 if(proofRead&&!ffOwner)throw Error('FFScouter scope changed');
 const manual=(ffOwner&&purpose==='ff-owner'||purpose==='manual-outside'&&apiKey===PDA_KEY)&&typeof hasPdaKey!=='undefined'&&hasPdaKey&&fresh&&typeof beforeDispatch==='function'&&
  /^https:\/\/api\.torn\.com\/v2\/user\/(?:basic\?timestamp=[1-9]\d{9,10}$|search\?)/.test(url)&&typeof verified!=='undefined'&&warMode(verified?.war)!=='war';
 // Only a focused War queue's guarded key-owner check gets this priority.
 // Passive warm-up, outside searches and the identity reserve are unchanged.
 const warViewer=viewer&&typeof hasPdaKey!=='undefined'&&hasPdaKey&&
  ['preparing','stacking','war'].includes(warMode(verified?.war));
 const priority=warViewer?'war-viewer':purpose==='identity'&&identityRoute&&apiKey===PDA_KEY?'identity':warRoute&&purpose!=='war-preload'?'war-critical':manual||identityRoute||/\/v2\/user\/(?:bars|cooldowns)(?:\?|$)/.test(url);
 // Publish the pending promise before the asynchronous budget reservation.
 let dispatched=false;
 const task=(async()=>{
  try{fsTornGuard();await staxxReserveTorn(priority,url);if(beforeDispatch&&beforeDispatch()!==true)throw Error('Torn request scope changed');}catch(e){
   if(typeof fsApiMetric==='function')fsApiMetric('Torn','blocked');
   if(e?.cooldownActive===false&&(viewer||['ff-preview','outside-preview'].includes(purpose)))
    throw Object.assign(Error('Local preview budget wait'),{cooldownActive:false,retryDelayMs:e.retryDelayMs,dispatched:false});
   if(e?.cooldownActive===false&&manual){
    if(Number.isFinite(e.retryDelayMs)&&e.retryDelayMs>0&&e.retryDelayMs<=60000&&typeof connectionEpoch!=='undefined'&&beforeDispatch()===true){
     const at=Date.now();
     fsManualRetryWindow={epoch:connectionEpoch,at,until:at+Math.max(1000,e.retryDelayMs)+10000};
    }
    throw Object.assign(Error('Local budget wait'),{cooldownActive:false,retryDelayMs:e.retryDelayMs,dispatched:false});
   }
   throw e;
  }
  dispatched=true;if(typeof fsApiMetric==='function')fsApiMetric('Torn','dispatched');
  // A live owner availability sample is also an original basic read. The
  // existing bridge checks exact key, account, generation and observation.
  const attackFFTicket=(url==='https://api.torn.com/v2/user/basic'||/^https:\/\/api\.torn\.com\/v2\/user\/basic\?timestamp=[1-9]\d{9,10}$/.test(url))&&typeof fsAttackCaptureFFOwner==='function'?fsAttackCaptureFFOwner(apiKey):null;
  const attackBarsTicket=typeof fsAttackCaptureTornBars==='function'?fsAttackCaptureTornBars(url,apiKey):null;
  const requestedAt=Date.now(),liveRoster=fresh&&/^https:\/\/api\.torn\.com\/v2\/(?:faction\/\d+\/members$|faction\/attacks\?|torn\/attacklog\?)/.test(url),body=await fsFetchTornUrl(url,apiKey,priority,liveRoster,beforeDispatch,fresh,identityTransport,ffOwner);
  if(ffOwner&&beforeDispatch()!==true)throw Error('FFScouter scope changed');
  if(attackFFTicket)fsAttackConfirmFFOwner(attackFFTicket,body,requestedAt);
  if(attackBarsTicket)fsAttackRecordTornBars(attackBarsTicket,body,requestedAt,apiKey);
  // Only successful original dispatches report evidence, never cached or joined reads.
  if(typeof onDispatchedObservation==='function')try{onDispatchedObservation(requestedAt);}catch{}
  return fsTornStampRoster(url,body,requestedAt);
 })();
 fsTornPending.set(key,task);
 try{const body=await task;if(ttl){const encoded=JSON.stringify(body);if(encoded.length<=500000){fsTornResponseCache.set(key,{at:Date.now(),body:encoded});while(fsTornResponseCache.size>64)fsTornResponseCache.delete(fsTornResponseCache.keys().next().value);}}return body;}catch(e){if(dispatched&&typeof fsApiMetric==='function')fsApiMetric('Torn','failed');throw e;}finally{if(fsTornPending.get(key)===task)fsTornPending.delete(key)}
}
function fsTornStampRoster(url,body,requestedAt){
 if(!/^https:\/\/api\.torn\.com\/v2\/faction\/\d+\/members$/.test(url)||!body?.members)return body;
 const ts=Number(body.timestamp),at=ts>0?(ts<1e12?ts*1000:ts):0;
 return {...body,timestamp:Number.isFinite(at)&&at>0&&at<=requestedAt?at:requestedAt};
}
async function fsFetchTornUrl(url,apiKey,priority=false,liveRoster=false,beforeDispatch=null,fresh=false,identityTransport=null,ffOwner=false){
 const check=()=>{if(beforeDispatch&&beforeDispatch()!==true)throw Error('Torn request scope changed');};
 check();
 const headers={Authorization:'ApiKey '+apiKey,Accept:'application/json'};
 let res,body,timer;
 const controller=new AbortController();
 // Prefer an available cross-origin bridge for active-war roster reads,
 // avoiding a page-fetch timeout before the first native request.
 // On PDA a failed page fetch can spend the second identity slot before faction verification.
 // Guarded, timestamped own-location reads have a short evidence lifetime.
 const ownLocation=fresh&&apiKey===PDA_KEY&&typeof beforeDispatch==='function'&&/^https:\/\/api\.torn\.com\/v2\/user\/basic\?timestamp=[1-9]\d{9,10}$/.test(url);
 // A page timeout on either selection stalls the combined resource display.
 const ownResources=typeof PDA_KEY==='string'&&apiKey===PDA_KEY&&/^https:\/\/api\.torn\.com\/v2\/user\/(?:bars|cooldowns)$/.test(url);
 // Use the same native bridge for the guarded manual search as for
 // availability. Waiting on a page fetch can exhaust the 15 s location proof.
 const outsideSearch=fresh&&apiKey===PDA_KEY&&typeof beforeDispatch==='function'&&/^https:\/\/api\.torn\.com\/v2\/user\/search\?/.test(url);
 const pdaRead=(priority==='identity'||ownLocation||ownResources||outsideSearch||ffOwner)&&typeof hasPdaKey!=='undefined'&&hasPdaKey===true&&(typeof PDA_httpGet==='function'||typeof window!=='undefined'&&typeof window.PDA_httpGet==='function');
 // Keep a successful page fallback only for the paired membership check.
 const pairedPage=priority==='identity'&&identityTransport?.pageBasic===true&&url==='https://api.torn.com/v2/user/faction';
 const nativeFirst=(pdaRead&&!pairedPage)||liveRoster&&(typeof PDA_httpGet==='function'||typeof window.PDA_httpGet==='function'||typeof GM_xmlhttpRequest==='function');
 // A PDA bridge can resolve a successful status with an unreadable body.
 // Only the first transport may fail over. Preserve denials and API errors.
 const identityPair=pdaRead&&priority==='identity'&&apiKey===PDA_KEY&&/^https:\/\/api\.torn\.com\/v2\/user\/(?:basic|faction)$/.test(url);
 const unreadable=()=>{
  if(!identityPair||res?.ok!==true||body?.error)return false;
  if(url.endsWith('/faction'))return !Object.hasOwn(body||{},'faction');
  const profile=body?.profile||body?.basic;
  return !Number.isSafeInteger(profile?.id)||profile.id<=0||typeof profile.name!=='string';
 };
 if(nativeFirst){
  try{
   check();res=await workerHttp(url,'GET',headers);body=res.data;
   if(unreadable()){res=null;throw Error('Unreadable PDA identity response');}
  }
  catch{fsTornGuard();await staxxReserveTorn(priority,url,true);if(typeof fsApiMetric==='function')fsApiMetric('Torn','fallback');}
 }
 const pageFallback=nativeFirst&&!res;
 if(!res)try{
  check();timer=setTimeout(()=>controller.abort(),liveRoster||identityPair?4000:10000);
  res=await fetch(url,{headers,cache:'no-store',credentials:'omit',redirect:'error',signal:controller.signal});
  try{body=await res.json();}catch{body=null;}
  if(pairedPage&&unreadable())throw Error('Unreadable page membership response');
 }catch(e){
  if(nativeFirst)throw e;
  check();fsTornGuard();await staxxReserveTorn(priority,url,true);check();if(typeof fsApiMetric==='function')fsApiMetric('Torn','fallback');const native=await workerHttp(url,'GET',headers);
  res=native;body=native.data;
 }finally{clearTimeout(timer)}
 const problem=tornApiError(res,body);
 if(problem){fsTornRecordLimit(problem);throw problem;}
 if(pageFallback&&priority==='identity'&&identityTransport&&url==='https://api.torn.com/v2/user/basic')identityTransport.pageBasic=true;
 return body;
}
