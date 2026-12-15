'use strict';
// Fixture-only preference policy. No storage, network, account or authorization authority.
function createModulePreferencePolicy(declarations){
 if(!Array.isArray(declarations))throw Error('Invalid module preferences');
 const catalog=new Map();
 for(const item of declarations){
  if(!item||typeof item.id!=='string'||!item.id||catalog.has(item.id)||typeof item.defaultEnabled!=='boolean'||typeof item.mandatory!=='boolean')throw Error('Invalid preference declaration');
  catalog.set(item.id,Object.freeze({id:item.id,defaultEnabled:item.defaultEnabled,mandatory:item.mandatory}));
 }
 function normalize(record){
  if(!record||record.version!==1||!record.values||typeof record.values!=='object'||Array.isArray(record.values))throw Error('Invalid preference record');
  const values=Object.create(null);
  for(const [id,item] of catalog){
   const stored=Object.hasOwn(record.values,id)?record.values[id]:undefined;
   if(stored!==undefined&&typeof stored!=='boolean')throw Error('Invalid preference value');
   values[id]=item.mandatory|| (stored===undefined?item.defaultEnabled:stored);
  }
  return Object.freeze({version:1,values:Object.freeze(values)});
 }
 function defaults(){return normalize({version:1,values:{}});}
 function change(record,id,enabled){
  const item=catalog.get(id);
  if(!item||typeof enabled!=='boolean')throw Error('Invalid preference change');
  if(item.mandatory&&!enabled)throw Error('Mandatory module cannot be disabled');
  const current=normalize(record);
  return normalize({version:1,values:{...current.values,[id]:enabled}});
 }
 function resolve(record,authority){
  if(!authority||typeof authority!=='object'||Array.isArray(authority))throw Error('Invalid module authority');
  const current=normalize(record);
  return Object.freeze([...catalog.values()].map(item=>{
   const access=Object.hasOwn(authority,item.id)?authority[item.id]:null;
   const permitted=access?.permitted===true,available=access?.available===true;
   const preferred=current.values[item.id];
   const reason=!permitted?'PERMISSION_REQUIRED':!available?'FEATURE_UNAVAILABLE':!preferred?'DISABLED':'ENABLED';
   return Object.freeze({id:item.id,preferred,mandatory:item.mandatory,permitted,available,enabled:reason==='ENABLED',reason});
  }));
 }
 return Object.freeze({defaults,normalize,change,resolve});
}
module.exports={createModulePreferencePolicy};
