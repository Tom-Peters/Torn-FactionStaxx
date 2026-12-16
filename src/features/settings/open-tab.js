function fsUiShowSettingsTab(tab,restore=false){
 showAccountSettings(true);fsSettingsSelect(tab);
 if(tab==='advanced')void fsCacheManagerPaint();
 if(fsSettingsGroup(tab)==='combat'&&verified.permissions.includes('war')){const epoch=featureEpoch,auth=session.token;fsRenderPersonalMedical(featureBody,()=>fsUiValid()&&fsUiRoute?.key==='@settings'&&featureEpoch===epoch&&session?.token===auth);}
 const cpr=tab==='cpr',discord=tab==='discord';
 if(!cpr&&!fsCPRPanel.hidden){fsCPRPanel.hidden=true;fsCPRRequest++;fsCPRPanel.replaceChildren();}
 if(!discord&&!fsDiscordPanel.hidden){fsDiscordPanel.hidden=true;fsDiscordRequest++;fsDiscordPanel.replaceChildren();}
 if(cpr){if(fsCPRPanel.hidden){fsCPRPanel.hidden=false;void fsLoadCPR();}if(!restore)fsCPRSettings.scrollIntoView({block:'nearest'});}
 if(discord){if(fsDiscordPanel.hidden){fsDiscordPanel.hidden=false;void fsLoadDiscordSettings();}if(!restore)fsDiscordSettings.scrollIntoView({block:'nearest'});}
 if(tab==='ffscouter'&&!restore)fsCombatSettings.scrollIntoView({block:'nearest'});
}
