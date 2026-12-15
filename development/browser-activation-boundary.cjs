'use strict';
// Fixture-only browser activation boundary. No production installation or real adapters.
const {createResourceScope}=require('./module-resource-scope.cjs');
const {createTornContextManager}=require('./torn-context-manager.cjs');
const {createNavigationObserver}=require('./torn-navigation-observer.cjs');
const {createActivationExecutor}=require('./module-activation-executor.cjs');
const {createContextActivationCoordinator}=require('./context-activation-coordinator.cjs');
function createBrowserActivationBoundary({platform,adapters,readPlan,admitted}){
 if(typeof admitted!=='function'||typeof readPlan!=='function')throw Error('Invalid browser activation authority');
 const manager=createTornContextManager(),observer=createNavigationObserver(manager,platform);
 const executor=createActivationExecutor(adapters),scope=createResourceScope();
 const allowed=()=>{try{return admitted()===true;}catch{return false;}};
 let state='idle',closing=null,coordinatorStarted=false,last=Object.freeze({status:'IDLE'});
 const coordinator=createContextActivationCoordinator({manager,executor,readPlan:snapshot=>
  state==='active'&&allowed()?readPlan(snapshot):{mounts:[],services:[]}});
 async function stop(){
  // Close the observer scope immediately so queued native callbacks cannot publish.
  scope.close();state='closing';
  const [navigation,activation]=await Promise.allSettled([
   scope.dispose(),coordinatorStarted?coordinator.close():Promise.resolve({status:'APPLIED'})
  ]);
  const clean=navigation.status==='fulfilled'&&!navigation.value.error&&activation.status==='fulfilled'&&activation.value.status==='APPLIED';
  state=clean?'closed':'closing';
  return last=Object.freeze({status:clean?'CLOSED':'CLEANUP_FAILED'});
 }
 function close(){
  if(state==='closed')return Promise.resolve(last);
  if(closing)return closing;
  // Use a microtask so the shared promise exists before cleanup callbacks run.
  state='closing';scope.close();
  closing=Promise.resolve().then(stop).finally(()=>{closing=null;});
  return closing;
 }
 async function start(){
  if(state!=='idle')throw Error('Browser activation boundary already used');
  if(!allowed())return last=Object.freeze({status:'UNAVAILABLE'});
  state='active';
  try{
   const initial=observer.attach(scope);
   if(initial?.error)throw Error('Navigation unavailable');
   if(!allowed()||state!=='active')return close();
   coordinatorStarted=true;
   const result=await coordinator.start();
   if(state!=='active'||!allowed())return close();
   return last=Object.freeze({status:result.status});
  }catch{
   const result=await close();
   return last=Object.freeze({status:result.status==='CLOSED'?'START_FAILED':result.status});
  }
 }
 async function refresh(){
  if(state!=='active')throw Error('Browser activation boundary is not active');
  if(!allowed())return close();
  const result=await coordinator.refresh();
  if(state!=='active'||!allowed())return close();
  return last=Object.freeze({status:result.status});
 }
 return Object.freeze({start,refresh,close,snapshot:()=>Object.freeze({
  state,status:state==='active'&&coordinatorStarted?coordinator.snapshot().status:last.status,
  modules:executor.snapshot(),context:manager.snapshot()
 })});
}
module.exports={createBrowserActivationBoundary};
