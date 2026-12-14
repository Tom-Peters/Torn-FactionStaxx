function updateConnectionStatus(){
 const live=!!(verified&&session?.expires>Date.now()&&identity?.id===verified.id);
 const cooling=fsTornCooldownUntil()>Date.now();
 const state=live&&(identityWarning||cooling)?'degraded':live?'connected':recognizing||connecting?'pending':cooling?'pending':identity?.member?'disconnected':'unverified';
 connectionStatus.dataset.state=state;
 const connectionLabel=cooling?(live?'Connected \u00b7 API cooldown':'API cooldown'):state==='degraded'?'Connected \u00b7 retrying':live?'Connected to faction server':state==='pending'?'Connecting\u2026':state==='disconnected'?'Not connected':'Not verified';if(connectionStatus.textContent!==connectionLabel)connectionStatus.textContent=connectionLabel;
 connectionStatus.title=live?'Faction server session verified':'Open account settings to check or reconnect';
 settingsButton.dataset.attention=String(!live&&state!=='pending');
}
