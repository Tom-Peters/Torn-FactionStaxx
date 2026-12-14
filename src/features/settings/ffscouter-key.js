 let fsFFSessionKey='',fsFFSessionOwner=null;
 function fsFFKeySlot(){return 'factionstaxx-ffscouter-key-v1:'+identity?.id;}
 function fsFFKey(){if(fsFFSessionOwner===identity?.id&&validApiKey(fsFFSessionKey))return fsFFSessionKey;try{if(typeof GM_getValue==='function'){const k=GM_getValue(fsFFKeySlot(),'');if(validApiKey(k))return k;}}catch{}return PDA_KEY;}
 function fsResetFFKey(){fsCombatEpoch++;fsFFRequestCache.clear();fsFFCache.clear();fsFFDeviceScope='';fsFFRegistrationAt=0;fsFFNext=0;fsFFError='';fsClearFFBadges();}
 function fsSaveFFKey(clear){
  if(!fsCombatAllowed())return;
  const candidate=fsFFKeyInput.value.trim();if(!clear&&!validApiKey(candidate)){fsFFError='Enter a valid 16-character registered API key.';fsCombatStatus.textContent=fsFFError;return;}
  const persistent=typeof GM_setValue==='function'&&typeof GM_getValue==='function';
  if(persistent){try{GM_setValue(fsFFKeySlot(),clear?'':candidate);if(GM_getValue(fsFFKeySlot(),'')!==(clear?'':candidate))throw Error('Failed');}
   catch{fsFFError='Private userscript key storage unavailable.';fsCombatStatus.textContent=fsFFError;return;}}
  fsFFSessionKey=!persistent&&!clear?candidate:'';fsFFSessionOwner=identity.id;
  fsFFKeyInput.value='';fsResetFFKey();fsSyncCombat();
  if(!persistent&&!clear)fsCombatStatus.textContent='Separate key held in memory for this page only. Reloading clears it.';
 }
