 // Only use native countdowns with exact seconds and an identified player.
 const fsHospitalNativeCache=new Map(),fsHospitalDeadlineMemory=new Map();let fsHospitalDeadlineScope='';
 function fsNativeHospitalSeconds(text){
  const m=String(text||'').match(/\bin hospital for\s+(?:(\d+)\s*days?\s*)?(?:(\d+)\s*hours?\s*)?(?:(\d+)\s*minutes?\s*)?(\d+)\s*seconds?\b/i);
  if(!m)return null;
  const seconds=Number(m[1]||0)*86400+Number(m[2]||0)*3600+Number(m[3]||0)*60+Number(m[4]);
  return Number.isSafeInteger(seconds)&&seconds>=0&&seconds<=30*86400?seconds:null;
 }
 function fsNativeHospitalSources(rows){
  const rowId=row=>Number(row.getAttribute('data-player_id'))||fsCombatPlayerId(row.querySelector('a[href*="profiles.php" i]'));
  const result=new Map(),wanted=new Set(rows.map(rowId).filter(Boolean));
  if(!wanted.size)return result;
  const read=(id,node,text)=>{const seconds=fsNativeHospitalSeconds(text);if(seconds!==null&&wanted.has(id))result.set(id,{node,seconds});};
  for(const row of rows){
   const id=rowId(row),status=row.querySelector('div.status');if(!status)continue;
   for(const node of [status,...status.querySelectorAll('[title],[aria-label],[data-tooltip]')]){
    for(const value of [node.textContent,node.getAttribute('title'),node.getAttribute('aria-label'),node.getAttribute('data-tooltip')])read(id,node,value);
   }
  }
  // Match the Torn mini-profile by its own profile link, never by name alone.
  for(const a of document.querySelectorAll('a[href*="profiles.php" i]')){
   const id=fsCombatPlayerId(a);if(!wanted.has(id)||!a.getClientRects().length||a.closest('#factionstaxx-root,#factionstaxx-status-host,.fsnw-intel,.fs-page-bse'))continue;
   for(let node=a.parentElement,i=0;node&&i<7&&node!==document.body;node=node.parentElement,i++){
    if(node.matches('ul.members-list,.faction-war')||node.textContent.length>1800)break;
    if(!node.getClientRects().length)continue;
    const seconds=fsNativeHospitalSeconds(node.textContent);if(seconds===null)continue;
    const ids=new Set([...node.querySelectorAll('a[href*="profiles.php" i]')].filter(link=>!link.closest('.fsnw-intel,.fs-page-bse')).map(fsCombatPlayerId).filter(Boolean));
    if(ids.size===1&&ids.has(id))read(id,node,node.textContent);
    break;
   }
  }
  return result;
 }
 function fsNativeHospitalDeadline(previous,sample,apiUntil,now){
  if(sample&&(!previous||previous.node!==sample.node||previous.seconds!==sample.seconds)){
   return {node:sample.node,seconds:sample.seconds,until:now+sample.seconds*1000,apiUntil};
  }
  if(previous&&Number.isFinite(apiUntil)&&Number.isFinite(previous.apiUntil)&&Math.abs(apiUntil-previous.apiUntil)>5000&&!sample)return null;
  return previous||null;
 }
 function fsNativeHospitalRadar(id,status,p,sample,now){
  const scope=fsLiveContext();if(scope!==fsHospitalDeadlineScope){fsHospitalDeadlineScope=scope;fsHospitalDeadlineMemory.clear();}
  if(status!=='hospital'){fsHospitalNativeCache.delete(id);if(status!=='unknown')fsHospitalDeadlineMemory.delete(id);return null;}
  const prev=fsHospitalNativeCache.get(id),apiUntil=p?.status==='hospital'?p.until:null;
  const observed=fsNativeHospitalDeadline(prev,sample,apiUntil,now);
  if(observed)fsHospitalNativeCache.set(id,observed);else fsHospitalNativeCache.delete(id);
  // Keep an absolute deadline only within the same active war and while
  // the current row still says Hospital. It is display evidence, not release confirmation.
  if(scope&&Number.isFinite(apiUntil)&&apiUntil>0){
   const prior=fsHospitalDeadlineMemory.get(id),at=p?.observedAt;
   if(Number.isFinite(at)&&at<=now&&(!prior||at>=prior.at))fsHospitalDeadlineMemory.set(id,{until:apiUntil,at});
  }
  const saved=scope?fsHospitalDeadlineMemory.get(id):null;
  const held=!observed&&!Number.isFinite(apiUntil)&&saved&&saved.until>now?saved:null;
  const until=observed?.until??apiUntil??held?.until;
  const radar=fsHospitalRadar({status:'hospital',until},now);
  return {...radar,until,source:observed?'native':held?'last-api':'api'};
 }
 function fsAvailabilityCompare(a,b,original){
  const rank={ready:0,hospital:1,away:2,unavailable:3,unknown:4};
  const ar=rank[a.status]??4,br=rank[b.status]??4;
  const at=Number.isFinite(a.hospital?.seconds)?Math.max(0,a.hospital.seconds):Infinity,bt=Number.isFinite(b.hospital?.seconds)?Math.max(0,b.hospital.seconds):Infinity;
  return ar-br||(ar===1&&at!==bt?(at<bt?-1:1):0)||original;
 }
 function fsHospitalShort(seconds){const h=Math.floor(seconds/3600),m=Math.floor(seconds%3600/60);return seconds<=0?'H due':seconds<=300?'H '+m+':'+String(seconds%60).padStart(2,'0'):h?'H '+h+'h '+String(m).padStart(2,'0')+'m':m?'H '+m+'m':'H '+seconds+'s';}
 function fsHospitalRadar(row,now){
  if(!row||row.status!=='hospital'||!Number.isFinite(row.until))return {text:'H time unknown',tier:'unknown',seconds:null};
  const seconds=Math.ceil((row.until-now)/1000);return {text:fsHospitalShort(seconds),tier:seconds<=0?'due':seconds<=300?'soon':seconds<=900?'warning':'normal',seconds};
 }
