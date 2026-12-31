 // Public roster reads are also needed in preparation and stacking. Keep
 // this cache separate from active-war score, chain, advice and combat data.
 let fsPrewarRosterScope='',fsPrewarRosterBusy=false;
 const fsPrewarRosterReads={roster:{at:0,value:null,observedAt:0},friendly:{at:0,value:null,observedAt:0}};
 function fsPrewarRosterContext(){
  const w=verified?.war;
  return fsCombatAllowed()&&['preparing','stacking'].includes(warMode(w))&&validApiKey(PDA_KEY)&&validId(w.warId)&&validId(w.opponentId)&&validId(faction)&&fsCombatPref('native')&&/^\/factions\.php$/i.test(location.pathname)&&/^#\/war(?:\/|$)/i.test(location.hash||'')&&!document.getElementById('wsnw-toolbar')?identity.id+':'+faction+':'+w.warId+':'+w.opponentId+':'+connectionEpoch:'';
 }
 async function fsPollPrewarRoster(){
  const key=fsPrewarRosterContext();
  if(key!==fsPrewarRosterScope){fsPrewarRosterScope=key;for(const item of Object.values(fsPrewarRosterReads)){item.at=0;item.value=null;item.observedAt=0;}}
  if(!key||fsPrewarRosterBusy||document.hidden)return;
  const now=Date.now(),requests=[];
  const interval=fsWarRosterInterval(warMode(verified.war),true);
  for(const [kind,id] of [['roster',verified.war.opponentId],['friendly',faction]]){
   const item=fsPrewarRosterReads[kind];if(now-item.at<interval)continue;
   item.at=now;requests.push([item,id]);
  }
  if(!requests.length)return;fsPrewarRosterBusy=true;
  try{await Promise.all(requests.map(async([item,id])=>{
   try{
    const body=await fsReadWarRoster(id,()=>fsPrewarRosterContext()===key&&fsPrewarRosterScope===key);
    if(fsPrewarRosterContext()!==key||fsPrewarRosterScope!==key)return;
    const parsed=fsParseOfficialRoster(body,item===fsPrewarRosterReads.roster);
    if(parsed){item.value=parsed;item.observedAt=fsLiveObservedAt(body,now);for(const p of parsed.values())p.observedAt=item.observedAt;fsWarDisplayObserve(item===fsPrewarRosterReads.roster?'roster':'friendly',parsed,item.observedAt);}
   }catch{/* Keep display history separate from fresh observations. */}
  }));}finally{
   fsPrewarRosterBusy=false;
   if(fsPrewarRosterContext()===key&&fsPrewarRosterScope===key&&!document.hidden)fsSyncNativeCombat();
  }
 }
 function fsPrewarRosterValue(kind,now,maxAge){
  const item=fsPrewarRosterReads[kind],key=fsPrewarRosterContext();
  return key&&key===fsPrewarRosterScope&&item.value&&now>=item.observedAt&&now-item.observedAt<=maxAge?item.value:null;
 }
 function fsLiveValue(kind,now,maxAge){const item=fsLiveReads[kind];return fsLiveContext()===fsLiveScope&&fsLiveScope&&item.value&&now>=item.observedAt&&now-item.observedAt<=maxAge?item.value:null;}
