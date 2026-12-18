'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
function renderAttackOwner(read){
 let body=read('development/attack-assistant/runtime-owner.cjs');
 const imports="const {createActivationExecutor}=require('../module-activation-executor.cjs');\nconst {createContextActivationCoordinator}=require('../context-activation-coordinator.cjs');\n";
 if(body.split(imports).length!==2)throw Error('Unexpected owner imports');
 body=body.replace(imports,'const {createActivationExecutor,createContextActivationCoordinator}=fsCreateSharedModuleFactories();\n');
 const end='module.exports={createAttackRuntimeOwner};\n';
 if(!body.endsWith(end))throw Error('Unexpected owner exports');
 body=body.slice(0,-end.length);
 const result='// Generated Attack Assistant owner; no automatic activation.\nfunction fsCreateAttackRuntimeOwner(dependencies){\n'+body+' return createAttackRuntimeOwner({...dependencies,candidate:{readFFState:fsAttackReadFFState,...dependencies?.candidate}});\n}\n'+
 'let fsAttackRuntimeInstance=null;\n'+
 "const fsAttackNativeLimits=Object.freeze({authorizationMs:60000,energyMs:10000,locationMs:15000,chainMs:15000,ffMs:86400000,ffSourceMs:2419200000,fightMs:5000,historyMs:300000,orderMs:90000,statusMs:15000,relationshipMs:15000,reservationMs:60000,discoveryMs:90000});\n"+
 "function fsAttackReadNativeInput(s){try{const t=fsAttackTransportOwner()?.guardedState();if(!s?.foreground||!t?.pilotEnabled||t.pilotPlayerId!==s.actorId||t.identity?.id!==s.actorId||t.session?.token!==s.auth||t.pageToken!==s.pageToken||t.authorizationAt!==s.authorizationAt||!Number.isSafeInteger(s.authorizationAt)||s.authorizationAt<=0||!Number.isSafeInteger(faction)||faction<=0)return null;return {now:s.now,actorId:s.actorId,epoch:s.epoch,pageToken:s.pageToken,identity:t.identity,verified:t.verified,session:t.session,scope:{actorId:s.actorId,epoch:s.epoch,pageToken:s.pageToken,permitted:true,consent:true,at:s.authorizationAt},sourceScope:{actorId:s.actorId,epoch:s.epoch,pageToken:s.pageToken,factionId:faction},limits:fsAttackNativeLimits,adviceReference:typeof currentWarAdvice==='function'?currentWarAdvice(s.now):null,decisionReference:typeof fsLocalWarDecision==='object'?fsLocalWarDecision:null,sources:{},opponentEvidence:{},combatEvidence:{},skips:[]};}catch{return null;}}\n"+
 "function fsAttackRuntimeOwner(){try{const transport=fsAttackTransportOwner();if(transport?.approvedPlayer()==null)return null;if(!fsAttackRuntimeInstance){const manager={snapshot:()=>({revision:0,contexts:[],foreground:transport.guardedState().foreground===true}),subscribe:()=>()=>{}};fsAttackRuntimeInstance=fsCreateAttackRuntimeOwner({transport,factories:fsCreateAttackAssistantFactories(),manager,request:v3Request,readFaction:()=>faction,candidate:{document,readInput:fsAttackReadNativeInput,readStatusHost:()=>null,isHostAvailable:()=>false,helpers:{place:fsNativePlace}}});}return fsAttackRuntimeInstance;}catch{return null;}}\n"+
 "function fsAttackDropWarPolicySettings(){try{fsAttackRuntimeInstance?.dropWarPolicySettings();}catch{}}\n"+
 "function fsAttackRefreshWarPolicySettings(host,readVisible){try{return fsAttackRuntimeOwner()?.refreshWarPolicySettings({document,host,readVisible})===true;}catch{return false;}}\n"+
 "function fsAttackAcceptRuntimePreference(record,at,scope){try{const a=fsAttackAdmittedSettings();if(!a||scope?.actorId!==a.actorId||scope.auth!==a.auth||scope.epoch!==JSON.stringify([a.connectionEpoch,a.consentEpoch,a.admissionEpoch]))return false;return fsAttackRuntimeOwner()?.acceptPreferences(record,at)===true;}catch{return false;}}\n"+
 'async function fsAttackRuntimeShellTick(){try{const owner=fsAttackRuntimeOwner();return owner?await owner.tick()===true:false;}catch{return false;}}\n'+
 'function fsAttackRuntimeNativeRefresh(){try{const owner=fsAttackRuntimeOwner();return owner?owner.nativeRefresh()===true:false;}catch{return false;}}\n'+
 'function fsAttackCaptureNativeEvidence(){try{return fsAttackRuntimeOwner()?.captureNativeEvidence()??null;}catch{return null;}}\n'+
 'function fsAttackRecordNativeEvidence(kind,ticket,input){try{return fsAttackRuntimeOwner()?.recordNativeEvidence(kind,ticket,input)===true;}catch{return false;}}\n'+
 "function fsAttackRecordOfficialChain(ticket,body,parsed,now){if(!ticket||!Number.isSafeInteger(now)||now<=0)return false;const raw=body?.timestamp;if(!Number.isSafeInteger(raw)||raw<=0)return false;const at=raw<1e12?raw*1000:raw;if(!Number.isSafeInteger(at)||at>now)return false;return fsAttackRecordNativeEvidence('chain',ticket,{at,value:parsed});}\n"+
 "function fsAttackRecordPersonalHistory(ticket,body,requestedAt,now){if(!ticket||!Array.isArray(body?.attacks)||!Number.isSafeInteger(requestedAt)||requestedAt<=0||!Number.isSafeInteger(now)||requestedAt>now)return false;let at=requestedAt;if(Object.hasOwn(body,'timestamp')){const raw=body.timestamp;if(!Number.isSafeInteger(raw)||raw<=0)return false;const observed=raw<1e12?raw*1000:raw;if(!Number.isSafeInteger(observed)||observed>now)return false;at=Math.min(at,observed);}return fsAttackRecordNativeEvidence('history',ticket,{at,body});}\n"+
 "function fsAttackReadFFState(){try{if(!fsCombatAllowed()||!fsCombatPref('ff')||!fsCombatPref('ff-consent'))return null;const key=fsFFKey(),cacheScope=fsFFRequestScope(key);if(!cacheScope)return null;return {key,cacheScope,combatEpoch:fsCombatEpoch,consent:true,enabled:true,rows:fsFFDeviceScope===cacheScope?fsFFCache:null};}catch{return null;}}\n"+
 "function fsAttackCaptureFFOwner(key){try{return fsAttackRuntimeOwner()?.captureFFOwner(key)??null;}catch{return null;}}\n"+
 "function fsAttackConfirmFFOwner(ticket,body,at){try{return !!ticket&&fsAttackRuntimeOwner()?.confirmFFOwner(ticket,{playerId:(body?.profile||body?.basic)?.id,at,source:'torn-basic'})===true;}catch{return false;}}\n";
 if(/[^\x00-\x7f]/.test(result)||/\brequire\s*\(|\bmodule\.exports\b/.test(result))throw Error('Invalid owner source');
 new vm.Script(result);return result;
}
if(require.main===module){const root=path.resolve(__dirname,'../..');process.stdout.write(renderAttackOwner(p=>fs.readFileSync(path.join(root,p),'utf8')));}
module.exports={renderAttackOwner};
