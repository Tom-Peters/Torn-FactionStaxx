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
