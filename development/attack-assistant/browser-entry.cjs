'use strict';
// Browser composition root. Construction alone does not register or activate.
const {createAttackShellBinding}=require('./shell-binding.cjs');
const {createAttackRegistryEntry}=require('./registry-entry.cjs');
const {createAttackShellSignals,createAttackShellRegistration}=require('./shell-registration.cjs');
const {createNativeHandoff}=require('./native-handoff.cjs');
const {projectRuntimeInput}=require('./runtime-input.cjs');
const {createAttackLifecycleAdapter}=require('./lifecycle-adapter.cjs');
const {createUnifiedAttackAssistant}=require('./module.cjs');
const {createVerificationBridge}=require('./verification-bridge.cjs');
const {adaptExistingFS}=require('./fs-adapter.cjs');
const {measureProtectedBar}=require('./protected-layout.cjs');
const {createAttackRuntimeServices}=require('./runtime-services.cjs');
const {createAttackPreferencePolicy}=require('./preferences.cjs');
const {createNativeProducerAdapters}=require('./native-producers.cjs');
const {createNativeEvidenceInput}=require('./native-evidence-buffer.cjs');
const parts=Object.freeze({createAttackShellSignals,createAttackShellRegistration,createNativeHandoff,projectNativeObservations:projectRuntimeInput,createAttackLifecycleAdapter,createUnifiedAttackAssistant,createVerificationBridge,adaptExistingFS,measureProtectedBar});
function createAttackBrowserCandidate({manager,isAdmitted,isHostAvailable,runtime,document,readInput,readStatusHost,helpers,services}={}){
 const evidence=createNativeEvidenceInput({runtime,isAdmitted,readInput});
 const binding=createAttackShellBinding({runtime,document,readInput:evidence.read,readStatusHost,helpers,services,parts});
 const entry=createAttackRegistryEntry({binding,manager,runtime,isAdmitted,isHostAvailable});
 return Object.freeze({...entry,captureNativeEvidence:evidence.capture,recordNativeEvidence:evidence.record,retireNativeEvidence:evidence.close});
}
function createRuntime(dependencies){return createAttackRuntimeServices({...dependencies,policy:createAttackPreferencePolicy()});}
module.exports={createAttackBrowserCandidate,createRuntime,createNativeProducerAdapters,projectRuntimeInput,createNativeEvidenceInput};
