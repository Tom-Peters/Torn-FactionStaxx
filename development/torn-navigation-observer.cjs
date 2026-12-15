'use strict';
// Development-only observation adapter. No browser history patching or runtime installation.
const {createOwnedResources}=require('./module-owned-resources.cjs');
function createNavigationObserver(manager,platform){
 if(!manager||typeof manager.update!=='function'||!platform||!platform.window||!platform.document)throw Error('Invalid navigation adapter');
 const win=platform.window,doc=platform.document;
 let attached=false;
 function attach(scope){
  if(attached)throw Error('Navigation observer already attached');
  if(!scope||!scope.isCurrent())throw Error('Navigation scope closed');
  const owned=createOwnedResources(scope,win);
  // Release the singleton slot only after all newer resources are cleaned.
  scope.own(()=>{attached=false;});
  attached=true;
  const refresh=()=>{
   try{return manager.update(win.location.href,!doc.hidden&&doc.hasFocus());}
   catch{return Object.freeze({error:'NAVIGATION_REFRESH_FAILED'});}
  };
  for(const event of ['popstate','hashchange','focus','blur','pageshow'])owned.listen(win,event,refresh);
  owned.listen(doc,'visibilitychange',refresh);
  // Native pushState/replaceState do not fire popstate. One local fallback
  // check catches them without replacing native history or requesting data.
  owned.interval(refresh,1000);
  return refresh();
 }
 return Object.freeze({attach});
}
module.exports={createNavigationObserver};
