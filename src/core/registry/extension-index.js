// Generated dormant module extension index; admission is disabled.
function fsCreateExtensionIndex(dependencies){
// Development-only declarative extension index; no handlers or runtime activation.
// The caller must supply trusted current admission; manifest ownership is not permission.
const idPattern=/^[a-z][a-z0-9]*(?:[.-][a-z][a-z0-9]*)+$/;
const surfaces=new Set(['route','widget','header','search','command','profile','notification','settings','page-panel','diagnostic','deep-link']);
const fields=['id','moduleId','surface','capability'];
function createExtensionIndex({registry,contributions,authorize=()=>false}={}){
 if(!registry||typeof registry.list!=='function'||!Array.isArray(contributions)||typeof authorize!=='function')throw Error('Invalid extension index dependencies');
 const modules=new Map(),claims=new Map(),entries=new Map();
 for(const m of registry.list()){
  if(!m||typeof m.id!=='string'||!idPattern.test(m.id)||modules.has(m.id)||
     !Array.isArray(m.extensions)||!Array.isArray(m.capabilities))throw Error('Invalid module extension metadata');
  modules.set(m.id,new Set(m.capabilities));
  for(const id of m.extensions){
   if(typeof id!=='string'||!idPattern.test(id)||claims.has(id))throw Error('Ambiguous extension declaration');
   claims.set(id,m.id);
  }
 }
 for(const row of contributions){
  if(!row||typeof row!=='object'||Array.isArray(row)||Reflect.ownKeys(row).length!==fields.length||
     !fields.every(k=>Object.hasOwn(row,k)))throw Error('Invalid extension descriptor');
  const {id,moduleId,surface,capability}=row;
  if(typeof id!=='string'||!idPattern.test(id)||typeof moduleId!=='string'||claims.get(id)!==moduleId||
     entries.has(id)||!surfaces.has(surface)||typeof capability!=='string'||!idPattern.test(capability)||
     !modules.get(moduleId)?.has(capability))throw Error('Unregistered or incompatible extension');
  entries.set(id,Object.freeze({id,moduleId,surface,capability}));
 }
 const ordered=Object.freeze([...entries.values()].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0));
 const allowed=row=>{try{return authorize(row)===true;}catch{return false;}};
 // Re-check every discovery/read. Previously returned metadata is not a grant.
 // A future invocation adapter must independently authorize at point of use.
 return Object.freeze({
  list:surface=>Object.freeze(surfaces.has(surface)?ordered.filter(r=>r.surface===surface&&allowed(r)):[]),
  get:id=>{const row=typeof id==='string'?entries.get(id):null;return row&&allowed(row)?row:null;}
 });
}
 return createExtensionIndex({...dependencies,authorize:()=>false});
}
