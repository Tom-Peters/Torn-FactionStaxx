// Generated from the tested pilot components; checked by source parity.
function fsCreateModulePreferencePilot(dependencies){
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
 const settings=part6.createPilotSettings(dependencies);
 return Object.freeze({controller:settings.controller,presentationPreference:settings.presentationPreference,
  mount:host=>part7.mountModuleSettingsControls(host,settings.controller,dependencies.onPreferenceChange),
  bindGymSummary:()=>fsBindGymSummaryPreference(settings.presentationPreference)});
}
