 // Active war reads are independent: a slow score/chain or opposing roster
 // cannot block the other roster. No saved activity snapshot is restored.
 // The backend returns only both verified public rosters and their original
 // observation times. Never let a new response timestamp revive old activity.
 function fsCoreLiveRosterSide(snapshot,war,opponent,own,id,now){
  if(snapshot?.status!=='fresh'||snapshot.warId!==war||snapshot.opponentId!==opponent||id!==own&&id!==opponent)return null;
  const body=id===own?snapshot.friendly:snapshot.enemy,at=body?.timestamp;
  if(!Number.isSafeInteger(at)||at<=0||at>now||now-at>=15000||!Array.isArray(body?.members)||!body.members.length||body.members.length>100)return null;
  return body;
 }
 async function fsReadCoreLiveRosters(key,auth){
  if(!auth||fsLiveContext()!==key)return null;
  let timer;
  try{
   // A slow or unavailable shared Worker must not delay the direct fallback indefinitely.
   return await Promise.race([v3('war-native-roster?view=live','GET',auth),new Promise(resolve=>{timer=setTimeout(()=>resolve(null),2500)})]);
  }catch{return null;}finally{clearTimeout(timer);}
 }
 function fsCoreLiveTelemetryBody(snapshot,kind,war,opponent,now){
  if(snapshot?.status!=='fresh'||snapshot.kind!==kind||snapshot.warId!==war||snapshot.opponentId!==opponent)return null;
  const body=snapshot.body,at=body?.timestamp,max=kind==='chain'?15000:kind==='score'?30000:0;
  if(!max||!Number.isSafeInteger(at)||at<=0||at>now||now-at>=max)return null;
  if(kind==='chain'?!fsParseOfficialChain(body):!fsParseOfficialScore(body,war,faction,opponent))return null;
  return body;
 }
 async function fsReadCoreLiveTelemetry(kind,w,id,route,key){
  let timer,snapshot=null;
  if(session?.token)try{
   snapshot=await Promise.race([v3('war-native-roster?view=live-telemetry&kind='+kind,'GET',session.token),new Promise(resolve=>{timer=setTimeout(()=>resolve(null),2500)})]);
  }catch{}finally{clearTimeout(timer);}
  if(fsLiveContext()!==key)throw Error('War context changed');
  return fsCoreLiveTelemetryBody(snapshot,kind,w.warId,w.opponentId,Date.now())||fsOfficialFactionRead(id,route);
 }
 function fsLiveFeedSection(feed,kind,w){
  return feed?.version===1&&feed.warId===w.warId&&feed.opponentId===w.opponentId&&feed.sections&&typeof feed.sections==='object'?feed.sections[kind]??null:null;
 }
 async function fsReadUnifiedLiveFeed(key,auth,kinds,preferRoster=false){
  if(!auth||fsLiveContext()!==key||!kinds.length)return null;
  let timer;
  try{return await Promise.race([v3('war-native-roster?view=live-feed&sections='+kinds.join(',')+(preferRoster&&kinds.includes('roster')?'&prefer=roster':''),'GET',auth),new Promise(resolve=>{timer=setTimeout(()=>resolve(null),2500)})]);}
  catch{return null;}finally{clearTimeout(timer);}
 }
 // A roster-first response may leave telemetry running on the shared Worker.
 function fsPendingTelemetryKinds(feed,kinds,w,reads,now){
  if(fsLiveFeedSection(feed,'roster',w)?.status!=='fresh')return [];
  return kinds.filter(kind=>{
   if(!['chain','score'].includes(kind))return false;
   const snapshot=fsLiveFeedSection(feed,kind,w);
   return snapshot?.status==='refreshing'&&snapshot.kind===kind&&snapshot.warId===w.warId&&snapshot.opponentId===w.opponentId&&!fsLiveObservationFresh(reads[kind],kind,now);
  });
 }
 // Use original observation ages, never the response envelope time.
 function fsLiveLaneAge(kind){return kind==='score'?30000:15000;}
 function fsLiveObservationFresh(item,kind,now){
  return !!item?.value&&Number.isSafeInteger(item.observedAt)&&item.observedAt>0&&item.observedAt<=now&&now-item.observedAt<fsLiveLaneAge(kind);
 }
 function fsRetainPendingLive(snapshot,item,kind,w,now){
  return snapshot?.warId===w.warId&&snapshot.opponentId===w.opponentId&&
   (kind==='roster'||kind==='friendly'||snapshot.kind===kind)&&
   ['refreshing','budget-limited'].includes(snapshot.status)&&fsLiveObservationFresh(item,kind,now);
 }
 function fsLiveLaneInterval(kind,item,visible,now,normal){
  if(!visible||!item?.shared||!item.value||!Number.isSafeInteger(item.observedAt)||item.observedAt<=0||item.observedAt>now||now-item.observedAt>normal+fsLiveLaneAge(kind))return normal;
  const v=item.value;
  if(kind==='chain'&&v.count>=10&&v.timeout>0&&v.timeout-(now-item.observedAt)/1000<=90)return 5000;
  if(kind==='score'&&Number.isFinite(v.target)&&v.target>0&&Number.isFinite(v.gap)&&Math.abs(v.gap)>=v.target*0.9)return 10000;
  if((kind==='roster'||kind==='friendly')&&v instanceof Map&&[...v.values()].some(p=>String(p.rawState||'').toLowerCase()==='hospital'&&Number.isSafeInteger(p.until)&&p.until>=item.observedAt&&p.until<=now+30000))return 10000;
  return normal;
 }
