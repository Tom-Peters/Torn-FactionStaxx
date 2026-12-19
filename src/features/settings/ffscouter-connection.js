 async function fsCheckFFConnection(){
  if(!fsCombatAllowed()||!fsCombatPref('ff')){fsCombatStatus.textContent='Turn FFS on first to authorise the connection.';return;}
  const key=fsFFKey(),epoch=fsCombatEpoch,owner=identity.id;if(!validApiKey(key)){fsFFError='No valid FFScouter key configured.';fsSyncCombat(false);return;}
  fsFFError='Checking registered key...';fsSyncCombat(false);let result='';
  try{const r=await fsFFRequest('check-key?key='+encodeURIComponent(key));if(!fsCombatAllowed()||identity.id!==owner||epoch!==fsCombatEpoch||!fsCombatPref('ff'))return;
   if(r?.is_registered!==true&&r?.registered!==true){fsFFError='Key not registered with FFScouter.';fsFFRegistrationAt=0;fsFFRememberRegistration(fsFFRequestScope(key),0);}else{fsFFRegistrationAt=Date.now();fsFFRememberRegistration(fsFFRequestScope(key),fsFFRegistrationAt);fsFFNext=0;fsFFError='';if(typeof fsAttackShouldCheckFFOwner==='function'&&fsAttackShouldCheckFFOwner(key)){try{await tornRead('basic',key);}catch{}if(!fsCombatAllowed()||identity.id!==owner||epoch!==fsCombatEpoch||fsFFKey()!==key||!fsCombatPref('ff'))return;}result=r.policy_update_required?'Registered key. Review the updated data policy on FFScouter.':fsFFPremiumLabel(r);}
  }catch(e){if(epoch===fsCombatEpoch)fsFFError=fsFFSafeError(e);}
  if(epoch===fsCombatEpoch){fsSyncCombat();if(!fsFFError)fsCombatStatus.textContent=result;}
 }
