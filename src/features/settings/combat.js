 const fsCombatSettings=make('section',null,identityBox,'fs-settings-section');fsCombatSettings.hidden=true; // Fail closed until combat access is verified.
make('h3','Combat enhancements',fsCombatSettings);
const fsCombatSettingsControls=make('div',null,fsCombatSettings,'fs-ds-switch-group');
function fsCombatSettingChanged(key,control){try{fsSetCombatToggle(key);}finally{control.checked=fsCombatAllowed()&&fsCombatPref(key);}}
const fsSettingsNative=fsDsSwitch(fsCombatSettingsControls,{label:'War list',hint:'Enhanced enemy information',onChange:(_checked,control)=>fsCombatSettingChanged('native',control)});
const fsSettingsFF=fsDsSwitch(fsCombatSettingsControls,{label:'FFScouter',hint:'Show estimated fight scores',onChange:(_checked,control)=>fsCombatSettingChanged('ff',control)});
const fsCombatStatus=make('p','FFScouter is optional and uses your own registered Torn API key.',fsCombatSettings,'sx-caption');
const fsFFKeyInput=fsDsField(fsCombatSettings,'Optional separate FFScouter registered key',{type:'password',placeholder:'Default: your current Torn API key'});fsFFKeyInput.autocomplete='off';fsFFKeyInput.spellcheck=false;
const fsFFHelp=fsDsDisclosure(fsCombatSettings,'FFScouter key and privacy information');
const fsFFPolicy=make('p','Use your own FFScouter-registered key. Faction Premium applies to eligible members through their own keys. If private userscript storage is unavailable, a separate key is held until you reload. ',fsFFHelp,'sx-caption');
fsFFExternalLink(fsFFPolicy,'FFScouter data policy','/privacy');
const fsFFKeyActions=make('div',null,fsCombatSettings,'sx-tabs');
fsDsButton(fsFFKeyActions,'Save FFScouter key',()=>fsSaveFFKey(false),'primary');
fsDsButton(fsFFKeyActions,'Use Torn key',()=>fsSaveFFKey(true));
fsDsButton(fsFFKeyActions,'Check FFScouter',()=>void fsCheckFFConnection());

