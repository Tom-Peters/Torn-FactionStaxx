function fsFFExternalLink(parent,label,path){
 const a=make('a',label,parent);a.href='https://ffscouter.com'+path;a.target='_blank';a.rel='noopener noreferrer';return a;
}
function fsFFPremiumLabel(response,now=Date.now()){
 if(response?.is_premium!==true)return 'Registered key verified. Premium inactive.';
 const factionPremium=response.premium_entitlement_source==='faction'||response.faction_premium_expires_at>now/1000;
 return factionPremium?'FFScouter Premium via faction':'FFScouter Premium active';
}
async function fsFFPremiumAccess(viewLive){
 if(!viewLive()||!fsCombatAllowed())return null;
 if(!fsCombatPref('ff')||!fsCombatPref('ff-consent'))throw Error('consent');
 const key=fsFFKey(),epoch=fsCombatEpoch,owner=identity.id;
 if(!validApiKey(key))throw Error('key');
 const live=()=>viewLive()&&fsCombatAllowed()&&identity.id===owner&&epoch===fsCombatEpoch&&fsFFKey()===key&&fsCombatPref('ff')&&fsCombatPref('ff-consent');
 if(fsFFPremiumRetry.epoch===epoch&&fsFFPremiumRetry.until>Date.now())throw Object.assign(Error('rate'),{status:429,retryAfter:Math.ceil((fsFFPremiumRetry.until-Date.now())/1000)});
 if(key!==PDA_KEY){
  let basic;try{basic=await tornRead('basic',key);}catch{if(live())throw Error('owner-unavailable');return null;}
  if(!live())return null;
  if((basic?.profile||basic?.basic)?.id!==owner)throw Error('owner');
 }
 const status=await fsFFRequest('check-key?'+new URLSearchParams({key}));
 if(!live())return null;
 if(status?.is_registered!==true)throw Error('unregistered');
 if(status.policy_update_required===true)throw Error('policy');
 if(status.is_premium!==true)throw Error('premium');
 return {key,live,label:fsFFPremiumLabel(status)};
}
let fsFFPremiumRetry={epoch:-1,until:0};
function fsFFShowNotice(output,error){
 const messages={consent:'Enable FFS in FactionStaxx Settings to use your own registered key.',key:'Set up your FFScouter key in FactionStaxx Settings.',unregistered:'Register your own Torn key on FFScouter, then retry.',policy:'Review and accept the updated data policy on FFScouter, then retry.',premium:'FFScouter Premium is inactive on this key. Check your registration and faction entitlement on FFScouter.',owner:'The separate FFScouter key belongs to another Torn account. Use your own key.', 'owner-unavailable':'Torn could not verify the separate key. Check that it is valid and allows Basic, then retry.'};
 if(error?.status===429||error?.apiCode===20){
  const seconds=error.retryAfter||60;
  if(error.message!=='rate')fsFFPremiumRetry={epoch:fsCombatEpoch,until:Date.now()+seconds*1000};
  output.textContent='FFScouter request limit reached. Try again in '+seconds+' seconds.';
 }else output.textContent=(Object.hasOwn(messages,error?.message)?messages[error.message]:null)||(error?.apiCode===19?messages.premium:error?.apiCode===6?messages.unregistered:'FFScouter data unavailable. You can retry.');
}
