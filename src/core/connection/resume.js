// One short-lived PDA account check. This cannot restore access, permissions,
// a display name or a session. Only a new server exchange can supply those.
const fsPdaCheckSlot='factionstaxx-pda-check-v1';
function fsForgetPdaCheck(id){
 try{
  if(JSON.parse(localStorage.getItem(fsPdaCheckSlot))?.id===id)localStorage.removeItem(fsPdaCheckSlot);
 }catch{}
}
function fsExpirePdaCheck(raw,at){
 // Expiry is enforced on every read even if PDA suspends the timer.
 setTimeout(()=>{
  try{if(localStorage.getItem(fsPdaCheckSlot)===raw)localStorage.removeItem(fsPdaCheckSlot);}catch{}
 },Math.max(0,at+300000-Date.now()));
}
function fsPdaCheckFresh(id,at){
 const now=Date.now();
 return validId(id)&&Number.isSafeInteger(at)&&at<=now&&now-at<300000&&consentFor(id);
}
async function fsPdaCheckTag(id,at){
 const encode=value=>new TextEncoder().encode(value);
 const key=await window.crypto.subtle.importKey('raw',encode(PDA_KEY),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 const bytes=await window.crypto.subtle.sign('HMAC',key,encode(JSON.stringify([fsPdaCheckSlot,SESSION_POLICY,faction,id,at])));
 return Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('');
}
async function fsRememberPdaCheck(id,at){
 try{
  if(!hasPdaKey||!identityKeyProof||!fsPdaCheckFresh(id,at))return;
  const epoch=connectionEpoch,tag=await fsPdaCheckTag(id,at);
  if(epoch===connectionEpoch&&identity?.member&&identity.id===id&&identityCheckedAt===at&&
     verified?.id===id&&session?.id===id&&session.expires>Date.now()&&fsPdaCheckFresh(id,at)){
   const raw=JSON.stringify({id,at,tag});
   localStorage.setItem(fsPdaCheckSlot,raw);
   fsExpirePdaCheck(raw,at);
  }
 }catch{}
}
async function fsTryPdaCheck(){
 try{
  if(!hasPdaKey||!validApiKey(PDA_KEY)||!window.crypto?.subtle||document.hidden)return false;
  const raw=localStorage.getItem(fsPdaCheckSlot);
  if(!raw)return false;
  const {id,at,tag}=JSON.parse(raw),epoch=connectionEpoch;
  if(!fsPdaCheckFresh(id,at)){fsForgetPdaCheck(id);return false;}
  if(!/^[a-f0-9]{64}$/.test(tag)||tag!==await fsPdaCheckTag(id,at))return false;
  const proof=await keyProof();
  if(!proof||document.hidden||epoch!==connectionEpoch||identity||session||verified||connecting||recognizing||
     localStorage.getItem(fsPdaCheckSlot)!==raw||!fsPdaCheckFresh(id,at)||gymWithdrawalPending(id)||
     identityRetryAt>Date.now()||fsTornCooldownUntil()||staxxTornUntil()||fsSessionWaitUntil())return false;
  fsExpirePdaCheck(raw,at);
  identityKeyProof=proof;
  const ok=await connect(false,{recognition:{id,at}});
  if(!ok&&!verified&&!identity){
   fsForgetPdaCheck(id);
   identityRetryAt=Math.max(identityRetryAt,fsSessionWaitUntil(),fsTornCooldownUntil(),Date.now()+60000);
   fsIdentityRetryReason={until:identityRetryAt,label:'Faction server'};
   fsPaintIdentityCooldown();
  }
  return true;
 }catch{return false}
}
async function resumeOrRecognize(){
 const saved=readSession(identityCache),old=readSession(sessionCache),resume=readSession(resumeCache),now=Date.now();
 const recent=saved&&validId(saved.id)&&saved.member&&Number.isFinite(saved.at)&&now>=saved.at&&now-saved.at<300000;
 const canResume=saved&&validId(saved.id)&&saved.member&&old?.id===saved.id&&old.expires>now&&/^[a-f0-9]{64}$/.test(old.token||'')&&resume?.id===saved.id&&Number.isFinite(resume.at)&&now>=resume.at&&Number.isFinite(saved.at)&&saved.at<=now&&consentFor(saved.id);
 if(resume){
  identityKeyProof=await keyProof();
  if(identityKeyProof&&identityKeyProof===resume.proof&&Number.isFinite(resume.lastSync)&&resume.lastSync<=now)lastSessionAttempt=resume.lastSync;
 }
 if(canResume&&identityKeyProof&&identityKeyProof===resume.proof){
  identity=saved;identityCheckedAt=saved.at;
  fsNavRecord=fsReadNavSnapshot(saved.id,old,resume,now);
  if(resume.bar&&barEnabled()){barResuming=true;barHost.hidden=false;fsStatusResumeLock(true);fsApplyStatusLayout(resume,old,now);paintStatusBar();mountStatusBar();}
  // Restore server-authorised access before a fresh Torn API check, so a
  // rate-limited Torn response cannot strand an otherwise valid session.
  drawIdentity();
  const confirmed=await connect();
  // A stale identity still needs Torn verification. Do not immediately repeat
  // a successful access exchange for the exact same account and session.
  if(!recent||!verified)void recognize(false,confirmed===true&&verified&&session?{
   id:saved.id,session,verified,epoch:connectionEpoch,at:Date.now()
  }:null);
  return;
 }
 // If the key has changed, don't use the old session. Full recognition
 // remains the fallback when there is no resume record.
 fsClearNavSnapshot();
 if(resume&&identityKeyProof!==resume.proof){writeSession(sessionCache,null);writeSession(resumeCache,null)}
 if(!old&&!resume&&!saved&&typeof fsTryPdaCheck==='function'&&await fsTryPdaCheck())return;
 await recognize();
}
