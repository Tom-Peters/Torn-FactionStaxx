'use strict';
// Canonical shared runtime generator; no writes or live activation here.
const {renderCoordinatedPilotRuntime,coordinatedPilotSources,assemble,regions}=require('./sync-feature-sources.cjs');
const {validateCatalog}=require('./module-registry.cjs');
const CORE='src/core/registry/integration-runtime.js',SETTINGS='src/features/settings/module-pilot-runtime.js';
function renderRegisteredPilotFactories(read){
 const generated=renderCoordinatedPilotRuntime(read);
 if(generated!==read('development/coordinated-pilot-runtime.js'))throw Error('Coordinated artifact parity required');
 const header='// Generated development-only coordinated pilot; not installed.\nfunction fsCreateCoordinatedPilot(dependencies){\n';
 const alias=name=>{const i=coordinatedPilotSources.indexOf(name);if(i<0)throw Error('Missing shared component '+name);return 'part'+i;};
 const footer=' const lifecycle='+alias('pilot-resource-lifecycle')+'.createPilotResourceLifecycle(dependencies);\n'+
  ' const integration='+alias('pilot-settings-integration')+'.createPilotSettingsIntegration({...dependencies,lifecycle});\n'+
  ' return Object.freeze({lifecycle,integration});\n}\n';
 if(!generated.startsWith(header)||!generated.endsWith(footer))throw Error('Unexpected coordinated factory boundaries');
 const bodies=generated.slice(header.length,-footer.length);
 const core='// Generated shared module factories; no automatic activation.\nfunction fsCreateSharedModuleFactories(){\n'+bodies+
  ' return Object.freeze({createDormantDashboard:({registry,contributions,readEpoch,createElement,handlers})=>'+alias('module-dashboard-extension-boundary')+'.createDashboardExtensionBoundary({index:fsCreateExtensionIndex({registry,contributions}),readEpoch,createElement,handlers,isCurrent:()=>false}),createDormantExtensions:({registry,contributions,readEpoch,handlers,manager,readPlan})=>{\n'+
  ' const index=fsCreateExtensionIndex({registry,contributions});\n'+
  ' const invoker='+alias('module-extension-invoker')+'.createExtensionInvoker({index,readEpoch,handlers});\n'+
  ' const coordinator='+alias('module-extension-coordinator')+'.createExtensionCoordinator({index,readEpoch,handlers});\n'+
  ' const context='+alias('module-extension-context-runtime')+'.createContextualExtensionRuntime({manager,coordinator,index,readPlan});\n'+
  ' return Object.freeze({index,invoker,context});\n },createResourceScope:'+alias('module-resource-scope')+'.createResourceScope,createActivationExecutor:'+alias('module-activation-executor')+'.createActivationExecutor,createContextActivationCoordinator:'+alias('context-activation-coordinator')+'.createContextActivationCoordinator,createBoundary:'+alias('browser-activation-boundary')+'.createBrowserActivationBoundary,createSession:'+alias('verified-integration-session')+'.createVerifiedIntegrationSession,createTrainingRegistration:'+alias('training-context-registration')+'.createTrainingContextRegistration,resolveTrainingHost:'+alias('training-context-host')+'.resolveTrainingContextHost,createSettings:'+alias('module-pilot-settings')+'.createPilotSettings,mountSettings:'+alias('module-settings-controls')+'.mountModuleSettingsControls,createCoordinated:dependencies=>{\n'+
  footer.slice(0,-2)+' }});\n}\n'+
  'function fsCreateIntegrationFactories(){return fsCreateSharedModuleFactories();}\n'+
  'function fsCreateBrowserActivationBoundary(dependencies){return fsCreateIntegrationFactories().createBoundary(dependencies);}\n'+
  'function fsCreateVerifiedIntegrationSession({readState,now,platform,adapters,readPlan}){\n'+
  ' const factories=fsCreateIntegrationFactories();\n'+
  ' return factories.createSession({readState,now,createBoundary:({admitted})=>factories.createBoundary({platform,adapters,readPlan,admitted})});\n}\n'+
  'function fsCreateTrainingContextRegistration({platform,resolveAnchor,...dependencies}){\n'+
  ' const factories=fsCreateIntegrationFactories();\n'+
  ' return factories.createTrainingRegistration({...dependencies,resolveHost:()=>factories.resolveTrainingHost({platform,resolveAnchor})});\n}\n';
 const settings='// Settings delegates to the single shared factory; no automatic activation.\n'+
  'function fsCreateModulePreferencePilot(dependencies){\n'+
  ' const factories=fsCreateSharedModuleFactories(),settings=factories.createSettings(dependencies);\n'+
  ' return Object.freeze({controller:settings.controller,presentationPreference:settings.presentationPreference,\n'+
  '  mount:host=>factories.mountSettings(host,settings.controller,dependencies.onPreferenceChange),\n'+
  '  bindGymSummary:()=>fsBindGymSummaryPreference(settings.presentationPreference)});\n}\n';
 return Object.freeze({core,settings});
}
function prepareRegisteredPilot({read,bundle,manifests,appVersion,coreContract}){
 if(!bundle.includes('function fsModulePilotApprovedPlayer(){return null;}'))throw Error('Disabled production pilot gate required');
 const {core,settings}=renderRegisteredPilotFactories(read);
 const registry=manifests.find(m=>m.id==='core.registry'),settingsManifest=manifests.find(m=>m.id==='feature.settings');
 if(!registry||!settingsManifest||settingsManifest.optional.some(d=>d.id==='core.registry'))throw Error('Unexpected manifest state');
 const required=settingsManifest.required.filter(d=>d.id==='core.registry');
 if(required.length>1||required.some(d=>d.version!==registry.version))throw Error('Unexpected manifest state');
 const next=required.length?manifests:manifests.map(m=>m!==settingsManifest?m:{...m,required:[...m.required,{id:registry.id,version:registry.version}]});
 const report=validateCatalog(next,regions.map(r=>r.file),appVersion,coreContract);
 const candidate=assemble(bundle,file=>file===CORE?core:file===SETTINGS?settings:read(file),report);
 if(!candidate.includes('function fsModulePilotApprovedPlayer(){return null;}'))throw Error('Disabled pilot gate lost');
 return Object.freeze({candidate,core,settings,report,settingsManifest:next.find(m=>m.id==='feature.settings')});
}
module.exports={renderRegisteredPilotFactories,prepareRegisteredPilot};
