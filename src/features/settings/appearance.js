const fsDisplaySettings=make('section',null,identityBox,'fs-settings-section');
 identityBox.insertBefore(fsDisplaySettings,keySection);
 make('h3','Display',fsDisplaySettings);
 const fsStatusBarSetting=fsDsSwitch(fsDisplaySettings,{label:'Status bar',hint:'Show the toolbar on Torn pages. The FS launcher stays available.',checked:barEnabled()});
 const fsStatusBarNotice=make('p','',fsDisplaySettings,'sx-caption');fsStatusBarNotice.setAttribute('role','status');
 fsStatusBarSetting.onchange=()=>{const enabled=fsStatusBarSetting.checked,saved=setBarEnabled(enabled);fsStatusBarSetting.checked=barEnabled();fsStatusBarNotice.textContent=saved?'Preference saved on this device.':'Preference could not be saved.';};
 // BEGIN GLOBAL MOTION SETTING
 const fsMotionSetting=fsDsSwitch(fsDisplaySettings,{label:'Animations',hint:'Turn off movement for static effects, including fireworks. Live data still updates. Device reduced-motion settings are respected.',checked:fsMotionEnabled,id:'fs-motion-setting'});
 const fsMotionNotice=make('p','',fsDisplaySettings,'sx-caption');fsMotionNotice.setAttribute('role','status');
 fsMotionSetting.onchange=()=>{const saved=fsSetMotionPreference(fsMotionSetting.checked);fsMotionSetting.checked=fsMotionEnabled;fsMotionNotice.textContent=saved?'Preference saved on this device.':'Applied until reload; preference could not be saved.';};
 // END GLOBAL MOTION SETTING

 // Presentation preferences never enable a feature or change attack admission.
 const fsHeaderModeLabel=make('label','Header display',fsDisplaySettings,'sx-field');
 const fsHeaderModeSetting=make('select',null,fsHeaderModeLabel);fsHeaderModeSetting.setAttribute('data-fs-ui','field');
 for(const [value,label] of [['full','Full'],['compact','Compact'],['minimal','Minimal']]){const option=make('option',label,fsHeaderModeSetting);option.value=value;}
 const fsHeaderStickySetting=fsDsSwitch(fsDisplaySettings,{label:'Pin header while scrolling',hint:'Keep the toolbar visible while scrolling. Turn off if scrolling jumps on this device.',checked:true});
 const fsHeaderWarningSetting=fsDsField(fsDisplaySettings,'Chain warning (seconds)',{type:'number'});
 fsHeaderWarningSetting.min='1';fsHeaderWarningSetting.max='300';fsHeaderWarningSetting.step='1';
 const fsHeaderPreferenceNotice=make('p','',fsDisplaySettings,'sx-caption');fsHeaderPreferenceNotice.setAttribute('role','status');
 function fsRefreshHeaderDisplaySettings(){
  const v=fsHeaderDisplayPrefs(),allowed=statusBarAllowed();
  fsHeaderModeSetting.value=v.mode;fsHeaderStickySetting.checked=v.sticky;fsHeaderWarningSetting.value=String(v.chainWarning);
  fsHeaderModeSetting.disabled=fsHeaderWarningSetting.disabled=fsHeaderStickySetting.disabled=!allowed;
 }
 const fsHeaderPreferenceChange=()=>{
  const v=Number(fsHeaderWarningSetting.value);
  if(!Number.isSafeInteger(v)||v<1||v>300){fsHeaderPreferenceNotice.textContent='Choose 1 to 300 seconds.';fsRefreshHeaderDisplaySettings();return;}
  const saved=fsSaveHeaderDisplayPrefs({mode:fsHeaderModeSetting.value,sticky:fsHeaderStickySetting.checked,chainWarning:v});
  fsHeaderPreferenceNotice.textContent=saved?'Saved on this device.':'Verify your account to save.';
  fsRefreshHeaderDisplaySettings();paintStatusBar();
 };
 fsHeaderModeSetting.onchange=fsHeaderWarningSetting.onchange=fsHeaderStickySetting.onchange=fsHeaderPreferenceChange;
 fsHeaderModeSetting.value='compact';fsHeaderWarningSetting.value='90';fsHeaderModeSetting.disabled=fsHeaderWarningSetting.disabled=fsHeaderStickySetting.disabled=true;