var fsAttackReceiptView=null;
var fsAttackCombatView=null,fsAttackSettingsAdmission=null,fsAttackSettingsAdmissionEpoch=0;
function fsAttackAdvertisedSettings(){
 try{
  const s=fsAttackReadAccountAuthority(),id=s.identity?.id,g=s.verified?.attackAssistantPilot,t=s.session;
  if(panel.hidden||identityBox.hidden||identityBox.dataset.fsSettingsCategory!=='combat'||identityWarning||recognizing||!s.connectionConsent||s.identity?.member!==true||!validId(id)||s.verified?.id!==id||t?.id!==id||!/^[a-f0-9]{64}$/.test(t?.token||'')||!(t.expires>Date.now())||!['personal','status_bar','war'].every(k=>s.verified.permissions?.includes(k))||g?.version!==1||g.enabled!==true||g.audience!=='developer'||g.playerId!==id||!Array.isArray(g.modules)||g.modules.length!==1||g.modules[0]!=='feature.attack-assistant')return null;
  return {actorId:id,auth:t.token,connectionEpoch:s.connectionEpoch};
 }catch{return null;}
}
function fsAttackAdmittedSettings(){
 try{
  const a=fsAttackAdvertisedSettings(),owner=fsAttackTransportOwner();
  if(!a||owner?.approvedPlayer()!==a.actorId)return null;
  const s=owner.guardedState();
  if(s.pilotEnabled!==true||s.pilotPlayerId!==a.actorId||s.session?.token!==a.auth||s.connectionEpoch!==a.connectionEpoch)return null;
  const scope=owner.acquireScope();if(!scope?.isCurrent())return null;
  if(scope!==fsAttackSettingsAdmission){if(fsAttackSettingsAdmissionEpoch===Number.MAX_SAFE_INTEGER)return null;fsAttackSettingsAdmission=scope;fsAttackSettingsAdmissionEpoch++;}
  return {...a,featureConsent:s.featureConsent,attackDeveloperOptIn:s.attackDeveloperOptIn,consentEpoch:s.consentEpoch,admissionEpoch:fsAttackSettingsAdmissionEpoch};
 }catch{return null;}
}
async function fsAttackVerifyPilotAccess(){
 const a=fsAttackAdvertisedSettings(),c=fsAttackAccountSnapshot();
 if(!a||!c.available||c.actorId!==a.actorId||!c.featureConsent||!c.attackDeveloperOptIn)return false;
 const current=()=>{const b=fsAttackAdvertisedSettings(),s=fsAttackAccountSnapshot();return !!b&&b.actorId===a.actorId&&b.auth===a.auth&&b.connectionEpoch===a.connectionEpoch&&s.available&&s.actorId===a.actorId&&s.featureConsent&&s.attackDeveloperOptIn&&s.consentEpoch===c.consentEpoch;};
 try{if(!current())return false;await v3Request('me','GET',a.auth,null,current);return current()&&fsAttackTransportOwner()?.approvedPlayer()===a.actorId;}catch{return false;}
}
function fsAttackSettingsDiagnostics(){
 const a=fsAttackAdmittedSettings(),d=fsAttackRuntimeOwner()?.diagnosticSnapshot(),b=fsAttackAdmittedSettings();
 if(!a||!b||d?.actorId!==a.actorId||a.actorId!==b.actorId||a.auth!==b.auth||a.connectionEpoch!==b.connectionEpoch||a.consentEpoch!==b.consentEpoch||a.admissionEpoch!==b.admissionEpoch)return null;
 return {...d,epoch:JSON.stringify([a.connectionEpoch,a.consentEpoch,a.admissionEpoch])};
}
// Privacy-only scope: no pilot advertisement or combat permission required.
function fsAttackReceiptPrivacyScope(){
 try{
  const s=fsAttackReadAccountAuthority(),id=s.identity?.id,t=s.session;
  if(panel.hidden||identityBox.hidden||identityBox.dataset.fsSettingsCategory!=='combat'||identityWarning||recognizing||s.foreground!==true||s.identity?.member!==true||!validId(id)||s.verified?.id!==id||t?.id!==id||!/^[a-f0-9]{64}$/.test(t?.token||'')||!(t.expires>Date.now())||!Number.isSafeInteger(s.connectionEpoch)||s.connectionEpoch<0)return null;
  return {actorId:id,auth:t.token,epoch:String(s.connectionEpoch),deviceScope:'tab',foreground:true,withdrawalPermitted:true,now:Date.now()};
 }catch{return null;}
}
function fsAttackReceiptConsentScope(){
 try{
  const privacy=fsAttackReceiptPrivacyScope(),a=fsAttackAdmittedSettings();
  if(!privacy||!a||a.actorId!==privacy.actorId||a.auth!==privacy.auth||String(a.connectionEpoch)!==privacy.epoch||a.featureConsent!==true||a.attackDeveloperOptIn!==true)return null;
  return {...privacy,epoch:JSON.stringify([a.connectionEpoch,a.consentEpoch,a.admissionEpoch]),available:true,permitted:true,consent:true,activityConsent:activityConsentFor(a.actorId),maxConsentAgeMs:60000};
 }catch{return null;}
}
function fsAttackSyncReceiptSettings(){
 try{
  if(!fsAttackReceiptPrivacyScope()){fsAttackReceiptView?.dispose();fsAttackReceiptView=null;return;}
  if(!fsAttackReceiptView)fsAttackReceiptView=fsCreateAttackAssistantFactories().createReceiptSettingsShell({host:identityBox,make,readScope:fsAttackReceiptConsentScope,readWithdrawalScope:fsAttackReceiptPrivacyScope,request:v3Request,storage:{getItem:k=>sessionStorage.getItem(k),setItem:(k,v)=>sessionStorage.setItem(k,v),removeItem:k=>sessionStorage.removeItem(k)}});
  fsAttackReceiptView.refresh();
 }catch{fsAttackReceiptView?.dispose();fsAttackReceiptView=null;}
}
function fsAttackDropCombatSettings(){fsAttackDropWarPolicySettings();fsAttackCombatView?.drop();}
function fsAttackWarPolicyVisible(){return !fsCombatSettings.hidden&&fsCombatSettings.isConnected!==false&&!!fsAttackAdmittedSettings();}
function fsAttackSyncWarPolicySettings(){if(!fsAttackWarPolicyVisible()){fsAttackDropWarPolicySettings();return;}fsAttackRefreshWarPolicySettings(fsCombatSettings,fsAttackWarPolicyVisible);}
function fsAttackSyncCombatSettings(){
 fsAttackSyncReceiptSettings();
 if(!fsAttackAdvertisedSettings()){fsAttackDropWarPolicySettings();fsAttackCombatView?.dispose();fsAttackCombatView=null;return;}
 try{
  if(!fsAttackCombatView)fsAttackCombatView=fsCreateAttackAssistantFactories().createAttackSettingsShell({
   document,host:fsCombatSettings,make,makeSwitch:fsDsSwitch,readAdvertised:fsAttackAdvertisedSettings,readAdmitted:fsAttackAdmittedSettings,
   account:{open:fsAttackOpenAccountSettings,close:fsAttackCloseAccountSettings,snapshot:fsAttackAccountSnapshot,choose:fsAttackSetAccountChoice},
   request:v3Request,verifyAccess:fsAttackVerifyPilotAccess,onVerifiedRecord:fsAttackAcceptRuntimePreference,openCombatSettings:()=>fsSettingsSelect('combat'),readDiagnostics:fsAttackSettingsDiagnostics
  });
  fsAttackCombatView.refresh();
  fsAttackSyncWarPolicySettings();
 }catch{fsAttackDropWarPolicySettings();fsAttackCombatView?.dispose();fsAttackCombatView=null;}
}
