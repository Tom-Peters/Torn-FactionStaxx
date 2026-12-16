 const fsFFDeviceRefreshMs=86400000,fsFFDeviceRetentionMs=7*86400000,fsFFDeviceLimit=1500,fsFFEmptyRetryMs=1800000;
 let fsFFDeviceScope='',fsFFDeviceReadAt=0;
 // Keep only estimates and timestamps on this device. Never persist the FFScouter API key.
 function fsFFDeviceSlot(owner,key){
  if(!Number.isSafeInteger(Number(owner))||Number(owner)<=0||!validApiKey(key))return '';
  let a=2166136261,b=2654435769;
  for(let i=0;i<key.length;i++){const code=key.charCodeAt(i);a=Math.imul(a^code,16777619)>>>0;b=Math.imul(b^(code+i),2246822519)>>>0;}
  return 'factionstaxx-ffs-device-v1:'+owner+':'+a.toString(16).padStart(8,'0')+b.toString(16).padStart(8,'0');
 }
 function fsFFDeviceValid(id,data,now){
  return fsCombatTarget(Number(id))&&data&&typeof data==='object'&&Number.isFinite(data.at)&&data.at>0&&data.at<=now&&now-data.at<=fsFFDeviceRetentionMs;
 }
 function fsFFCheckedAt(data,now){const at=data?.checkedAt;return Number.isFinite(at)&&at>=data.at&&at<=now?at:0;}
 function fsFFNeedsRefresh(id,data,now){
  if(!fsFFDeviceValid(id,data,now))return true;
  if(data.ff==null&&data.total==null)return now-data.at>=fsFFDeviceRefreshMs;
  if(now-data.at<fsFFDeviceRefreshMs)return false;
  const checkedAt=fsFFCheckedAt(data,now);return !checkedAt||now-checkedAt>=fsFFEmptyRetryMs;
 }
 function fsFFMergeEstimate(id,previous,data,now){
  if(data.ff!=null||data.total!=null||!fsFFDeviceValid(id,previous,now)||previous.ff==null&&previous.total==null)return data;
  return {...previous,checkedAt:now};
 }
 function fsFFDeviceLoad(force=false){
  const scope=fsFFDeviceSlot(identity?.id,fsFFKey()),now=Date.now();
  if(scope!==fsFFDeviceScope){fsFFDeviceScope=scope;fsFFDeviceReadAt=0;fsFFCache.clear();}
  if(!scope||!force&&fsFFDeviceReadAt&&now>=fsFFDeviceReadAt&&now-fsFFDeviceReadAt<15000)return;
  fsFFDeviceReadAt=now;
  let raw='';
  try{if(typeof GM_getValue==='function'){const value=GM_getValue(scope,'');if(typeof value==='string')raw=value;}}catch{}
  if(!raw)try{raw=localStorage.getItem(scope)||'';}catch{}
  fsFFMergeDeviceSnapshot(fsFFCache,raw,now);
 }
 function fsFFMergeDeviceSnapshot(cache,raw,now){
  let saved;try{if(typeof raw!=='string'||raw.length>500000)return; saved=JSON.parse(raw);}catch{return;}
  if(saved?.v!==1||!Array.isArray(saved.rows))return;
  for(const row of saved.rows.slice(0,fsFFDeviceLimit)){
   if(!Array.isArray(row)||row.length<4)continue;
   const [id,ff,total,at,updatedAt,source,checkedAt]=row;
   if(!fsFFDeviceValid(id,{at},now))continue;
   const incoming={ff:Number.isFinite(ff)&&ff>=1?ff:null,total:Number.isFinite(total)&&total>0?total:null,at,updatedAt:Number.isFinite(updatedAt)&&updatedAt>0&&updatedAt<=now?updatedAt:null,source:typeof source==='string'?source.slice(0,35):'public estimate',checkedAt:fsFFCheckedAt({at,checkedAt},now)};
   const previous=cache.get(Number(id));
   if(!fsFFDeviceValid(id,previous,now)){cache.set(Number(id),incoming);continue;}
   const known=v=>v.ff!=null||v.total!=null;
   let chosen=incoming.at>previous.at||incoming.at===previous.at&&known(incoming)&&!known(previous)?incoming:previous;
   const other=chosen===incoming?previous:incoming;
   if(!known(chosen)&&known(other)){const empty=chosen;chosen={...other,checkedAt:Math.max(fsFFCheckedAt(other,now),empty.at,fsFFCheckedAt(empty,now))};}
   else if(chosen.at===other.at&&known(chosen)===known(other))chosen={...chosen,checkedAt:Math.max(fsFFCheckedAt(chosen,now),fsFFCheckedAt(other,now))};
   cache.set(Number(id),chosen);
  }
  fsFFTrimDeviceCache(cache,now);
 }
 function fsFFTrimDeviceCache(cache,now){
  for(const [id,data] of cache)if(!fsFFDeviceValid(id,data,now))cache.delete(id);
  if(cache.size>fsFFDeviceLimit){const ordered=[...cache].sort((a,b)=>b[1].at-a[1].at);for(const [id] of ordered.slice(fsFFDeviceLimit))cache.delete(id);}
 }
 function fsFFDeviceSave(){
  const scope=fsFFDeviceSlot(identity?.id,fsFFKey());
  if(!scope||scope!==fsFFDeviceScope)return;
  fsFFDeviceLoad(true);
  const now=Date.now(),rows=[];
  for(const [id,data] of fsFFCache)if(fsFFDeviceValid(id,data,now))rows.push([id,data.ff,data.total,data.at,data.updatedAt,data.source,fsFFCheckedAt(data,now)]);
  rows.sort((a,b)=>b[3]-a[3]);
  const value=JSON.stringify({v:1,rows:rows.slice(0,fsFFDeviceLimit)});
  try{if(typeof GM_setValue==='function'){GM_setValue(scope,value);return;}}catch{}
  try{localStorage.setItem(scope,value);}catch{}
 }
 function fsFFEstimate(id,now=Date.now()){
  fsFFDeviceLoad();
  const data=fsFFCache.get(id);return fsFFDeviceValid(id,data,now)&&now-data.at<fsFFDeviceRetentionMs?data:null;
 }
