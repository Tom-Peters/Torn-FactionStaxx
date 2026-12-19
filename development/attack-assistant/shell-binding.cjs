'use strict';
// Candidate registry binding; invokes no independent native observer or timer.
function createAttackShellBinding({runtime,document,readInput,readStatusHost,helpers,services,parts}={}){
 const {createAttackShellSignals,createAttackShellRegistration,createNativeHandoff,projectNativeObservations}=parts||{};
 if(!document||typeof runtime?.current!=='function'||typeof runtime?.snapshot!=='function'||[readInput,readStatusHost,createAttackShellSignals,createAttackShellRegistration,createNativeHandoff,projectNativeObservations].some(f=>typeof f!=='function'))throw TypeError('Attack shell binding dependencies required');
 let active=null;
 const match=(a,b)=>!!a&&!!b&&a.actorId===b.actorId&&a.epoch===b.epoch&&a.pageToken===b.pageToken&&a.auth===b.auth;
 function readHost(){
  const before=runtime.current(),h=readStatusHost(before);
  if(!before||before.foreground!==true||h?.verified!==true||h.resuming!==false||h.actorId!==before.actorId||h.epoch!==before.epoch||h.pageToken!==before.pageToken||h.barHost?.id!=='factionstaxx-status-host'||h.barHost.hidden||!h.barHost.isConnected||!h.bar?.isConnected||h.bar.parentElement!==h.barHost||!h.bar.classList?.contains('sx-bar')||h.barMain?.parentElement!==h.bar||!match(before,runtime.current()))return null;
  if(h.commandStrip===true){const c=h.commandHost,r=c?.parentElement;if(!c?.isConnected||c.hidden||!c.classList?.contains('fs-command-actions')||!r?.isConnected||r.hidden||!r.classList?.contains('fs-command-strip')||r.parentElement!==h.barHost)return null;}
  return {actorId:before.actorId,epoch:before.epoch,pageToken:before.pageToken,verified:true,resuming:false,barHost:h.barHost,bar:h.bar,barMain:h.barMain,...(h.commandStrip===true?{commandStrip:true,commandHost:h.commandHost}:{})};
 }
 function activate(scope){
  if(active||!scope?.isCurrent()||typeof scope.own!=='function')throw Error('Attack shell binding unavailable');
  const signals=createAttackShellSignals();
  const handoff=createNativeHandoff({runtime,signals,readInput,helpers,project:projectNativeObservations});
  const instance={signals,handoff,scope};
  active=instance;
  // Registered before module activation: scope LIFO removes mounted controls
  // and subscriptions before disposing the shared signal transport.
  try{
   scope.own(()=>{handoff.dispose();signals.dispose();if(active===instance)active=null;});
   const registration=createAttackShellRegistration({...services,document,runtime,signals,readHost,readObservations:handoff.readObservations,helpers,parts});
   registration.activate(scope);
  }catch(e){handoff.dispose();signals.dispose();if(active===instance)active=null;throw e;}
 }
 function admitted(){return active?.scope.isCurrent()?active:null;}
 return {id:'feature.attack-assistant',required:['core.registry'],initialize(){},activate,
  onShellTick(){return admitted()?.handoff.onShellTick()??Promise.resolve(false);},
  onNativeRefresh(){return admitted()?.handoff.onNativeRefresh()??false;}};
}
module.exports={createAttackShellBinding};
