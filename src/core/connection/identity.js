function identityFrom(basic,member){
 const p=basic?.profile||basic?.basic;
 if(!validId(p?.id)||typeof p.name!=='string'||!Object.hasOwn(member||{},'faction'))return null;
 const f=member.faction;
 if(f===null)return {id:p.id,name:p.name,member:false,position:''};
 const id=f?.id??f?.faction_id;
 if(!Number.isSafeInteger(id)||id<0)return null;
 return {id:p.id,name:p.name.slice(0,80),member:id===faction,position:typeof f.position==='string'?f.position.slice(0,80):''};
}
function drawIdentity(){
 if(typeof fsPaintPdaDevice==='function')fsPaintPdaDevice();
 settings.hidden=!!verified;
 refresh.hidden=!!verified&&(!verified.permissions.includes('war')||!verified.war?.warId);
 if(verified){token.value='';settings.open=false;}
 identityName.textContent=identity?'Welcome, '+identity.name:fsTornCooldownUntil()>Date.now()?'Account verification delayed':'Account not verified';
 updateConnectionStatus();updateReliabilityUI();
 connectButton.hidden=!identity?.member||!!verified||connecting;
 signOut.hidden=!identity?.member||!consentFor(identity.id);
 fsPaintIdentityCooldown();
 resourceSharing.hidden=!verified?.permissions?.includes('personal')||!verified?.permissions?.includes('stats_sync');resourceSharing.textContent=resourceConsentFor(identity?.id)?'Disable resource sharing':'Enable resource sharing';stackingEnergySharing.hidden=resourceSharing.hidden||!resourceConsentFor(identity?.id);stackingEnergySharing.textContent=stackingEnergyConsentFor(identity?.id)?'Disable 24h last seen energy':'Enable 24h last seen energy';stackingEnergySharing.dataset.sharing=stackingEnergyConsentFor(identity?.id)?'on':'off';stackingEnergyNotice.hidden=resourceSharing.hidden;stackingDrugNotice.hidden=resourceSharing.hidden;stackingDrugSharing.hidden=resourceSharing.hidden||!resourceConsentFor(identity?.id);stackingDrugSharing.textContent=stackingDrugConsentFor(identity?.id)?'Disable 24h last seen drug cooldown':'Enable 24h last seen drug cooldown';stackingDrugSharing.dataset.sharing=stackingDrugConsentFor(identity?.id)?'on':'off';activitySharing.hidden=resourceSharing.hidden;sharingSection.hidden=resourceSharing.hidden;activityNotice.hidden=resourceSharing.hidden;activitySharing.textContent=activityConsentFor(identity?.id)?'Disable activity sharing':'Enable activity sharing';for(const [control,enabled] of [[resourceSharing,resourceConsentFor(identity?.id)],[activitySharing,activityConsentFor(identity?.id)]]){control.dataset.sharing=enabled?'on':'off';control.title=enabled?'Sharing enabled locally; select to disable':'Sharing disabled locally; select to enable'}refreshSharingNotice();refreshAdoptionNotice();refreshPreferences();
 if(fsLocalTopBarShellReady&&!verified)fsLocalTopBarPaint();
}
function invalidateConnection(){fsModulePilotTransportTransition();fsClearWarDisplay();setReliabilityWarning('');lastWarDataAt=0;ordersLastAt=0;fsCPRRequest++;fsCPRPanel.hidden=true;fsCPRPanel.replaceChildren();fsDiscordRequest++;fsDiscordPanel.hidden=true;fsDiscordPanel.replaceChildren();fsClearNavSnapshot();personalWarAdvice=null;warAdviceAt=0;warAdviceKey='';warAdvicePending=null;clearTimeout(sessionSyncTimer);sessionSyncTimer=null;writeSession(resumeCache,null);hideBar();barOrderText='';barObjectives=null;barFetchAt=0;barObjectiveAt=0;barObjectiveObservedAt=0;writeSession(fsHeaderDrugSlot,null);writeSession(fsGymStatsSlot,null);writeSession(fsGymPerkSlot,null);fsGymForecastMemo=null;writeSession(fsGymFeedbackSlot,null);fsGymFeedback=null;fsGymBefore=null;fsGymCandidate=null;fsGymLastResult=null;fsGymObservedEnergy=null;fsGymStatsNeedsRefresh=false;writeSession(fsStatusLayoutSlot,null);resourceCache=null;fsDrugRead=null;resourceView=null;ownItemCache.clear();ownItemPending.clear();inFlightReads.clear();clearPageCache();accessEnvelopeMode=null;recommendationAt=0;recommendationCache=null;nextPhaseLine.textContent='';connectionEpoch++;session=null;verified=null;updateBriefingNotice();writeSession(sessionCache,null);clearProfile();clearFeatureAccess();clearOrders('Faction access must be verified.');metrics.hidden=false;settings.hidden=false;refresh.hidden=false;}
var fsIdentityRetryReason=null,fsIdentityQuickRetryUsed=false,fsPendingBasic=null;
async function recognize(force=false,resumed=null){
 if(recognizing||connecting)return;
 if(Date.now()<Math.max(identityRetryAt,fsTornCooldownUntil())){fsPaintIdentityCooldown();return;}
 if(!validApiKey(PDA_KEY)){identityName.textContent='API key required';identityNote.textContent='Add your Torn API key in Account settings, or configure it in Torn PDA.';current.textContent='Set up FactionStaxx';note.textContent='Enter your Torn API key to connect.';updateConnectionStatus();if(!panel.hidden)showAccountSettings(true);return;}
 let deferredBasic=null;
 fsCasinoNativeTransition();recognizing=true;verifyButton.disabled=true;identityNote.textContent='Checking your account with Torn\u2026';updateConnectionStatus();
 try{
  const identityTransport={};
  const accountRead=selection=>fsReadTornUrl('https://api.torn.com/v2/user/'+selection,PDA_KEY,false,null,null,'identity',identityTransport);
  // A capacity wait between the two reads must not spend the newly
  // available slot repeating basic. Keep only a short-lived in-page result.
  const pda=typeof hasPdaKey!=='undefined'&&hasPdaKey;
  const pending=typeof fsPendingBasic==='undefined'?null:fsPendingBasic;fsPendingBasic=null;
  const reuse=pda&&!force&&pending?.key===PDA_KEY&&pending.epoch===connectionEpoch&&
   Date.now()>=pending.at&&Date.now()-pending.at<60000;
  const basic=reuse?pending.basic:await accountRead('basic');
  const at=reuse?pending.at:Date.now();
  let member;
  try{member=await accountRead('faction');}
  catch(error){
   if(pda&&error?.message==='Staxx API budget temporarily reserved'&&validId((basic?.profile||basic?.basic)?.id))
    deferredBasic={key:PDA_KEY,basic,at};
   throw error;
  }
  const result=identityFrom(basic,member);if(!result)throw Error('Torn returned an unrecognised identity response.');
  if((identity&&identity.id!==result.id)||!result.member){
   if(typeof fsForgetPdaCheck==='function'){fsForgetPdaCheck(identity?.id);if(!result.member)fsForgetPdaCheck(result.id);}
   if(typeof fsForgetPdaDevice==='function'){fsForgetPdaDevice(identity?.id);if(!result.member)fsForgetPdaDevice(result.id);}
   invalidateConnection();
  }
  fsIdentityQuickRetryUsed=false;identity=result;identityCheckedAt=Date.now();identityRetryAt=0;setReliabilityWarning('');
  writeSession(identityCache,{...result,at:identityCheckedAt});
  if(!identityKeyProof)identityKeyProof=await keyProof();
  identityNote.textContent=result.member?'Faction membership recognised'+(result.position?' \u00b7 '+result.position:'')+'.':'This account is not a current member of this faction.';
  drawIdentity();
  if(result.member&&consentFor(result.id)){
   chooseDefaultGymSharing(result.id);
   const now=Date.now();
   const current=!force&&resumed?.id===result.id&&resumed.epoch===connectionEpoch&&
    session===resumed.session&&session?.id===result.id&&session.expires>now+300000&&
    verified===resumed.verified&&verified?.id===result.id&&!identityWarning&&
    now>=resumed.at&&now-resumed.at<30000&&!gymWithdrawalPending(result.id);
   if(!current)await connect(force);
  }
 }catch(e){
  const retryable=e?.retryable!==false;
  const liveSession=retryable&&identity?.member&&verified?.id===identity.id&&session?.expires>Date.now();
  // Retry one lost transport or malformed success promptly. Provider
  // responses, denials, coordination and budget delays keep their own clocks.
  const invalid=['Empty or invalid Torn API response','Torn returned an unrecognised identity response.'].includes(e?.message);
  const transient=invalid||e?.name==='AbortError'||e instanceof TypeError&&/fetch|network|load failed/i.test(e.message)||
   /^(Worker (native request timed out|native transport returned no HTTP status|cross-origin connection failed|request timed out))$/.test(e?.message);
  const quick=typeof hasPdaKey!=='undefined'&&hasPdaKey&&!verified&&retryable&&transient&&
   !fsIdentityQuickRetryUsed&&!e?.status&&!e?.cooldownActive&&!('apiCode' in Object(e));
  if(quick)fsIdentityQuickRetryUsed=true;
  identityRetryAt=Math.max(fsTornCooldownUntil(),Date.now()+(quick?2000:retryable?(Number.isFinite(e?.retryDelayMs)?e.retryDelayMs:60000):60000));
  // Display only fixed categories. Never echo provider text or account details.
  const label=e?.cooldownActive||e?.status===429||[5,14].includes(e?.apiCode)?'Torn limit':
   e?.message==='Staxx API budget temporarily reserved'?'API budget':
   invalid?'Invalid reply':transient?'Network':e?.apiCode!=null?'API '+e.apiCode:
   Number.isInteger(e?.status)&&e.status>=400&&e.status<=599?'HTTP '+e.status:'Verifying';
  fsIdentityRetryReason={until:identityRetryAt,label};
  if(liveSession){
   // The server has already verified this session. Keep it only until its existing expiry.
   setReliabilityWarning(e.message||'Torn API temporarily unavailable');identityNote.textContent='Verified session retained; Torn API retry scheduled.';
  }else{
   if(!retryable&&typeof fsForgetPdaDevice==='function')fsForgetPdaDevice(identity?.id);
   if(!retryable&&typeof fsForgetPdaCheck==='function')fsForgetPdaCheck(identity?.id);
   identity=null;identityCheckedAt=0;
   if(!retryable)writeSession(identityCache,null);
   invalidateConnection();
   if(deferredBasic)fsPendingBasic={...deferredBasic,epoch:connectionEpoch};
   identityNote.textContent=(e.message||'Could not verify Torn account.')+(retryable?' Retrying automatically.':'');
  }
  drawIdentity();
 }
 finally{recognizing=false;drawIdentity();}
}
async function enableConnection(){
 if(!identity?.member||connecting)return;
 const ok=confirm('Connect FactionStaxx to the faction Worker? Your Torn API key will be sent over HTTPS only to verify your account and, if enabled, read battle stats, refill flags, live resources and recognised activity logs. Activity sharing defaults to on, can be disabled in settings, and retains normalized activity for 30 days. Live resource sharing defaults to on and can be disabled in settings. Authorised leadership can see your latest energy, nerve, happiness and drug cooldown. Successful connections are recorded for a daily leadership-only Discord adoption report, independently of optional data sharing. The key is not stored. Authorised leadership may see verified stat history and refill information; members may see eligible objective rankings. Private stat collection is currently separately disabled until enabled by leadership. You can disconnect in FactionStaxx.');
 if(!ok)return;
 fsModulePilotTransportTransition();
 try{localStorage.setItem('factionstaxx-consent-'+identity.id,SESSION_POLICY)}catch{}
 chooseDefaultGymSharing(identity.id);
 await connect();
}
