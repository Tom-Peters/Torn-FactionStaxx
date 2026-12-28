// Generated shared module factories; no automatic activation.
function fsCreateSharedModuleFactories(){
 const part0=(()=>{
'use strict';
// Development-only bridge to existing verified identity/session, consent and
// uncached v3Request transport. No actual runtime binding or network on creation.
const PILOT_ID='training.gym-summary';
const validId=id=>Number.isSafeInteger(id)&&id>0&&id<=9999999999;
function createPreferencePilotScope({readState,request,now=Date.now}){
 if(typeof readState!=='function'||typeof request!=='function'||typeof now!=='function')throw Error('Invalid preference pilot dependencies');
 let previous='',epoch=0;
 function capture(){
  const s=readState(),id=s?.identity?.id,session=s?.session,verified=s?.verified;
  const permitted=Array.isArray(verified?.permissions)&&['personal','status_bar'].every(p=>verified.permissions.includes(p));
  // The caller must advance its connection/consent generations on every
  // transition, even if an intermediate state is not observed by this view.
  const valid=s?.pilotEnabled===true&&s?.pilotPlayerId===id&&validId(id)&&s.identity.member===true&&verified?.id===id&&session?.id===id&&typeof session.token==='string'&&/^[a-f0-9]{64}$/.test(session.token)&&Number.isFinite(session.expires)&&session.expires>now()&&s.connectionConsent===true&&s.preferenceConsent===true&&Number.isSafeInteger(s.connectionEpoch)&&s.connectionEpoch>=0&&Number.isSafeInteger(s.consentEpoch)&&s.consentEpoch>=0&&permitted;
  const key=valid?JSON.stringify([id,session.token,s.connectionEpoch,s.consentEpoch]):'';
  if(key!==previous){previous=key;epoch++;}
  return valid?Object.freeze({userId:String(id),auth:session.token,epoch,enabled:true,consent:true}):null;
 }
 function currentScope(){return capture();}
 function currentAuthority(){
  const scope=capture(),allowed=!!scope;
  return Object.freeze({[PILOT_ID]:Object.freeze({permitted:allowed,available:allowed})});
 }
 async function guardedRequest(route,method,auth,body){
  const scope=capture();
  if(!scope||auth!==scope.auth)throw Object.assign(Error('Preference access unavailable'),{status:403});
  if(route!=='module-preferences'||!['GET','PUT'].includes(method))throw Error('Unsupported preference request');
  // Inject v3Request directly, not cached/deduplicated v3(). The existing
  // workerHttp implementation selects PDA POST when native PUT is unavailable.
  const response=await request(route,method,auth,body);
  const latest=capture();
  if(!latest||latest.epoch!==scope.epoch||latest.auth!==scope.auth||latest.userId!==scope.userId)throw Object.assign(Error('Preference scope changed'),{status:403});
  return response;
 }
 return Object.freeze({currentScope,currentAuthority,request:guardedRequest});
}
return {createPreferencePilotScope,PILOT_ID};
 })();
 const part1=(()=>{
'use strict';
// Fixture-only preference policy. No storage, network, account or authorization authority.
function createModulePreferencePolicy(declarations){
 if(!Array.isArray(declarations))throw Error('Invalid module preferences');
 const catalog=new Map();
 for(const item of declarations){
  if(!item||typeof item.id!=='string'||!item.id||catalog.has(item.id)||typeof item.defaultEnabled!=='boolean'||typeof item.mandatory!=='boolean')throw Error('Invalid preference declaration');
  catalog.set(item.id,Object.freeze({id:item.id,defaultEnabled:item.defaultEnabled,mandatory:item.mandatory}));
 }
 function normalize(record){
  if(!record||record.version!==1||!record.values||typeof record.values!=='object'||Array.isArray(record.values))throw Error('Invalid preference record');
  const values=Object.create(null);
  for(const [id,item] of catalog){
   const stored=Object.hasOwn(record.values,id)?record.values[id]:undefined;
   if(stored!==undefined&&typeof stored!=='boolean')throw Error('Invalid preference value');
   values[id]=item.mandatory|| (stored===undefined?item.defaultEnabled:stored);
  }
  return Object.freeze({version:1,values:Object.freeze(values)});
 }
 function defaults(){return normalize({version:1,values:{}});}
 function change(record,id,enabled){
  const item=catalog.get(id);
  if(!item||typeof enabled!=='boolean')throw Error('Invalid preference change');
  if(item.mandatory&&!enabled)throw Error('Mandatory module cannot be disabled');
  const current=normalize(record);
  return normalize({version:1,values:{...current.values,[id]:enabled}});
 }
 function resolve(record,authority){
  if(!authority||typeof authority!=='object'||Array.isArray(authority))throw Error('Invalid module authority');
  const current=normalize(record);
  return Object.freeze([...catalog.values()].map(item=>{
   const access=Object.hasOwn(authority,item.id)?authority[item.id]:null;
   const permitted=access?.permitted===true,available=access?.available===true;
   const preferred=current.values[item.id];
   const reason=!permitted?'PERMISSION_REQUIRED':!available?'FEATURE_UNAVAILABLE':!preferred?'DISABLED':'ENABLED';
   return Object.freeze({id:item.id,preferred,mandatory:item.mandatory,permitted,available,enabled:reason==='ENABLED',reason});
  }));
 }
 return Object.freeze({defaults,normalize,change,resolve});
}
return {createModulePreferencePolicy};
 })();
 const part2=(()=>{
'use strict';
// Proposed fixture-only client contract, not an existing CoreStaxx endpoint.
// Authority and compare-and-swap enforcement must be server-side.
function readPreferenceRecord(record,verifiedUserId){
 if(typeof verifiedUserId!=='string'||!(/^[1-9][0-9]*$/).test(verifiedUserId))throw Error('Verified account required');
 if(!record||record.userId!==verifiedUserId||record.version!==1||!Number.isSafeInteger(record.revision)||record.revision<0||!record.values||typeof record.values!=='object'||Array.isArray(record.values))throw Error('Invalid account preference record');
 const values=Object.create(null);
 for(const [id,value] of Object.entries(record.values)){
  if(!/^[a-z][a-z0-9.-]{0,79}$/.test(id)||typeof value!=='boolean')throw Error('Invalid stored preference');
  values[id]=value;
 }
 return Object.freeze({userId:verifiedUserId,version:1,revision:record.revision,values:Object.freeze(values)});
}
function preparePreferenceWrite(base,latest,edits,verifiedUserId,allowedIds){
 const original=readPreferenceRecord(base,verifiedUserId),remote=readPreferenceRecord(latest,verifiedUserId);
 if(remote.revision<original.revision)throw Error('Stale server revision');
 if(!Array.isArray(allowedIds)||!edits||typeof edits!=='object'||Array.isArray(edits))throw Error('Invalid preference edits');
 const allowed=new Set(allowedIds),patch=Object.create(null),conflicts=[];
 for(const [id,value] of Object.entries(edits)){
  if(!/^[a-z][a-z0-9.-]{0,79}$/.test(id)||!allowed.has(id)||typeof value!=='boolean')throw Error('Invalid preference edit');
  if(remote.values[id]===value)continue;
  if(remote.values[id]!==original.values[id])conflicts.push(id);
  else patch[id]=value;
 }
 const result=(status,write=null)=>Object.freeze({status,conflicts:Object.freeze(conflicts),write});
 if(conflicts.length)return result('CONFLICT');
 if(!Object.keys(patch).length)return result('UNCHANGED');
 // Patch only intended fields: preserve unrelated/unknown stored preferences.
 return result('READY',Object.freeze({version:1,expectedRevision:remote.revision,patch:Object.freeze(patch)}));
}
return {readPreferenceRecord,preparePreferenceWrite};
 })();
 const part3=(()=>{
'use strict';
// Fixture-only adapter for the existing v3(route,method,auth,body) transport.
// No live requests, timers, persistence, consent migration or runtime activation.
const {readPreferenceRecord,preparePreferenceWrite}=part2;
function createPreferenceTransport({request,currentScope}){
 if(typeof request!=='function'||typeof currentScope!=='function')throw Error('Invalid preference transport');
 let busy=false;
 function capture(){
  const scope=currentScope();
  if(!scope||scope.enabled!==true||scope.consent!==true||typeof scope.userId!=='string'||!/^[1-9][0-9]{0,9}$/.test(scope.userId)||typeof scope.auth!=='string'||!scope.auth||!Number.isSafeInteger(scope.epoch))return null;
  return {userId:scope.userId,auth:scope.auth,epoch:scope.epoch};
 }
 function live(scope){
  const now=capture();return !!now&&now.userId===scope.userId&&now.auth===scope.auth&&now.epoch===scope.epoch;
 }
 const status=(status,record=null,conflicts=[])=>Object.freeze({status,record,conflicts:Object.freeze([...conflicts])});
 async function run(operation){
  if(busy)return status('BUSY');
  const scope=capture();if(!scope)return status('UNAVAILABLE');
  busy=true;
  try{return await operation(scope);}catch(e){
   if(!live(scope))return status('STALE');
   return status(e?.status===401||e?.status===403?'ACCESS_REQUIRED':e?.status===404||e?.status===503?'UNAVAILABLE':'FAILED');
  }finally{busy=false;}
 }
 async function get(scope){
  if(!live(scope))return null;
  const data=await request('module-preferences','GET',scope.auth,null);
  return live(scope)?readPreferenceRecord(data,scope.userId):null;
 }
 function load(){return run(async scope=>{const record=await get(scope);return record?status('READY',record):status('STALE');});}
 function save(base,edits,allowedIds){
  return run(async scope=>{
   // Validate the local record against the active account before any network work.
   const original=readPreferenceRecord(base,scope.userId);
   const latest=await get(scope);if(!latest)return status('STALE');
   const plan=preparePreferenceWrite(original,latest,edits,scope.userId,allowedIds);
   if(plan.status!=='READY')return status(plan.status,latest,plan.conflicts);
   if(!live(scope))return status('STALE');
   try{
    const data=await request('module-preferences','PUT',scope.auth,plan.write);
    if(!live(scope))return status('STALE');
    const record=readPreferenceRecord(data,scope.userId);
    if(record.revision<=latest.revision||Object.entries(plan.write.patch).some(([id,value])=>record.values[id]!==value))return status('FAILED');
    return status('SAVED',record);
   }catch(e){
    if(!live(scope))return status('STALE');
    if(e?.status!==409)throw e;
    // Existing v3 transport does not return the 409 response body. Re-read once,
    // without silently retrying a write or applying a stale response.
    const record=await get(scope);return record?status('CONFLICT',record):status('STALE');
   }
  });
 }
 return Object.freeze({load,save});
}
return {createPreferenceTransport};
 })();
 const part4=(()=>{
'use strict';
// Isolated settings presentation model. No DOM, persistence or authority grants.
function buildModuleSettingsView(policy,record,authority,metadata){
 if(!policy||typeof policy.resolve!=='function'||!Array.isArray(metadata))throw Error('Invalid settings model');
 const labels=new Map();
 for(const item of metadata){
  if(!item||typeof item.id!=='string'||!item.id||labels.has(item.id)||typeof item.label!=='string'||!item.label.trim()||typeof item.group!=='string'||!item.group.trim()||typeof item.description!=='string')throw Error('Invalid module presentation');
  labels.set(item.id,{label:item.label,group:item.group,description:item.description});
 }
 const groups=new Map();
 for(const state of policy.resolve(record,authority)){
  // Never expose restricted entries or infer authorization from presentation metadata.
  if(state.permitted!==true)continue;
  const item=labels.get(state.id);if(!item)continue;
  if(!groups.has(item.group))groups.set(item.group,[]);
  groups.get(item.group).push(Object.freeze({
   id:state.id,label:item.label,description:item.description,
   checked:state.preferred===true,effective:state.enabled===true,
   editable:state.mandatory!==true&&state.available===true,
   reason:state.available!==true?'FEATURE_UNAVAILABLE':state.mandatory===true?'MANDATORY':state.reason
  }));
 }
 return Object.freeze([...groups].map(([label,rows])=>Object.freeze({label,rows:Object.freeze(rows)})));
}
function changeModuleSetting(policy,record,authority,metadata,id,enabled){
 const rows=buildModuleSettingsView(policy,record,authority,metadata).flatMap(group=>group.rows);
 const row=rows.find(item=>item.id===id);
 if(!row||!row.editable||typeof enabled!=='boolean')throw Error('Module setting unavailable');
 return policy.change(record,id,enabled);
}
return {buildModuleSettingsView,changeModuleSetting};
 })();
 const part5=(()=>{
'use strict';
// Development-only settings controller. No live UI, storage or runtime module activation.
const {readPreferenceRecord}=part2;
const {buildModuleSettingsView,changeModuleSetting}=part4;
function createModuleSettingsController({policy,metadata,transport,currentScope,currentAuthority}){
 if(!policy||!Array.isArray(metadata)||typeof transport?.load!=='function'||typeof transport?.save!=='function'||typeof currentScope!=='function'||typeof currentAuthority!=='function')throw Error('Invalid module settings controller');
 let owner=null,record=null,state='IDLE',busy=false;
 function capture(){
  const s=currentScope();
  return s?.enabled===true&&s.consent===true&&typeof s.userId==='string'&&/^[1-9][0-9]{0,9}$/.test(s.userId)&&typeof s.auth==='string'&&s.auth&&Number.isSafeInteger(s.epoch)?{userId:s.userId,auth:s.auth,epoch:s.epoch}:null;
 }
 const same=(a,b)=>!!a&&!!b&&a.userId===b.userId&&a.auth===b.auth&&a.epoch===b.epoch;
 function reconcile(){
  const s=capture();
  if(!same(owner,s)){owner=s;record=null;state=s?'IDLE':'UNAVAILABLE';}
  return s;
 }
 function snapshot(){
  reconcile();
  const groups=record?buildModuleSettingsView(policy,record,currentAuthority(),metadata):Object.freeze([]);
  return Object.freeze({status:state,busy,revision:record?.revision??null,groups});
 }
 async function run(scope,operation){
  busy=true;
  try{
   const response=await operation();
   if(same(scope,reconcile())&&['READY','SAVED','UNCHANGED','CONFLICT'].includes(response?.status)&&response.record){
    record=readPreferenceRecord(response.record,scope.userId);state=response.status;
   }else if(same(scope,reconcile())){
    state=['UNAVAILABLE','ACCESS_REQUIRED','STALE','BUSY'].includes(response?.status)?response.status:'FAILED';
    record=null;
   }
  }catch{
   if(same(scope,reconcile())){record=null;state='FAILED';}
  }finally{busy=false;}
  return snapshot();
 }
 async function load(){
  const scope=reconcile();
  if(!scope||busy)return snapshot();
  record=null;state='LOADING';
  return run(scope,()=>transport.load());
 }
 async function change(id,enabled){
  const scope=reconcile();
  if(!scope||busy||!record)return snapshot();
  const authority=currentAuthority();
  try{changeModuleSetting(policy,record,authority,metadata,id,enabled);}catch{state='SETTING_UNAVAILABLE';return snapshot();}
  const base=record;
  // Explicit single-field edit. Never write normalised defaults or unrelated fields.
  state='SAVING';
  return run(scope,()=>transport.save(base,{[id]:enabled},[id]));
 }
 return Object.freeze({snapshot,load,change});
}
return {createModuleSettingsController};
 })();
 const part6=(()=>{
'use strict';
// Isolated composition of the validated single-module pilot components.
// No mount, storage or request occurs until the caller explicitly loads.
const {createPreferencePilotScope,PILOT_ID}=part0;
const {createModulePreferencePolicy}=part1;
const {createPreferenceTransport}=part3;
const {createModuleSettingsController}=part5;
const metadata=Object.freeze([Object.freeze({id:PILOT_ID,label:'Gym Training Summary',group:'Training',description:'Show your available gym trains in the FactionStaxx status display.'})]);
function createPilotSettings(dependencies){
 const bridge=createPreferencePilotScope(dependencies);
 const policy=createModulePreferencePolicy([{id:PILOT_ID,defaultEnabled:true,mandatory:false}]);
 const transport=createPreferenceTransport({request:bridge.request,currentScope:bridge.currentScope});
 const controller=createModuleSettingsController({policy,metadata,transport,currentScope:bridge.currentScope,currentAuthority:bridge.currentAuthority});
 // Only an explicit, current, successfully loaded preference can suppress
 // the existing presentation. Missing data, disabled pilot and unavailable
 // access preserve legacy behavior; this never grants module access.
 function presentationPreference(){
  const s=controller.snapshot();
  if(s.busy||!['READY','SAVED','UNCHANGED','CONFLICT'].includes(s.status))return null;
  const row=s.groups.flatMap(group=>group.rows).find(row=>row.id===PILOT_ID&&row.editable===true);
  return row?row.checked:null;
 }
 return Object.freeze({controller,presentationPreference});
}
return {createPilotSettings};
 })();
 const part7=(()=>{
'use strict';
// Isolated native DOM view for the module settings controller.
// Explicit mounting only; no automatic load, styles, storage, or runtime activation.
const MESSAGES=Object.freeze({
 IDLE:'Load your module preferences.',UNAVAILABLE:'Module preferences are unavailable.',
 LOADING:'Loading preferences\u2026',SAVING:'Saving preference\u2026',READY:'Preferences loaded.',
 SAVED:'Preference saved.',UNCHANGED:'No changes needed.',
 CONFLICT:'Settings changed elsewhere. Review the latest values before editing again.',
 ACCESS_REQUIRED:'Reconnect your account to manage preferences.',
 STALE:'Account changed. Reload preferences.',BUSY:'An operation is in progress.',
 FAILED:'Preferences could not be synchronised. Reload to try again.',
 SETTING_UNAVAILABLE:'This setting is no longer available.'
});
function mountModuleSettingsControls(host,controller,onPreferenceChange){
 const notify=()=>{try{onPreferenceChange?.();}catch{}};
 if(!host?.ownerDocument||typeof controller?.snapshot!=='function'||typeof controller.load!=='function'||typeof controller.change!=='function')throw Error('Invalid module settings mount');
 const doc=host.ownerDocument,root=doc.createElement('section'),heading=doc.createElement('h2'),status=doc.createElement('p'),load=doc.createElement('button'),groups=doc.createElement('div');
 let disposed=false,pending=false,generation=0,focusKey=null;
 const controls=new Map(),reloadKey=Symbol('reload');
 heading.textContent='Modules';status.setAttribute('role','status');status.setAttribute('aria-live','polite');status.tabIndex=-1;
 load.type='button';load.textContent='Reload preferences';
 root.append(heading,status,load,groups);host.append(root);
 function render(){
  if(disposed)return;
  const epoch=++generation,s=controller.snapshot(),busy=pending||s.busy===true;
  // Keep the keyboard position through replacement and disabled pending controls.
  // The status is a temporary focus anchor; never steal focus from outside it.
  const active=doc.activeElement;
  if(active!==status){
   focusKey=active===load?reloadKey:null;
   for(const [id,control] of controls)if(active===control)focusKey=id;
  }
  const preserve=focusKey!==null;
  controls.clear();
  root.setAttribute('aria-busy',String(busy));status.textContent=MESSAGES[s.status]||MESSAGES.FAILED;
  load.disabled=busy||s.status==='UNAVAILABLE';groups.replaceChildren();
  for(const group of s.groups){
   const fieldset=doc.createElement('fieldset'),legend=doc.createElement('legend');legend.textContent=group.label;fieldset.append(legend);
   for(const row of group.rows){
    const label=doc.createElement('label'),control=doc.createElement('input'),name=doc.createElement('span'),description=doc.createElement('small');
    control.type='checkbox';control.checked=row.checked===true;control.disabled=busy||row.editable!==true;
    name.textContent=row.label;description.textContent=row.description;
    label.append(control,name,description);
    if(row.editable!==true){const note=doc.createElement('small');note.textContent=row.reason==='MANDATORY'?'Required':'Unavailable';label.append(note);}
    control.addEventListener('change',()=>{
     if(disposed||epoch!==generation||pending||control.disabled)return;
     const value=control.checked;
     // Revalidate in the controller before any write; only render authoritative snapshots.
     void perform(()=>controller.change(row.id,value));
    });
    controls.set(row.id,control);
    fieldset.append(label);
   }
   groups.append(fieldset);
  }
  if(preserve){
   const target=focusKey===reloadKey?load:controls.get(focusKey);
   if(target&&!target.disabled){target.focus({preventScroll:true});}
   else{
    if(!target||!busy)focusKey=null;
    status.focus({preventScroll:true});
   }
  }
 }
 async function perform(operation){
  if(disposed||pending)return;
  pending=true;
  try{const task=operation();notify();render();await task;}catch{
   // Never display raw provider or credential-containing errors.
  }finally{pending=false;notify();if(!disposed)render();}
 }
 const reload=()=>{if(!disposed&&!load.disabled)void perform(()=>controller.load());};
 load.addEventListener('click',reload);
 render();
 return Object.freeze({refresh:render,dispose(){if(disposed)return;disposed=true;generation++;load.removeEventListener('click',reload);root.remove();}});
}
return {mountModuleSettingsControls};
 })();
 const part8=(()=>{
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
 const part9=(()=>{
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
 const part10=(()=>{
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
 const part11=(()=>{
'use strict';
// Isolated context publisher. No live navigation hooks, activation or permissions.
const {classifyTornPage}=part10;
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
 const part12=(()=>{
'use strict';
// Development-only observation adapter. No browser history patching or runtime installation.
const {createOwnedResources}=part9;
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
 const part13=(()=>{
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
 const part14=(()=>{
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
 const part15=(()=>{
'use strict';
// Isolated lifecycle prototype; intentionally not bundled or used by production.
const {createResourceScope}=part8;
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
 const part16=(()=>{
'use strict';
// Fixture-only executor. Caller supplies an already-authorized desired set.
// Does not subscribe to navigation, own permission authority or execute live adapters.
const {createLifecycleManager}=part15;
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
return {createActivationExecutor};
 })();
 const part17=(()=>{
'use strict';
// Isolated integration-engine composition. No live browser hooks or feature mounts.
const {planContextualMounts}=part13;
const {planSharedServices}=part14;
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
 const part18=(()=>{
'use strict';
// Fixture-only browser activation boundary. No production installation or real adapters.
const {createResourceScope}=part8;
const {createTornContextManager}=part11;
const {createNavigationObserver}=part12;
const {createActivationExecutor}=part16;
const {createContextActivationCoordinator}=part17;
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
 const part19=(()=>{
'use strict';
// Development-only verified-session ownership for the browser integration engine.
// Reuses the preference pilot's authority contract; never calls its transport.
const {createPreferencePilotScope}=part0;
function createVerifiedIntegrationSession({readState,now=Date.now,createBoundary}){
 if(typeof createBoundary!=='function')throw Error('Invalid integration factory');
 const authority=createPreferencePilotScope({readState,now,request:()=>{throw Error('Unexpected preference transport');}});
 const capture=()=>{try{return authority.currentScope();}catch{return null;}};
 const same=(a,b)=>!!a&&!!b&&a.userId===b.userId&&a.epoch===b.epoch&&a.auth===b.auth;
 let owner=null,closed=false,running=null,pending=false;
 let report=Object.freeze({status:'IDLE'});
 const publish=status=>report=Object.freeze({status});
 function retire(entry){
  if(entry.retiring)return entry.retiring;
  // Signal cancellation immediately, even if start/refresh is still pending.
  entry.retired=true;
  try{entry.retiring=Promise.resolve(entry.boundary.close()).catch(()=>({status:'CLEANUP_FAILED'}));}
  catch{entry.retiring=Promise.resolve({status:'CLEANUP_FAILED'});}
  return entry.retiring;
 }
 async function release(entry){
  const result=await retire(entry);
  if(result?.status!=='CLOSED'){entry.retiring=null;return false;}
  if(owner===entry)owner=null;
  return true;
 }
 async function drain(){
  try{
   while(pending){
    pending=false;
    let scope=closed?null:capture();
    if(owner&&(owner.retired||!same(owner.scope,scope))){
     if(!await release(owner)){publish('CLEANUP_FAILED');continue;}
     scope=closed?null:capture();
    }
    if(!scope){publish(closed?'CLOSED':'UNAVAILABLE');continue;}
    let result;
    if(!owner){
     const entry={scope,boundary:null,retired:false,retiring:null};
     const admitted=()=>!closed&&owner===entry&&!entry.retired&&same(entry.scope,capture());
     try{
      entry.boundary=createBoundary({admitted});
      owner=entry;
      result=await entry.boundary.start();
     }catch{result={status:'START_FAILED'};}
    }else{
     try{result=await owner.boundary.refresh();}catch{result={status:'TRANSITION_FAILED'};}
    }
    if(owner&&(closed||owner.retired||!same(owner.scope,capture())||result?.status!=='APPLIED')){
     if(!await release(owner)){publish('CLEANUP_FAILED');continue;}
     if(closed)publish('CLOSED');
     else if(!capture())publish('UNAVAILABLE');
     else publish(result?.status==='APPLIED'?'STALE':'ACTIVATION_FAILED');
    }else publish(owner?'APPLIED':'ACTIVATION_FAILED');
   }
   return report;
  }finally{running=null;}
 }
 function schedule(){
  pending=true;
  const scope=closed?null:capture();
  if(owner&&!same(owner.scope,scope))void retire(owner);
  if(!running)running=Promise.resolve().then(drain);
  return running;
 }
 function refresh(){if(closed)throw Error('Integration session closed');return schedule();}
 function close(){closed=true;return schedule();}
 return Object.freeze({refresh,close,snapshot:()=>report});
}
return {createVerifiedIntegrationSession};
 })();
 const part20=(()=>{
'use strict';
// First native contextual adapter candidate. The host and cached data reader
// are supplied by FactionStaxx; never locate or modify Torn training controls.
const ID='training.gym-context';
// The prediction model returns whole gains. Avoid initialising browser
// locale data on the first mobile frame just to group decimal digits.
function formatGain(value){
 if(!Number.isSafeInteger(value))return value.toLocaleString('en-GB');
 const digits=String(value);
 return digits.length<=3?digits:digits.replace(/\B(?=(\d{3})+(?!\d))/g,',');
}
function createGymContextAdapter({resolveHost,readSummary,subscribeSummary,isAllowed}){
 if([resolveHost,readSummary,subscribeSummary,isAllowed].some(fn=>typeof fn!=='function'))throw Error('Invalid gym context dependencies');
 const allowed=()=>{try{return isAllowed()===true;}catch{return false;}};
 return Object.freeze({id:ID,required:Object.freeze([]),initialize(){},activate(scope){
  if(!allowed())return;
  const host=resolveHost();
  if(!host?.ownerDocument||typeof host.append!=='function')throw Error('Gym context host unavailable');
  const doc=host.ownerDocument,root=doc.createElement('section'),heading=doc.createElement('h2'),gym=doc.createElement('p'),trains=doc.createElement('p');
  root.setAttribute('data-fs-module',ID);root.setAttribute('aria-label','Gym training summary');
  heading.textContent='Gym planner';heading.setAttribute('data-fs-part','heading');
  gym.setAttribute('data-fs-part','metric');trains.setAttribute('data-fs-part','metric');trains.setAttribute('aria-live','polite');trains.setAttribute('aria-atomic','true');
  const setText=(node,value)=>{if(node.textContent!==value)node.textContent=value;};
  const detail=doc.createElement('p'),stats=doc.createElement('div'),note=doc.createElement('p'),advice=doc.createElement('p'),timing=doc.createElement('p'),gyms=doc.createElement('p');
  detail.setAttribute('data-fs-part','plan');stats.setAttribute('data-fs-part','stats');note.setAttribute('data-fs-part','note');
  const tiles=['strength','defense','speed','dexterity'].map(stat=>{const tile=doc.createElement('div'),label=doc.createElement('span'),value=doc.createElement('strong'),sub=doc.createElement('small');tile.setAttribute('data-stat',stat);tile.append(label,value,sub);stats.append(tile);return [stat,tile,label,value,sub];});
  advice.setAttribute('data-fs-part','plan');timing.setAttribute('data-fs-part','note');gyms.setAttribute('data-fs-part','note');const forecasts=doc.createElement('p'),requirements=doc.createElement('p');forecasts.setAttribute('data-fs-part','note');requirements.setAttribute('data-fs-part','note');const feedback=doc.createElement('p'),details=doc.createElement('details'),summary=doc.createElement('summary');
  feedback.setAttribute('data-fs-part','feedback');feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite');feedback.hidden=true;
  details.setAttribute('data-fs-part','details');summary.textContent='Timing, gyms and calculations';details.append(summary,advice,timing,gyms,forecasts,requirements,note);
  root.append(heading,gym,trains,detail,stats,feedback,details);
  const paint=scope.guard(()=>{
   // Recheck authority on every shared-data notification, not only navigation.
   if(!allowed()){root.hidden=true;feedback.hidden=true;setText(feedback,'');setText(gym,'');setText(trains,'');setText(detail,'');setText(note,'');setText(advice,'');setText(timing,'');setText(gyms,'');setText(forecasts,'');setText(requirements,'');for(const [,,label,value,sub] of tiles){setText(label,'');setText(value,'');setText(sub,'');}return;}
   let data;try{data=readSummary();}catch{data=null;}
   const cost=data?.energyCost,count=data?.availableTrains;
   const validCost=Number.isSafeInteger(cost)&&cost>0;
   const validCount=validCost&&Number.isSafeInteger(count)&&count>=0;
   const name=typeof data?.gymName==='string'&&data.gymName.trim()?data.gymName.trim().slice(0,80):'Active gym';
   root.hidden=false;
   setText(heading,data?.localOnly?'Gym planner \u00b7 Local estimates':'Gym planner');
   gym.setAttribute('data-state',validCost?'known':'unavailable');
   trains.setAttribute('data-state',validCount?(count===0?'zero':'ready'):'unavailable');
   setText(gym,validCost?name+' - '+cost+' E per train'+(data?.gymReference?' (reference)':''):'Active gym not verified yet');
   setText(trains,validCount?count+' available '+(count===1?'train':'trains'):'Available trains not yet verified');
   const usable=validCount&&Number.isSafeInteger(data?.trainEnergy)&&data.trainEnergy===count*cost&&Number.isSafeInteger(data?.unusedEnergy)&&data.unusedEnergy>=0&&data.unusedEnergy<cost;
   detail.hidden=false;setText(detail,usable?data.trainEnergy+' E trainable now \u00b7 '+data.unusedEnergy+' E remaining':'Trainable energy pending');
   stats.hidden=false;note.hidden=!validCost||!Array.isArray(data?.stats);
   for(const [stat,tile,label,value,sub] of tiles){
    const row=data?.stats?.find?.(r=>r.stat===stat),dots=row?.dots,rate=row?.historicalRate,gain=row?.historicalGain,predicted=row?.predictedGain;
    const name=stat[0].toUpperCase()+stat.slice(1);
    const known=typeof dots==='number'&&Number.isFinite(dots)&&dots>=0&&dots<=10;
    const estimated=known&&dots>0&&usable&&Number.isFinite(gain)&&gain>=0&&Number.isFinite(rate)&&rate>0;
    tile.setAttribute('data-state',known&&dots===0?'unavailable':known?'known':'unknown');
    const model=known&&dots>0&&usable&&Number.isFinite(predicted)&&predicted>=0;
    tile.setAttribute('data-recommended',String(data?.recommendation?.stat===stat));
    setText(label,name+(data?.recommendation?.stat===stat?' \u00b7 Recommended':''));
    setText(value,!known?'Checking':dots===0?'Not trainable':model?'~+'+formatGain(predicted):estimated?'~+'+formatGain(Math.round(gain)):'Awaiting data');
    setText(sub,!known?'Gym ratings pending':dots===0?'Unavailable in this gym':model?(Number.isFinite(row.predictedRate)?row.predictedRate.toFixed(2)+' / E':'')+(row.learnedFactor!==1&&Number.isFinite(row.learnedFactor)?' (adjusted)':data.perksVerified?'':' (base)'):estimated?rate.toFixed(2)+' / E (historical)':dots+' dots');

   }
   const result=data?.feedback;
   feedback.hidden=!(Number.isFinite(result?.actual)&&Number.isFinite(result?.predicted)&&result.predicted>0);
   if(!feedback.hidden){
    const pct=(result.actual/result.predicted-1)*100,fmt=n=>n.toLocaleString('en-GB',{maximumFractionDigits:2});
    setText(feedback,'Last train: +'+fmt(result.actual)+' '+result.stat+' vs ~'+fmt(result.predicted)+' predicted ('+(pct>=0?'+':'')+pct.toFixed(1)+'%). '+(result.learned?'Prediction updated.':'Not used to adjust.'));
   }else setText(feedback,'');
   const rec=data?.recommendation,goal=data?.goal;
   advice.hidden=!rec&&!goal;
   let adviceText=rec?.stat?'Train '+rec.stat+' \u00b7 '+rec.reason:rec?.reason|| (goal?'Goal: '+goal.stat+' '+goal.target.toLocaleString('en-GB'):'');
   if(goal&&Number.isFinite(goal.current))adviceText+=' \u00b7 Goal '+Math.min(100,Math.floor(goal.current/goal.target*100))+'%';
   setText(advice,adviceText);
   const clock=at=>new Date(at).toISOString().slice(11,16)+' TCT',lines=[];
   if(Number.isFinite(data?.drugReadyAt))lines.push('Drug cooldown: '+(data.drugReadyAt<=Date.now()?'elapsed \u2014 confirm in Torn':clock(data.drugReadyAt)));
   if(data?.refill)lines.push('Daily energy refill: '+data.refill+' in objectives');
   if(Number.isFinite(data?.happyResetAt))lines.push('Boosted happiness may reset at '+clock(data.happyResetAt));
   if(data?.trainEnergy>0)lines.unshift('Review training before using energy items or refills');
   timing.hidden=!lines.length;setText(timing,lines.join(' \u00b7 '));
   const gymLines=[];if(Number.isSafeInteger(data?.unlocked)&&Number.isSafeInteger(data?.listed))gymLines.push(data.unlocked+'/'+data.listed+' listed gyms available');
   if(data?.bestGyms?.length)gymLines.push('Available alternatives: '+data.bestGyms.map(g=>g.name+' ('+g.dots+' dots)').join(', '));
   if(data?.unavailableGyms?.length)gymLines.push('Currently unavailable: '+data.unavailableGyms.join(', '));
   gyms.hidden=!gymLines.length;setText(gyms,gymLines.join(' \u00b7 '));
   const projection=data?.forecast||[];forecasts.hidden=!projection.length;setText(forecasts,projection.length?'Natural training (ideal, no drugs/refills): '+projection.map(f=>f.hours===24?'24h ~+'+f.gain.toLocaleString('en-GB'):'7d ~+'+f.gain.toLocaleString('en-GB')).join(' / '):'');
   const nearby=(data?.requirements||[]).filter(r=>r.gap>0).sort((a,b)=>a.gap-b.gap).slice(0,2);requirements.hidden=!nearby.length;setText(requirements,nearby.length?'Specialist stat ratios (not unlock confirmation): '+nearby.map(r=>r.name+' needs ~'+r.gap.toLocaleString('en-GB')+' '+r.focus).join('; '):'');
   setText(note,stats.hidden?'':'TrainingStaxx V2 mean estimate; random gains and happiness loss vary. '+(data?.perksVerified?'Recognised personal gym perks included.':'Waiting for verified gym perks; base estimate only.')+(data?.statsRefreshing?' Battle stats refreshing.':'')+' Historical estimates use captured gains.');
  });
  scope.own(()=>root.remove());
  let unsubscribe=null;scope.own(()=>{if(unsubscribe)unsubscribe();});
  unsubscribe=subscribeSummary(paint);
  if(typeof unsubscribe!=='function'){unsubscribe=null;throw Error('Gym summary subscription unavailable');}
  // Build the complete card while detached, before a host layout can be forced.
  paint();
  const header=host.querySelector?.(':scope > #factionstaxx-status-host');
  if(header?.parentElement===host&&typeof header.after==='function')header.after(root);else if(typeof host.prepend==='function')host.prepend(root);else host.append(root);
 }});
}
function gymContextMountRule({permitted,available,enabled}){
 return Object.freeze({id:ID,contexts:Object.freeze(['gym']),requires:Object.freeze([]),permitted:permitted===true,available:available===true,enabled:enabled===true});
}
return {createGymContextAdapter,gymContextMountRule};
 })();
 const part21=(()=>{
'use strict';
// First contextual module registration. Authority, host and shared cache are
// supplied by FactionStaxx; this registration cannot grant access or fetch data.
const {createGymContextAdapter,gymContextMountRule}=part20;
function createTrainingContextRegistration({isAdmitted,readPreference,isGymForeground,resolveHost,readSummary,subscribeSummary}){
 if([isAdmitted,readPreference,isGymForeground,resolveHost,readSummary,subscribeSummary].some(fn=>typeof fn!=='function'))throw Error('Invalid training registration dependencies');
 function eligibility(){
  let permitted=false,enabled=false,available=false;
  try{
   permitted=isAdmitted()===true;
   if(permitted)enabled=readPreference()===true;
   if(permitted&&enabled&&isGymForeground()===true){
    const host=resolveHost();
    available=!!host?.ownerDocument&&typeof host.append==='function';
   }
  }catch{available=false;}
  return {permitted,enabled,available};
 }
 const adapter=createGymContextAdapter({
  resolveHost,readSummary,subscribeSummary,
  isAllowed:()=>{const s=eligibility();return s.permitted&&s.enabled&&s.available;}
 });
 const adapters=Object.freeze([adapter]);
 function readPlan(){
  return Object.freeze({mounts:Object.freeze([gymContextMountRule(eligibility())]),services:Object.freeze([])});
 }
 return Object.freeze({adapters,readPlan});
}
return {createTrainingContextRegistration};
 })();
 const part22=(()=>{
'use strict';
// Read-only placement selection. Reuse the existing verified status-bar
// anchor resolver; never fall back to document.body or move native controls.
function resolveTrainingContextHost({platform,resolveAnchor}){
 try{
  const doc=platform?.document,url=new URL(platform?.window?.location?.href);
  if(!doc||url.protocol!=='https:'||!['torn.com','www.torn.com'].includes(url.host)||url.username||url.password||url.pathname.toLowerCase()!=='/gym.php'||doc.hidden||typeof resolveAnchor!=='function')return null;
  const host=resolveAnchor(doc);
  if(!host||host===doc.body||host===doc.documentElement||host.ownerDocument!==doc||host.isConnected!==true||typeof host.append!=='function'||typeof host.closest!=='function'||host.closest('#factionstaxx-root,#factionstaxx-status-host,[data-fs-module]')||!host.getClientRects?.().length)return null;
  return host;
 }catch{return null;}
}
return {resolveTrainingContextHost};
 })();
 const part23=(()=>{
'use strict';
// Proposed fresh authenticated /me contract; not wired to the installed script.
// Call invalidate() synchronously on every identity/session/permission/consent/
// connection transition, including a loss and recovery between observations.
const MODULE='training.gym-summary';
const validId=id=>Number.isSafeInteger(id)&&id>0&&id<=9999999999;
function createPilotAdmission({readState,now=Date.now,elapsedNow=()=>performance.now(),maxAge=60000,retainDuringRefresh=false}){
 if(typeof readState!=='function'||typeof now!=='function'||typeof elapsedNow!=='function'||!Number.isSafeInteger(maxAge)||maxAge<=0||maxAge>60000)throw Error('Invalid pilot admission dependencies');
 let evidence=null,pending=null,lastClock=null;
 function invalidate(){evidence=null;pending=null;lastClock=null;}
 function scope(wall){
  const s=readState(),id=s?.identity?.id,session=s?.session,verified=s?.verified;
  if(!validId(id)||s.identity.member!==true||verified?.id!==id||session?.id!==id||typeof session.token!=='string'||!/^[a-f0-9]{64}$/.test(session.token)||!Number.isFinite(session.expires)||session.expires<=wall||s.connectionConsent!==true||!Number.isSafeInteger(s.connectionEpoch)||s.connectionEpoch<0||!Array.isArray(verified.permissions)||!['personal','status_bar'].every(p=>verified.permissions.includes(p)))return null;
  return {id,token:session.token,epoch:s.connectionEpoch,expires:session.expires};
 }
 const same=(a,b)=>!!a&&!!b&&a.id===b.id&&a.token===b.token&&a.epoch===b.epoch;
 function observe(){
  try{
   const wall=now(),elapsed=elapsedNow();
   if(!Number.isFinite(wall)||wall<0||!Number.isFinite(elapsed)||elapsed<0||
      (lastClock&&(wall<lastClock.wall||elapsed<lastClock.elapsed))){invalidate();return null;}
   const owner=scope(wall);
   if(!owner){invalidate();return null;}
   for(const record of [pending,evidence]){
    if(record&&(!same(record.owner,owner)||wall-record.wall>=maxAge||
       elapsed-record.elapsed>=maxAge||wall>=record.owner.expires)){
     invalidate();return null;
    }
   }
   lastClock={wall,elapsed};
   return {owner,wall,elapsed};
  }catch{invalidate();return null;}
 }
 // At most one opaque request ticket is retained; obsolete requests cannot
 // resurrect authority. Both elapsed and wall-clock expiry are enforced.
 function begin(){
  // Renewal never extends evidence before a successful current response.
  // If either deadline or authority has already been lost, observe clears
  // both records; a subsequent fresh dispatch is required.
  if(retainDuringRefresh!==true)invalidate();
  const current=observe();
  if(!current)return null;
  const ticket=Object.freeze({});
  pending={...current,ticket};
  return ticket;
 }
 function accept(ticket,me){
  const current=observe();
  if(!current||!pending||pending.ticket!==ticket)return false;
  const request=pending,previous=evidence;pending=null;evidence=null;
  const grant=me?.modulePreferencePilot;
  if(me?.id!==current.owner.id||!Array.isArray(me.permissions)||!['personal','status_bar'].every(p=>me.permissions.includes(p))||
   grant?.version!==1||grant.enabled!==true||!Array.isArray(grant.modules)||grant.modules.length!==1||grant.modules[0]!==MODULE)return false;
  evidence={wall:request.wall,elapsed:request.elapsed,owner:{...current.owner,expires:Math.min(request.owner.expires,current.owner.expires,previous?.owner.expires??Infinity)}};
  return true;
 }
 function approvedPlayer(){
  const current=observe();
  return current&&evidence?current.owner.id:null;
 }
 function remainingMs(){
  const current=observe();
  if(!current||!evidence)return 0;
  return Math.max(0,Math.min(maxAge-(current.wall-evidence.wall),maxAge-(current.elapsed-evidence.elapsed),evidence.owner.expires-current.wall,current.owner.expires-current.wall));
 }
 return Object.freeze({begin,accept,approvedPlayer,remainingMs,invalidate});
}
return {createPilotAdmission};
 })();
 const part24=(()=>{
'use strict';
const {createPilotAdmission}=part23;
// Transport-facing bridge. Only an actual authenticated /me dispatch may
// begin a ticket; cache hits, joined promises and restored snapshots must
// never enter this path. No request, timer, storage or DOM ownership here.
function createPilotAdmissionLifecycle({readState,now,elapsedNow,maxAge,retainDuringRefresh}){
 const admission=createPilotAdmission({readState,now,elapsedNow,maxAge,retainDuringRefresh});
 let current=null;
 function transition(){
  current=null;
  admission.invalidate();
 }
 function beginDispatch(route,method,auth){
  if(route!=='me'||method!=='GET')return null;
  try{
   const s=readState();
   if(typeof auth!=='string'||auth!==s?.session?.token){return null;}
   const ticket=admission.begin();
   current=ticket;
   return ticket;
  }catch{transition();return null;}
 }
 function completeDispatch(ticket,response){
  if(!ticket||ticket!==current)return false;
  current=null;
  try{return admission.accept(ticket,response);}
  catch{transition();return false;}
 }
 function failDispatch(ticket){
  if(!ticket||ticket!==current)return false;
  transition();
  return true;
 }
 // Observe existing verified-state mutations without accepting their payloads.
 // Explicit transition() remains mandatory for every authority change,
 // including a loss/recovery that occurs between calls to approvedPlayer().
 function approvedPlayer(){return admission.approvedPlayer();}
 return Object.freeze({beginDispatch,completeDispatch,failDispatch,transition,approvedPlayer,remainingMs:admission.remainingMs});
}
return {createPilotAdmissionLifecycle};
 })();
 const part25=(()=>{
'use strict';
const {createPilotAdmissionLifecycle}=part24;
// Owns one local expiry timer, never a request or repeating poll.
// onRetire synchronously signals cancellation; a caller's existing session
// owner must serialize asynchronous teardown and report its own failures.
function createPilotExpiryLifecycle({setTimer,clearTimer,onRetire,...dependencies}){
 if(typeof setTimer!=='function'||typeof clearTimer!=='function'||typeof onRetire!=='function')throw Error('Invalid pilot expiry dependencies');
 const bridge=createPilotAdmissionLifecycle(dependencies);
 let active=null,cleanupFailed=false,closed=false;
 function clear(record){
  if(record?.handle!==null&&record?.handle!==undefined){
   try{clearTimer(record.handle);}catch{/* obsolete callbacks are identity guarded */}
  }
 }
 function notify(reason){
  // Mark blocked before calling user code, including reentrant admission.
  cleanupFailed=true;
  try{
   const result=onRetire(reason);
   // Cancellation must be synchronous. Async cleanup belongs to the
   // verified integration session; reject an incorrectly supplied promise.
   if(result&&typeof result.then==='function'){Promise.resolve(result).catch(()=>{});return false;}
   if(result===false)return false;
   cleanupFailed=false;return true;
  }catch{return false;}
 }
 function retire(reason,reset=true){
  const old=active;active=null;
  if(reset)bridge.transition();
  clear(old);
  if(old)notify(reason);
 }
 function approvedPlayer(){
  if(closed||cleanupFailed)return null;
  const id=bridge.approvedPlayer();
  if(active&&id!==active.id){retire('AUTHORITY_LOST');return null;}
  return active?id:null;
 }
 function beginDispatch(route,method,auth){
  if(closed||cleanupFailed)return null;
  const ticket=bridge.beginDispatch(route,method,auth);
  if(active&&bridge.approvedPlayer()!==active.id)retire('RECHECK',false);
  if(closed||cleanupFailed){bridge.transition();return null;}
  return ticket;
 }
 function completeDispatch(ticket,response){
  if(closed||cleanupFailed)return false;
  if(!bridge.completeDispatch(ticket,response)){
   if(active&&bridge.approvedPlayer()!==active.id)retire('AUTHORITY_LOST');
   return false;
  }
  const id=bridge.approvedPlayer(),remaining=bridge.remainingMs();
  if(id===null||!Number.isFinite(remaining)||remaining<=0){retire('AUTHORITY_LOST');return false;}
  const previous=active,record={id,handle:null};active=record;
  clear(previous);
  try{
   const handle=setTimer(()=>{
    if(active===record)retire('EXPIRED');
   },Math.ceil(remaining));
   // Guard synchronous or superseded callbacks and invalid scheduler handles.
   if(active!==record){clear({handle});return false;}
   if(handle===null||handle===undefined){retire('TIMER_FAILED');return false;}
   record.handle=handle;
   return approvedPlayer()===id;
  }catch{if(active===record)retire('TIMER_FAILED');return false;}
 }
 function failDispatch(ticket){
  if(!bridge.failDispatch(ticket))return false;
  if(active)retire('REQUEST_FAILED');
  return true;
 }
 function transition(){retire('TRANSITION');}
 function retryCleanup(){
  if(!cleanupFailed)return true;
  return notify('CLEANUP_RETRY');
 }
 function close(){closed=true;retire('CLOSED');}
 function status(){return cleanupFailed?'CLEANUP_FAILED':closed?'CLOSED':approvedPlayer()!==null?'ADMITTED':cleanupFailed?'CLEANUP_FAILED':'UNAVAILABLE';}
 return Object.freeze({beginDispatch,completeDispatch,failDispatch,transition,approvedPlayer,retryCleanup,close,status});
}
return {createPilotExpiryLifecycle};
 })();
 const part26=(()=>{
'use strict';
const {createResourceScope}=part8;
const {createPilotExpiryLifecycle}=part25;
// Composition prototype. Resource scopes belong to one admitted generation.
// Never attach to a replacement until the previous scope has disposed.
function createPilotResourceLifecycle(dependencies){
 let owner=null,retiring=null,cleanupFailed=false,closed=false;
 function drain(){
  if(!owner||!owner.retired)return Promise.resolve(true);
  if(retiring)return retiring;
  const entry=owner;
  cleanupFailed=false;
  retiring=Promise.resolve().then(()=>entry.scope.dispose()).then(result=>{
   if(result.error||result.pendingCleanup!==0){cleanupFailed=true;return false;}
   if(owner===entry)owner=null;
   return true;
  },()=>{cleanupFailed=true;return false;}).finally(()=>{retiring=null;});
  return retiring;
 }
 function retire(){
  if(owner&&!owner.retired){owner.retired=true;owner.scope.close();}
  void drain();
  return true;
 }
 const expiry=createPilotExpiryLifecycle({...dependencies,onRetire:retire});
 function blocked(){return closed||cleanupFailed||!!owner?.retired||!!retiring;}
 function approvedPlayer(){
  const id=expiry.approvedPlayer();
  return blocked()?null:id;
 }
 function beginDispatch(route,method,auth){
  if(blocked())return null;
  return expiry.beginDispatch(route,method,auth);
 }
 function completeDispatch(ticket,response){
  // A fresh response may arrive while teardown is pending. Discard it,
  // rather than retain authority that could activate after cleanup.
  if(blocked()){expiry.failDispatch(ticket);return false;}
  return expiry.completeDispatch(ticket,response)&&approvedPlayer()!==null;
 }
 function acquireScope(){
  const id=approvedPlayer();
  if(id===null)return null;
  if(owner)return owner.id===id?owner.publicScope:null;
  const scope=createResourceScope();
  const entry={id,scope,retired:false,publicScope:null};
  const isCurrent=()=>owner===entry&&!entry.retired&&scope.isCurrent()&&approvedPlayer()===id;
  // Gate every callback, not just the timer. A suspended browser may
  // deliver an event after the deadline but before the expiry callback.
  const guard=fn=>{
   if(typeof fn!=='function')throw Error('Invalid guarded callback');
   return function(...args){if(isCurrent())return Reflect.apply(fn,this,args);};
  };
  entry.publicScope=Object.freeze({signal:scope.signal,isCurrent,guard,own(fn){
   if(!isCurrent())throw Error('Resource scope closed');
   scope.own(fn);
  }});
  owner=entry;
  return entry.publicScope;
 }
 function transition(){expiry.transition();retire();}
 function close(){closed=true;expiry.close();retire();return drain();}
 function retryCleanup(){
  if(!cleanupFailed)return retiring||Promise.resolve(true);
  return drain();
 }
 function status(){
  approvedPlayer();
  return cleanupFailed?'CLEANUP_FAILED':retiring||owner?.retired?'RETIRING':closed?'CLOSED':expiry.status();
 }
 return Object.freeze({beginDispatch,completeDispatch,failDispatch:expiry.failDispatch,approvedPlayer,acquireScope,transition,close,retryCleanup,whenSettled:()=>retiring||Promise.resolve(!cleanupFailed),status});
}
return {createPilotResourceLifecycle};
 })();
 const part27=(()=>{
'use strict';
const {createPilotSettings}=part6;
const {mountModuleSettingsControls}=part7;
const {createVerifiedIntegrationSession}=part19;
const {createTrainingContextRegistration}=part21;
const {createBrowserActivationBoundary}=part18;
// One consent generation owns the controller, gym preference binding and
// contextual session. Opening/closing Settings only owns its view.
function createPilotSettingsIntegration({lifecycle,readState,request,now=Date.now,platform,resolveHost,isGymForeground,readSummary,subscribeSummary,bindGymSummary=null,onPreferenceChange=()=>{}}){
 let entry=null;
 function attach(host){
  if(entry){
   if(!entry.current())return null;
   return entry.mount(host)?entry.publicView:null;
  }
  const initial=readState();
  if(initial?.preferenceConsent!==true||!Number.isSafeInteger(initial.consentEpoch)||initial.consentEpoch<0)return null;
  const scope=lifecycle.acquireScope();
  if(!scope)return null;
  const consentEpoch=initial.consentEpoch;
  function current(){
   if(!scope.isCurrent())return false;
   try{
    const s=readState();
    if(s?.preferenceConsent===true&&s.consentEpoch===consentEpoch)return true;
   }catch{}
   lifecycle.transition();return false;
  }
  const guardedState=()=>{
   const s=readState(),id=current()?lifecycle.approvedPlayer():null;
   return {...s,pilotEnabled:id!==null,pilotPlayerId:id,preferenceConsent:id!==null&&s?.preferenceConsent===true};
  };
  const settings=createPilotSettings({readState:guardedState,request,now});
  const admitted=()=>current();
  const preference=()=>current()?settings.presentationPreference():null;
  const registration=createTrainingContextRegistration({
   isAdmitted:admitted,readPreference:preference,isGymForeground,resolveHost,readSummary,subscribeSummary
  });
  const session=createVerifiedIntegrationSession({readState:guardedState,now,createBoundary:({admitted})=>createBrowserActivationBoundary({platform,admitted,...registration})});
  const e={scope,current,view:null,host:null,unbind:null,closing:null,publicView:null,mount:null};entry=e;
  function signalClose(){
   if(!e.closing)e.closing=Promise.resolve(session.close()).catch(()=>({status:'CLEANUP_FAILED'}));
  }
  function removeView(){if(e.view){e.view.dispose();e.view=null;e.host=null;}}
  function removeBinding(){if(e.unbind){e.unbind();e.unbind=null;}}
  function notify(){try{onPreferenceChange();}catch{}}
  function abort(){
   try{removeView();}catch{/* resource cleanup retries */}
   try{removeBinding();}catch{/* resource cleanup retries */}
   try{signalClose();}catch{/* resource cleanup retries */}
   notify();
  }
  scope.own(()=>{if(entry===e)entry=null;});
  scope.own(async()=>{
   try{signalClose();const result=await e.closing;if(result.status!=='CLOSED')throw Error('Integration cleanup failed');}
   finally{e.closing=null;}
  });
  scope.own(removeBinding);
  scope.own(removeView);
  scope.own(()=>scope.signal.removeEventListener('abort',abort));
  scope.signal.addEventListener('abort',abort,{once:true});
  const refresh=()=>{
   if(!current())return Promise.resolve({status:'UNAVAILABLE'});
   return session.refresh();
  };
  function changed(){
   if(!current())return;
   // Completion may belong to a detached view. Render the current host.
   try{e.view?.refresh();}catch{lifecycle.transition();return;}
   void refresh().catch(()=>{});
   notify();
  }
  e.mount=host=>{
   if(!current())return false;
   try{
    if(e.view&&e.host===host){e.view.refresh();return true;}
    removeView();
    e.view=mountModuleSettingsControls(host,settings.controller,changed);e.host=host;
    return true;
   }catch{lifecycle.transition();return false;}
  };
  e.publicView=Object.freeze({refresh,preference,detach:()=>{
   if(!current())return false;
   try{removeView();return true;}catch{lifecycle.transition();return false;}
  }});
  try{
   if(bindGymSummary!==null){
    const release=bindGymSummary(preference);
    if(typeof release!=='function')throw Error('Gym preference release required');
    e.unbind=release;
    if(!current()){removeBinding();return null;}
   }
   if(!e.mount(host))return null;
   return e.publicView;
  }catch{lifecycle.transition();return null;}
 }
 // Explicit opt-out retires the whole consent/authority generation.
 function retire(){lifecycle.transition();return lifecycle.whenSettled();}
 return Object.freeze({attach,retire});
}
return {createPilotSettingsIntegration};
 })();
 const part28=(()=>{
'use strict';
// One-shot development fixture, not a live mount or permission authority.
// readEpoch must be a trusted monotonic account/session/permission generation.
// The eventual integration must call refresh/invalidate on authority changes.
const {createResourceScope}=part8;
function createExtensionInvoker({index,readEpoch,handlers}={}){
 if(!index||typeof index.get!=='function'||typeof readEpoch!=='function'||!(handlers instanceof Map))throw Error('Invalid invocation dependencies');
 const registered=new Map(handlers);
 for(const [id,handler] of registered)if(typeof id!=='string'||typeof handler!=='function')throw Error('Invalid invocation handler');
 const report=status=>Object.freeze({status});
 let active=null,blocked=null,cleaning=false;
 function capture(id){
  try{
   const epoch=readEpoch();
   if(!Number.isSafeInteger(epoch)||epoch<0)return null;
   const row=index.get(id);
   return row&&row.id===id&&readEpoch()===epoch?{epoch,row}:null;
  }catch{return null;}
 }
 function current(job){
  if(active!==job||!job.scope.isCurrent())return false;
  const now=capture(job.id);
  if(now&&now.epoch===job.epoch&&now.row===job.row)return true;
  job.scope.close();return false;
 }
 function refresh(){return report(!active?'IDLE':current(active)?'CURRENT':'STALE');}
 function invalidate(){if(active){active.scope.close();return report('STALE');}return report('IDLE');}
 async function retryCleanup(){
  if(active||cleaning)return report('BUSY');
  if(!blocked)return report('IDLE');
  cleaning=true;
  try{const result=await blocked.dispose();if(result.error)return report('CLEANUP_FAILED');blocked=null;return report('CLEANED');}
  catch{return report('CLEANUP_FAILED');}
  finally{cleaning=false;}
 }
 async function invoke(id){
  if(active||cleaning)return report('BUSY');
  if(blocked)return report('CLEANUP_FAILED');
  const evidence=capture(id),handler=registered.get(id);
  if(!evidence||!handler)return report('UNAVAILABLE');
  const scope=createResourceScope(),job={id,...evidence,scope};
  active=job;
  let status='FAILED',admitting=true;
  const owned=Object.freeze({
   signal:scope.signal,isCurrent:()=>current(job),
   own(fn){if(!admitting||!current(job))throw Error('Invocation scope unavailable');scope.own(fn);},
   guard(fn){
    if(!admitting||!current(job)||typeof fn!=='function')throw Error('Invalid invocation guard');
    return function(...args){if(current(job))return Reflect.apply(fn,this,args);};
   }
  });
  try{
   if(!current(job))status='STALE';
   else{await handler(owned);status=current(job)?'COMPLETED':'STALE';}
  }catch{status=current(job)?'FAILED':'STALE';}
  finally{
   admitting=false;
   try{const cleaned=await scope.dispose();if(cleaned.error){blocked=scope;status='CLEANUP_FAILED';}}
   catch{blocked=scope;status='CLEANUP_FAILED';}
   active=null;
  }
  return report(status);
 }
 return Object.freeze({invoke,refresh,invalidate,retryCleanup});
}
return {createExtensionInvoker};
 })();
 const part29=(()=>{
'use strict';
// Development-only single persistent extension mount. No live host or authority wiring.
const {createResourceScope}=part8;
function createExtensionMount({index,readEpoch,handlers}={}){
 if(!index||typeof index.get!=='function'||typeof readEpoch!=='function'||!(handlers instanceof Map))throw Error('Invalid mount dependencies');
 const registered=new Map(handlers);
 for(const [id,handler] of registered)if(typeof id!=='string'||typeof handler!=='function')throw Error('Invalid mount handler');
 let active=null,busy=false,closed=false,revision=0;
 const report=status=>Object.freeze({status});
 function capture(id){
  try{
   const epoch=readEpoch(),row=index.get(id);
   return Number.isSafeInteger(epoch)&&epoch>=0&&row&&row.id===id&&readEpoch()===epoch?{epoch,row}:null;
  }catch{return null;}
 }
 function current(job){
  if(closed||active!==job||!job.scope.isCurrent())return false;
  const now=capture(job.id);
  if(now&&now.epoch===job.epoch&&now.row===job.row)return true;
  job.scope.close();return false;
 }
 async function release(){
  if(!active)return true;
  const job=active;
  try{const result=await job.scope.dispose();if(result.error)return false;}
  catch{return false;}
  active=null;return true;
 }
 function invalidate(){
  revision++;
  if(active)active.scope.close();
 }
 async function transition(id,host){
  if(busy)return report('BUSY');
  if(closed)return report('CLOSED');
  busy=true;
  const generation=revision;
  try{
   const requested=capture(id),handler=registered.get(id);
   const valid=requested&&handler&&host!==null&&typeof host==='object';
   if(valid&&active&&active.id===id&&active.host===host&&current(active))return report('UNCHANGED');
   if(!await release())return report('CLEANUP_FAILED');
   if(closed||revision!==generation)return report('STALE');
   if(!valid)return report('UNAVAILABLE');
   const evidence=capture(id);
   if(!evidence||evidence.epoch!==requested.epoch||evidence.row!==requested.row)return report('STALE');
   const scope=createResourceScope(),job={id,host,...evidence,scope};active=job;
   let admitting=true,status='FAILED';
   const owned=Object.freeze({
    signal:scope.signal,isCurrent:()=>current(job),
    own(fn){if(!admitting||!current(job))throw Error('Mount scope unavailable');scope.own(fn);},
    guard(fn){
     if(!admitting||!current(job)||typeof fn!=='function')throw Error('Invalid mount guard');
     return function(...args){if(current(job))return Reflect.apply(fn,this,args);};
    }
   });
   try{
    if(current(job)){await handler(host,owned);status=current(job)?'MOUNTED':'STALE';}
    else status='STALE';
   }catch{status=current(job)?'FAILED':'STALE';}
   finally{admitting=false;}
   if(status!=='MOUNTED'&&!await release())return report('CLEANUP_FAILED');
   return report(status);
  }finally{busy=false;}
 }
 async function refresh(){
  if(active&&current(active))return report(busy?'BUSY':'CURRENT');
  if(busy)return report('BUSY');
  busy=true;
  try{return report(await release()?'IDLE':'CLEANUP_FAILED');}
  finally{busy=false;}
 }
 async function close(){
  closed=true;invalidate();
  if(busy)return report('BUSY');
  busy=true;
  try{return report(await release()?'CLOSED':'CLEANUP_FAILED');}
  finally{busy=false;}
 }
 return Object.freeze({transition,refresh,invalidate,close});
}
return {createExtensionMount};
 })();
 const part30=(()=>{
'use strict';
// Development-only coordinator. Each extension gets an exclusive host and resource scope.
// Caller supplies a trusted desired plan and monotonic authority generation.
const {createExtensionMount}=part29;
function createExtensionCoordinator({index,readEpoch,handlers}={}){
 if(!index||typeof index.get!=='function'||typeof readEpoch!=='function'||!(handlers instanceof Map))throw Error('Invalid coordinator dependencies');
 const registered=new Map(handlers),records=new Map();
 for(const [id,handler] of registered)if(typeof id!=='string'||typeof handler!=='function')throw Error('Invalid coordinator handler');
 let busy=false,closed=false,revision=0;
 const report=status=>Object.freeze({status});
 function epoch(){try{const n=readEpoch();return Number.isSafeInteger(n)&&n>=0?n:null;}catch{return null;}}
 function invalidate(){revision++;for(const r of records.values())r.mount.invalidate();}
 async function retire(id,r){
  try{if((await r.mount.close()).status!=='CLOSED')return false;}
  catch{return false;}
  records.delete(id);return true;
 }
 async function retireAll(){
  let ok=true;
  for(const [id,r] of [...records].reverse())if(!await retire(id,r))ok=false;
  return ok;
 }
 function normalize(rows){
  if(!Array.isArray(rows))return null;
  const desired=new Map(),hosts=new Set();
  for(const r of rows){
   if(!r||typeof r!=='object'||Reflect.ownKeys(r).length!==2||!Object.hasOwn(r,'id')||!Object.hasOwn(r,'host')||
      typeof r.id!=='string'||!registered.has(r.id)||!r.host||typeof r.host!=='object'||desired.has(r.id)||hosts.has(r.host))return null;
   desired.set(r.id,r.host);hosts.add(r.host);
  }
  return desired;
 }
 async function reconcile(rows){
  if(busy)return report('BUSY');
  if(closed)return report('CLOSED');
  const desired=normalize(rows);
  if(!desired)return report('INVALID_PLAN');
  busy=true;
  const generation=revision,startEpoch=epoch();
  const current=()=>!closed&&generation===revision&&startEpoch!==null&&epoch()===startEpoch;
  async function stale(){invalidate();return report(await retireAll()?'STALE':'CLEANUP_FAILED');}
  try{
   if(!current())return await stale();
   let cleanupOk=true;
   // Remove obsolete/relocated mounts before acquiring any new host.
   for(const [id,r] of [...records].reverse()){
    if(!current())return await stale();
    if(desired.get(id)!==r.host){if(!await retire(id,r))cleanupOk=false;}
    else{
     const result=await r.mount.refresh();
     if(result.status==='IDLE'){if(!await retire(id,r))cleanupOk=false;}
     else if(result.status!=='CURRENT')cleanupOk=false;
    }
   }
   if(!current())return await stale();
   if(!cleanupOk)return report('CLEANUP_FAILED');
   let unavailable=false,failed=false;
   for(const [id,host] of desired){
    if(!current())return await stale();
    let r=records.get(id);
    if(!r){r={host,mount:createExtensionMount({index,readEpoch,handlers:registered})};records.set(id,r);}
    const result=await r.mount.transition(id,host);
    if(!current())return await stale();
    if(result.status==='CLEANUP_FAILED')return report('CLEANUP_FAILED');
    if(result.status==='STALE')return await stale();
    if(result.status!=='MOUNTED'&&result.status!=='UNCHANGED'){
     if(!await retire(id,r))return report('CLEANUP_FAILED');
     if(result.status==='UNAVAILABLE')unavailable=true;else failed=true;
    }
   }
   if(!current())return await stale();
   return report(failed?'FAILED':unavailable?'PARTIAL':'APPLIED');
  }finally{busy=false;}
 }
 async function close(){
  closed=true;invalidate();
  if(busy)return report('BUSY');
  busy=true;
  try{return report(await retireAll()?'CLOSED':'CLEANUP_FAILED');}
  finally{busy=false;}
 }
 return Object.freeze({reconcile,invalidate,close});
}
return {createExtensionCoordinator};
 })();
 const part31=(()=>{
'use strict';
// Pure advisory planning. Hosts are exclusive, pre-resolved by a trusted adapter.
const {planContextualMounts}=part13;
const fields=['id','surface','contexts','enabled','available'];
const surfaces=new Set(['widget','header','page-panel','profile','settings','diagnostic']);
function planExtensionContext({index,snapshot,rules,hosts}={}){
 if(!index||typeof index.get!=='function'||!Array.isArray(rules)||!(hosts instanceof Map))throw Error('Invalid extension plan dependencies');
 const seen=new Set(),policies=[],eligible=new Map();
 for(const rule of rules){
  if(!rule||typeof rule!=='object'||Reflect.ownKeys(rule).length!==fields.length||!fields.every(k=>Object.hasOwn(rule,k))||
   typeof rule.id!=='string'||!rule.id||seen.has(rule.id)||!surfaces.has(rule.surface)||
   !Array.isArray(rule.contexts)||!rule.contexts.length||new Set(rule.contexts).size!==rule.contexts.length||
   rule.contexts.some(x=>typeof x!=='string'||!x))throw Error('Invalid extension context rule');
  seen.add(rule.id);
  let row=null;
  try{row=index.get(rule.id);}catch{}
  const permitted=!!row&&row.id===rule.id&&row.surface===rule.surface;
  if(permitted)eligible.set(rule.id,row);
  policies.push({id:rule.id,contexts:[...rule.contexts],enabled:rule.enabled,available:rule.available,permitted});
 }
 const decisions=planContextualMounts(policies,snapshot),plan=[],claimed=new Set();
 for(const decision of decisions){
  if(!decision.selected)continue;
  let fresh=null;
  try{fresh=index.get(decision.id);}catch{}
  if(fresh!==eligible.get(decision.id))continue;
  const host=hosts.get(decision.id);
  if(!host||typeof host!=='object')continue;
  if(claimed.has(host))throw Error('Conflicting extension hosts');
  claimed.add(host);plan.push(Object.freeze({id:decision.id,host}));
 }
 return Object.freeze(plan);
}
return {planExtensionContext};
 })();
 const part32=(()=>{
'use strict';
// Development-only context-to-extension bridge. No browser subscriptions or authority source.
const {planExtensionContext}=part31;
function createContextualExtensionRuntime({manager,coordinator,index,readPlan}={}){
 if(!manager||typeof manager.snapshot!=='function'||typeof manager.subscribe!=='function'||
 !coordinator||typeof coordinator.reconcile!=='function'||typeof coordinator.invalidate!=='function'||typeof coordinator.close!=='function'||
 !index||typeof index.get!=='function'||typeof readPlan!=='function')throw Error('Invalid contextual extension runtime');
 let state='idle',generation=0,pending=null,running=null,unsubscribe=null;
 let report=Object.freeze({status:'IDLE',generation:0});
 async function drain(){
  try{
   while(pending){
    const job=pending;pending=null;
    let result,invalid=false;
    if(job.close){
     try{result=await coordinator.close();}catch{result={status:'CLEANUP_FAILED'};}
    }else{
     let plan;
     try{
      const snapshot=manager.snapshot(),{rules,hosts}=readPlan(snapshot);
      plan=planExtensionContext({index,snapshot,rules,hosts});
     }catch{plan=[];invalid=true;}
     if(job.generation!==generation)continue;
     try{result=await coordinator.reconcile(plan);}catch{result={status:'TRANSITION_FAILED'};}
     if(job.generation!==generation)continue;
     if(['INVALID_PLAN','TRANSITION_FAILED','BUSY'].includes(result.status)){
      coordinator.invalidate();
      try{
       const cleared=await coordinator.reconcile([]);
       result={status:['APPLIED','STALE'].includes(cleared.status)?'PLAN_FAILED':'CLEANUP_FAILED'};
      }catch{result={status:'CLEANUP_FAILED'};}
     }
    }
    if(job.generation!==generation)continue;
    report=Object.freeze({generation:job.generation,status:invalid&&['APPLIED','STALE'].includes(result.status)?'PLAN_FAILED':result.status});
   }
   return report;
  }finally{running=null;}
 }
 function queue(close=false){
  pending={generation:++generation,close};
  if(!running)running=Promise.resolve().then(drain);
  // Conservative: every explicit refresh/navigation invalidates previous scopes immediately.
  coordinator.invalidate();
  return running;
 }
 function start(){
  if(state!=='idle')throw Error('Contextual extension runtime already started or closed');
  state='active';unsubscribe=manager.subscribe(()=>{if(state==='active')void queue();});
  return queue();
 }
 function refresh(){
  if(state!=='active')throw Error('Contextual extension runtime inactive');
  return queue();
 }
 function close(){
  if(state==='closed')return running||(report.status==='CLOSED'?Promise.resolve(report):queue(true));
  state='closed';if(unsubscribe){unsubscribe();unsubscribe=null;}return queue(true);
 }
 return Object.freeze({start,refresh,close,snapshot:()=>report});
}
return {createContextualExtensionRuntime};
 })();
 const part33=(()=>{
'use strict';
// Development-only dashboard boundary. Caller must await clear before replacing the dashboard.
// Handlers mount into detached exclusive hosts; they must not depend on connected layout.
const {createExtensionCoordinator}=part30;
const {planExtensionContext}=part31;
function createDashboardExtensionBoundary({index,readEpoch,isCurrent,createElement,handlers}={}){
 if(!index||typeof index.get!=='function'||typeof readEpoch!=='function'||typeof isCurrent!=='function'||
 typeof createElement!=='function'||!(handlers instanceof Map))throw Error('Invalid dashboard extension dependencies');
 const registered=new Map(handlers);
 let active=null,busy=false,revision=0;
 const report=status=>Object.freeze({status});
 function epoch(){try{const n=readEpoch();return Number.isSafeInteger(n)&&n>=0?n:null;}catch{return null;}}
 function current(job){
  try{return active===job&&job.revision===revision&&job.epoch!==null&&epoch()===job.epoch&&isCurrent(job.parent)===true&&
   (!job.attached||job.root.parentNode===job.parent);}
  catch{return false;}
 }
 function invalidate(){
  revision++;
  if(active){active.coordinator?.invalidate();if(active.root)active.root.hidden=true;}
 }
 async function release(){
  if(!active)return true;
  const job=active;
  try{
   if(job.coordinator&&(await job.coordinator.close()).status!=='CLOSED')return false;
   job.root?.remove();
  }catch{return false;}
  active=null;return true;
 }
 async function clear(){
  invalidate();if(busy)return report('BUSY');
  busy=true;
  try{return report(await release()?'CLEARED':'CLEANUP_FAILED');}
  finally{busy=false;}
 }
 async function render(parent,rules){
  if(busy)return report('BUSY');
  invalidate();busy=true;
  const generation=revision,startEpoch=epoch();
  try{
   if(!await release())return report('CLEANUP_FAILED');
   if(generation!==revision||startEpoch===null||epoch()!==startEpoch)return report('STALE');
   if(!parent||typeof parent.appendChild!=='function'||!Array.isArray(rules))return report('INVALID_PLAN');
   const job={parent,revision:generation,epoch:startEpoch,root:null,coordinator:null,attached:false};
   active=job;
   const finish=async status=>report(await release()?status:'CLEANUP_FAILED');
   if(!current(job))return await finish('UNAVAILABLE');
   try{
    const scopedIndex={get:id=>current(job)?index.get(id):null};
    const hosts=new Map();
    for(const rule of rules){
     if(!rule||rule.surface!=='widget'||!registered.has(rule.id)||hosts.has(rule.id))return await finish('INVALID_PLAN');
     const host=createElement('div');
     host.className='fs-dashboard-extension-widget';
     hosts.set(rule.id,host);
    }
    const plan=planExtensionContext({index:scopedIndex,snapshot:{contexts:['dashboard'],foreground:true},rules,hosts});
    if(!current(job))return await finish('STALE');
    if(!plan.length)return await finish('EMPTY');
    const root=createElement('section');job.root=root;
    root.className='fs-dashboard-extensions';root.setAttribute('aria-label','Module widgets');
    for(const item of plan)root.appendChild(item.host);
    job.coordinator=createExtensionCoordinator({index:scopedIndex,readEpoch,handlers:registered});
    const result=await job.coordinator.reconcile(plan);
    if(!current(job))return await finish('STALE');
    if(result.status==='CLEANUP_FAILED'){root.hidden=true;return report('CLEANUP_FAILED');}
    if(result.status!=='APPLIED')return await finish('UNAVAILABLE');
    parent.appendChild(root);job.attached=true;
    if(!current(job))return await finish('STALE');
    return report('MOUNTED');
   }catch{return await finish('PLAN_FAILED');}
  }finally{busy=false;}
 }
 return Object.freeze({render,clear,invalidate});
}
return {createDashboardExtensionBoundary};
 })();
 return Object.freeze({createDormantDashboard:({registry,contributions,readEpoch,createElement,handlers})=>part33.createDashboardExtensionBoundary({index:fsCreateExtensionIndex({registry,contributions}),readEpoch,createElement,handlers,isCurrent:()=>false}),createDormantExtensions:({registry,contributions,readEpoch,handlers,manager,readPlan})=>{
 const index=fsCreateExtensionIndex({registry,contributions});
 const invoker=part28.createExtensionInvoker({index,readEpoch,handlers});
 const coordinator=part30.createExtensionCoordinator({index,readEpoch,handlers});
 const context=part32.createContextualExtensionRuntime({manager,coordinator,index,readPlan});
 return Object.freeze({index,invoker,context});
 },createResourceScope:part8.createResourceScope,createActivationExecutor:part16.createActivationExecutor,createContextActivationCoordinator:part17.createContextActivationCoordinator,createBoundary:part18.createBrowserActivationBoundary,createSession:part19.createVerifiedIntegrationSession,createTrainingRegistration:part21.createTrainingContextRegistration,resolveTrainingHost:part22.resolveTrainingContextHost,createSettings:part6.createPilotSettings,mountSettings:part7.mountModuleSettingsControls,createCoordinated:dependencies=>{
 const lifecycle=part26.createPilotResourceLifecycle(dependencies);
 const integration=part27.createPilotSettingsIntegration({...dependencies,lifecycle});
 return Object.freeze({lifecycle,integration});
 }});
}
function fsCreateIntegrationFactories(){return fsCreateSharedModuleFactories();}
function fsCreateBrowserActivationBoundary(dependencies){return fsCreateIntegrationFactories().createBoundary(dependencies);}
function fsCreateVerifiedIntegrationSession({readState,now,platform,adapters,readPlan}){
 const factories=fsCreateIntegrationFactories();
 return factories.createSession({readState,now,createBoundary:({admitted})=>factories.createBoundary({platform,adapters,readPlan,admitted})});
}
function fsCreateTrainingContextRegistration({platform,resolveAnchor,...dependencies}){
 const factories=fsCreateIntegrationFactories();
 return factories.createTrainingRegistration({...dependencies,resolveHost:()=>factories.resolveTrainingHost({platform,resolveAnchor})});
}
