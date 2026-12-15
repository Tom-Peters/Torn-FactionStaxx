'use strict';
// Advisory dependency planner for explicitly authorized consumers. No runtime or API authority.
function planSharedServices(services,consumers,activeIds=[]){
 if(!Array.isArray(services)||!Array.isArray(consumers)||!Array.isArray(activeIds))throw Error('Invalid service plan');
 const byId=new Map(),seen=new Set(),visiting=new Set(),visited=new Set(),ordered=[];
 const validIds=ids=>Array.isArray(ids)&&ids.every(id=>typeof id==='string'&&id.length>0)&&new Set(ids).size===ids.length;
 for(const service of services){
  if(!service||typeof service.id!=='string'||!service.id||byId.has(service.id)||!validIds(service.requires))throw Error('Invalid service declaration');
  byId.set(service.id,service);
 }
 function visit(id){
  if(visiting.has(id))throw Error('Service dependency cycle');
  if(visited.has(id))return;
  const service=byId.get(id);if(!service)throw Error('Missing service dependency');
  visiting.add(id);for(const dep of service.requires)visit(dep);
  visiting.delete(id);visited.add(id);ordered.push(id);
 }
 for(const id of byId.keys())visit(id);
 if(!validIds(activeIds)||activeIds.some(id=>!byId.has(id)))throw Error('Invalid active services');
 const active=new Set(activeIds),needed=new Set(),decisions=[];
 function collect(id,closure){
  if(closure.has(id))return;
  closure.add(id);for(const dep of byId.get(id).requires)collect(dep,closure);
 }
 for(const consumer of consumers){
  if(!consumer||typeof consumer.id!=='string'||!consumer.id||seen.has(consumer.id)||!validIds(consumer.requires)||consumer.requires.some(id=>!byId.has(id)))throw Error('Invalid service consumer');
  seen.add(consumer.id);
  let reason='SELECTED';const closure=new Set();
  if(consumer.permitted!==true)reason='PERMISSION_REQUIRED';
  else if(consumer.available!==true)reason='CONSUMER_UNAVAILABLE';
  else if(consumer.enabled!==true)reason='DISABLED';
  else if(consumer.requested!==true)reason='NOT_REQUESTED';
  else{
   for(const id of consumer.requires)collect(id,closure);
   if([...closure].some(id=>byId.get(id).permitted!==true))reason='DEPENDENCY_PERMISSION_REQUIRED';
   else if([...closure].some(id=>byId.get(id).available!==true))reason='DEPENDENCY_UNAVAILABLE';
   else for(const id of closure)needed.add(id);
  }
  decisions.push(Object.freeze({id:consumer.id,selected:reason==='SELECTED',reason}));
 }
 const freeze=Object.freeze;
 return freeze({consumers:freeze(decisions),
  required:freeze(ordered.filter(id=>needed.has(id))),
  start:freeze(ordered.filter(id=>needed.has(id)&&!active.has(id))),
  retain:freeze(ordered.filter(id=>needed.has(id)&&active.has(id))),
  stop:freeze(ordered.filter(id=>active.has(id)&&!needed.has(id)).reverse())});
}
module.exports={planSharedServices};
