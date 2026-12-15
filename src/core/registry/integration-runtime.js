// Generated from tested integration components; no automatic activation.
function fsCreateBrowserActivationBoundary(dependencies){
 const part0=(()=>{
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
return {createResourceScope};
 })();
 const part1=(()=>{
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
return {createOwnedResources};
 })();
 const part2=(()=>{
'use strict';
// Pure page classification fixture. No DOM access, network, or activation.
function classifyTornPage(href){
 const result=(...contexts)=>Object.freeze(contexts);
 if(typeof href!=='string')return result();
 let url;
 try{url=new URL(href);}catch{return result();}
 if(url.protocol!=='https:'||!['torn.com','www.torn.com'].includes(url.host)||url.username||url.password)return result();
 const path=url.pathname.toLowerCase(),hash=url.hash.toLowerCase();
 switch(path){
  case '/gym.php':return result('gym');
  case '/travelagency.php':return result('travel');
  case '/item.php':return result('inventory');
  case '/profiles.php':return result('profile');
  case '/christmas_town.php':return result('christmas');
  case '/attack':case '/attack.php':return result('attack');
  case '/loader.php':return url.searchParams.get('sid')?.toLowerCase()==='attack'?result('attack'):result();
  case '/factions.php':{
   if(/^#\/war(?:\/|$)/.test(hash))return result('faction','war');
   if(/^#\/(?:crimes(?:\/|$)|tab=crimes(?:[&/]|$))/.test(hash))return result('faction','organised-crimes');
   return result('faction');
  }
  default:return result();
 }
}
return {classifyTornPage};
 })();
 const part3=(()=>{
'use strict';
// Isolated context publisher. No live navigation hooks, activation or permissions.
const {classifyTornPage}=part2;
function routeKey(href){
 if(typeof href!=='string')return '';
 let url;try{url=new URL(href);}catch{return '';}
 if(url.protocol!=='https:'||!['torn.com','www.torn.com'].includes(url.host)||url.username||url.password)return '';
 // Internal workspace history must not look like native Torn navigation.
 // Preserve other query values and hash; do not expose the route key.
 url.searchParams.delete('__factionstaxx_ui');
 return url.pathname+url.search+url.hash;
}
function createTornContextManager(){
 let key='',dispatching=false;
 let current=Object.freeze({revision:0,contexts:Object.freeze([]),foreground:false});
 const listeners=new Set();
 function subscribe(fn){
  if(typeof fn!=='function')throw Error('Invalid context subscriber');
  const entry={fn};listeners.add(entry);
  return ()=>{listeners.delete(entry);};
 }
 function update(href,foreground){
  if(dispatching)throw Error('Context dispatch already running');
  if(typeof foreground!=='boolean')throw Error('Invalid foreground state');
  const nextKey=routeKey(href),contexts=classifyTornPage(href);
  const same=key===nextKey&&current.foreground===foreground&&current.contexts.length===contexts.length&&current.contexts.every((v,i)=>v===contexts[i]);
  if(same)return Object.freeze({changed:false,snapshot:current,subscriberFailures:0});
  const previous=current;key=nextKey;
  current=Object.freeze({revision:previous.revision+1,contexts,foreground});
  dispatching=true;let failures=0;
  try{
   for(const entry of [...listeners]){
    if(!listeners.has(entry))continue;
    try{entry.fn(current,previous);}catch{failures++;}
   }
  }finally{dispatching=false;}
  return Object.freeze({changed:true,snapshot:current,subscriberFailures:failures});
 }
 return Object.freeze({snapshot:()=>current,subscribe,update});
}
return {createTornContextManager};
 })();
 const part4=(()=>{
'use strict';
// Development-only observation adapter. No browser history patching or runtime installation.
const {createOwnedResources}=part1;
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
return {createNavigationObserver};
 })();
 const part5=(()=>{
'use strict';
// Pure advisory selection of native page mounts. Not permission authority or a runtime executor.
function planContextualMounts(rules,snapshot){
 if(!Array.isArray(rules)||!snapshot||!Array.isArray(snapshot.contexts)||typeof snapshot.foreground!=='boolean')throw Error('Invalid context plan');
 if(snapshot.contexts.some(value=>typeof value!=='string'))throw Error('Invalid context');
 const seen=new Set(),contexts=new Set(snapshot.contexts),decisions=[];
 for(const rule of rules){
  if(!rule||typeof rule.id!=='string'||!rule.id||seen.has(rule.id)||!Array.isArray(rule.contexts)||!rule.contexts.length||rule.contexts.some(value=>typeof value!=='string'||!value))throw Error('Invalid mount rule');
  seen.add(rule.id);
  let reason;
  // Only an explicit positive permission/availability/preference decision can select a mount.
  // Context, presets and UI flags never grant authority.
  if(rule.permitted!==true)reason='PERMISSION_REQUIRED';
  else if(rule.available!==true)reason='FEATURE_UNAVAILABLE';
  else if(rule.enabled!==true)reason='DISABLED';
  else if(!snapshot.foreground)reason='BACKGROUND';
  else if(!rule.contexts.some(value=>contexts.has(value)))reason='CONTEXT_MISMATCH';
  else reason='SELECTED';
  decisions.push(Object.freeze({id:rule.id,selected:reason==='SELECTED',reason}));
 }
 return Object.freeze(decisions);
}
return {planContextualMounts};
 })();
 const part6=(()=>{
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
return {planSharedServices};
 })();
 const part7=(()=>{
'use strict';
// Isolated lifecycle prototype; intentionally not bundled or used by production.
const {createResourceScope}=part0;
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
return {createLifecycleManager};
 })();
 const part8=(()=>{
'use strict';
// Fixture-only executor. Caller supplies an already-authorized desired set.
// Does not subscribe to navigation, own permission authority or execute live adapters.
const {createLifecycleManager}=part7;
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
    const state=lifecycle.snapshot(id).state;
    if(!desired.has(id)&&!['uninitialised','disposed'].includes(state)){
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
return {createActivationExecutor};
 })();
 const part9=(()=>{
'use strict';
// Isolated integration-engine composition. No live browser hooks or feature mounts.
const {planContextualMounts}=part5;
const {planSharedServices}=part6;
function createContextActivationCoordinator({manager,executor,readPlan}){
 if(!manager||typeof manager.snapshot!=='function'||typeof manager.subscribe!=='function'||
    !executor||typeof executor.reconcile!=='function'||typeof executor.invalidate!=='function'||typeof readPlan!=='function')throw Error('Invalid integration coordinator');
 let state='idle',unsubscribe=null,generation=0,pending=null,running=null;
 let report=Object.freeze({status:'IDLE',generation:0});
 function desired(){
  try{
   const snapshot=manager.snapshot(),{mounts,services}=readPlan(snapshot);
   const decisions=planContextualMounts(mounts,snapshot);
   const requested=new Set(decisions.filter(row=>row.selected).map(row=>row.id));
   const shared=planSharedServices(services,mounts.map(m=>({id:m.id,requires:m.requires,permitted:m.permitted,available:m.available,enabled:m.enabled,requested:requested.has(m.id)})));
   const ids=[...shared.required,...shared.consumers.filter(row=>row.selected).map(row=>row.id)];
   if(new Set(ids).size!==ids.length)throw Error('Overlapping module IDs');
   return {ids,error:null};
  }catch{return {ids:[],error:'PLAN_FAILED'};}
 }
 async function drain(){
  try{
   while(pending){
    const job=pending;pending=null;
    let result;
    try{result=await executor.reconcile(job.ids,()=>generation===job.generation);}
    catch{result={status:'TRANSITION_FAILED'};}
    // Never publish a superseded result; finish cleanup before the next plan.
    if(job.generation!==generation)continue;
    report=Object.freeze({generation:job.generation,status:result.status==='APPLIED'?(job.error||'APPLIED'):result.status});
   }
   return report;
  }finally{running=null;}
 }
 function queue(plan){
  pending={...plan,generation:++generation};
  if(running){executor.invalidate();return running;}
  running=Promise.resolve().then(drain);
  return running;
 }
 function refresh(){
  if(state!=='active')throw Error('Coordinator is not active');
  return queue(desired());
 }
 function start(){
  if(state!=='idle')throw Error('Coordinator already started or closed');
  state='active';
  unsubscribe=manager.subscribe(()=>{if(state==='active')void refresh();});
  return refresh();
 }
 function close(){
  if(state==='closed')return running||(report.status==='APPLIED'?Promise.resolve(report):queue({ids:[],error:null}));
  state='closed';unsubscribe?.();unsubscribe=null;
  return queue({ids:[],error:null});
 }
 return Object.freeze({start,refresh,close,snapshot:()=>report});
}
return {createContextActivationCoordinator};
 })();
 const part10=(()=>{
'use strict';
// Fixture-only browser activation boundary. No production installation or real adapters.
const {createResourceScope}=part0;
const {createTornContextManager}=part3;
const {createNavigationObserver}=part4;
const {createActivationExecutor}=part8;
const {createContextActivationCoordinator}=part9;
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
return {createBrowserActivationBoundary};
 })();
 return part10.createBrowserActivationBoundary(dependencies);
}
