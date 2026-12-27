 async function fsFFTransport(route){
  const url='https://ffscouter.com/api/v1/'+route;
  const native=typeof PDA_httpGet==='function'?PDA_httpGet:window.PDA_httpGet;
  if(typeof native==='function'){let timer;try{return await Promise.race([Promise.resolve().then(()=>native(url)).then(fsFFParseResponse),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('FFScouter PDA bridge timed out')),18000);})]);}finally{clearTimeout(timer);}}
  if(typeof GM_xmlhttpRequest==='function')return await new Promise((resolve,reject)=>GM_xmlhttpRequest({method:'GET',url,timeout:18000,onload:r=>{try{resolve(fsFFParseResponse(r));}catch(e){reject(e);}},onerror:()=>reject(Error('FFScouter cross-origin connection failed')),ontimeout:()=>reject(Error('FFScouter request timed out'))}));
  throw Error('No FFScouter transport');
 }
 const fsFFRequestCache=new Map(),fsFFRequestPending=new Map(),fsFFRequestCooldown=new Map();
 function fsFFRequestScope(key){return fsFFDeviceSlot(identity?.id,key);}
 function fsFFRegisteredAt(scope,now=Date.now()){try{const at=Number(localStorage.getItem(scope+':registered'));return Number.isFinite(at)&&at>0&&at<=now&&now-at<3600000?at:0;}catch{return 0;}}
 function fsFFRememberRegistration(scope,at){if(!scope)return;try{if(at)localStorage.setItem(scope+':registered',String(at));else localStorage.removeItem(scope+':registered');}catch{}}
 function fsFFReadCooldown(scope){const now=Date.now();let until=fsFFRequestCooldown.get(scope)||0;try{const saved=Number(localStorage.getItem(scope+':cooldown'));if(Number.isFinite(saved)&&saved>now)until=Math.max(until,saved)}catch{}return until>now?until:0;}
 function fsFFWriteCooldown(scope,until){fsFFRequestCooldown.set(scope,until);try{localStorage.setItem(scope+':cooldown',String(until))}catch{}}
 async function fsFFRequest(route){
  const u=new URL(route,'https://ffscouter.com/api/v1/'),key=u.searchParams.get('key'),scope=fsFFRequestScope(key);
  if(u.origin!=='https://ffscouter.com'||!scope||!u.pathname.startsWith('/api/v1/'))throw Error('Invalid FFScouter response');
  u.searchParams.delete('key');u.searchParams.sort();
  // Keep consent/key generations separate even when the same key is selected again.
  // The device cooldown remains shared, so toggling FFS cannot reset it.
  const epoch=fsCombatEpoch;
  const current=()=>{if(epoch!==fsCombatEpoch||scope!==fsFFRequestScope(key))throw Error('FFScouter context changed');};
  const cacheKey=scope+'|'+epoch+'|'+u.pathname+'?'+u.searchParams,now=Date.now(),ttl=u.pathname.endsWith('/check-key')?3600000:u.pathname.includes('/activity/')?1800000:0,cached=fsFFRequestCache.get(cacheKey);
  if(ttl&&cached&&Number.isFinite(cached.at)&&cached.at>0&&cached.at<=now&&now-cached.at<ttl){if(typeof fsApiMetric==='function')fsApiMetric('FFScouter','cached');return JSON.parse(cached.body);}
  if(fsFFRequestPending.has(cacheKey)){if(typeof fsApiMetric==='function')fsApiMetric('FFScouter','shared');const result=await fsFFRequestPending.get(cacheKey);current();return JSON.parse(JSON.stringify(result));}
  const until=fsFFReadCooldown(scope);if(until){if(typeof fsApiMetric==='function')fsApiMetric('FFScouter','blocked');throw Object.assign(Error('rate'),{status:429,apiCode:20,retryAfter:Math.ceil((until-now)/1000)});}
  if(typeof fsApiMetric==='function')fsApiMetric('FFScouter','dispatched');
  const task=(async()=>{
   try{const body=await fsFFTransport(route);current();if(ttl){const encoded=JSON.stringify(body);if(encoded.length<=500000){fsFFRequestCache.set(cacheKey,{at:Date.now(),body:encoded});while(fsFFRequestCache.size>48)fsFFRequestCache.delete(fsFFRequestCache.keys().next().value);}}return body;}
   catch(e){if(typeof fsApiMetric==='function')fsApiMetric('FFScouter','failed');if(e?.status===429||e?.apiCode===20)fsFFWriteCooldown(scope,Math.max(fsFFReadCooldown(scope),Date.now()+Math.max(60,e.retryAfter||300)*1000));throw e;}
  })();fsFFRequestPending.set(cacheKey,task);try{return await task;}finally{fsFFRequestPending.delete(cacheKey);}
 }
 // Same-origin Web Locks are optional; never retry a callback that has already started.
 async function fsFFWithDeviceLock(locks,scope,run,timeout=25000){
  if(!locks||typeof locks.request!=='function'||typeof AbortController!=='function')return run();
  const abort=new AbortController();let entered=false;
  const timer=setTimeout(()=>abort.abort(),timeout);
  try{return await locks.request('factionstaxx-ffs-batch:'+scope,{mode:'exclusive',signal:abort.signal},async()=>{entered=true;clearTimeout(timer);return run();});}
  catch(e){if(entered||abort.signal.aborted)throw e;return run();}
  finally{clearTimeout(timer);}
 }
