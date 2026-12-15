'use strict';
// Development-only native resource adapters; not bundled in the userscript.
function createOwnedResources(scope,platform){
 if(!scope||typeof scope.own!=="function"||typeof scope.guard!=="function"||typeof scope.isCurrent!=="function")throw Error("Invalid resource scope");
 function admit(){if(!scope.isCurrent())throw Error("Resource scope closed");}
 // Register cleanup before acquiring. All native acquisitions below are synchronous.
 // An acquisition that throws leaves a no-op or retryable cleanup, not an unowned handle.
 function acquire(start,stop){
  admit();let handle,acquired=false;
  scope.own(()=>{if(acquired){stop(handle);acquired=false;}});
  handle=start();acquired=true;return handle;
 }
 function timer(kind,fn,delay){
  admit();
  if(typeof fn!=="function"||!Number.isFinite(delay)||delay<0||delay>2147483647)throw Error("Invalid timer");
  const guarded=scope.guard(fn);
  return acquire(()=>platform[kind==="interval"?"setInterval":"setTimeout"](guarded,delay),id=>platform[kind==="interval"?"clearInterval":"clearTimeout"](id));
 }
 function listen(target,type,fn,capture=false){
  admit();
  if(!target||typeof target.addEventListener!=="function"||typeof target.removeEventListener!=="function"||typeof type!=="string"||!type||typeof fn!=="function"||typeof capture!=="boolean")throw Error("Invalid listener");
  const guarded=scope.guard(fn);
  // Cleanup is registered even if the host throws after partially attaching.
  scope.own(()=>target.removeEventListener(type,guarded,capture));
  target.addEventListener(type,guarded,capture);
 }
 function observe(target,options,fn){
  admit();if(!target||typeof fn!=="function"||!options||typeof options!=="object")throw Error("Invalid observer");
  const guarded=scope.guard(fn);
  const observer=acquire(()=>new platform.MutationObserver(guarded),value=>value.disconnect());
  observer.observe(target,options);
 }
 return Object.freeze({timeout:(fn,delay)=>timer("timeout",fn,delay),interval:(fn,delay)=>timer("interval",fn,delay),listen,observe});
}
module.exports={createOwnedResources};
