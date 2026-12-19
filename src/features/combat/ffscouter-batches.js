 const fsFFEstimateBatches=new Map();
 async function fsFFCoalesceEstimates(scope,targets,missing,load,live,observe=()=>{}){
  const attempted=new Set();
  for(;;){
   if(!live())throw Error('Invalid FFScouter response');
   const active=fsFFEstimateBatches.get(scope);
   if(active){observe(active.ids.filter(id=>targets.includes(id)&&!attempted.has(id)&&missing(id)).length);for(const id of active.ids)attempted.add(id);await active.task;continue;}
   const needed=targets.filter(id=>!attempted.has(id)&&missing(id));
   if(!needed.length)return;
   const entry={ids:needed,task:Promise.resolve().then(()=>{if(!live())throw Error('Invalid FFScouter response');return load(needed);})};
   fsFFEstimateBatches.set(scope,entry);
   try{await entry.task;return;}finally{if(fsFFEstimateBatches.get(scope)===entry)fsFFEstimateBatches.delete(scope);}
  }
 }
 async function fsFFReadEstimates(key,ids,guard=()=>true){
  const scope=fsFFRequestScope(key),epoch=fsCombatEpoch;fsFFDeviceLoad();
  const live=()=>guard()===true&&scope&&scope===fsFFDeviceScope&&fsFFRequestScope(fsFFKey())===scope&&fsCombatEpoch===epoch&&fsCombatAllowed()&&fsCombatPref('ff');
  if(!live())throw Error('Invalid FFScouter response');
  const targets=[...new Set(ids.filter(fsCombatTarget))].slice(0,205);
  const missing=id=>fsFFNeedsRefresh(id,fsFFCache.get(id),Date.now());
  if(typeof fsApiMetric==='function')fsApiMetric('FFScouter','playersCached',targets.filter(id=>!missing(id)).length);
  try{
   await fsFFCoalesceEstimates(scope+':'+epoch,targets,missing,async needed=>{
    let locks=null;try{locks=navigator.locks;}catch{}
    return fsFFWithDeviceLock(locks,scope,async()=>{
     if(!live())throw Error('Invalid FFScouter response');
     fsFFDeviceLoad(true);const remaining=needed.filter(missing);
     if(typeof fsApiMetric==='function')fsApiMetric('FFScouter','playersShared',needed.length-remaining.length);
     if(!remaining.length)return;
     const rows=await fsFFRequest('get-stats?'+new URLSearchParams({key,targets:remaining.slice().sort((a,b)=>a-b).join(',')}));
     if(!live())throw Error('Invalid FFScouter response');
     const observedAt=Date.now();for(const [id,data] of fsParseCombatFF(rows,remaining,observedAt))fsFFCache.set(id,fsFFMergeEstimate(id,fsFFCache.get(id),data,observedAt));
     fsFFTrimDeviceCache(fsFFCache,observedAt);fsFFDeviceSave();
    });
   },live,n=>{if(typeof fsApiMetric==='function')fsApiMetric('FFScouter','playersShared',n);});
  }catch(e){if(!live()||!targets.some(id=>fsFFEstimate(id)))throw e;fsFFNext=Math.max(fsFFNext,Date.now()+Math.max(300,e.retryAfter||0)*1000);fsFFError=fsFFSafeError(e);}
  if(!live())throw Error('Invalid FFScouter response');
  return new Map(targets.map(id=>[id,fsFFEstimate(id)]).filter(([,v])=>v));
 }
 async function fsFetchCombatFF(ids,guard=()=>true){
  if(guard()!==true||fsFFBusy||Date.now()<fsFFNext||!fsCombatAllowed()||!fsCombatPref('ff')||document.hidden||!validApiKey(fsFFKey()))return;
  const scope=fsFFRequestScope(fsFFKey()),cooldown=fsFFReadCooldown(scope);if(cooldown){fsFFNext=cooldown;return;}
  fsFFRegistrationAt=Math.max(fsFFRegistrationAt,fsFFRegisteredAt(scope));fsFFDeviceLoad();
  const now=Date.now(),needed=[...new Set(ids)].filter(id=>{if(!fsCombatTarget(id))return false;const x=fsFFCache.get(id);return fsFFNeedsRefresh(id,x,now);}).slice(0,205);if(!needed.length)return;
  const owner=identity.id,epoch=fsCombatEpoch,key=fsFFKey(),live=()=>guard()===true&&fsCombatAllowed()&&identity.id===owner&&fsCombatEpoch===epoch&&fsCombatPref('ff')&&fsFFKey()===key;
  fsFFBusy=true;fsFFNext=now+60000;
  try{
   if(!fsFFRegistrationAt||now-fsFFRegistrationAt>3600000){const registration=await fsFFRequest('check-key?key='+encodeURIComponent(key));if(!live())return;if(registration?.registered!==true&&registration?.is_registered!==true){fsFFError='Register your own API key with FFScouter first.';fsFFRememberRegistration(scope,0);fsFFNext=Date.now()+300000;return;}fsFFRegistrationAt=Date.now();fsFFRememberRegistration(scope,fsFFRegistrationAt);}
   await fsFFReadEstimates(key,needed,guard);if(!live())return;
   if(Date.now()>=fsFFNext-60000)fsFFError='';
  }catch(e){if(live()){fsFFError=fsFFSafeError(e);fsFFNext=Date.now()+Math.max(300,e.retryAfter||0)*1000;}}
  finally{fsFFBusy=false;if(fsCombatAllowed()&&fsCombatPref('ff'))fsSyncCombat(false);}
 }
