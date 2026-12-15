'use strict';
// Isolated lifecycle prototype; intentionally not bundled or used by production.
const {createResourceScope}=require('./module-resource-scope.cjs');
function createLifecycleManager(adapters){
 const records=new Map();
 let busy=false;
 for(const adapter of adapters){
  if(!adapter||typeof adapter.id!=="string"||!adapter.id||records.has(adapter.id))throw Error("Invalid adapter ID");
  if(!Array.isArray(adapter.required)||new Set(adapter.required).size!==adapter.required.length||adapter.required.some(id=>typeof id!=="string"))throw Error("Invalid adapter dependencies");
  if(typeof adapter.initialize!=="function"||typeof adapter.activate!=="function")throw Error("Invalid adapter hooks");
  records.set(adapter.id,{id:adapter.id,required:[...adapter.required],initialize:adapter.initialize,activate:adapter.activate,state:"uninitialised",init:null,active:null,error:null});
 }
 const visiting=new Set(),visited=new Set();
 function validate(id){
  if(visiting.has(id))throw Error("Adapter dependency cycle");
  if(visited.has(id))return;
  const r=records.get(id);if(!r)throw Error("Missing adapter dependency");
  visiting.add(id);for(const dep of r.required)validate(dep);
  visiting.delete(id);visited.add(id);
 }
 for(const id of records.keys())validate(id);
 function get(id){const r=records.get(id);if(!r)throw Error("Unknown adapter");return r;}
 function pending(scope){return scope?scope.snapshot().pendingCleanup:0;}
 function snapshot(id){const r=get(id);return Object.freeze({id:r.id,state:r.state,error:r.error,pendingCleanup:pending(r.init)+pending(r.active)});}
 function checkDependencies(r){if(r.required.some(id=>get(id).state!=="active"))throw Error("Required adapter inactive");}
 function checkDependents(r){for(const other of records.values())if(other.required.includes(r.id)&&(other.init||other.active||["ready","active","initialising","activating","deactivating"].includes(other.state)))throw Error("Dependent adapter must be disposed first");}
 async function hook(fn,resources){
  let admitting=true;
  const scope=Object.freeze({
   signal:resources.signal,isCurrent:resources.isCurrent,guard:resources.guard,
   own(cleanup){if(!admitting||!resources.isCurrent()||typeof cleanup!=="function")throw Error("Invalid resource ownership");resources.own(cleanup);}
  });
  try{await fn(scope);}finally{admitting=false;}
 }
 async function clean(r,key){
  if(!r[key])return true;
  const result=await r[key].dispose();
  if(result.error)return false;
  r[key]=null;return true;
 }
 // Cancellation only signals an in-flight hook. The transition still owns
 // the manager lock until the hook settles and its cleanup completes.
 function cancel(id){
  const r=get(id),scope=r.state==="initialising"?r.init:r.state==="activating"?r.active:null;
  if(!scope||!scope.isCurrent())return false;
  scope.close();return true;
 }
 async function run(id,fn){
  if(busy)throw Error("Lifecycle transition already running");
  const r=get(id);busy=true;
  try{await fn(r);return snapshot(id);}finally{busy=false;}
 }
 return Object.freeze({
  snapshot,cancel,
  initialize:id=>run(id,async r=>{
   if(r.state==="ready"||r.state==="active")return;
   if(!["uninitialised","disposed","failed"].includes(r.state)||r.init||r.active)throw Error("Adapter cleanup required");
   checkDependencies(r);r.state="initialising";r.error=null;
   r.init=createResourceScope();
   try{await hook(r.initialize,r.init);if(!r.init.isCurrent())throw Error("Cancelled");r.state="ready";}
   catch{const cancelled=!r.init.isCurrent();const ok=await clean(r,"init");r.state="failed";r.error=ok?(cancelled?"CANCELLED":"INITIALIZE_FAILED"):"CLEANUP_FAILED";}
  }),
  activate:id=>run(id,async r=>{
   if(r.state==="active")return;
   if(r.state!=="ready")throw Error("Adapter not ready");
   checkDependencies(r);r.state="activating";
   r.active=createResourceScope();
   try{await hook(r.activate,r.active);if(!r.active.isCurrent())throw Error("Cancelled");r.state="active";}
   catch{const cancelled=!r.active.isCurrent();const a=await clean(r,"active"),b=a&&await clean(r,"init");r.state="failed";r.error=a&&b?(cancelled?"CANCELLED":"ACTIVATE_FAILED"):"CLEANUP_FAILED";}
  }),
  deactivate:id=>run(id,async r=>{
   if(r.state==="ready"||r.state==="uninitialised"||r.state==="disposed")return;
   if(r.state!=="active")throw Error("Adapter not active");
   checkDependents(r);r.state="deactivating";const ok=await clean(r,"active");r.state=ok?"ready":"failed";r.error=ok?null:"CLEANUP_FAILED";
  }),
  dispose:id=>run(id,async r=>{
   if(r.state==="disposed")return;
   checkDependents(r);r.state="disposing";const a=await clean(r,"active"),b=a&&await clean(r,"init");r.state=a&&b?"disposed":"failed";r.error=a&&b?null:"CLEANUP_FAILED";
  })
 });
}
module.exports={createLifecycleManager};
