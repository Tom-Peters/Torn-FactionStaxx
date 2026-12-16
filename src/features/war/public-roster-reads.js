 // Only the war-list public status projection is shared; no keys, tokens, private
 // faction selections or raw API responses are written to browser storage.
 function fsTornRosterProjection(body,now){
  const at=fsLiveObservedAt(body,now),rows=fsParseOfficialRoster(body);
  if(!rows||!Number.isFinite(at)||at<=0||at>now)return null;
  const members=[...rows].slice(0,250).map(([id,p])=>({id,status:{state:p.rawState,until:p.until?p.until/1000:0,description:p.description.slice(0,200),details:p.details.slice(0,200)},last_action:{timestamp:p.lastAt&&p.lastAt<=now?p.lastAt/1000:0,status:p.lastStatus.slice(0,40)},location:p.location.slice(0,100),travel:{destination:p.destination.slice(0,100)}}));
  return {timestamp:at,members};
 }
 function fsTornSharedRoster(raw,scope,now){
  try{
   if(typeof raw!=='string'||raw.length>200000)return null;
   const saved=JSON.parse(raw),body=saved?.body,at=body?.timestamp;
   if(saved?.v!==1||saved.scope!==scope||!Number.isFinite(at)||at<=0||at>now||now-at>=10000||!Array.isArray(body.members)||!body.members.length||body.members.length>250)return null;
   return fsTornRosterProjection(body,now);
  }catch{return null}
 }
 async function fsReadWarRoster(id,live,fresh=false){
   if(fresh){if(!live())throw Error('War context changed');return fsReadTornUrl('https://api.torn.com/v2/faction/'+id+'/members',PDA_KEY,true);}
  const w=verified?.war,owner=identity?.id,key=PDA_KEY;
  const fallback=()=>{if(!live())throw Error('War context changed');return fsOfficialFactionRead(id,'members');};
  if(!live()||!validId(owner)||!validId(w?.warId)||!validId(id)||id!==faction&&id!==w.opponentId||!validApiKey(key)||typeof GM_getValue!=='function'||typeof GM_setValue!=='function')return fallback();
  const locks=fsTornBrowserLocks();
  if(!locks)return fallback();
  let scope;try{
   const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode([owner,faction,w.warId,w.opponentId,id,key].join(':')));
   scope=Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('');
  }catch{return fallback();}
  const slot='factionstaxx-war-roster-v1:'+(id===faction?'friendly':'opponent');
  return fsTornBrowserLock(locks,slot,async()=>{
   if(!live()||PDA_KEY!==key)throw Error('War context changed');
   let hit=null;try{hit=fsTornSharedRoster(GM_getValue(slot,''),scope,Date.now());}catch{}
   if(hit){fsApiMetric('Torn','cached');return hit;}
   const body=await fallback();
   if(live()&&PDA_KEY===key){try{const projected=fsTornRosterProjection(body,Date.now());if(projected){const encoded=JSON.stringify({v:1,scope,body:projected});if(encoded.length<=200000)GM_setValue(slot,encoded);}}catch{}}
   return body;
  });
 }
 function fsWarRosterInterval(mode,visible){return mode==='war'?(visible?30000:120000):mode==='stacking'?60000:120000;}
