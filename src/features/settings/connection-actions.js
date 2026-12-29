const verifyButton=button('Check account',identityActions,()=>void recognize(true));
const connectButton=button('Enable faction connection',identityActions,()=>void enableConnection(),'sx-primary');connectButton.hidden=true;
const signOut=button('Disconnect',identityActions,()=>void disconnect(),'fs-settings-danger');signOut.hidden=true;
const fsPdaFastSetting=fsDsSwitch(connectionSection,{label:'Fast PDA verification',hint:'Remember this player ID and a key-bound check on this device until you switch off or disconnect. CoreStaxx verifies each new login. No key, session token or permissions are saved in this preference.',onChange:on=>void fsSetPdaDevice(on)});
fsPdaFastSetting.parentElement.hidden=true;
const fsPdaFastNotice=make('p','',connectionSection,'sx-caption');
fsPdaFastNotice.setAttribute('role','status');
