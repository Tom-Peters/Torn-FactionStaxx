// Settings delegates to the single shared factory; no automatic activation.
function fsCreateModulePreferencePilot(dependencies){
 const factories=fsCreateSharedModuleFactories(),settings=factories.createSettings(dependencies);
 return Object.freeze({controller:settings.controller,presentationPreference:settings.presentationPreference,
  mount:host=>factories.mountSettings(host,settings.controller,dependencies.onPreferenceChange),
  bindGymSummary:()=>fsBindGymSummaryPreference(settings.presentationPreference)});
}
