const fsSettingsCategories=[['appearance','Appearance & display','Status bar, animations and dashboard'],['account','Account & connection','Torn API key and account access'],['combat','Combat & FFScouter','War list, scores and medical profile'],['attack','Attack Assistant','Target preferences, access and receipt privacy'],['privacy','Privacy & data sharing','Sharing permissions and organised crime CPR'],['notifications','Notifications & Discord','Reminders and Discord preferences'],['advanced','Advanced & storage','Cache and diagnostic tools']];
const fsSettingsCategoryButtons=new Map();
const fsSettingsHeaderHost=make('div',null,null,'fs-settings-category-header');fsSettingsNav.after(fsSettingsHeaderHost);fsSettingsNavigation.mount(fsSettingsHeaderHost);
const fsSettingsHeader=fsSettingsNavigation.header('',{onBack:()=>fsSettingsOpenIndex(),backLabel:'Back to all settings',headingLevel:3});
fsSettingsHeaderHost.append(fsSettingsHeader);
const fsSettingsCategoryHeading=fsSettingsHeader.querySelector('.fs-ds-page-title');fsSettingsCategoryHeading.classList.add('fs-settings-category-heading');fsSettingsCategoryHeading.tabIndex=-1;
const fsSettingsBack=fsSettingsHeader.querySelector('.fs-ds-nav-back');fsSettingsBack.classList.add('fs-settings-back');
function fsSettingsOpenIndex(){
 if(identityBox.hidden)return;
 if(fsUiAllowed('@settings')&&fsUiRoute?.key==='@settings'){
  const prior=fsUiStack[fsUiStack.length-1];
  if(prior?.key==='@settings'&&!prior.tab){fsUiBack();return;}
  void fsUiGo({key:'@settings'},true);return;
 }
 fsSettingsSelect('index');panel.scrollTop=0;fsSettingsNav.querySelector('button')?.focus();
}
function fsSettingsTag(group,...nodes){for(const node of nodes)node.dataset.fsSettingsGroup=group;}
fsSettingsTag('appearance',fsDisplaySettings);
fsSettingsTag('account',keySection,connectionSection);
fsSettingsTag('combat',fsCombatSettings);
fsSettingsTag('attack',fsAttackSettings);
fsSettingsTag('privacy',sharingSection,fsCPRSettings);
fsSettingsTag('notifications',fsDiscordSettings);
fsSettingsTag('advanced',fsCacheSettings);
function fsSettingsGroup(tab){
 return ({ffscouter:'combat',medical:'combat',cpr:'privacy',discord:'notifications'})[tab]|| (fsSettingsCategories.some(x=>x[0]===tab)?tab:'index');
}
function fsSettingsSelect(tab){
 const group=fsSettingsGroup(tab);
 identityBox.dataset.fsSettingsCategory=group;
 if(group==='appearance')fsRefreshHeaderDisplaySettings();
 for(const node of identityBox.querySelectorAll(':scope > [data-fs-settings-group]'))node.toggleAttribute('data-fs-settings-away',node.dataset.fsSettingsGroup!==group);
 for(const [key,control] of fsSettingsCategoryButtons){if(key===group)control.setAttribute('aria-current','page');else control.removeAttribute('aria-current');}
 const index=group==='index';fsSettingsNav.hidden=!index;fsSettingsNavLabel.hidden=!index;fsSettingsHeaderHost.hidden=index;fsSettingsBack.hidden=index;fsSettingsCategoryHeading.hidden=index;
 fsSettingsCategoryHeading.textContent=fsSettingsCategories.find(x=>x[0]===group)?.[1]||'';
 if(group!=='privacy'&&!fsCPRPanel.hidden){fsCPRRequest++;fsCPRPanel.hidden=true;fsCPRPanel.replaceChildren();}
 if(group!=='notifications'&&!fsDiscordPanel.hidden){fsDiscordRequest++;fsDiscordPanel.hidden=true;fsDiscordPanel.replaceChildren();}
 fsSyncModulePilotSettings();
}
for(const [group,label,hint] of fsSettingsCategories){
 const control=fsSettingsNavigation.navigationRow(label,{description:hint,iconName:({appearance:'display',account:'account',combat:'war',attack:'war',privacy:'shield',notifications:'bell',advanced:'storage'})[group],onClick:()=>{if(identityBox.hidden)return;if(fsUiAllowed('@settings')){if(fsUiRoute?.key==='@settings'&&fsUiRoute.tab===group)return;void fsUiGo({key:'@settings',tab:group});return;}fsSettingsSelect(group);if(group==='advanced')void fsCacheManagerPaint();panel.scrollTop=0;fsSettingsCategoryHeading.focus({preventScroll:true});}});
 fsSettingsNav.append(control);fsSettingsCategoryButtons.set(group,control);
}
