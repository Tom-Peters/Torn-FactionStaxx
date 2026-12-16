'use strict';
// Static browser composition from tested Casino modules. No runtime require,
// remote code or activation. The current release gate is deliberately false.
const {games}=require('./casino-module-foundation.cjs');
function section(source,from,to){
 const a=source.indexOf(from),b=source.indexOf(to,a+from.length);
 if(a<0||b<0||source.indexOf(from,a+from.length)>=0)throw Error('Unexpected Casino runtime source boundary');
 return source.slice(a,b).trimEnd();
}
function renderCasinoRuntimeSource(read){
 const foundation=read('development/casino-module-foundation.cjs');
 const settings=read('development/casino-settings-candidate.cjs');
 const transport=read('development/casino-private-client-transport.cjs');
 const navigation=read('development/casino-navigation-lifecycle.cjs');
 const admission=section(read('development/casino-owner-admission-handshake.cjs'),'const plain=','module.exports=');
 const withdrawal=section(read('development/casino-privacy-withdrawal.cjs'),'function createCasinoWithdrawal(','module.exports=');
 const fence=section(read('development/casino-privacy-fence.cjs'),'function createCasinoPrivacyFence(','module.exports=');
 const scope=section(read('development/casino-private-scope.cjs'),'function createCasinoPrivateScope(','module.exports=');
 const authority=section(read('development/casino-scope-lifecycle.cjs'),'function createCasinoScopeLifecycle(','module.exports=');
 const connection=section(read('development/casino-authority-connection.cjs'),'function createCasinoAuthorityConnection(','module.exports=');
 const coreTransport=section(read('development/casino-core-transport.cjs'),'function createCasinoCoreTransport(','module.exports=');
 const historyClient=section(read('development/casino-rr-history-client.cjs'),'const exact=','module.exports=');
 const historyDashboard=section(read('development/casino-rr-history-dashboard.cjs'),'function createRrHistoricalDashboard(','module.exports=');
 const historyWorkspace=section(read('development/casino-rr-history-workspace.cjs'),'function createRrHistoryWorkspace(','module.exports=');
 const historyAdmission=section(read('development/casino-history-admission.cjs'),'const exact=','module.exports=');
 const rrImport=section(read('development/casino-rr-import-transport.cjs'),'const exact=','module.exports=');
 const rrController=section(read('development/casino-rr-pilot-controller.cjs'),'function createRrPilotController(','module.exports=');
 const rrView=section(read('development/casino-rr-pilot-view.cjs'),'function createRrPilotView(','module.exports=');
 const rrNative=section(read('development/casino-rr-native-bridge.cjs'),'function createNativeRrPilot(','module.exports=');
 const nativeSettings=read('development/casino-rr-native-settings.js').trimEnd();
 const classify=section(foundation,'const routes=Object.freeze(','const validPlayer=');
 const normalize=section(settings,'const ids=new Set(','// Defaults are proposed');
 const client=section(transport,'const plain=','module.exports=');
 const lifecycle=section(navigation,'const validId=','module.exports=');
 const out=[
 '// Generated dormant Casino runtime; no automatic activation.',
 'function fsCasinoRuntimeEnabled(){return false;}',
 'function fsCreateCasinoRuntime(){',
 ' const games='+JSON.stringify(games)+';',
 ' const classifyCasinoCandidate=(()=>{',classify,'return classifyCasinoCandidate;})();',
 ' const normalizeCasinoSettings=(()=>{',normalize,'return normalizeCasinoSettings;})();',
 ' const transport=(()=>{',client,'return createCasinoPreferenceTransport;})();',
 ' const navigation=(()=>{',lifecycle,'return createCasinoNavigationLifecycle;})();',
 ' const admission=(()=>{',admission,'return createCasinoOwnerAdmission;})();',
 ' const withdrawal=(()=>{',withdrawal,'return createCasinoWithdrawal;})();',
 ' const createCasinoPrivacyFence=(()=>{',fence,'return createCasinoPrivacyFence;})();',
 ' const createCasinoPrivateScope=(()=>{',
 'const createCasinoOwnerAdmission=admission,createCasinoPreferenceTransport=transport,createCasinoNavigationLifecycle=navigation,createCasinoWithdrawal=withdrawal;',
 scope,'return createCasinoPrivateScope;})();',
 ' const createCasinoScopeLifecycle=(()=>{',authority,'return createCasinoScopeLifecycle;})();',
 ' const createCasinoAuthorityConnection=(()=>{',connection,'return createCasinoAuthorityConnection;})();',
 ' const createCasinoCoreTransport=(()=>{',coreTransport,'return createCasinoCoreTransport;})();',
 ' const rrHistory=(()=>{',historyClient,'return {createCasinoRrHistoryClient,readRrReport};})();',
 ' const createRrHistoricalDashboard=(()=>{','const {readRrReport}=rrHistory;',historyDashboard,'return createRrHistoricalDashboard;})();',
 ' const createRrHistoryWorkspace=(()=>{','const {createCasinoRrHistoryClient}=rrHistory;',historyWorkspace,'return createRrHistoryWorkspace;})();',
 ' const createCasinoHistoryAdmission=(()=>{',historyAdmission,'return createCasinoHistoryAdmission;})();',
 ' const createRrImportTransport=(()=>{',rrImport,'return createRrImportTransport;})();',
 ' const createRrPilotController=(()=>{',rrController,'return createRrPilotController;})();',
 ' const createRrPilotView=(()=>{',rrView,'return createRrPilotView;})();',
 ' const createNativeRrPilot=(()=>{',rrNative,'return createNativeRrPilot;})();',
 ' const gated=deps=>({...deps,readState:()=>({...deps.readState(),casinoEnabled:false})});',
 ' return Object.freeze({createNativeRrPilot:deps=>createNativeRrPilot({...deps,readState:()=>fsCasinoRuntimeEnabled()||fsCasinoPrivacyTransportEnabled()?({...deps.readState(),approvedOwner:fsCasinoApprovedOwner(),casinoEnabled:fsCasinoRuntimeEnabled(),privacyTransportEnabled:fsCasinoPrivacyTransportEnabled()}):({})}),createTransport:deps=>transport(gated(deps)),createNavigation:deps=>navigation(gated(deps)),createAdmission:deps=>admission(gated(deps)),createWithdrawal:deps=>withdrawal({...deps,readState:()=>({...deps.readState(),privacyTransportEnabled:false})}),createPrivateScope:deps=>createCasinoPrivateScope({...deps,readState:()=>({...deps.readState(),casinoEnabled:false,privacyTransportEnabled:false})}),createScopeLifecycle:()=>createCasinoScopeLifecycle({subscribe:()=>()=>{},createScope:()=>null}),createAuthorityConnection:()=>createCasinoAuthorityConnection({authority:{readState:()=>({}),subscribe:()=>()=>{}},context:{snapshot:()=>({revision:0,foreground:false}),subscribe:()=>()=>{}},request:()=>{throw Error(\'Casino runtime disabled\');},readRegistry:()=>null,mountDashboard:()=>null,mountSettings:()=>null}),createCoreTransport:()=>createCasinoCoreTransport({readState:()=>({}),request:()=>null}),createRrHistoryClient:()=>rrHistory.createCasinoRrHistoryClient({readState:()=>({}),request:()=>null}),createRrHistoryDashboard:()=>createRrHistoricalDashboard({make:()=>null,toolbar:()=>null,metricCard:()=>null,setWorkspaceState:()=>null,authority:{readState:()=>({}),subscribe:()=>()=>{}}}),createRrHistoryWorkspace:()=>createRrHistoryWorkspace({authority:{readState:()=>({}),subscribe:()=>()=>{}},request:()=>null,make:()=>null,toolbar:()=>null,metricCard:()=>null,setWorkspaceState:()=>null,scheduleExpiry:()=>null,cancelExpiry:()=>{}}),createHistoryAdmission:()=>createCasinoHistoryAdmission({readState:()=>({}),request:()=>null,blockHistoryAccess:()=>true}),createRrImportTransport:()=>createRrImportTransport({readState:()=>({}),readKey:()=>null,send:()=>null})});',
 '}',nativeSettings,''
 ].join('\n');
 if(/[^\x00-\x7f]|\brequire\s*\(|\bmodule\.exports\b/.test(out))throw Error('Unsafe Casino browser source');
 return out;
}
module.exports={renderCasinoRuntimeSource};
