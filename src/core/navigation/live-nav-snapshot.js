 // Session-local, display-only navigation snapshot. No keys, tokens, orders,
 // individual opponent identities or leadership-only data are stored here.
 const fsNavSlot='factionstaxx-live-nav-v1';
 let fsNavRecord=null,fsNavSerial='',fsNavHydrated={score:false,chain:false};
 function fsNavFresh(sample,now,maxAge){
  return sample&&Number.isFinite(sample.at)&&sample.at>0&&sample.at<=now&&now-sample.at<=maxAge&&sample.value!==null&&sample.value!==undefined?sample:null;
 }
 function fsNavMatches(r,id,old,resume,now){
  return !!(r?.v===1&&old?.id===id&&old.expires>now&&resume?.id===id&&resume.bar===true&&resume.activeWar===true&&Number.isFinite(resume.at)&&resume.at<=now&&now-resume.at<300000&&r.id===id&&r.expires===old.expires&&r.warId===resume.warId&&r.opponentId===resume.opponentId&&Number.isSafeInteger(r.warId)&&r.warId>0&&Number.isSafeInteger(r.opponentId)&&r.opponentId>0);
 }
 function fsReadNavSnapshot(id,old,resume,now){
  const r=readSession(fsNavSlot);return fsNavMatches(r,id,old,resume,now)?r:null;
 }
 function fsClearNavSnapshot(){fsNavRecord=null;fsNavSerial='';fsNavHydrated={score:false,chain:false};writeSession(fsNavSlot,null);fsNavMark.hidden=true;}
 function fsNavScore(sample,now){
  const x=fsNavFresh(sample,now,120000),v=x?.value;
  return v&&[v.ours,v.theirs].every(n=>Number.isFinite(n)&&n>=0)&&v.gap===v.ours-v.theirs?x:null;
 }
 function fsNavChain(sample,now){
  const x=fsNavFresh(sample,now,90000),v=x?.value;
  return v&&Number.isSafeInteger(v.count)&&v.count>=0&&Number.isSafeInteger(v.timeout)&&v.timeout>=0?x:null;
 }
 function fsNavEnergy(sample,now){
  const x=fsNavFresh(sample,now,180000),v=x?.value;
  return v&&[v.ours,v.theirs].some(n=>Number.isFinite(n)&&n>=0)&&[v.ours,v.theirs].every(n=>n===null||Number.isFinite(n)&&n>=0)?x:null;
 }
 function fsNavRadar(sample,now){
  const x=fsNavFresh(sample,now,90000),v=x?.value;
  if(!v||!Number.isSafeInteger(v.ready)||v.ready<0||!Number.isSafeInteger(v.unknown)||v.unknown<0||!Array.isArray(v.hosp)||v.hosp.length>1000||!v.hosp.every(n=>n===null||Number.isFinite(n)&&n>0))return null;
  const soon=v.hosp.filter(at=>at!==null&&at>now&&at-now<=300000).length;
  return 'Cached: '+v.ready+' ready | '+(v.hosp.includes(null)?(soon?'>='+soon:'?'):soon)+' H <=5m'+(v.unknown?' | '+v.unknown+' unknown':'');
 }
 function fsNavSample(old,value,at,now,maxAge){
  const next=fsNavFresh({at,value},now,maxAge),prior=fsNavFresh(old,now,maxAge);
  return next&&(!prior||next.at>=prior.at)?next:prior;
 }
 function fsNavWarChanged(a,b){return a?.warId!==b?.warId||a?.opponentId!==b?.opponentId||warMode(a)!==warMode(b);}
 function fsNavForVerified(){
  const r=fsNavRecord,w=verified?.war;
  return statusBarAllowed()&&verified.permissions.includes('war')&&warMode(w)==='war'&&r?.id===identity.id&&r.warId===w.warId&&r.opponentId===w.opponentId&&r.expires===session.expires?r:null;
 }
 function fsRestoreNavSnapshot(d){
  const now=Date.now(),w=d.war;
  if(!statusBarAllowed()||!d.permissions.includes('war')||warMode(w)!=='war'||!validId(w.warId)||!validId(w.opponentId)){fsClearNavSnapshot();return;}
  fsNavRecord=fsReadNavSnapshot(d.id,session,readSession(resumeCache),now);
  fsNavHydrated={score:false,chain:false};fsNavSerial='';
  if(!fsNavRecord){writeSession(fsNavSlot,null);return;}
  if(!d.permissions.includes('personal')&&fsNavRecord.drug){fsNavRecord.drug=null;writeSession(fsNavSlot,fsNavRecord);}
  // Only official public reads with their original timestamps enter live state.
  // Cached aggregate energy, enemy counts and personal cooldown stay display-only.
  fsResetLiveContext();
  for(const [kind,x] of [['score',fsNavScore(fsNavRecord.score,now)],['chain',fsNavChain(fsNavRecord.chain,now)]]){
   if(!x||x.value.source==='CoreStaxx')continue;
   const item=fsLiveReads[kind];
   if(item.value&&item.observedAt>=x.at)continue;
   item.value=x.value;item.observedAt=x.at;
   item.at=Number.isFinite(x.attempt)&&x.attempt>=x.at&&x.attempt<=now?x.attempt:Math.max(0,x.at);
   fsNavHydrated[kind]=true;
  }
 }
