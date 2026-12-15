'use strict';
// Isolated settings presentation model. No DOM, persistence or authority grants.
function buildModuleSettingsView(policy,record,authority,metadata){
 if(!policy||typeof policy.resolve!=='function'||!Array.isArray(metadata))throw Error('Invalid settings model');
 const labels=new Map();
 for(const item of metadata){
  if(!item||typeof item.id!=='string'||!item.id||labels.has(item.id)||typeof item.label!=='string'||!item.label.trim()||typeof item.group!=='string'||!item.group.trim()||typeof item.description!=='string')throw Error('Invalid module presentation');
  labels.set(item.id,{label:item.label,group:item.group,description:item.description});
 }
 const groups=new Map();
 for(const state of policy.resolve(record,authority)){
  // Never expose restricted entries or infer authorization from presentation metadata.
  if(state.permitted!==true)continue;
  const item=labels.get(state.id);if(!item)continue;
  if(!groups.has(item.group))groups.set(item.group,[]);
  groups.get(item.group).push(Object.freeze({
   id:state.id,label:item.label,description:item.description,
   checked:state.preferred===true,effective:state.enabled===true,
   editable:state.mandatory!==true&&state.available===true,
   reason:state.available!==true?'FEATURE_UNAVAILABLE':state.mandatory===true?'MANDATORY':state.reason
  }));
 }
 return Object.freeze([...groups].map(([label,rows])=>Object.freeze({label,rows:Object.freeze(rows)})));
}
function changeModuleSetting(policy,record,authority,metadata,id,enabled){
 const rows=buildModuleSettingsView(policy,record,authority,metadata).flatMap(group=>group.rows);
 const row=rows.find(item=>item.id===id);
 if(!row||!row.editable||typeof enabled!=='boolean')throw Error('Module setting unavailable');
 return policy.change(record,id,enabled);
}
module.exports={buildModuleSettingsView,changeModuleSetting};
