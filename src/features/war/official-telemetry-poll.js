 async function fsPollOfficialWar(){
  const key=fsResetLiveContext();if(!key||document.hidden||barHost.hidden&&!fsCombatPref('native'))return;
  const w=verified.war,now=Date.now(),requests=[],visible=fsCombatPref('native')&&/^\/factions\.php$/i.test(location.pathname)&&/^#\/war(?:\/|$)/i.test(location.hash||'');
  const entered=visible&&!fsLiveVisible;fsLiveVisible=visible;
  // Start one combined request for the lanes actually due in this poll.
  // A missing lane falls back independently; a valid combined response never
  // triggers a redundant legacy CoreStaxx request.
  let sharedRosters=null,sharedFeed=null,sharedTelemetryFollowup=null;
  const readRoster=async id=>{
   const feed=await sharedFeed;
   let snapshot=fsLiveFeedSection(feed,'roster',w);
   if(feed&&feed.version!==1){sharedRosters??=fsReadCoreLiveRosters(key,session?.token);snapshot=await sharedRosters;}
   if(fsLiveContext()!==key)throw Error('War context changed');
   const kind=id===faction?'friendly':'roster',item=fsLiveReads[kind];
   const body=fsCoreLiveRosterSide(snapshot,w.warId,w.opponentId,faction,id,Date.now());
   if(!body&&fsRetainPendingLive(snapshot,item,kind,w,Date.now()))return null;
   item.shared=!!body;
   return body||fsReadWarRoster(id,()=>fsLiveContext()===key,true);
  };
  const lanes=[
   ['roster',visible?15000:fsWarRosterInterval('war',visible),w.opponentId,'members',fsParseOfficialRoster],
   ...(fsCombatPref('native')?[['friendly',visible?15000:120000,faction,'members',fsParseOfficialRoster]]:[]),
   ['score',60000,faction,'rankedwars?limit=5',b=>fsParseOfficialScore(b,w.warId,faction,w.opponentId)],
   ['chain',30000,faction,'chain',fsParseOfficialChain]].map(([kind,interval,...rest])=>[kind,fsLiveLaneInterval(kind,fsLiveReads[kind],visible,now,interval),...rest]).filter(([kind,interval,id,route])=>{
   const item=fsLiveReads[kind],roster=route==='members';
   return !fsLiveInFlight.has(kind)&&now>=(item.retryAt||0)&&((entered&&roster)||item.pendingDue>0&&now>=item.pendingDue||now-item.at>=interval);
  });
  const sections=[...new Set(lanes.map(([kind])=>kind==='friendly'?'roster':kind))];
  if(!sections.length)return;
  const attackChainTicket=sections.includes('chain')&&typeof fsAttackCaptureNativeEvidence==='function'?fsAttackCaptureNativeEvidence():null;
  const attackRosterTickets=new Map(lanes.filter(([, , ,route])=>route==='members').map(([kind])=>[kind,typeof fsAttackCaptureNativeEvidence==='function'?fsAttackCaptureNativeEvidence():null]));
  sharedFeed=fsReadUnifiedLiveFeed(key,session?.token,sections,visible&&sections.length>1);
  for(const [kind,interval,id,route,parse] of lanes){
   const item=fsLiveReads[kind],roster=route==='members';
   const attackRosterTicket=attackRosterTickets.get(kind)||null;
   item.at=now;item.pendingDue=0;const ticket={};fsLiveInFlight.set(kind,ticket);
   requests.push((async()=>{try{
    let body;
    if(roster)body=await readRoster(id);
    else{
     const feed=await sharedFeed;
     if(fsLiveContext()!==key)throw Error('War context changed');
     let snapshot=fsLiveFeedSection(feed,kind,w);
     const pending=fsPendingTelemetryKinds(feed,sections,w,fsLiveReads,Date.now());
     if(visible&&pending.includes(kind)){
      sharedTelemetryFollowup??=fsReadUnifiedLiveFeed(key,session?.token,pending);
      const followup=await sharedTelemetryFollowup;
      if(fsLiveContext()!==key)throw Error('War context changed');
      snapshot=fsLiveFeedSection(followup,kind,w)||snapshot;
     }
     body=fsCoreLiveTelemetryBody(snapshot,kind,w.warId,w.opponentId,Date.now());
     if(body)item.shared=true;
     else if(!fsRetainPendingLive(snapshot,item,kind,w,Date.now())){
      item.shared=false;
      body=feed&&feed.version!==1?await fsReadCoreLiveTelemetry(kind,w,id,route,key):await fsOfficialFactionRead(id,route);
     }
    }
    if(fsLiveContext()!==key)return;
    if(!body){
     const snapshot=fsLiveFeedSection(await sharedFeed,kind==='friendly'?'roster':kind,w);
     if(fsLiveContext()===key&&snapshot?.status==='refreshing')item.pendingDue=Date.now()+3000;
     return;
    }
    if(kind==='score'&&typeof fsObserveRankedWin==='function')fsObserveRankedWin(body,w,Date.now());
    const parsed=parse(body);if(!parsed){if(roster)item.at=Date.now()-interval+3000;return;}
    item.value=parsed;item.observedAt=fsLiveObservedAt(body,Date.now());item.retryAt=0;
    if(kind==='chain'&&attackChainTicket)fsAttackRecordOfficialChain(attackChainTicket,body,parsed,Date.now());
    if(roster){for(const p of parsed.values())p.observedAt=item.observedAt;fsWarDisplayObserve(kind,parsed,item.observedAt,Date.now(),true);
     const stamp=body.timestamp,at=Number.isSafeInteger(stamp)&&stamp>0?(stamp<1e12?stamp*1000:stamp):null;
     if(attackRosterTicket&&Number.isSafeInteger(at)&&at<=Date.now()&&id===(kind==='friendly'?faction:w.opponentId))fsAttackRecordNativeEvidence(kind,attackRosterTicket,{at,source:item.shared?'core-war-roster':'official-war-roster',factionId:id,rows:parsed});
    }
    if(kind==='score')fsNavHydrated.score=false;if(kind==='chain')fsNavHydrated.chain=false;
   }catch(e){if(fsLiveContext()===key&&roster){const delay=Number(e?.retryDelayMs);item.retryAt=Date.now()+(Number.isFinite(delay)&&delay>0?Math.max(3000,delay):3000);item.at=Date.now()-interval;}}
   finally{if(fsLiveInFlight.get(kind)===ticket)fsLiveInFlight.delete(kind);if(fsLiveContext()===key){fsPaintLiveWarStrip(Date.now());fsSyncNativeCombat();}}})());
  }
  await Promise.all(requests);
 }
