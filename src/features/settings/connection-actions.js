const verifyButton=button('Check account',identityActions,()=>void recognize(true));
const connectButton=button('Enable faction connection',identityActions,()=>void enableConnection(),'sx-primary');connectButton.hidden=true;
const signOut=button('Disconnect',identityActions,()=>void disconnect(),'fs-settings-danger');signOut.hidden=true;
