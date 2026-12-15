function fsCreateModuleRegistry(catalog){
 const immutable=value=>{
  if(Array.isArray(value))return Object.freeze(value.map(immutable));
  if(value!==null&&typeof value==='object')return Object.freeze(Object.fromEntries(Object.entries(value).map(([k,v])=>[k,immutable(v)])));
  return value;
 };
 const snapshot=immutable(catalog);
 const byId=new Map(snapshot.modules.map(m=>[m.id,m]));
 return Object.freeze({snapshot:()=>snapshot,list:()=>snapshot.modules,get:id=>typeof id==='string'?byId.get(id)||null:null});
}
