'use strict';
// Isolated composition of the validated single-module pilot components.
// No mount, storage or request occurs until the caller explicitly loads.
const {createPreferencePilotScope,PILOT_ID}=require('./module-preference-pilot-scope.cjs');
const {createModulePreferencePolicy}=require('./module-preference-policy.cjs');
const {createPreferenceTransport}=require('./module-preference-transport.cjs');
const {createModuleSettingsController}=require('./module-settings-controller.cjs');
const metadata=Object.freeze([Object.freeze({id:PILOT_ID,label:'Gym Training Summary',group:'Training',description:'Show your available gym trains in the FactionStaxx status display.'})]);
function createPilotSettings(dependencies){
 const bridge=createPreferencePilotScope(dependencies);
 const policy=createModulePreferencePolicy([{id:PILOT_ID,defaultEnabled:true,mandatory:false}]);
 const transport=createPreferenceTransport({request:bridge.request,currentScope:bridge.currentScope});
 const controller=createModuleSettingsController({policy,metadata,transport,currentScope:bridge.currentScope,currentAuthority:bridge.currentAuthority});
 // Only an explicit, current, successfully loaded preference can suppress
 // the existing presentation. Missing data, disabled pilot and unavailable
 // access preserve legacy behavior; this never grants module access.
 function presentationPreference(){
  const s=controller.snapshot();
  if(s.busy||!['READY','SAVED','UNCHANGED','CONFLICT'].includes(s.status))return null;
  const row=s.groups.flatMap(group=>group.rows).find(row=>row.id===PILOT_ID&&row.editable===true);
  return row?row.checked:null;
 }
 return Object.freeze({controller,presentationPreference});
}
module.exports={createPilotSettings};
