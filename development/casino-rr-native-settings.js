// Native private Settings entry. All three release gates remain deliberately
// unavailable until CoreStaxx provisioning, compliance and pilot acceptance.
function fsCasinoPrivacyTransportEnabled(){return false;}
function fsCasinoApprovedOwner(){return null;}
let fsCasinoNativePilot=null,fsCasinoNativeEntry=null,fsCasinoNativeCleanup=null;
function fsCasinoNativeState(){
 return {identity,verified,session,connectionEpoch,approvedOwner:fsCasinoApprovedOwner(),
  casinoEnabled:fsCasinoRuntimeEnabled(),privacyTransportEnabled:fsCasinoPrivacyTransportEnabled(),
  connectionConsent:!!identity?.id&&consentFor(identity.id),
  foreground:!connecting&&!recognizing&&!identityWarning&&!panel.hidden&&!identityBox.hidden&&identityBox.dataset.fsSettingsCategory==='privacy'&&!document.hidden&&document.hasFocus(),
  context:location.href};
}
function fsCasinoNativeTransition(){
 if(fsCasinoNativeCleanup){fsCasinoNativeCleanup();fsCasinoNativeCleanup=null;}
 fsCasinoNativePilot?.transition();
 if(fsCasinoNativeEntry){fsCasinoNativeEntry.remove();fsCasinoNativeEntry=null;}
}
function fsCasinoSyncNativeSettings(){
 // No native allocation, listeners, entry or transport while gated off.
 if(!fsCasinoRuntimeEnabled()&&!fsCasinoPrivacyTransportEnabled()){fsCasinoNativeTransition();return;}
 try{
  const s=fsCasinoNativeState();
  if(!s.foreground||s.approvedOwner!==s.identity?.id||s.verified?.id!==s.approvedOwner||!s.connectionConsent||s.session?.id!==s.approvedOwner||s.session.expires<=Date.now()||
   !(s.privacyTransportEnabled||s.casinoEnabled&&s.verified.permissions?.includes('personal'))){fsCasinoNativeTransition();return;}
  if(fsCasinoNativeEntry)return;
  const entry=make('section',null,identityBox,'fs-settings-section');entry.dataset.fsSettingsGroup='privacy';fsCasinoNativeEntry=entry;
  make('h3','Private Casino history',entry);
  const launch=make('button','Open Russian Roulette history',entry);launch.type='button';
  const close=make('button','Close private history',entry);close.type='button';
  const host=make('div',null,entry);
  close.addEventListener('click',e=>{if(e.isTrusted===true&&fsCasinoNativeEntry===entry){fsCasinoNativePilot?.transition();host.replaceChildren();launch.textContent='Open Russian Roulette history';}});
  launch.addEventListener('click',e=>{
   if(e.isTrusted!==true||fsCasinoNativeEntry!==entry||!fsCasinoNativeState().foreground)return;
   try{
    if(!fsCasinoNativePilot)fsCasinoNativePilot=fsCreateCasinoRuntime().createNativeRrPilot({readState:fsCasinoNativeState,readKey:()=>PDA_KEY,
     workerHttp,baseUrl:V3,make,toolbar:fsToolbar,metricCard:fsMetricCard,setWorkspaceState:fsSetWorkspaceState,
     scheduleExpiry:(fn,ms)=>setTimeout(fn,ms),cancelExpiry:clearTimeout});
    host.replaceChildren();
    const result=fsCasinoNativePilot.mount(host);
    if(result.status!=='MOUNTED')make('p','Private history unavailable.',host,'sx-caption');
    launch.textContent='Reopen Russian Roulette history';
   }catch{fsCasinoNativeTransition();}
  });
  const events=[[window,'blur'],[window,'pagehide'],[window,'offline'],[window,'popstate'],[window,'hashchange'],[window,'storage'],[document,'visibilitychange']];
  const revoke=()=>fsCasinoNativeTransition();
  fsCasinoNativeCleanup=()=>{for(const [target,type] of events)target.removeEventListener(type,revoke);};
  for(const [target,type] of events)target.addEventListener(type,revoke);
 }catch{fsCasinoNativeTransition();}
}
