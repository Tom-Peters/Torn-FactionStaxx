let fsCooldownWasActive=false;
function fsPaintIdentityCooldown(){
 const until=Math.max(identityRetryAt,fsTornCooldownUntil()),remaining=until-Date.now();
 const cooling=remaining>0;
 verifyButton.disabled=recognizing||connecting||cooling;
 const label=cooling?'Retry in '+fsCooldownLabel(remaining):'Check account';
 if(verifyButton.textContent!==label)verifyButton.textContent=label;
 if(fsTornCooldownUntil()>Date.now()&&!identity&&!recognizing&&!connecting){
  identityName.textContent='Account verification delayed';
  identityNote.textContent='Torn API temporarily rate limited. Automatic retry in '+fsCooldownLabel(remaining)+'.';
 }
 const ended=fsCooldownWasActive&&!cooling;
 fsCooldownWasActive=cooling;
 updateConnectionStatus();updateReliabilityUI();
 if(ended&&!recognizing&&!connecting&&(!identity||!verified||Date.now()-identityCheckedAt>=300000||gymWithdrawalPending(identity.id)))void recognize();
}
