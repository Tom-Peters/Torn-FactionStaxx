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
  drawIdentity();await connect();if(!recent||!verified)void recognize();return;
 }
 // If the key has changed, don't use the old session. Full recognition
 // remains the fallback when there is no resume record.
 fsClearNavSnapshot();
 if(resume&&identityKeyProof!==resume.proof){writeSession(sessionCache,null);writeSession(resumeCache,null)}
 await recognize();
}
