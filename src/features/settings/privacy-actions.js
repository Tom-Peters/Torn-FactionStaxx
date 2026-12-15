const activityNotice=make('p','Activity sharing defaults to on. Only recognised gym, item, attack, refill, points and flight records are retained for 30 days. Authorised leadership can access them. Switch off here to stop collection and request deletion.',identityBox,'sx-caption');activityNotice.hidden=true;
async function toggleActivitySharing(){
 if(!identity?.member||!session?.token)return;
 const id=identity.id,auth=session.token,enabled=activityConsentFor(id);
 try{localStorage.setItem('factionstaxx-activity-consent-'+id,enabled?'0':'1')}catch{return}
 drawIdentity();
 if(enabled){try{await v3('activity','PUT',auth,{});activityNotice.textContent='Activity sharing off. Server deletion confirmed.'}catch{activityNotice.textContent='Activity sharing off locally; server deletion not confirmed.'}}
 else{activityNotice.textContent='Activity sharing on. Awaiting server collection.';void recognize(true)}
}
let resourceShareMessage=make('p','Live resource sharing is on by default for connected members. Authorised leadership can see the latest energy, nerve, happiness and drug cooldown when server collection is enabled. Disable sharing here at any time.',identityBox,'sx-caption');resourceShareMessage.hidden=true;const stackingEnergyNotice=make('p','Optional: allow authorised war leadership to see your last recorded energy for up to 24 hours. Only the latest energy and its timestamp are kept; other resource visibility remains one hour.',identityBox,'sx-caption');const stackingDrugNotice=make('p','Optional: allow authorised war leadership to see your last observed drug cooldown deadline for up to 24 hours. It is not proof of current drug readiness.',identityBox,'sx-caption');sharingSection.append(resourceShareMessage,stackingEnergyNotice,stackingDrugNotice,activityNotice);sharingSection.hidden=true;
const sharingNotice=make('div',null,panel,'fs-sharing-notice');sharingNotice.hidden=true;
make('span','Live resources and recognised activity sharing default to on. Review or opt out in settings.',sharingNotice,'sx-caption');
button('Settings',sharingNotice,()=>{if(fsUiAllowed('@settings'))void fsUiGo({key:'@settings',tab:'privacy'});else{showAccountSettings(true);fsSettingsSelect('privacy');identityBox.scrollIntoView({block:'nearest'});}});
button('Dismiss',sharingNotice,()=>{try{localStorage.setItem('factionstaxx-sharing-notice-v2-'+identity.id,'1')}catch{}sharingNotice.hidden=true});
identityBox.after(sharingNotice);
const adoptionNotice=make('div',null,panel,'fs-sharing-notice');adoptionNotice.hidden=true;
make('span','FactionStaxx connection confirmation is included in a daily leadership Discord adoption report. Optional resource and activity sharing is separate.',adoptionNotice,'sx-caption');
button('Dismiss',adoptionNotice,()=>{try{localStorage.setItem('factionstaxx-adoption-notice-'+identity.id,'1')}catch{}adoptionNotice.hidden=true});
sharingNotice.after(adoptionNotice);
function refreshAdoptionNotice(){
 let seen=false;try{seen=localStorage.getItem('factionstaxx-adoption-notice-'+identity?.id)==='1'}catch{}
 adoptionNotice.hidden=!identity?.member||!consentFor(identity.id)||seen;
}
function refreshSharingNotice(){
 const permitted=!!(identity?.member&&verified?.permissions?.includes('personal')&&verified?.permissions?.includes('stats_sync'));
 resourceShareMessage.hidden=!permitted;
 let seen=false;try{seen=localStorage.getItem('factionstaxx-sharing-notice-v2-'+identity?.id)==='1'}catch{}
 sharingNotice.hidden=!permitted||(!resourceConsentFor(identity?.id)&&!activityConsentFor(identity?.id))||seen;
}
async function toggleStackingEnergySharing(){
 if(!identity?.member||!session?.token||!resourceConsentFor(identity.id))return;
 const id=identity.id,auth=session.token,enabled=stackingEnergyConsentFor(id);
 if(!enabled&&!confirm('Allow authorised war leadership to see your last recorded energy for up to 24 hours? This stores only the latest energy and original observation time, not other resources. You can disable it and remove this reading at any time.'))return;
 try{localStorage.setItem('factionstaxx-stacking-energy-consent-'+id,enabled?'0':'1')}catch{return;}
 drawIdentity();
 if(enabled){try{await v3('stacking-energy','PUT',auth,{});stackingEnergyNotice.textContent='24-hour energy sharing off. Extended observation removed.';}catch{stackingEnergyNotice.textContent='24-hour energy sharing off locally; server removal not confirmed. The next sync will retry.';}}
 else{stackingEnergyNotice.textContent='24-hour energy sharing enabled; awaiting server sync.';lastSessionAttempt=0;void recognize(true);}
}
async function toggleStackingDrugSharing(){
 if(!identity?.member||!session?.token||!resourceConsentFor(identity.id))return;
 const id=identity.id,auth=session.token,enabled=stackingDrugConsentFor(id);
 if(!enabled&&!confirm('Share your last observed drug cooldown deadline and original observation time with authorised war leadership for up to 24 hours? Other resource retention is unchanged. You can disable this at any time.'))return;
 try{localStorage.setItem('factionstaxx-stacking-drug-consent-'+id,enabled?'0':'1')}catch{return}
 drawIdentity();
 if(enabled){try{await v3('stacking-drug','PUT',auth,{});stackingDrugNotice.textContent='Extended drug cooldown sharing off. Server observation removed.';}catch{stackingDrugNotice.textContent='Extended sharing off locally; server removal not confirmed. Next sync will retry.';}}
 else{stackingDrugNotice.textContent='Extended drug cooldown sharing enabled; awaiting server sync.';lastSessionAttempt=0;void recognize(true);}
}
async function toggleResourceSharing(){
 if(!identity?.member||!session?.token)return;
 const id=identity.id,enabled=resourceConsentFor(id),auth=session.token;
 if(!enabled&&!confirm('Share your latest energy, nerve, happiness and drug cooldown with authorised faction leadership? The server reads Torn directly, stores only the latest snapshot for up to one hour of visibility, and never stores your API key. You can switch sharing off here.'))return;
 try{localStorage.setItem('factionstaxx-resource-consent-'+id,enabled?'0':'1');if(enabled){localStorage.setItem('factionstaxx-stacking-energy-consent-'+id,'0');localStorage.setItem('factionstaxx-stacking-drug-consent-'+id,'0')}}catch{return}
 resourceShareMessage.hidden=false;resourceShareMessage.textContent=enabled?'Removing server snapshot\u2026':'Sharing enabled; waiting for verified server sync.';
 drawIdentity();
 if(enabled){try{await v3('resources','PUT',auth,{});resourceShareMessage.textContent='Sharing disabled; server snapshot removed.'}catch{resourceShareMessage.textContent='Sharing disabled locally; server deletion not confirmed.'}}
 else void recognize(true);
}
function chooseDefaultGymSharing(id){
 if(gymChoice(id)!==null)return;
 const share=confirm('FactionStaxx now includes actual gym training log gains in member development reports by default. Authorised leadership can view these gains, timestamps, energy and trains. Competition scores and ranks may appear on faction leaderboards and Discord. Raw logs and API keys are not stored; gym records normally expire after 90 days, except evidence needed for unfinished competitions. OK enables sharing; Cancel keeps it off. You can change this under My stats.');
 try{localStorage.setItem('factionstaxx-gym-consent-'+id,share?'1':'0')}catch{}
}
async function toggleGymConsent(){
 if(!identity?.member||!consentFor(identity.id))return;
 const id=identity.id,enabled=gymConsentFor(id);
 if(!enabled&&gymWithdrawalPending(id)){identityNote.textContent='Confirm your previous withdrawal with the faction server before enabling gym sharing again.';lastSessionAttempt=0;await recognize(true);return;}
 if(!enabled&&!confirm('Share actual gym training gains with authorised faction leadership? FactionStaxx will read only gym-category logs using your own Torn API key. The Worker normally retains gain, stat, timestamp, log ID and train/energy counts for 90 days; unfinished competitions may need longer. Competition scores may appear on faction leaderboards and Discord. No raw activity logs or API key are saved. You can disable collection or erase shared history.'))return;
 if(enabled&&!confirm('Stop gym sharing? Your current competition entry will be excluded when the server receives the withdrawal. You cannot re-enter that competition.'))return;
 try{localStorage.setItem('factionstaxx-gym-consent-'+id,enabled?'0':'1')}catch{return}
 if(enabled){
  setGymWithdrawalPending(id,true);
  if(verified?.competitionsEnabled===true&&session?.token){try{const result=await v3('competitions','PUT',session.token,{type:'withdraw_gym'});if(result?.saved===true)setGymWithdrawalPending(id,false);}catch{}}
 }
 lastSessionAttempt=0;await recognize(true);
 if(activeFeature==='personal')void selectFeature('personal');
}
