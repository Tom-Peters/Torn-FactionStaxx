'use strict';
// Fixture-only executor. Caller supplies an already-authorized desired set.
// Does not subscribe to navigation, own permission authority or execute live adapters.
const {createLifecycleManager}=require('./module-lifecycle-fixture.cjs');
function createActivationExecutor(adapters){
 const lifecycle=createLifecycleManager(adapters),deps=new Map(adapters.map(a=>[a.id,[...a.required]])),order=[],seen=new Set();
 function visit(id){if(seen.has(id))return;seen.add(id);for(const dep of deps.get(id))visit(dep);order.push(id);}
 for(const id of deps.keys())visit(id);
 let running=false,transition=null,invalidated=false;
 const snapshot=()=>Object.freeze(order.map(id=>lifecycle.snapshot(id)));
 const report=(status,id=null)=>Object.freeze({status,id,modules:snapshot()});
 function invalidate(){
  if(!running)return false;
  invalidated=true;if(transition)lifecycle.cancel(transition);return true;
 }
 async function reconcile(ids,isCurrent){
  if(running)throw Error('Activation reconciliation already running');
  if(!Array.isArray(ids)||typeof isCurrent!=='function'||new Set(ids).size!==ids.length||ids.some(id=>!deps.has(id)))throw Error('Invalid desired modules');
  const desired=new Set(ids);
  if(ids.some(id=>deps.get(id).some(dep=>!desired.has(dep))))throw Error('Missing desired dependency');
  running=true;invalidated=false;
  const introduced=[];
  const current=()=>{try{return !invalidated&&isCurrent()===true;}catch{return false;}};
  async function rollback(){
   for(const id of [...introduced].reverse()){
    const result=await lifecycle.dispose(id);
    if(result.state!=='disposed')return report('CLEANUP_FAILED',id);
   }
   return report('STALE');
  }
  try{
   if(!current())return report('STALE');
   for(const id of [...order].reverse()){
    if(!current())return await rollback();
    const {state,error}=lifecycle.snapshot(id);
    // A failed cleanup must be retried even when this module remains desired.
    if((state==='failed'&&error==='CLEANUP_FAILED')||(!desired.has(id)&&!['uninitialised','disposed'].includes(state))){
     const result=await lifecycle.dispose(id);
     if(result.state!=='disposed')return report('CLEANUP_FAILED',id);
    }
   }
   for(const id of order){
    if(!current())return await rollback();
    if(!desired.has(id)||lifecycle.snapshot(id).state==='active')continue;
    introduced.push(id);transition=id;
    const initialized=await lifecycle.initialize(id);transition=null;
    if(!current())return await rollback();
    if(initialized.state!=='ready')return report(initialized.error||'INITIALIZE_FAILED',id);
    transition=id;const active=await lifecycle.activate(id);transition=null;
    if(!current())return await rollback();
    if(active.state!=='active')return report(active.error||'ACTIVATE_FAILED',id);
   }
   if(!current())return await rollback();
   return report('APPLIED');
  }catch{return report('TRANSITION_FAILED',transition);}
  finally{transition=null;running=false;}
 }
 return Object.freeze({snapshot,reconcile,invalidate});
}
module.exports={createActivationExecutor};
