'use strict';
// Isolated resource lifetime prototype. Not loaded by the installed userscript.
function createResourceScope(makeController=()=>new AbortController()){
 const controller=makeController(),stack=[];
 let closed=false,disposing=false;
 const isCurrent=()=>!closed;
 const assertOpen=()=>{if(closed)throw Error("Resource scope closed");};
 const own=cleanup=>{
  assertOpen();
  if(typeof cleanup!=="function")throw Error("Invalid resource cleanup");
  stack.push(cleanup);
 };
 const close=()=>{
  if(closed)return;
  closed=true;
  controller.abort();
 };
 const guard=fn=>{
  assertOpen();
  if(typeof fn!=="function")throw Error("Invalid guarded callback");
  return function(...args){if(isCurrent())return Reflect.apply(fn,this,args);};
 };
 const dispose=async()=>{
  if(disposing)throw Error("Resource disposal already running");
  disposing=true;
  try{
   close();
   while(stack.length){
    try{await stack[stack.length-1]();}catch{return snapshot("CLEANUP_FAILED");}
    stack.pop();
   }
   return snapshot(null);
  }finally{disposing=false;}
 };
 const snapshot=(error=null)=>Object.freeze({closed,pendingCleanup:stack.length,error});
 return Object.freeze({signal:controller.signal,isCurrent,own,guard,close,dispose,snapshot:()=>snapshot()});
}
module.exports={createResourceScope};
