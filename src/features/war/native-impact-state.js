 // Roster status does not include hits or respect; always poll the member-safe contribution endpoint separately.
 // Use the existing permission-scoped contribution projection, never expose leadership data to members.
 let fsNativeImpact={key:'',at:0,rows:new Map()},fsNativeImpactBusy=false,fsNativeFriendlySort='given',fsNativeFriendlyDesc=true,fsNativeSkullsOnly=false;
 function fsNativeImpactKey(){
  if(!fsLiveContext()||!verified?.permissions?.includes('war'))return '';
  return fsLiveContext()+':'+session.token+':'+(canViewWarReadiness(verified)?'all':'members');
 }
 function fsNativeImpactRows(now){
  // The member-safe roster can have players not yet present in the newer contribution projection.
  // Keep those rows available, but prefer fresh, permission-scoped contribution evidence by ID.
  const shared=fsNativeMemberData(now)?.friendly||null,key=fsNativeImpactKey();
  const fresh=key&&key===fsNativeImpact.key&&now-fsNativeImpact.at<=120000&&fsNativeImpact.rows.size?fsNativeImpact.rows:null;
  if(!fresh)return shared;
  if(!shared?.size)return fresh;
  return new Map([...shared,...fresh]);
 }
