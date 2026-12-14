 function fsCombatAllowed(){return Boolean(identity?.member&&verified?.id===identity.id&&session?.token&&session.expires>Date.now());}
 function fsCombatPref(key){
  try{return localStorage.getItem('fs-combat-'+identity?.id+'-'+key)==='1';}catch{return false;}
 }
 function fsSetCombatToggle(key){
  if(!fsCombatAllowed())return;
  const on=!fsCombatPref(key);
  if(key==='ff'&&on&&!fsCombatPref('ff-consent')){if(!confirm('Enable FFScouter estimates and on-demand activity scouting? Your own registered Torn API key and the relevant player or faction IDs go directly to ffscouter.com. You can turn this off in Settings. Continue?'))return;try{localStorage.setItem('fs-combat-'+identity.id+'-ff-consent','1');}catch{return;}}
  try{localStorage.setItem('fs-combat-'+identity.id+'-'+key,on?'1':'0');}catch{return;}
  if(key==='ff'){fsCombatEpoch++;if(on){fsFFError='';fsFFNext=0;}else fsClearFFBadges();}
  fsSyncCombat();
 }
