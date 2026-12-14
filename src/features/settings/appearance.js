const fsDisplaySettings=make('section',null,identityBox,'fs-settings-section');
 identityBox.insertBefore(fsDisplaySettings,keySection);
 make('h3','Display',fsDisplaySettings);
 const fsStatusBarSetting=fsDsSwitch(fsDisplaySettings,{label:'Status bar',hint:'Show the toolbar on Torn pages. The FS launcher stays available.',checked:barEnabled()});
 const fsStatusBarNotice=make('p','',fsDisplaySettings,'sx-caption');fsStatusBarNotice.setAttribute('role','status');
 fsStatusBarSetting.onchange=()=>{const enabled=fsStatusBarSetting.checked,saved=setBarEnabled(enabled);fsStatusBarSetting.checked=barEnabled();fsStatusBarNotice.textContent=saved?'Preference saved on this device.':'Preference could not be saved.';};
 // BEGIN GLOBAL MOTION SETTING
 const fsMotionSetting=fsDsSwitch(fsDisplaySettings,{label:'Animations',hint:'Turn off movement for static effects, including snow. Live data still updates. Device reduced-motion settings are respected.',checked:fsMotionEnabled,id:'fs-motion-setting'});
 const fsMotionNotice=make('p','',fsDisplaySettings,'sx-caption');fsMotionNotice.setAttribute('role','status');
 fsMotionSetting.onchange=()=>{const saved=fsSetMotionPreference(fsMotionSetting.checked);fsMotionSetting.checked=fsMotionEnabled;fsMotionNotice.textContent=saved?'Preference saved on this device.':'Applied until reload; preference could not be saved.';};
 // END GLOBAL MOTION SETTING
