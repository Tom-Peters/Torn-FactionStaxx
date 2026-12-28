const identityBox=make('section',null,panel,'fs-account');identityBox.id='fs-account-settings';identityBox.hidden=true;
const accountHead=make('div',null,identityBox,'sx-row fs-settings-head');const accountTitle=make('strong','Settings',accountHead);make('small','v'+fsVersion,accountHead,'sx-caption');accountTitle.id='fs-account-title';identityBox.setAttribute('aria-labelledby',accountTitle.id);
const accountDone=button('Done',accountHead,()=>{if(fsUiRoute?.key==='@settings'&&fsUiAllowed('@settings')){if(fsUiStack.length)fsUiBack();else void fsUiGo({key:'@home'},true);}else showAccountSettings(false);});
head.after(identityBox);
const reliabilityNotice=make('p','',null,'fs-reliability-notice');reliabilityNotice.hidden=true;reliabilityNotice.setAttribute('role','status');identityBox.after(reliabilityNotice);
function showAccountSettings(show,tab){
 const opening=show&&identityBox.hidden;
 identityBox.hidden=!show;
 settingsButton.setAttribute('aria-expanded',String(show));
 if(show){
  fsStatusBarSetting.checked=barEnabled();fsStatusBarNotice.textContent='';
  // Selecting a category already synchronises all permission-bound controls.
  if(opening||tab!==undefined){fsSettingsSelect(tab??'account');return;}
 }else{
  fsCPRRequest++;fsCPRPanel.hidden=true;fsCPRPanel.replaceChildren();
  fsDiscordRequest++;fsDiscordPanel.hidden=true;fsDiscordPanel.replaceChildren();
  keyInput.value='';
  if(document.activeElement&&identityBox.contains(document.activeElement))settingsButton.focus();
 }
 fsSyncModulePilotSettings();
}
