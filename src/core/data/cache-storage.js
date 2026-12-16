// Native-first, bounded cache storage. No credentials or access decisions.
function fsCreateCacheStorage(native,gm,legacy,delay=150){
 const limits={'factionstaxx-war-display-local-v1':500000,'factionstaxx-dashboard-cache-v1':100000},keys=Object.keys(limits),ram=new Map(),dirty=new Map(),touched=new Set();
 let mode='RAM',error='',timer=null,started=false,ready=Promise.resolve(),chain=Promise.resolve(),hits=0,misses=0,writes=0,retryCount=0;
 const parse=(key,v)=>{try{if(typeof v==='string')v=JSON.parse(v);return v&&typeof v==='object'&&JSON.stringify(v).length<=limits[key]?v:null;}catch{return null;}};
 const readLegacy=k=>{try{return parse(k,legacy.getItem(k));}catch{return null;}};
 const removeLegacy=k=>{try{legacy.removeItem(k);}catch{}};
 const getGM=k=>{try{return parse(k,gm?.get(k,null));}catch{return null;}};
 const persist=async batch=>{
  if(!batch.size)return;
  try{
   if(mode==='PDA native'){
    const values=Object.fromEntries(batch);await native.setMany(values);
   }else if(mode==='Userscript storage'){
    for(const [k,v] of batch)await gm.set(k,v);
   }else if(mode==='Browser storage'){
    for(const [k,v] of batch){if(v)legacy.setItem(k,JSON.stringify(v));else legacy.removeItem(k);}
   }else return;
   writes+=batch.size;error='';
   if(mode!=='Browser storage')for(const k of batch.keys())removeLegacy(k);
   // Retire desktop legacy copies only after native persistence succeeds.
   if(mode==='PDA native'&&gm)for(const k of batch.keys())try{await gm.set(k,null);}catch{}
   retryCount=0;
  }catch(e){
   const quota=e?.code==='QuotaExceeded'||e?.name==='QuotaExceededError';
   error=quota?'Storage quota exceeded':'Persistent write unavailable';
   // Never resurrect an older snapshot or overwrite a newer queued clear.
   for(const [k,v] of batch)if(!dirty.has(k))dirty.set(k,v);
   if(!quota&&retryCount<3){retryCount++;schedule(Math.max(1000,delay)*2**(retryCount-1));}
  }
 };
 function flush(){
  clearTimeout(timer);timer=null;
  // Capture at execution time, not enqueue time, so a failed older batch
  // cannot overwrite a newer update while another flush is waiting.
  chain=chain.then(()=>ready).then(()=>{
   clearTimeout(timer);timer=null;
   const batch=new Map(dirty);dirty.clear();
   return persist(batch);
  });return chain;
 }
 function schedule(wait=delay){if(timer===null)timer=setTimeout(()=>void flush(),wait);}
 function set(k,v){if(!Object.hasOwn(limits,k))return;const safe=parse(k,v);touched.add(k);if(safe)ram.set(k,safe);else{ram.delete(k);removeLegacy(k);}dirty.set(k,safe);schedule();}
 function init(){
  if(started)return ready;started=true;
  // Read legacy synchronously, then hydrate native only once before rendering.
  for(const k of keys){const v=readLegacy(k);if(v&&!touched.has(k))ram.set(k,v);}
  ready=(async()=>{
   let saved=null;
   if(native&&typeof native.getMany==='function'&&typeof native.setMany==='function'){
    let deadline;try{saved=await Promise.race([native.getMany(keys),new Promise((_,reject)=>{deadline=setTimeout(()=>reject(Error('Bridge timeout')),1200);})]);if(!saved||typeof saved!=='object')throw Error('Invalid storage response');mode='PDA native';}
    catch{error='Native storage unavailable';}finally{clearTimeout(deadline);}
   }
   if(mode!=='PDA native')mode=gm?'Userscript storage':legacy?'Browser storage':'RAM';
   for(const k of keys){
    if(touched.has(k))continue;
    const raw=mode==='PDA native'?saved[k]:mode==='Userscript storage'?getGM(k):null;
    const existing=parse(k,raw),fallback=mode==='PDA native'?getGM(k)||readLegacy(k):readLegacy(k);
    if(existing){ram.set(k,existing);if(mode!=='Browser storage')removeLegacy(k);}
    else if(fallback){ram.set(k,fallback);dirty.set(k,fallback);schedule();}
    else ram.delete(k);
   }
  })();return ready;
 }
 function get(k){const v=ram.get(k)||null;if(v)hits++;else misses++;return v;}
 async function info(){await ready;let usage=null;if(mode==='PDA native'&&typeof native.usage==='function')try{usage=await native.usage();}catch{}return {mode,error,hits,misses,writes,pending:dirty.size,entries:ram.size,bytes:keys.reduce((sum,k)=>sum+(ram.has(k)?new TextEncoder().encode(JSON.stringify(ram.get(k))).length:0),0),usage};}
 return {init,get,set,flush,info};
}
const fsCacheStorage=fsCreateCacheStorage(typeof PDA_storage!=='undefined'?PDA_storage:null,typeof GM_getValue==='function'&&typeof GM_setValue==='function'?{get:GM_getValue,set:GM_setValue}:null,(()=>{try{return localStorage}catch{return null}})());
