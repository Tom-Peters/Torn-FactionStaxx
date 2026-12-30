'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const paths=['development/attack-assistant/pilot-admission.cjs','development/attack-assistant/transport-lifecycle.cjs','development/attack-assistant/account-consent.cjs','development/attack-assistant/shell-account.cjs'];
function renderAttackTransport(read){
 const aliases=new Map([['development/module-resource-scope.cjs','shared']]),parts=[];
 for(const file of paths){
  let body=read(file);if(typeof body!=='string'||!body.endsWith('\n'))throw Error('Missing transport source: '+file);
  body=body.replace(/require\('(\.\/|\.\.\/)([a-z-]+)\.cjs'\)/g,(_,prefix,name)=>{
   const dependency=(prefix==='../'?'development/':'development/attack-assistant/')+name+'.cjs';
   if(!aliases.has(dependency))throw Error('Unexpected transport dependency: '+dependency);
   return aliases.get(dependency);
  });
  const exports=/^module\.exports=(\{[A-Za-z0-9_, ]+\});\n$/m;
  if(!exports.test(body))throw Error('Invalid transport exports');
  body=body.replace(exports,'return $1;\n');
  if(/\brequire\s*\(|\bmodule\.exports\b|\bexports\./.test(body))throw Error('Unsupported transport source');
  const alias='part'+parts.length;aliases.set(file,alias);parts.push(' const '+alias+'=(()=>{\n'+body+' })();\n');
 }
 const result='// Generated Attack Assistant transport lifecycle; no automatic activation.\nfunction fsCreateAttackTransportFactories(){\n const shared=fsCreateSharedModuleFactories();\n'+parts.join('')+
 ' return {createTransport:part1.createAttackTransportLifecycle,createAccount:part3.createAttackShellAccount};\n}\n'+
 'function fsCreateAttackTransportLifecycle(dependencies){return fsCreateAttackTransportFactories().createTransport(dependencies);}\n'+
 'let fsAttackAccountOwner=null,fsAttackTransportTransitioning=false,fsAttackTransportInstance=null,fsAttackSettingsRefreshQueued=false,fsAttackPageHref=null,fsAttackPageEpoch=0;\n'+
 "function fsAttackAdvancePageEpoch(){if(fsAttackPageEpoch<Number.MAX_SAFE_INTEGER)fsAttackPageEpoch++;else fsAttackPageEpoch=NaN;}\n"+
 "function fsAttackReadPageToken(){try{const href=location.href;if(typeof href!=='string'||!href)return null;if(href!==fsAttackPageHref){fsAttackPageHref=href;fsAttackAdvancePageEpoch();}return fsAttackPageEpoch>0&&Number.isSafeInteger(fsAttackPageEpoch)?String(fsAttackPageEpoch):null;}catch{return null;}}\n"+
 "function fsAttackReadAccountAuthority(){const pageToken=fsAttackReadPageToken();return {identity,verified,session,connectionEpoch,foreground:!document.hidden&&!connecting&&!!pageToken,pageToken,connectionConsent:!!identity?.id&&!connecting&&!document.hidden&&consentFor(identity.id)};}\n"+
 "function fsAttackEnsureAccountOwner(){try{if(!fsAttackAccountOwner)fsAttackAccountOwner=fsCreateAttackTransportFactories().createAccount({readAuthority:fsAttackReadAccountAuthority,onInvalidate:()=>{if(typeof fsAttackDropCombatSettings==='function')fsAttackDropCombatSettings();if(!fsAttackTransportTransitioning)fsAttackTransportOwner()?.transition();},window,document,storage:localStorage,onContextChange:fsAttackAdvancePageEpoch,defaultUseOnConsent:true,readSaved:typeof fsAttackReadSavedChoices==='function'?fsAttackReadSavedChoices:undefined,saveChoices:typeof fsAttackSaveChoices==='function'?fsAttackSaveChoices:undefined,clearSaved:typeof fsAttackClearSavedChoices==='function'?fsAttackClearSavedChoices:undefined});return fsAttackAccountOwner;}catch{return null;}}\n"+
 "function fsAttackOpenAccountSettings(){return fsAttackEnsureAccountOwner()?.openSettings()??null;}\n"+
 "function fsAttackAccountSnapshot(){return fsAttackAccountOwner?.snapshot()??{available:false,actorId:null,featureConsent:false,attackDeveloperOptIn:false,consentEpoch:0};}\n"+
 "function fsAttackSetAccountChoice(ticket,choice,value){return fsAttackAccountOwner?.setChoice(ticket,choice,value)===true;}\n"+
 "function fsAttackCloseAccountSettings(ticket){fsAttackAccountOwner?.closeSettings(ticket);}\n"+
 "function fsAttackReadAdmissionState(){return fsAttackAccountOwner?.readState()??{connectionConsent:false,featureConsent:false,attackDeveloperOptIn:false,consentEpoch:0};}\n"+
 'function fsAttackTransportOwner(){return fsAttackTransportInstance;}\n'+
 "function fsAttackQueueSettingsRefresh(){if(fsAttackSettingsRefreshQueued)return;fsAttackSettingsRefreshQueued=true;void Promise.resolve().then(()=>{fsAttackSettingsRefreshQueued=false;if(typeof fsAttackRenewCommand==='function')fsAttackRenewCommand();if(typeof fsAttackSyncCombatSettings==='function')fsAttackSyncCombatSettings();}).catch(()=>{});}\n"+
 "function fsAttackEnsureTransport(route,method,auth){if(fsAttackTransportInstance)return fsAttackTransportInstance;if(route!=='me'||method!=='GET'||!fsAttackAccountOwner)return null;try{const s=fsAttackReadAdmissionState(),g=s.verified?.attackAssistantPilot,id=s.identity?.id;if(s.featureConsent!==true||s.attackDeveloperOptIn!==true||s.session?.token!==auth||g?.version!==1||g.enabled!==true||!['developer','member'].includes(g.audience)||g.playerId!==id||!Array.isArray(g.modules)||g.modules.length!==1||g.modules[0]!=='feature.attack-assistant')return null;fsAttackTransportInstance=fsCreateAttackTransportLifecycle({readState:fsAttackReadAdmissionState,now:Date.now,elapsedNow:()=>performance.now(),setTimer:(fn,ms)=>setTimeout(fn,ms),clearTimer:handle=>clearTimeout(handle),onChange:fsAttackQueueSettingsRefresh});return fsAttackTransportInstance;}catch{return null;}}\n"+
 'function fsAttackTransportDispatch(route,method,auth,send){const owner=fsAttackEnsureTransport(route,method,auth);return owner?owner.dispatch(route,method,auth,send):send();}\n'+
 "function fsAttackTransportTransition(){if(fsAttackTransportTransitioning)return;fsAttackTransportTransitioning=true;try{if(typeof fsAttackDropCombatSettings==='function')fsAttackDropCombatSettings();fsAttackAccountOwner?.transition();fsAttackTransportOwner()?.transition();}finally{fsAttackTransportTransitioning=false;}}\n";
 if(/[^\x00-\x7f]/.test(result))throw Error('Non-ASCII transport source');
 new vm.Script(result);return result;
}
if(require.main===module){const root=path.resolve(__dirname,'../..');process.stdout.write(renderAttackTransport(p=>fs.readFileSync(path.join(root,p),'utf8')));}
module.exports={renderAttackTransport};
