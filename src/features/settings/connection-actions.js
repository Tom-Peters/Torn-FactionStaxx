const verifyButton=button('Check account',identityActions,()=>void recognize(true));
const connectButton=button('Enable faction connection',identityActions,()=>void enableConnection(),'sx-primary');connectButton.hidden=true;
const signOut=button('Disconnect',identityActions,()=>void disconnect(),'fs-settings-danger');signOut.hidden=true;
const fsPdaFastSetting=fsDsSwitch(connectionSection,{label:'Fast PDA verification',hint:'On by default after verification. This device remembers your player ID and a key-bound check until you switch off or disconnect. CoreStaxx verifies each new login. This setting stores no key, token or permissions.',onChange:on=>void fsSetPdaDevice(on)});
fsPdaFastSetting.parentElement.hidden=true;
const fsPdaFastNotice=make('p','',connectionSection,'sx-caption');
fsPdaFastNotice.setAttribute('role','status');
