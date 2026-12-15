'use strict';
// Pure advisory selection of native page mounts. Not permission authority or a runtime executor.
function planContextualMounts(rules,snapshot){
 if(!Array.isArray(rules)||!snapshot||!Array.isArray(snapshot.contexts)||typeof snapshot.foreground!=='boolean')throw Error('Invalid context plan');
 if(snapshot.contexts.some(value=>typeof value!=='string'))throw Error('Invalid context');
 const seen=new Set(),contexts=new Set(snapshot.contexts),decisions=[];
 for(const rule of rules){
  if(!rule||typeof rule.id!=='string'||!rule.id||seen.has(rule.id)||!Array.isArray(rule.contexts)||!rule.contexts.length||rule.contexts.some(value=>typeof value!=='string'||!value))throw Error('Invalid mount rule');
  seen.add(rule.id);
  let reason;
  // Only an explicit positive permission/availability/preference decision can select a mount.
  // Context, presets and UI flags never grant authority.
  if(rule.permitted!==true)reason='PERMISSION_REQUIRED';
  else if(rule.available!==true)reason='FEATURE_UNAVAILABLE';
  else if(rule.enabled!==true)reason='DISABLED';
  else if(!snapshot.foreground)reason='BACKGROUND';
  else if(!rule.contexts.some(value=>contexts.has(value)))reason='CONTEXT_MISMATCH';
  else reason='SELECTED';
  decisions.push(Object.freeze({id:rule.id,selected:reason==='SELECTED',reason}));
 }
 return Object.freeze(decisions);
}
module.exports={planContextualMounts};
