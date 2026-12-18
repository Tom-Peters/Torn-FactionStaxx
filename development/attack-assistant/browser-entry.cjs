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
const {createAttackSettingsShell}=require('./settings-shell.cjs');
const {createFFEvidenceBridge}=require('./ff-evidence-bridge.cjs');
const {createReceiptConsentClient,createReceiptOffer}=require('./receipt-client.cjs');
const {createIntentJournal,createReceiptDelivery}=require('./intent-journal.cjs');
const {createReceiptSettingsShell}=require('./receipt-settings.cjs');
const {createWarPolicyBridge}=require('./war-policy-bridge.cjs');
const parts=Object.freeze({createAttackShellSignals,createAttackShellRegistration,createNativeHandoff,projectNativeObservations:projectRuntimeInput,createAttackLifecycleAdapter,createUnifiedAttackAssistant,createVerificationBridge,adaptExistingFS,measureProtectedBar});
function createAttackBrowserCandidate({manager,isAdmitted,isHostAvailable,runtime,document,readInput,readStatusHost,helpers,services,readFFState=()=>null}={}){
 const evidence=createNativeEvidenceInput({runtime,isAdmitted,readInput});
 const ffCurrent=()=>{if(isAdmitted()!==true)return null;const s=runtime.current(),f=readFFState();return s&&f?{...s,key:f.key,cacheScope:f.cacheScope,combatEpoch:f.combatEpoch,consent:f.consent,enabled:f.enabled}:null;};
 const ff=createFFEvidenceBridge({current:ffCurrent});
 function captureFF(key){const s=ffCurrent();return s&&s.key===key?ff.capture():null;}
 function read(s){
  const raw=evidence.read(s);if(!raw)return null;
  let verifiedFF=null;try{verifiedFF=ff.snapshot(readFFState()?.rows);}catch{}
  return {...raw,sourceScope:raw.sourceScope?{...raw.sourceScope,ffGeneration:verifiedFF?.ownerGeneration}:raw.sourceScope,opponentEvidence:{...raw.opponentEvidence,ff:verifiedFF}};
 }
 const binding=createAttackShellBinding({runtime,document,readInput:read,readStatusHost,helpers,services,parts});
 const entry=createAttackRegistryEntry({binding,manager,runtime,isAdmitted,isHostAvailable});
 return Object.freeze({...entry,readNativeProjection(){try{const s=runtime.current();if(isAdmitted()!==true||!s?.foreground)return null;const raw=read(s),out=raw?projectRuntimeInput(raw,helpers):null,after=runtime.current();return out&&isAdmitted()===true&&after?.actorId===s.actorId&&after.epoch===s.epoch&&after.pageToken===s.pageToken&&after.auth===s.auth?out:null;}catch{return null;}},captureNativeEvidence:evidence.capture,recordNativeEvidence:evidence.record,captureFFOwner:captureFF,confirmFFOwner:ff.confirmOwner,retireNativeEvidence(){evidence.close();ff.close();}});
}
function createRuntime(dependencies){return createAttackRuntimeServices({...dependencies,policy:createAttackPreferencePolicy()});}
module.exports={createAttackBrowserCandidate,createRuntime,createNativeProducerAdapters,projectRuntimeInput,createNativeEvidenceInput,createAttackSettingsShell,createReceiptConsentClient,createReceiptOffer,createIntentJournal,createReceiptDelivery,createReceiptSettingsShell,createWarPolicyBridge};
