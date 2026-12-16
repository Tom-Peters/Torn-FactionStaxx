// Generated dormant Casino runtime; no automatic activation.
function fsCasinoRuntimeEnabled(){return false;}
function fsCreateCasinoRuntime(){
 const games=[{"id":"blackjack","label":"Blackjack"},{"id":"poker","label":"Poker"},{"id":"high-low","label":"High-Low"},{"id":"roulette","label":"Roulette"},{"id":"russian-roulette","label":"Russian Roulette"},{"id":"slots","label":"Slots"},{"id":"spin-the-wheel","label":"Spin the Wheel"},{"id":"bookie","label":"Bookie"},{"id":"keno","label":"Keno"},{"id":"craps","label":"Craps"},{"id":"lottery","label":"Lottery"}];
 const classifyCasinoCandidate=(()=>{
const routes=Object.freeze({russianRoulette:'russian-roulette',holdem:'poker',bookie:'bookie',spinTheWheel:'spin-the-wheel'});
function classifyCasinoCandidate(href){
 if(typeof href!=='string')return null;
 let url;try{url=new URL(href);}catch{return null;}
 if(url.protocol!=='https:'||!['torn.com','www.torn.com'].includes(url.host)||url.username||url.password||url.pathname!=='/page.php')return null;
 const sid=url.searchParams.getAll('sid');
 if(sid.length!==1||!Object.hasOwn(routes,sid[0]))return null;
 return routes[sid[0]];
}
return classifyCasinoCandidate;})();
 const normalizeCasinoSettings=(()=>{
const ids=new Set(games.map(g=>g.id));
const ranges=Object.freeze(['today','yesterday','7d','30d','90d','year','lifetime','custom']);
const validOwner=id=>Number.isSafeInteger(id)&&id>0&&id<=9999999999;
const plain=v=>v!==null&&typeof v==='object'&&[Object.prototype,null].includes(Object.getPrototypeOf(v));
const keys=['version','owner','mode','theme','games','reportRange','inactivitySeconds'];
// Display preferences are intentionally distinct from server-side consent.
// Reject extra fields (including credentials and consent) rather than copy them.
function normalizeCasinoSettings(record,owner){
 if(!validOwner(owner)||!plain(record)||Reflect.ownKeys(record).length!==keys.length||
    !keys.every(k=>Object.hasOwn(record,k))||record.version!==1||record.owner!==owner||
    !['basic','advanced'].includes(record.mode)||!['inherit','light','dark'].includes(record.theme)||
    !ranges.includes(record.reportRange)||!Number.isSafeInteger(record.inactivitySeconds)||
    record.inactivitySeconds<60||record.inactivitySeconds>86400||!plain(record.games)||
    Reflect.ownKeys(record.games).some(k=>typeof k!=='string'||!ids.has(k)||typeof record.games[k]!=='boolean'))return null;
 return Object.freeze({mode:record.mode,theme:record.theme,reportRange:record.reportRange,
   inactivitySeconds:record.inactivitySeconds,
   games:Object.freeze(Object.fromEntries(games.map(g=>[g.id,Object.hasOwn(record.games,g.id)?record.games[g.id]:null])))});
}
return normalizeCasinoSettings;})();
 const transport=(()=>{
const plain=v=>v!==null&&typeof v==='object'&&[Object.prototype,null].includes(Object.getPrototypeOf(v));
const exact=(v,keys)=>plain(v)&&Reflect.ownKeys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const validId=n=>Number.isSafeInteger(n)&&n>0&&n<=9999999999;
const counter=n=>Number.isSafeInteger(n)&&n>=0;
const fields=['mode','theme','games','reportRange','inactivitySeconds'];
function cleanPreferences(input,owner){
 if(!exact(input,fields))throw Error('Invalid Casino preferences');
 const projected=normalizeCasinoSettings({version:1,owner,...input},owner);
 if(!projected)throw Error('Invalid Casino preferences');
 // Preserve sparse boolean values. Unknown/null UI rows are not saved.
 return Object.freeze({mode:projected.mode,theme:projected.theme,
  games:Object.freeze(Object.fromEntries(Object.keys(input.games).sort().map(k=>[k,input.games[k]]))),
  reportRange:projected.reportRange,inactivitySeconds:projected.inactivitySeconds});
}
function readCasinoPreferenceRecord(record,owner){
 if(!validId(owner)||!exact(record,['version','owner','generation','revision','preferences'])||
    record.version!==1||record.owner!==owner||!counter(record.generation)||!counter(record.revision)||
    (record.generation===0&&(record.revision!==0||record.preferences!==null))||
    (record.preferences!==null&&record.revision===0))throw Error('Invalid Casino preference response');
 return Object.freeze({version:1,owner,generation:record.generation,revision:record.revision,
  preferences:record.preferences===null?null:cleanPreferences(record.preferences,owner)});
}
const samePrefs=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const sameRecord=(a,b)=>a.generation===b.generation&&a.revision===b.revision&&samePrefs(a.preferences,b.preferences);
const status=(status,record=null)=>Object.freeze({status,record});
function createCasinoPreferenceTransport({readState,request,now=Date.now}={}){
 if(typeof readState!=='function'||typeof request!=='function'||typeof now!=='function')throw Error('Invalid Casino transport dependencies');
 let busy=false,disposed=false,epoch=0,lastKey='';
 // Explicit server admission and explicit personal-settings storage consent
 // are required. History collection consent is deliberately NOT used here.
 function capture(){
  if(disposed)return null;
  const s=readState(),id=s?.identity?.id,session=s?.session;
  const valid=s?.casinoEnabled===true&&s?.settingsAdmitted===true&&s?.settingsConsent===true&&
   s?.connectionConsent===true&&validId(id)&&s.identity.member===true&&s.verified?.id===id&&
   Array.isArray(s.verified.permissions)&&s.verified.permissions.includes('personal')&&
   session?.id===id&&typeof session.token==='string'&&/^[a-f0-9]{64}$/.test(session.token)&&
   Number.isSafeInteger(session.expires)&&session.expires>now()&&
   [s.connectionEpoch,s.settingsConsentEpoch,s.admissionEpoch].every(counter);
  const key=valid?JSON.stringify([id,session.token,session.expires,s.connectionEpoch,s.settingsConsentEpoch,s.admissionEpoch]):'';
  if(key!==lastKey){lastKey=key;epoch++;}
  return valid?{owner:id,auth:session.token,epoch}:null;
 }
 function live(scope){const current=capture();return !!current&&current.owner===scope.owner&&current.auth===scope.auth&&current.epoch===scope.epoch;}
 async function run(operation){
  if(disposed)return status('UNAVAILABLE');
  if(busy)return status('BUSY');
  let scope;try{scope=capture();}catch{return status('UNAVAILABLE');}
  if(!scope)return status('UNAVAILABLE');
  busy=true;
  try{return await operation(scope);}catch(e){
   try{if(!live(scope))return status('STALE');}catch{return status('STALE');}
   return status([401,403].includes(e?.status)?'ACCESS_REQUIRED':[404,503].includes(e?.status)?'UNAVAILABLE':'FAILED');
  }finally{busy=false;}
 }
 async function get(scope){
  if(!live(scope))return null;
  const response=await request('casino-preferences','GET',scope.auth,null);
  return live(scope)?readCasinoPreferenceRecord(response,scope.owner):null;
 }
 function load(){return run(async scope=>{const record=await get(scope);return record?status('READY',record):status('STALE');});}
 function save(base,preferences){return run(async scope=>{
  // Validate both arguments before sending any request. Full replacement
  // is intentional: never silently merge or retry conflicting edits.
  const original=readCasinoPreferenceRecord(base,scope.owner),next=cleanPreferences(preferences,scope.owner);
  const current=await get(scope);if(!current)return status('STALE');
  if(current.generation<original.generation||current.revision<original.revision)return status('FAILED');
  if(!sameRecord(original,current))return status('CONFLICT',current);
  if(samePrefs(current.preferences,next))return status('UNCHANGED',current);
  if(!live(scope))return status('STALE');
  const write={version:1,expectedGeneration:current.generation,expectedRevision:current.revision,preferences:next};
  try{
   const response=await request('casino-preferences','PUT',scope.auth,write);
   if(!live(scope))return status('STALE');
   const saved=readCasinoPreferenceRecord(response,scope.owner);
   if(saved.generation!==(current.generation===0?1:current.generation)||saved.revision!==current.revision+1||!samePrefs(saved.preferences,next))
    return status('FAILED');
   return status('SAVED',saved);
  }catch(e){
   if(!live(scope))return status('STALE');
   if(e?.status!==409)throw e;
   // Existing uncached v3Request throws on 409 without retaining body.
   // One fresh read; no automatic write retry.
   const record=await get(scope);
   if(!record)return status('STALE');
   if(record.generation<current.generation||record.revision<current.revision)return status('FAILED');
   return status('CONFLICT',record);
  }
 });}
 return Object.freeze({load,save,dispose(){disposed=true;lastKey='';epoch++;}});
}
return createCasinoPreferenceTransport;})();
 const navigation=(()=>{
const validId=n=>Number.isSafeInteger(n)&&n>0&&n<=9999999999;
const counter=n=>Number.isSafeInteger(n)&&n>=0;
const exactRoute=r=>r&&typeof r==='object'&&!Array.isArray(r)&&
 Reflect.ownKeys(r).every(k=>k==='key'||k==='tab')&&r.key==='@casino'&&
 (r.tab===undefined||r.tab==='history'||r.tab==='settings');
const canonicalRoute=r=>exactRoute(r)?Object.freeze({key:'@casino',tab:r.tab??'history'}):null;
const routes=Object.freeze([
 Object.freeze({key:'@casino',tab:'history',label:'Casino history'}),
 Object.freeze({key:'@casino',tab:'settings',label:'Casino settings'})
]);
// This evidence is supplied exclusively by the eventual verified server
// lifecycle adapter, not a Torn page, preference payload or role name.
function casinoNavigationScope(state,registry,now){
 const m=registry?.get?.('feature.casino'),id=state?.identity?.id,session=state?.session,grant=state?.casinoGrant;
 if(m?.id!=='feature.casino'||m.version!=='0.1.0'||state?.casinoEnabled!==true||
  state.foreground!==true||state.connectionConsent!==true||!validId(id)||
  state.identity.member!==true||state.verified?.id!==id||
  !Array.isArray(state.verified.permissions)||!state.verified.permissions.includes('personal')||
  session?.id!==id||typeof session.token!=='string'||!/^[a-f0-9]{64}$/.test(session.token)||
  !Number.isSafeInteger(session.expires)||session.expires<=now||
  !grant||grant.owner!==id||grant.allowed!==true||!Number.isSafeInteger(grant.expiresAt)||grant.expiresAt<=now||
  ![state.connectionEpoch,state.admissionEpoch,state.consentEpoch].every(counter))return null;
 // Key is internal only. Never expose the session credential to route history,
 // DOM, status messages or renderer arguments.
 return JSON.stringify([id,session.token,session.expires,grant.expiresAt,state.connectionEpoch,state.admissionEpoch,state.consentEpoch]);
}
function createCasinoNavigationLifecycle({readState,readRegistry,now=Date.now,mountDashboard,mountSettings}={}){
 if(![readState,readRegistry,now,mountDashboard,mountSettings].every(x=>typeof x==='function'))throw Error('Invalid Casino navigation dependencies');
 let active=null,cleanup=null,closing=false,disposed=false;
 const capture=()=>disposed?null:casinoNavigationScope(readState(),readRegistry(),now());
 const result=(status)=>Object.freeze({status});
 function safeClose(){
  if(closing)return false;
  if(active){cleanup=active;active=null;}
  if(!cleanup)return true;
  closing=true;
  try{
   // Remove private UI immediately, even if the disposer throws.
   let ok=true;
   try{cleanup.root.remove();}catch{ok=false;}
   if(!cleanup.released){
    try{if(cleanup.handle.dispose()!==undefined)ok=false;else cleanup.released=true;}catch{ok=false;}
   }
   if(ok&&cleanup.released){cleanup=null;return true;}
   return false;
  }finally{closing=false;}
 }
 function model(){
  let admitted=false,context=null;
  try{admitted=!cleanup&&!closing&&!!capture();context=classifyCasinoCandidate(readState()?.href);}catch{}
  return Object.freeze({available:admitted,entries:admitted?routes:Object.freeze([]),
   context,contextControlVisible:false});
 }
 function transition(route,host){
  if(disposed)return result('CLOSED');
  if(closing)return result('FAILED');
  let key;try{key=capture();}catch{}
  const r=canonicalRoute(route);
  if(!key||!r||!host?.ownerDocument||typeof host.appendChild!=='function'){
   return result(safeClose()?'UNAVAILABLE':'FAILED');
  }
  if(active&&active.key===key&&active.tab===r.tab&&active.host===host&&active.root.parentNode===host)
   return result('UNCHANGED');
  if(!safeClose())return result('FAILED');
  let root;
  try{
   root=host.ownerDocument.createElement('div');
   root.setAttribute('data-fs-casino-workspace','1');
   host.appendChild(root);
   // A mount owns only this disposable child. It never receives credentials,
   // owner ID, account data, or the unverified original route.
   const handle=(r.tab==='history'?mountDashboard:mountSettings)(root);
   if(!handle||typeof handle.dispose!=='function')throw Error('Invalid Casino view handle');
   active={key,tab:r.tab,host,root,handle};
   if(capture()!==key){return result(safeClose()?'STALE':'FAILED');}
   return result('MOUNTED');
  }catch{
   safeClose();root?.remove();return result('FAILED');
  }
 }
 return Object.freeze({model,transition,close:()=>result(safeClose()?'CLOSED':'FAILED'),
  dispose(){disposed=true;return result(safeClose()?'CLOSED':'FAILED');}});
}
return createCasinoNavigationLifecycle;})();
 const admission=(()=>{
const plain=v=>v!==null&&typeof v==='object'&&[Object.prototype,null].includes(Object.getPrototypeOf(v));
const validId=n=>Number.isSafeInteger(n)&&n>0&&n<=9999999999;
const counter=n=>Number.isSafeInteger(n)&&n>=0;
const keys=['version','owner','generation','revision','enabled'];
function readCasinoConsentRecord(value,owner){
 if(!validId(owner)||!plain(value)||Reflect.ownKeys(value).length!==keys.length||
  !keys.every(k=>Object.hasOwn(value,k))||value.version!==1||value.owner!==owner||
  !counter(value.generation)||!counter(value.revision)||typeof value.enabled!=='boolean'||
  (value.generation===0&&(value.revision!==0||value.enabled))||
  (value.enabled&&value.revision===0))throw Error('Invalid Casino consent response');
 return Object.freeze({version:1,owner,generation:value.generation,revision:value.revision,enabled:value.enabled});
}
const sameRecord=(a,b)=>a.generation===b.generation&&a.revision===b.revision&&a.enabled===b.enabled;
function createCasinoOwnerAdmission({readState,request,now=Date.now,elapsedNow=()=>performance.now(),maxAge=30000}={}){
 if(![readState,request,now,elapsedNow].every(v=>typeof v==='function')||!Number.isSafeInteger(maxAge)||maxAge<1000||maxAge>60000)
  throw Error('Invalid Casino admission dependencies');
 let evidence=null,pending=null,serial=0,lastClock=null,closed=false;
 function invalidate(){evidence=null;pending=null;lastClock=null;serial++;}
 function observe(){
  if(closed)return null;
  try{
   const wall=now(),elapsed=elapsedNow(),s=readState(),owner=s?.identity?.id,session=s?.session;
   if(!counter(wall)||!Number.isFinite(elapsed)||elapsed<0||
    (lastClock&&(wall<lastClock.wall||elapsed<lastClock.elapsed))||
    s?.casinoEnabled!==true||s.foreground!==true||s.connectionConsent!==true||
    !validId(owner)||s.identity.member!==true||s.verified?.id!==owner||
    !Array.isArray(s.verified.permissions)||!s.verified.permissions.includes('personal')||
    session?.id!==owner||typeof session.token!=='string'||!(/^[a-f0-9]{64}$/).test(session.token)||
    !counter(session.expires)||session.expires<=wall||
    ![s.connectionEpoch,s.admissionEpoch,s.settingsConsentEpoch].every(counter)){
     invalidate();return null;
   }
   const key=JSON.stringify([owner,session.token,session.expires,s.connectionEpoch,s.admissionEpoch,s.settingsConsentEpoch]);
   const live=r=>!r||(r.key===key&&wall-r.wall<maxAge&&elapsed-r.elapsed<maxAge&&wall<r.expires);
   if(!live(pending)||!live(evidence)){invalidate();return null;}
   lastClock={wall,elapsed};
   return {key,owner,auth:session.token,expires:session.expires,wall,elapsed};
  }catch{invalidate();return null;}
 }
 function model(){
  const current=observe();
  if(!current||!evidence)return Object.freeze({available:false,settingsConsent:null,settingsAdmitted:false,record:null,remainingMs:0});
  const remainingMs=Math.max(0,Math.floor(Math.min(maxAge-(current.wall-evidence.wall),maxAge-(current.elapsed-evidence.elapsed),evidence.expires-current.wall)));
  return Object.freeze({available:true,settingsConsent:evidence.record.enabled,settingsAdmitted:evidence.record.enabled,record:evidence.record,remainingMs});
 }
 const result=(status,record=null)=>Object.freeze({status,record});
 async function dispatch(method,base,enabled){
  if(closed)return result('UNAVAILABLE');
  if(pending){observe();if(pending)return result('BUSY');}
  const current=observe();if(!current)return result('UNAVAILABLE');
  if(method==='PUT'){
   try{base=readCasinoConsentRecord(base,current.owner);}catch{return result('FAILED');}
   if(typeof enabled!=='boolean'||!evidence||!sameRecord(base,evidence.record))return result('CONFLICT');
   if(base.enabled===enabled)return result('UNCHANGED',base);
  }
  // A request or explicit withdrawal revokes previous local evidence immediately.
  // Never continue using old admission while refreshing or mutating.
  evidence=null;
  const ticket={...current,serial:++serial};pending=ticket;
  try{
   const body=method==='PUT'?{version:1,expectedGeneration:base.generation,expectedRevision:base.revision,enabled}:null;
   const raw=await request('casino-settings-consent',method,current.auth,body);
   const after=observe();
   if(!after||pending!==ticket||after.key!==ticket.key)return result('STALE');
   const record=readCasinoConsentRecord(raw,current.owner);
   if(method==='PUT'&&(record.enabled!==enabled||record.generation!==(base.generation===0?1:base.generation)||record.revision!==base.revision+1))
    throw Error('Invalid Casino consent acknowledgement');
   evidence={key:ticket.key,wall:ticket.wall,elapsed:ticket.elapsed,expires:ticket.expires,record};
   return result(method==='PUT'?'SAVED':'READY',record);
  }catch(e){
   const after=observe();
   if(!after||pending!==ticket)return result('STALE');
   evidence=null;
   return result(e?.status===409?'CONFLICT':[401,403].includes(e?.status)?'ACCESS_REQUIRED':[404,503].includes(e?.status)?'UNAVAILABLE':'FAILED');
  }finally{if(pending===ticket)pending=null;}
 }
 return Object.freeze({load:()=>dispatch('GET'),change:(base,enabled)=>dispatch('PUT',base,enabled),model,invalidate,dispose(){closed=true;invalidate();}});
}
return createCasinoOwnerAdmission;})();
 const withdrawal=(()=>{
function createCasinoWithdrawal({readState,request,blockPrivateAccess,now=Date.now,elapsedNow=()=>performance.now()}={}){
 if(![readState,request,blockPrivateAccess,now,elapsedNow].every(v=>typeof v==='function'))throw Error('Invalid Casino withdrawal dependencies');
 let closed=false,pending=null;
 const result=status=>Object.freeze({status});
 function capture(){
  if(closed)return null;
  try{
   const s=readState(),id=s?.identity?.id,session=s?.session,wall=now(),elapsed=elapsedNow();
   if(s?.privacyTransportEnabled!==true||s.foreground!==true||s.connectionConsent!==true||
    !Number.isSafeInteger(id)||id<=0||id>9999999999||s.identity.member!==true||
    s.verified?.id!==id||session?.id!==id||typeof session.token!=='string'||!(/^[a-f0-9]{64}$/).test(session.token)||
    !Number.isSafeInteger(wall)||wall<0||!Number.isFinite(elapsed)||elapsed<0||
    !Number.isSafeInteger(session.expires)||session.expires<=wall||
    !Number.isSafeInteger(s.connectionEpoch)||s.connectionEpoch<0)return null;
   return {key:JSON.stringify([id,session.token,session.expires,s.connectionEpoch]),auth:session.token,wall,elapsed};
  }catch{return null;}
 }
 function current(ticket){
  const s=capture();
  return pending===ticket&&s&&s.key===ticket.key&&s.wall>=ticket.wall&&s.elapsed>=ticket.elapsed&&s.wall-ticket.wall<30000&&s.elapsed-ticket.elapsed<30000;
 }
 async function withdraw(){
  if(pending)return result('BUSY');
  const first=capture();if(!first)return result('UNAVAILABLE');
  // Must succeed before dispatch; no personal state is re-enabled here.
  try{if(blockPrivateAccess()!==true)return result('FAILED');}catch{return result('FAILED');}
  const scope=capture();if(!scope||scope.key!==first.key)return result('STALE');
  const ticket=scope;pending=ticket;
  try{
   const data=await request('casino-settings-withdrawal','PUT',scope.auth,{version:1,enabled:false});
   if(!current(ticket))return result('STALE');
   if(!data||typeof data!=='object'||Array.isArray(data)||Reflect.ownKeys(data).length!==2||
    !Object.hasOwn(data,'version')||!Object.hasOwn(data,'withdrawn')||data.version!==1||data.withdrawn!==true)return result('FAILED');
   return result('WITHDRAWN');
  }catch(e){
   if(!current(ticket))return result('STALE');
   return result([401,403].includes(e?.status)?'ACCESS_REQUIRED':[404,503].includes(e?.status)?'UNAVAILABLE':'FAILED');
  }finally{if(pending===ticket)pending=null;}
 }
 return Object.freeze({withdraw,invalidate(){pending=null;},dispose(){closed=true;pending=null;}});
}
return createCasinoWithdrawal;})();
 const createCasinoPrivacyFence=(()=>{
function createCasinoPrivacyFence({readState,admission,preferences,navigation}={}){
 if(typeof readState!=='function'||![admission,preferences,navigation].every(x=>typeof x?.dispose==='function'))
  throw Error('Invalid Casino privacy fence dependencies');
 let blocked=false,cleaned=false,closing=false;
 function state(){
  const s=readState();
  if(!blocked)return s;
  return {...s,casinoEnabled:false,settingsAdmitted:false,settingsConsent:false,casinoGrant:null};
 }
 function blockPrivateAccess(){
  blocked=true;
  if(cleaned)return true;
  if(closing)return false;
  closing=true;
  let ok=true;
  try{
   for(const handle of [admission,preferences,navigation]){
    try{
     const result=handle.dispose();
     // Disposers must be synchronous. Navigation has a structured result;
     // admission and preferences have void contracts.
     if(handle===navigation?result?.status!=='CLOSED':result!==undefined)ok=false;
    }catch{ok=false;}
   }
   cleaned=ok;
   return ok;
  }finally{closing=false;}
 }
 return Object.freeze({readState:state,blockPrivateAccess,model:()=>Object.freeze({blocked,cleaned})});
}
return createCasinoPrivacyFence;})();
 const createCasinoPrivateScope=(()=>{
const createCasinoOwnerAdmission=admission,createCasinoPreferenceTransport=transport,createCasinoNavigationLifecycle=navigation,createCasinoWithdrawal=withdrawal;
function createCasinoPrivateScope({readState,request,readRegistry,mountDashboard,mountSettings,now=Date.now,elapsedNow=()=>performance.now()}={}){
 if(![readState,request,readRegistry,mountDashboard,mountSettings,now,elapsedNow].every(x=>typeof x==='function'))throw Error('Invalid Casino scope dependencies');
 const denied=()=>Object.freeze({status:'UNAVAILABLE'});
 let fence,withdrawal,invalid=false;
 const epoch=n=>Number.isSafeInteger(n)&&n>=0;
 function capture(){
  try{
   const s=readState(),id=s?.identity?.id,t=s?.session,w=now();
   if(!Number.isSafeInteger(id)||id<=0||id>9999999999||s.identity.member!==true||s.verified?.id!==id||
    s.connectionConsent!==true||s.foreground!==true||t?.id!==id||typeof t.token!=='string'||!/^[a-f0-9]{64}$/.test(t.token)||
    !epoch(w)||!epoch(t.expires)||t.expires<=w||![s.connectionEpoch,s.admissionEpoch,s.settingsConsentEpoch,s.consentEpoch].every(epoch))return null;
   return {s,key:JSON.stringify([id,t.token,t.expires,s.connectionEpoch,s.admissionEpoch,s.settingsConsentEpoch,s.consentEpoch])};
  }catch{return null;}
 }
 const initial=capture();if(!initial)throw Error('Unavailable Casino scope');
 function pinned(){
  const c=capture();
  if(invalid||!c||c.key!==initial.key){invalid=true;return {};}
  return c.s;
 }
 const privateState=()=>fence?fence.readState():pinned();
 const admission=createCasinoOwnerAdmission({readState:privateState,request,now,elapsedNow});
 const preferences=createCasinoPreferenceTransport({readState:()=>{
  const s=privateState(),a=admission.model();
  return {...s,settingsConsent:a.settingsConsent===true,settingsAdmitted:a.settingsAdmitted===true};
 },request,now});
 // Admission evidence never supplies or substitutes for the separate history grant.
 const navigation=createCasinoNavigationLifecycle({readState:privateState,readRegistry,now,mountDashboard,mountSettings});
 fence=createCasinoPrivacyFence({readState:pinned,admission,preferences,navigation});
 withdrawal=createCasinoWithdrawal({readState:pinned,request,blockPrivateAccess:fence.blockPrivateAccess,now,elapsedNow});
 function check(){
  const s=pinned();
  if(invalid){withdrawal.invalidate();fence.blockPrivateAccess();return false;}
  if(s.casinoEnabled!==true||!Array.isArray(s.verified?.permissions)||!s.verified.permissions.includes('personal')){
   fence.blockPrivateAccess();return false;
  }
  return !fence.model().blocked;
 }
 function run(fn){return check()?fn():Promise.resolve(denied());}
 return Object.freeze({
  loadConsent:()=>run(admission.load),
  enableConsent:base=>run(()=>admission.change(base,true)),
  loadPreferences:()=>run(preferences.load),
  savePreferences:(base,prefs)=>run(()=>preferences.save(base,prefs)),
  navigate:(route,host)=>check()?navigation.transition(route,host):denied(),
  model(){check();return Object.freeze({privacy:fence.model(),settings:admission.model(),navigation:navigation.model()});},
  // Explicit caller notification is mandatory for EVERY scope transition;
  // the old instance must never reopen, including same-account reconnect.
  invalidate(){invalid=true;withdrawal.invalidate();return fence.blockPrivateAccess();},
  withdraw(){
   pinned();
   if(!fence.blockPrivateAccess())return Promise.resolve(Object.freeze({status:'FAILED'}));
   if(invalid){withdrawal.invalidate();return Promise.resolve(denied());}
   return withdrawal.withdraw();
  },
  dispose(){invalid=true;withdrawal.dispose();return fence.blockPrivateAccess();}
 });
}
return createCasinoPrivateScope;})();
 const createCasinoScopeLifecycle=(()=>{
function createCasinoScopeLifecycle({subscribe,createScope}={}){
 if(typeof subscribe!=='function'||typeof createScope!=='function')throw Error('Invalid Casino lifecycle dependencies');
 let active=null,retired=null,closed=false,transitioning=false,generation=0,unsubscribe;
 const status=s=>Object.freeze({status:s});
 const methods=['loadConsent','enableConsent','loadPreferences','savePreferences','navigate','model','withdraw'];
 function retire(){
  generation++;
  if(active){retired=active;active=null;}
  if(!retired)return true;
  if(transitioning)return false;
  transitioning=true;
  try{
   if(retired.invalidate()!==true||retired.dispose()!==true)return false;
   retired=null;return true;
  }catch{return false;}finally{transitioning=false;}
 }
 unsubscribe=subscribe(()=>{retire();});
 if(typeof unsubscribe!=='function')throw Error('Invalid Casino lifecycle subscription');
 function open(){
  if(closed||transitioning)return status('UNAVAILABLE');
  if(active)return status('UNCHANGED');
  if(!retire())return status('CLEANUP_FAILED');
  const ticket=generation;let candidate;
  transitioning=true;
  try{
   candidate=createScope();
   if(!candidate||![...methods,'invalidate','dispose'].every(k=>typeof candidate[k]==='function'))throw Error('Invalid Casino scope');
   if(ticket===generation&&!closed){active=candidate;return status('OPENED');}
  }catch{}finally{transitioning=false;}
  if(candidate){retired=candidate;return status(retire()?'STALE':'CLEANUP_FAILED');}
  return status('UNAVAILABLE');
 }
 function invoke(name,args){
  const scope=active,ticket=generation;
  if(closed||!scope||transitioning)return status('UNAVAILABLE');
  const live=()=>!closed&&scope===active&&generation===ticket;
  try{
   const result=scope[name](...args);
   if(result&&typeof result.then==='function')return Promise.resolve(result).then(v=>live()?v:status('STALE'),()=>status(live()?'FAILED':'STALE'));
   return live()?result:status('STALE');
  }catch{return status(live()?'FAILED':'STALE');}
 }
 function close(){
  closed=true;
  let ok=true;
  if(unsubscribe){try{unsubscribe();unsubscribe=null;}catch{ok=false;}}
  return status(retire()&&ok?'CLOSED':'CLEANUP_FAILED');
 }
 return Object.freeze({open,close,invalidate:()=>status(retire()?'CLOSED':'CLEANUP_FAILED'),
  snapshot:()=>Object.freeze({open:!!active,cleanupPending:!!retired,closed}),
  ...Object.fromEntries(methods.map(name=>[name,(...args)=>invoke(name,args)]))});
}
return createCasinoScopeLifecycle;})();
 const createCasinoAuthorityConnection=(()=>{
function createCasinoAuthorityConnection({authority,context,request,readRegistry,mountDashboard,mountSettings,now=Date.now,elapsedNow=()=>performance.now()}={}){
 if(![authority?.readState,authority?.subscribe,context?.snapshot,context?.subscribe,request,readRegistry,mountDashboard,mountSettings,now,elapsedNow].every(x=>typeof x==='function'))
  throw Error('Invalid Casino authority connection');
 function readState(){
  const s=authority.readState(),c=context.snapshot();
  return {...s,foreground:s?.foreground===true&&c?.foreground===true&&Number.isSafeInteger(c.revision)&&c.revision>=0};
 }
 function subscribe(notify){
  const stops=[];let enabled=true;
  const changed=()=>{if(enabled)notify();};
  const stop=()=>{
   enabled=false;let failure=false;
   for(let i=stops.length-1;i>=0;i--){
    try{stops[i]();stops.splice(i,1);}catch{failure=true;}
   }
   if(failure)throw Error('Casino authority cleanup failed');
  };
  try{
   for(const source of [authority,context]){
    const unsubscribe=source.subscribe(changed);
    if(typeof unsubscribe!=='function')throw Error('Invalid authority unsubscribe');
    stops.push(unsubscribe);
   }
  }catch{
   try{stop();}catch{}
   throw Error('Casino authority subscription failed');
  }
  return stop;
 }
 return createCasinoScopeLifecycle({subscribe,createScope:()=>{
  const s=readState();
  if(s.foreground!==true||s.casinoEnabled!==true||!Array.isArray(s.verified?.permissions)||!s.verified.permissions.includes('personal'))return null;
  return createCasinoPrivateScope({readState,request,readRegistry,mountDashboard,mountSettings,now,elapsedNow});
 }});
}
return createCasinoAuthorityConnection;})();
 const createCasinoCoreTransport=(()=>{
function createCasinoCoreTransport({readState,request,now=Date.now}={}){
 if(![readState,request,now].every(v=>typeof v==='function'))throw Error('Invalid Casino transport dependencies');
 const fail=status=>Object.assign(Error('Casino transport unavailable'),{status});
 const exact=(v,keys)=>v!==null&&typeof v==='object'&&[Object.prototype,null].includes(Object.getPrototypeOf(v))&&Reflect.ownKeys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
 const counter=v=>Number.isSafeInteger(v)&&v>=0;
 function capture(route,auth){
  try{
   const s=readState(),id=s?.identity?.id,t=s?.session;
   if(!Number.isSafeInteger(id)||id<=0||id>9999999999||s.identity.member!==true||s.verified?.id!==id||
    s.foreground!==true||s.connectionConsent!==true||t?.id!==id||t.token!==auth||typeof auth!=='string'||!/^[a-f0-9]{64}$/.test(auth)||
    !counter(t.expires)||t.expires<=now()||!counter(s.connectionEpoch))return null;
   if(route==='casino-settings-withdrawal'){if(s.privacyTransportEnabled!==true)return null;}
   else if(s.casinoEnabled!==true||!Array.isArray(s.verified.permissions)||!s.verified.permissions.includes('personal')||
    !counter(s.admissionEpoch)||!counter(s.settingsConsentEpoch))return null;
   return JSON.stringify([id,auth,t.expires,s.connectionEpoch,route==='casino-settings-withdrawal'?null:[s.admissionEpoch,s.settingsConsentEpoch]]);
  }catch{return null;}
 }
 let closed=false,generation=0;
 async function send(route,method,auth,body){
  if(closed)throw fail(403);
  if(!['casino-preferences','casino-settings-consent','casino-settings-withdrawal'].includes(route))throw fail(404);
  if(!['GET','PUT'].includes(method)||route==='casino-settings-withdrawal'&&method!=='PUT')throw fail(405);
  if(method==='GET'){if(body!==null)throw fail(400);}
  else if(route==='casino-settings-withdrawal'){
   if(!exact(body,['version','enabled'])||body.version!==1||body.enabled!==false)throw fail(400);
  }else{
   const field=route==='casino-preferences'?'preferences':'enabled';
   if(!exact(body,['version','expectedGeneration','expectedRevision',field])||body.version!==1||
    !counter(body.expectedGeneration)||!counter(body.expectedRevision)||
    (field==='enabled'?body.enabled!==true:!exact(body.preferences,['mode','theme','games','reportRange','inactivitySeconds'])))throw fail(400);
  }
  const key=capture(route,auth),ticket=generation;if(!key)throw fail(403);
  const live=()=>!closed&&ticket===generation&&capture(route,auth)===key;
  try{
   const response=await request(route,method,auth,body);
   if(!live())throw fail(403);
   return response;
  }catch(e){if(!live())throw fail(403);throw fail([400,401,403,404,405,409,413,429,503].includes(e?.status)?e.status:503);}
 }
 return Object.freeze({request:send,invalidate(){generation++;},dispose(){closed=true;generation++;}});
}
return createCasinoCoreTransport;})();
 const rrHistory=(()=>{
const exact=(v,keys)=>v!==null&&typeof v==='object'&&[Object.prototype,null].includes(Object.getPrototypeOf(v))&&Reflect.ownKeys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const count=n=>Number.isSafeInteger(n)&&n>=0;
const time=n=>count(n)&&n>0&&n<=253402300799;
const fail=()=>{throw Error('Invalid RR historical report');};
const queryKeys=['from','to','groupBy','inactivitySeconds'];
function normalizeQuery(q,now){
 if(!exact(q,queryKeys)||!time(q.from)||!time(q.to)||q.from>q.to||q.to-q.from+1>366*86400||q.to>Math.floor(now/1000)||
 !['day','month'].includes(q.groupBy)||!count(q.inactivitySeconds)||q.inactivitySeconds<60||q.inactivitySeconds>86400)fail();
 return Object.freeze({from:q.from,to:q.to,groupBy:q.groupBy,inactivitySeconds:q.inactivitySeconds});
}
function readRrReport(value,owner,generation,query){
 if(!exact(value,['version','owner','generation','query','report'])||value.version!==1||value.owner!==owner||value.generation!==generation||
 !exact(value.query,queryKeys)||!queryKeys.every(k=>value.query[k]===query[k]))fail();
 const r=value.report,c=r?.coverage;
 if(!exact(r,['scope','financialCoverageVerified','coverage','calendar','sessions'])||r.scope!=='rr-settled-outcomes-v1'||r.financialCoverageVerified!==false||
 !exact(c,['from','to','coveredSeconds','totalSeconds','state','gaps'])||c.from!==query.from||c.to!==query.to||
 !Array.isArray(c.gaps)||c.gaps.length>513||!Array.isArray(r.calendar)||r.calendar.length>367||!Array.isArray(r.sessions)||r.sessions.length>2000)fail();
 let last=query.from-2;
 const gaps=c.gaps.map(g=>{
  if(!exact(g,['from','to'])||!time(g.from)||!time(g.to)||g.from<query.from||g.to>query.to||g.to<g.from||g.from<=last+1)fail();
  last=g.to;return Object.freeze({from:g.from,to:g.to});
 });
 const covered=(from,to)=>to-from+1-gaps.reduce((n,g)=>n+Math.max(0,Math.min(to,g.to)-Math.max(from,g.from)+1),0);
 const coverageState=(n,total)=>n===total?'verified':n===0?'missing':'partial';
 const total=query.to-query.from+1,known=covered(query.from,query.to);
 if(c.totalSeconds!==total||c.coveredSeconds!==known||c.state!==coverageState(known,total))fail();
 const counts=v=>count(v.wins)&&count(v.losses)&&count(v.observed)&&v.observed===v.wins+v.losses&&v.observed<=2000;
 let start=query.from,wins=0,losses=0;
 const calendar=r.calendar.map(b=>{
  const date=new Date(start*1000),period=date.toISOString().slice(0,query.groupBy==='day'?10:7);
  let next;if(query.groupBy==='day')next=(Math.floor(start/86400)+1)*86400;
  else{date.setUTCDate(1);date.setUTCHours(0,0,0,0);date.setUTCMonth(date.getUTCMonth()+1);next=date.getTime()/1000;}
  const end=Math.min(query.to,next-1),seconds=end-start+1,n=covered(start,end),state=coverageState(n,seconds);
  if(start>query.to||!exact(b,['period','from','to','coverage','coveredSeconds','totalSeconds','observed','wins','losses','count'])||
   b.period!==period||b.from!==start||b.to!==end||b.totalSeconds!==seconds||b.coveredSeconds!==n||b.coverage!==state||!counts(b)||b.count!==(state==='verified'?b.observed:null))fail();
  start=end+1;wins+=b.wins;losses+=b.losses;return Object.freeze({...b});
 });
 if(start!==query.to+1||wins+losses>2000)fail();
 let prior=0,sw=0,sl=0;
 const sessions=r.sessions.map(s=>{
  if(!exact(s,['first','last','observed','wins','losses','observedSpanSeconds','complete','kind'])||!time(s.first)||!time(s.last)||s.first<query.from||s.last>query.to||s.last<s.first||s.first<prior||
  !counts(s)||s.observed===0||s.observedSpanSeconds!==s.last-s.first||s.kind!=='derived-observation-cluster')fail();
  const left=s.first-query.inactivitySeconds,right=s.last+query.inactivitySeconds;
  const complete=left>=query.from&&right<=query.to&&covered(left,right)===right-left+1;
  if(s.complete!==complete)fail();
  prior=s.last;sw+=s.wins;sl+=s.losses;return Object.freeze({...s});
 });
 if(sw!==wins||sl!==losses)fail();
 return Object.freeze({version:1,owner,generation,query,report:Object.freeze({scope:r.scope,financialCoverageVerified:false,
 coverage:Object.freeze({from:c.from,to:c.to,coveredSeconds:known,totalSeconds:total,state:c.state,gaps:Object.freeze(gaps)}),
 calendar:Object.freeze(calendar),sessions:Object.freeze(sessions)})});
}
function createCasinoRrHistoryClient({readState,request,now=Date.now,elapsedNow=()=>performance.now()}={}){
 if(![readState,request,now,elapsedNow].every(v=>typeof v==='function'))throw Error('Invalid RR history dependencies');
 let closed=false,pending=null;
 const result=(status,record=null)=>Object.freeze({status,record});
 function capture(){
  try{
   const s=readState(),id=s?.identity?.id,t=s?.session,g=s?.casinoGrant,w=now(),e=elapsedNow();
   if(closed||s.casinoEnabled!==true||s.foreground!==true||s.connectionConsent!==true||s.historyConsent!==true||
   !count(id)||id===0||id>9999999999||s.identity.member!==true||s.verified?.id!==id||!Array.isArray(s.verified.permissions)||!s.verified.permissions.includes('personal')||
   t?.id!==id||typeof t.token!=='string'||!/^[a-f0-9]{64}$/.test(t.token)||!count(t.expires)||t.expires<=w||
   g?.owner!==id||g.allowed!==true||!count(g.expiresAt)||g.expiresAt<=w||!count(s.historyGeneration)||s.historyGeneration===0||
   ![s.connectionEpoch,s.admissionEpoch,s.consentEpoch,w].every(count)||!Number.isFinite(e)||e<0)return null;
   return {id,auth:t.token,generation:s.historyGeneration,w,e,key:JSON.stringify([id,t.token,t.expires,g.expiresAt,s.historyGeneration,s.connectionEpoch,s.admissionEpoch,s.consentEpoch])};
  }catch{return null;}
 }
 const live=t=>{const s=capture();return pending===t&&s&&s.key===t.key&&s.w>=t.w&&s.e>=t.e&&s.w-t.w<30000&&s.e-t.e<30000;};
 async function load(input){
  if(pending)return result('BUSY');
  const t=capture();if(!t)return result('UNAVAILABLE');
  let q;try{q=normalizeQuery(input,t.w);}catch{return result('INVALID_QUERY');}
  pending=t;
  try{
   const route='casino-rr-history?from='+q.from+'&to='+q.to+'&groupBy='+q.groupBy+'&inactivitySeconds='+q.inactivitySeconds;
   const value=await request(route,'GET',t.auth,null);
   if(!live(t))return result('STALE');
   return result('READY',readRrReport(value,t.id,t.generation,q));
  }catch(e){if(!live(t))return result('STALE');return result([401,403].includes(e?.status)?'ACCESS_REQUIRED':e?.status===413?'RANGE_TOO_LARGE':[404,503].includes(e?.status)?'UNAVAILABLE':'FAILED');}
  finally{if(pending===t)pending=null;}
 }
 return Object.freeze({load,invalidate(){pending=null;},dispose(){closed=true;pending=null;}});
}
return {createCasinoRrHistoryClient,readRrReport};})();
 const createRrHistoricalDashboard=(()=>{
const {readRrReport}=rrHistory;
function createRrHistoricalDashboard({make,toolbar,metricCard,setWorkspaceState,authority,now=Date.now}={}){
 if(![make,toolbar,metricCard,setWorkspaceState,authority?.readState,authority?.subscribe,now].every(v=>typeof v==='function'))
  throw Error('Invalid historical dashboard dependencies');
 const views=new WeakMap();
 const counter=n=>Number.isSafeInteger(n)&&n>=0;
 function capture(){
  try{
   const s=authority.readState(),id=s?.identity?.id,t=s?.session,g=s?.casinoGrant,w=now();
   if(s?.casinoEnabled!==true||s.foreground!==true||s.connectionConsent!==true||s.historyConsent!==true||
    !counter(id)||id===0||id>9999999999||s.identity.member!==true||s.verified?.id!==id||
    !Array.isArray(s.verified.permissions)||!s.verified.permissions.includes('personal')||
    t?.id!==id||typeof t.token!=='string'||!/^[a-f0-9]{64}$/.test(t.token)||!counter(t.expires)||t.expires<=w||
    g?.owner!==id||g.allowed!==true||!counter(g.expiresAt)||g.expiresAt<=w||!counter(s.historyGeneration)||s.historyGeneration===0||
    ![s.connectionEpoch,s.admissionEpoch,s.consentEpoch,w].every(counter))return null;
   return {id,generation:s.historyGeneration,key:JSON.stringify([id,t.token,t.expires,g.expiresAt,s.historyGeneration,s.connectionEpoch,s.admissionEpoch,s.consentEpoch])};
  }catch{return null;}
 }
 function mount(host,record,query){
  if(!host||typeof host.appendChild!=='function')throw Error('Invalid historical dashboard host');
  views.get(host)?.dispose();
  const first=capture();if(!first)return Object.freeze({status:'UNAVAILABLE'});
  let data;try{data=readRrReport(record,first.id,first.generation,query);}catch{return Object.freeze({status:'INVALID_REPORT'});}
  // Snapshot every field before rendering; no external reference is retained.
  const r=data.report,c=r.coverage;
  let root=null,stop=null,closed=false;
  const dispose=()=>{
   closed=true;if(root){root.remove();root=null;}
   if(views.get(host)===handle)views.delete(host);
   if(stop){const unsubscribe=stop;stop=null;try{unsubscribe();}catch{stop=unsubscribe;}}
  };
  const handle=Object.freeze({status:'MOUNTED',dispose});
  try{
   const unsubscribe=authority.subscribe(dispose);
   if(typeof unsubscribe!=='function')throw Error('Invalid authority subscription');
   stop=unsubscribe;
   if(closed||capture()?.key!==first.key){dispose();return Object.freeze({status:'STALE'});}
   root=make('section',null,null,'fs-casino-workspace');
   root.setAttribute('aria-label','Private Russian Roulette historical report');
   toolbar(root,'Russian Roulette history',null,{topLevel:true});
   setWorkspaceState(root,'ready');
   const note=make('div',null,root,'fs-empty');note.setAttribute('role','status');
   make('strong',c.state==='verified'?'Verified outcome coverage':c.state==='partial'?'Partial outcome coverage':'Outcome coverage unavailable',note);
   make('p','Settled outcomes only. Missing history is not zero activity. Financial results and actual playing time are not verified.',note,'sx-caption');
   const totals=r.calendar.reduce((a,b)=>({wins:a.wins+b.wins,losses:a.losses+b.losses}),{wins:0,losses:0});
   const metrics=make('div',null,root,'fs-ui-category-grid');
   metricCard(metrics,'Recorded wins',String(totals.wins),{note:'Observed only'});
   metricCard(metrics,'Recorded losses',String(totals.losses),{note:'Observed only'});
   metricCard(metrics,'Outcome coverage',(100*c.coveredSeconds/c.totalSeconds).toFixed(1)+'%',{note:'Requested UTC period'});
   metricCard(metrics,'Financial results','--',{note:'Not verified'});
   make('h3','Historical calendar (UTC)',root,'fs-ui-home-section');
   const table=make('div',null,root,'fs-ui-category-grid');table.setAttribute('role','list');table.setAttribute('aria-label','Historical periods');
   for(const b of r.calendar){
    const tile=make('div',null,table,'sx-card');tile.setAttribute('role','listitem');tile.dataset.coverage=b.coverage;
    make('strong',b.period,tile);
    make('p',b.coverage==='verified'?String(b.count)+' recorded outcomes':String(b.observed)+' observed; total unknown',tile,'sx-caption');
    make('p',b.coverage==='verified'?'Verified':b.coverage==='partial'?'Partial coverage':'Missing coverage',tile,'sx-caption');
   }
   make('h3','Observed session clusters',root,'fs-ui-home-section');
   const list=make('div',null,root,'fs-ui-category-grid');list.setAttribute('role','list');list.setAttribute('aria-label','Observed sessions');
   if(!r.sessions.length)make('p','No observed sessions in this report.',list,'sx-caption');
   for(const s of r.sessions){
    const tile=make('div',null,list,'sx-card');tile.setAttribute('role','listitem');
    make('strong',new Date(s.first*1000).toISOString(),tile);
    make('p',String(s.observed)+' recorded outcomes',tile,'sx-caption');
    make('p',s.complete?'Verified cluster boundaries':'Incomplete cluster boundaries',tile,'sx-caption');
   }
   if(closed||capture()?.key!==first.key){dispose();return Object.freeze({status:'STALE'});}
   host.appendChild(root);views.set(host,handle);return handle;
  }catch{dispose();return Object.freeze({status:'FAILED'});}
 }
 return Object.freeze({mount});
}
return createRrHistoricalDashboard;})();
 const createRrHistoryWorkspace=(()=>{
const {createCasinoRrHistoryClient}=rrHistory;
function createRrHistoryWorkspace({authority,request,make,toolbar,metricCard,setWorkspaceState,now=Date.now,elapsedNow=()=>performance.now(),scheduleExpiry,cancelExpiry}={}){
 if(![authority?.readState,authority?.subscribe,request,make,toolbar,metricCard,setWorkspaceState,now,elapsedNow,scheduleExpiry,cancelExpiry].every(x=>typeof x==='function'))
  throw Error('Invalid history workspace dependencies');
 const integer=x=>Number.isSafeInteger(x)&&x>=0;
 const result=status=>Object.freeze({status});
 function capture(){
  try{
   const s=authority.readState(),id=s?.identity?.id,t=s?.session,g=s?.casinoGrant,w=now();
   if(s?.casinoEnabled!==true||s.foreground!==true||s.connectionConsent!==true||s.historyConsent!==true||
    !integer(id)||id===0||id>9999999999||s.identity.member!==true||s.verified?.id!==id||
    !Array.isArray(s.verified.permissions)||!s.verified.permissions.includes('personal')||t?.id!==id||
    typeof t.token!=='string'||!/^[a-f0-9]{64}$/.test(t.token)||g?.owner!==id||g.allowed!==true||
    ![t.expires,g.expiresAt,s.historyGeneration,s.connectionEpoch,s.admissionEpoch,s.consentEpoch,w].every(integer)||
    s.historyGeneration===0||Math.min(t.expires,g.expiresAt)<=w)return null;
   return {key:JSON.stringify([id,t.token,t.expires,g.expiresAt,s.historyGeneration,s.connectionEpoch,s.admissionEpoch,s.consentEpoch]),token:t.token,deadline:Math.min(t.expires,g.expiresAt)};
  }catch{return null;}
 }
 let active=null,closed=false;
 function retire(slot){
  if(!slot)return true;
  slot.closed=true;
  slot.client?.dispose();
  slot.view?.dispose();slot.view=null;
  let clean=true;
  if(slot.timer!==null){try{cancelExpiry(slot.timer);slot.timer=null;}catch{clean=false;}}
  if(slot.stop){try{slot.stop();slot.stop=null;}catch{clean=false;}}
  if(clean&&active===slot)active=null;
  return clean;
 }
 function open(host){
  if(closed||!retire(active))return result('UNAVAILABLE');
  if(!host||typeof host.appendChild!=='function')return result('UNAVAILABLE');
  const first=capture();if(!first)return result('UNAVAILABLE');
  const slot={closed:false,first,host,client:null,view:null,timer:null,stop:null,busy:false};
  active=slot;
  const live=()=>active===slot&&!slot.closed&&capture()?.key===first.key;
  const deny=()=>Object.assign(Error('Casino history unavailable'),{status:403});
  // Independent fixed GET route, canonical numeric range, no owner selector.
  async function guardedRequest(route,method,token,body){
   const match=typeof route==='string'&&/^casino-rr-history\?from=([1-9][0-9]{0,11})&to=([1-9][0-9]{0,11})&groupBy=(day|month)&inactivitySeconds=([1-9][0-9]{0,4})$/.exec(route);
   if(!live()||token!==first.token||method!=='GET'||body!==null||!match||match[0]!==route)throw deny();
   const from=Number(match[1]),to=Number(match[2]),gap=Number(match[4]);
   if(from>to||to>253402300799||to>Math.floor(now()/1000)||to-from+1>366*86400||gap<60||gap>86400)throw deny();
   try{
    const response=await request(route,'GET',token,null);
    if(!live())throw deny();
    return response;
   }catch(e){if(!live())throw deny();throw Object.assign(Error('Casino history unavailable'),{status:[400,401,403,404,405,413,429,503].includes(e?.status)?e.status:503});}
  }
  try{
   const stop=authority.subscribe(()=>retire(slot));
   if(typeof stop!=='function')throw Error('Invalid subscription');
   slot.stop=stop;
   if(!live()){retire(slot);return result('STALE');}
   // Schedule at the earlier of session and grant expiry; no network/tick loop.
   const timer=scheduleExpiry(()=>retire(slot),Math.min(2147483647,Math.max(0,first.deadline-now())));
   if(timer===null||timer===undefined)throw Error('Invalid expiry handle');
   slot.timer=timer;
   if(!live()){retire(slot);return result('STALE');}
   slot.client=createCasinoRrHistoryClient({readState:()=>live()?authority.readState():{},request:guardedRequest,now,elapsedNow});
   const dashboard=createRrHistoricalDashboard({make,toolbar,metricCard,setWorkspaceState,authority:{readState:()=>live()?authority.readState():{},subscribe:fn=>authority.subscribe(fn)},now});
   async function load(query){
    if(!live()){retire(slot);return result('STALE');}
    if(slot.busy)return result('BUSY');
    slot.busy=true;slot.view?.dispose();slot.view=null;
    try{
     const response=await slot.client.load(query);
     if(!live()){retire(slot);return result('STALE');}
     if(response.status!=='READY')return result(response.status);
     // Use canonical immutable query echoed by the validated report.
     const view=dashboard.mount(host,response.record,response.record.query);
     if(!live()){view.dispose?.();retire(slot);return result('STALE');}
     if(view.status!=='MOUNTED')return result(view.status);
     slot.view=view;return result('MOUNTED');
    }catch{retire(slot);return result('FAILED');}
    finally{slot.busy=false;}
   }
   return Object.freeze({status:'OPEN',load,dispose:()=>retire(slot)});
  }catch{retire(slot);return result('UNAVAILABLE');}
 }
 return Object.freeze({open,close(){closed=true;return result(retire(active)?'CLOSED':'CLEANUP_REQUIRED');}});
}
return createRrHistoryWorkspace;})();
 const createCasinoHistoryAdmission=(()=>{
const exact=(v,keys)=>v!==null&&typeof v==='object'&&[Object.prototype,null].includes(Object.getPrototypeOf(v))&&Reflect.ownKeys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const count=n=>Number.isSafeInteger(n)&&n>=0;
const validId=n=>count(n)&&n>0&&n<=9999999999;
function readCasinoHistoryConsent(value,owner){
 if(!validId(owner)||!exact(value,['version','owner','generation','enabled'])||value.version!==1||value.owner!==owner||
  !count(value.generation)||typeof value.enabled!=='boolean'||(value.enabled&&value.generation===0))throw Error('Invalid history consent response');
 return Object.freeze({version:1,owner,generation:value.generation,enabled:value.enabled});
}
function createCasinoHistoryAdmission({enabled=false,privacyEnabled=false,readState,request,blockHistoryAccess,now=Date.now,elapsedNow=()=>performance.now(),maxAge=30000}={}){
 if(![readState,request,blockHistoryAccess,now,elapsedNow].every(f=>typeof f==='function')||!count(maxAge)||maxAge<1000||maxAge>60000)
  throw Error('Invalid history admission dependencies');
 let closed=false,epoch=0,pending=null,withdrawPending=null,evidence=null;
 const result=(status,record=null)=>Object.freeze({status,record});
 function capture(privacy){
  if(closed)return null;
  try{
   const s=readState(),id=s?.identity?.id,t=s?.session,w=now(),e=elapsedNow();
   if(!validId(id)||s.identity.member!==true||s.verified?.id!==id||s.foreground!==true||s.connectionConsent!==true||
    t?.id!==id||typeof t.token!=='string'||!/^[a-f0-9]{64}$/.test(t.token)||!count(t.expires)||!count(w)||t.expires<=w||
    !Number.isFinite(e)||e<0||!count(s.connectionEpoch))return null;
   if(privacy){
    if(privacyEnabled!==true||s.privacyTransportEnabled!==true)return null;
   }else if(enabled!==true||s.casinoEnabled!==true||!Array.isArray(s.verified.permissions)||!s.verified.permissions.includes('personal')||
    ![s.admissionEpoch,s.consentEpoch].every(count))return null;
   return {id,auth:t.token,expires:t.expires,w,e,key:JSON.stringify([id,t.token,t.expires,s.connectionEpoch,privacy?null:[s.admissionEpoch,s.consentEpoch]])};
  }catch{return null;}
 }
 function retire(){
  evidence=null;epoch++;
  try{return blockHistoryAccess()===true;}catch{return false;}
 }
 const fresh=(t,s)=>s&&s.key===t.key&&s.w>=t.w&&s.e>=t.e&&s.w-t.w<maxAge&&s.e-t.e<maxAge&&s.w<t.expires;
 function model(){
  const s=capture(false);
  // An observed invalid foreground/session/clock state must permanently fence
  // an in-flight request even when evidence was already cleared at dispatch.
  if((evidence&&!fresh(evidence,s))||(pending&&pending.epoch===epoch&&!fresh(pending,s))||
    (withdrawPending&&withdrawPending.epoch===epoch&&!fresh(withdrawPending,capture(true))))retire();
  if(!evidence)return Object.freeze({available:false,historyConsent:null,historyGeneration:null,casinoGrant:null,record:null,remainingMs:0});
  const r=evidence.record,expiresAt=Math.min(evidence.expires,evidence.w+maxAge);
  const remainingMs=Math.max(0,Math.floor(Math.min(expiresAt-s.w,maxAge-(s.e-evidence.e))));
  const grant=r.enabled?Object.freeze({owner:r.owner,allowed:true,expiresAt}):null;
  return Object.freeze({available:true,historyConsent:r.enabled,historyGeneration:r.generation,casinoGrant:grant,record:r,remainingMs});
 }
 async function readOrOptIn(base,write){
  if(pending||withdrawPending){model();return result('BUSY');}
  const first=capture(false);if(!first){if(evidence)retire();return result('UNAVAILABLE');}
  if(write){
   const current=model();let r;
   try{r=readCasinoHistoryConsent(base,first.id);}catch{return result('INVALID_QUERY');}
   if(!current.available||r.generation!==current.record.generation||r.enabled!==current.record.enabled)return result('CONFLICT');
   if(r.enabled)return result('UNCHANGED',r);
   if(r.generation>=Number.MAX_SAFE_INTEGER)return result('CONFLICT');
   base=r; // canonical immutable input; never re-read caller properties
  }
  if(!retire())return result('FAILED');
  const state=capture(false);if(!state||state.key!==first.key)return result('STALE');
  const ticket={...state,epoch};pending=ticket;
  const live=()=>pending===ticket&&epoch===ticket.epoch&&!withdrawPending&&fresh(ticket,capture(false));
  try{
   const raw=await request('casino-history-consent',write?'PUT':'GET',ticket.auth,write?{version:1,expectedGeneration:base.generation,enabled:true}:null);
   if(!live())return result('STALE');
   const record=readCasinoHistoryConsent(raw,ticket.id);
   if(write&&(!record.enabled||record.generation!==base.generation+1))return result('INVALID_RESPONSE');
   evidence={...ticket,record};
   return result(write?'SAVED':'READY',record);
  }catch(e){
   if(!live())return result('STALE');
   return result(e?.status===409?'CONFLICT':[401,403].includes(e?.status)?'ACCESS_REQUIRED':[404,503].includes(e?.status)?'UNAVAILABLE':'FAILED');
  }finally{if(pending===ticket)pending=null;}
 }
 async function withdraw(){
  if(withdrawPending){model();return result('BUSY');}
  // Immediately retire even if the privacy transport is unavailable. A
  // withdrawal may overlap an older opt-in: server generation CAS plus
  // unconditional withdrawal fences that older request in either order.
  const first=capture(true);
  if(!retire())return result('FAILED');
  if(!first)return result('UNAVAILABLE');
  const state=capture(true);if(!state||state.key!==first.key)return result('STALE');
  const ticket={...state,epoch};withdrawPending=ticket;
  const live=()=>withdrawPending===ticket&&ticket.epoch===epoch&&fresh(ticket,capture(true));
  try{
   const response=await request('casino-history-withdrawal','PUT',ticket.auth,{version:1,enabled:false});
   if(!live())return result('STALE');
   if(!exact(response,['version','withdrawn'])||response.version!==1||response.withdrawn!==true)return result('INVALID_RESPONSE');
   return result('WITHDRAWN');
  }catch(e){
   if(!live())return result('STALE');
   return result([401,403].includes(e?.status)?'ACCESS_REQUIRED':[404,503].includes(e?.status)?'UNAVAILABLE':'FAILED');
  }finally{if(withdrawPending===ticket)withdrawPending=null;}
 }
 return Object.freeze({load:()=>readOrOptIn(null,false),optIn:record=>readOrOptIn(record,true),model,withdraw,
  invalidate:retire,dispose(){closed=true;return retire();}});
}
return createCasinoHistoryAdmission;})();
 const createRrImportTransport=(()=>{
const exact=(v,keys)=>v!==null&&typeof v==='object'&&[Object.prototype,null].includes(Object.getPrototypeOf(v))&&Reflect.ownKeys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const count=n=>Number.isSafeInteger(n)&&n>=0;
const time=n=>count(n)&&n>0&&n<=253402300799;
const result=(status,record=null)=>Object.freeze({status,record});
const route='casino-rr-import';
function createRrImportTransport({enabled=false,readState,readKey,send,now=Date.now,elapsedNow=()=>performance.now()}={}){
 if(![readState,readKey,send,now,elapsedNow].every(f=>typeof f==='function'))throw Error('Invalid RR import dependencies');
 let closed=false,pending=null,epoch=0;
 function capture(){
  try{
   const s=readState(),id=s?.identity?.id,t=s?.session,g=s?.casinoGrant,w=now(),e=elapsedNow();
   if(enabled!==true||closed||s.casinoEnabled!==true||s.foreground!==true||s.connectionConsent!==true||s.historyConsent!==true||
    !count(id)||id===0||id>9999999999||s.identity.member!==true||s.verified?.id!==id||!Array.isArray(s.verified.permissions)||!s.verified.permissions.includes('personal')||
    t?.id!==id||typeof t.token!=='string'||!/^[a-f0-9]{64}$/.test(t.token)||!count(t.expires)||t.expires<=w||
    g?.owner!==id||g.allowed!==true||!count(g.expiresAt)||g.expiresAt<=w||!count(s.historyGeneration)||s.historyGeneration===0||
    ![s.connectionEpoch,s.admissionEpoch,s.consentEpoch,w].every(count)||!Number.isFinite(e)||e<0)return null;
   return {id,auth:t.token,generation:s.historyGeneration,w,e,fence:JSON.stringify([id,t.token,t.expires,g.expiresAt,s.historyGeneration,s.connectionEpoch,s.admissionEpoch,s.consentEpoch])};
  }catch{return null;}
 }
 function keyNow(){try{const k=readKey();return typeof k==='string'&&/^[A-Za-z0-9]{16}$/.test(k)?k:null;}catch{return null;}}
 function live(t){const s=capture();return pending===t&&t.epoch===epoch&&s&&s.fence===t.fence&&s.w>=t.w&&s.e>=t.e&&s.w-t.w<120000&&s.e-t.e<120000;}
 async function importRange(input){
  if(pending)return result('BUSY');
  const t=capture();if(!t)return result('UNAVAILABLE');
  if(!exact(input,['version','confirmed','from','to'])||input.version!==1||input.confirmed!==true||!time(input.from)||!time(input.to)||
   input.from>input.to||input.to>Math.floor(t.w/1000)||input.to-input.from+1>31*86400)return result('INVALID_QUERY');
  t.epoch=epoch;pending=t;let key=null;
  try{
   key=keyNow();if(!key)return result('ACCESS_REQUIRED');
   if(!live(t)||keyNow()!==key)return result('STALE');
   // The native bridge supports PUT and can fall back to POST. The private
   // Worker candidate accepts both. Never embed the key in the route/body.
   const body=JSON.stringify({version:1,confirmed:true,from:input.from,to:input.to});
   const response=await send(route,'PUT',{Authorization:'Bearer '+t.auth,'X-CoreStaxx-Casino-Key':'ApiKey '+key,Accept:'application/json','Content-Type':'application/json'},body);
   if(!live(t)||keyNow()!==key)return result('STALE');
   if(response?.status===429)return result('RATE_LIMITED');
   if([401,403].includes(response?.status))return result('ACCESS_REQUIRED');
   if(response?.status!==200||response.ok!==true)return result('UNAVAILABLE');
   const v=response.data,r=v?.result;
   if(!exact(v,['version','owner','generation','result'])||v.version!==1||v.owner!==t.id||v.generation!==t.generation||
    !exact(r,['status','pages','inserted','duplicates','providerEndObserved','outcomeCoverageVerified','financialCoverageVerified'])||
    r.status!=='OBSERVED'||!count(r.pages)||r.pages<1||r.pages>9||!count(r.inserted)||!count(r.duplicates)||r.inserted+r.duplicates>900||
    r.providerEndObserved!==true||r.outcomeCoverageVerified!==false||r.financialCoverageVerified!==false)return result('INVALID_RESPONSE');
   return result('OBSERVED',Object.freeze({pages:r.pages,inserted:r.inserted,duplicates:r.duplicates,providerEndObserved:true,outcomeCoverageVerified:false,financialCoverageVerified:false}));
  }catch{return result(live(t)&&key!==null&&keyNow()===key?'FAILED':'STALE');}
  finally{key=null;if(pending===t)pending=null;}
 }
 // Invalidation rejects the response but holds the local in-flight lock until
 // settlement: no second request can start while the former one is unresolved.
 return Object.freeze({importRange,invalidate(){epoch++;},dispose(){closed=true;epoch++;}});
}
return createRrImportTransport;})();
 const createRrPilotController=(()=>{
function createRrPilotController({enabled=false,privacyEnabled=false,authority,request,send,readKey,make,toolbar,metricCard,setWorkspaceState,
 now=Date.now,elapsedNow=()=>performance.now(),scheduleExpiry,cancelExpiry}={}){
 if(![authority?.readState,authority?.subscribe,request,send,readKey,make,toolbar,metricCard,setWorkspaceState,now,elapsedNow,scheduleExpiry,cancelExpiry].every(f=>typeof f==='function'))
  throw Error('Invalid RR pilot dependencies');
 const integer=n=>Number.isSafeInteger(n)&&n>=0;
 const result=(status,record=null)=>Object.freeze({status,record});
 let active=null,closed=false,importPending=null;
 function readBase(){
  try{
   const s=authority.readState(),id=s?.identity?.id,t=s?.session,w=now(),e=elapsedNow();
   if(closed||!integer(id)||id===0||id>9999999999||s.identity.member!==true||s.verified?.id!==id||
    s.foreground!==true||s.connectionConsent!==true||t?.id!==id||typeof t.token!=='string'||!/^[a-f0-9]{64}$/.test(t.token)||
    ![t.expires,s.connectionEpoch,s.admissionEpoch,s.consentEpoch,w].every(integer)||t.expires<=w||!Number.isFinite(e)||e<0)return null;
   const personal=Array.isArray(s.verified.permissions)&&s.verified.permissions.includes('personal');
   const normal=enabled===true&&s.casinoEnabled===true&&personal,privacy=privacyEnabled===true&&s.privacyTransportEnabled===true;
   if(!normal&&!privacy)return null;
   const key=JSON.stringify([id,t.token,t.expires,s.connectionEpoch,s.admissionEpoch,s.consentEpoch,normal,privacy]);
   // Do not propagate caller-supplied historyConsent, generation or grant.
   const state={casinoEnabled:normal,privacyTransportEnabled:privacy,foreground:true,connectionConsent:true,
    identity:{id,member:true},verified:{id,permissions:personal?['personal']:[]},session:{id,token:t.token,expires:t.expires},
    connectionEpoch:s.connectionEpoch,admissionEpoch:s.admissionEpoch,consentEpoch:s.consentEpoch};
   return {key,state,w,e};
  }catch{return null;}
 }
 function retirePrivate(s){
  s.privateRevision++;s.importer?.invalidate();
  if(!s.workspace)return true;
  try{if(s.workspace.close().status!=='CLOSED')return false;s.workspace=null;return true;}catch{return false;}
 }
 function retire(s){
  if(!s)return true;
  s.closed=true;s.importer?.dispose();
  let clean=retirePrivate(s);
  try{if(s.admission&&!s.admission.dispose())clean=false;}catch{clean=false;}
  if(s.stop){try{s.stop();s.stop=null;}catch{clean=false;}}
  if(clean&&active===s)active=null;
  return clean;
 }
 function open(host,onImportIdle=()=>{}){
  if(typeof onImportIdle!=='function')return result('UNAVAILABLE');
  if(closed||(enabled!==true&&privacyEnabled!==true)||!retire(active)||!host||typeof host.appendChild!=='function')return result('UNAVAILABLE');
  const initial=readBase();if(!initial)return result('UNAVAILABLE');
  const s={closed:false,key:initial.key,lastW:initial.w,lastE:initial.e,stop:null,workspace:null,importer:null,admission:null,privateRevision:0,busy:false,withdrawBusy:false,onImportIdle};
  active=s;
  function base(){
   if(active!==s||s.closed)return null;
   const b=readBase();
   if(!b||b.key!==s.key||b.w<s.lastW||b.e<s.lastE){retire(s);return null;}
   s.lastW=b.w;s.lastE=b.e;return b.state;
  }
  function privateState(){
   const b=base();if(!b||!s.admission)return {};
   const a=s.admission.model();
   if(s.closed)return {};
   return {...b,historyConsent:a.historyConsent===true,historyGeneration:a.historyGeneration,casinoGrant:a.casinoGrant};
  }
  try{
   s.admission=createCasinoHistoryAdmission({enabled,privacyEnabled,readState:()=>base()||{},request,blockHistoryAccess:()=>retirePrivate(s),now,elapsedNow});
   s.importer=createRrImportTransport({enabled,readState:privateState,readKey,send,now,elapsedNow});
   const stop=authority.subscribe(()=>retire(s));
   if(typeof stop!=='function')throw Error('Invalid authority subscription');
   s.stop=stop;
   if(!base()){retire(s);return result('STALE');}
   function model(){
    const b=base();
    if(!b)return Object.freeze({status:'STALE',consent:null,remainingMs:0,busy:false,canCheck:false,canOptIn:false,canRead:false,canImport:false,canWithdraw:false});
    const a=s.admission.model(),busy=s.busy||s.withdrawBusy,ready=!s.closed&&a.available&&a.historyConsent===true&&!!a.casinoGrant;
    return Object.freeze({status:s.closed?'STALE':'OPEN',consent:a.available?a.historyConsent:null,remainingMs:a.remainingMs,busy,
     canCheck:!s.closed&&b.casinoEnabled&&!busy,canOptIn:!s.closed&&b.casinoEnabled&&!busy&&a.available&&a.historyConsent===false,
     canRead:ready&&!busy,canImport:ready&&!busy&&!importPending,canWithdraw:!s.closed&&b.privacyTransportEnabled&&!s.withdrawBusy});
   }
   async function run(action,privateRead=false){
    if(!base())return result('STALE');
    if(s.busy||s.withdrawBusy)return result('BUSY');
    s.busy=true;const revision=s.privateRevision;
    try{
     const x=await action();
     if(!base()||(privateRead&&revision!==s.privateRevision))return result('STALE');
     return result(x.status,x.status==='OBSERVED'?x.record:null);
    }catch{return result('FAILED');}finally{s.busy=false;}
   }
   async function loadReport(query){
    return run(async()=>{
     if(!privateState().casinoGrant)return result('ACCESS_REQUIRED');
     if(s.workspace&&s.workspace.close().status!=='CLOSED')return result('CLEANUP_REQUIRED');
     s.workspace=createRrHistoryWorkspace({authority:{readState:privateState,subscribe:fn=>authority.subscribe(fn)},request,make,toolbar,metricCard,setWorkspaceState,now,elapsedNow,scheduleExpiry,cancelExpiry});
     const w=s.workspace.open(host);if(w.status!=='OPEN')return w;
     return w.load(query);
    },true);
   }
   async function importRange(input){
    if(importPending)return result('BUSY');
    return run(async()=>{
     // Keep the global lock even if the former owner scope is retired before
     // the transport settles. The backend also enforces its durable lease.
     const ticket={};importPending=ticket;
     try{return await s.importer.importRange(input);}
     finally{
      if(importPending===ticket){
       importPending=null;
       // Only notify the current replacement; never publish the retired
       // operation's result or restore its authority. Same-view completion
       // is already rendered by its own click handler after busy clears.
       const replacement=active;
       if(replacement&&replacement!==s&&!replacement.closed){
        try{replacement.onImportIdle();}catch{retire(replacement);}
       }
      }
     }
    },true);
   }
   async function withdraw(){
    if(!base())return result('STALE');
    if(s.withdrawBusy)return result('BUSY');
    s.withdrawBusy=true;
    try{
     const x=await s.admission.withdraw();
     return base()?result(x.status):result('STALE');
    }catch{return result('FAILED');}finally{s.withdrawBusy=false;}
   }
   return Object.freeze({status:'OPEN',model,checkConsent:()=>run(()=>s.admission.load()),optIn:()=>run(()=>{
    const a=s.admission.model();
    return a.available?s.admission.optIn(a.record):result('ACCESS_REQUIRED');
   }),loadReport,importRange,withdraw,dispose:()=>retire(s)});
  }catch{retire(s);return result('UNAVAILABLE');}
 }
 return Object.freeze({open,close:()=>result(retire(active)?'CLOSED':'CLEANUP_REQUIRED'),dispose(){closed=true;return result(retire(active)?'CLOSED':'CLEANUP_REQUIRED');}});
}
return createRrPilotController;})();
 const createRrPilotView=(()=>{
function createRrPilotView({controller,authority,make,toolbar,now=Date.now,scheduleExpiry,cancelExpiry,isManualEvent=()=>true}={}){
 if(![controller?.open,authority?.subscribe,make,toolbar,now,scheduleExpiry,cancelExpiry,isManualEvent].every(f=>typeof f==='function'))
  throw Error('Invalid RR pilot UI dependencies');
 let active=null;
 const messages=Object.freeze({READY:'Access checked.',SAVED:'History consent enabled.',UNCHANGED:'History consent already enabled.',
  WITHDRAWN:'History sync paused. Existing records are retained.',OBSERVED:'Import completed. Select Load report to view observations.',
  MOUNTED:'Historical report loaded.',BUSY:'An operation is already running.',STALE:'Access changed. Reopen or check access before continuing.',
  ACCESS_REQUIRED:'Current private history access is required.',UNAVAILABLE:'The private history service is not available.',
  CONFLICT:'Consent changed. Check access again.',RATE_LIMITED:'Rate limit reached. Wait before manually trying again.',
  INVALID_QUERY:'Choose a valid historical range.',INVALID_RESPONSE:'Unable to verify the service response.',FAILED:'Operation failed. No automatic retry.',
  CLEANUP_REQUIRED:'Close this workspace before continuing.'});
 function retire(s){
  if(!s)return true;
  s.closed=true;let clean=true;
  if(s.timer!==null){try{cancelExpiry(s.timer);s.timer=null;}catch{clean=false;}}
  try{if(s.handle&&!s.handle.dispose())clean=false;}catch{clean=false;}
  if(s.stop){try{s.stop();s.stop=null;}catch{clean=false;}}
  try{s.root.remove();}catch{clean=false;}
  if(clean&&active===s)active=null;
  return clean;
 }
 function mount(host){
  if(!retire(active)||!host||typeof host.appendChild!=='function')return Object.freeze({status:'UNAVAILABLE'});
  const root=make('section',null,null,'fs-casino-rr-pilot');
  root.setAttribute('aria-label','Private Russian Roulette history');
  toolbar(root,'Russian Roulette history',null,{topLevel:true});
  make('p','Review settled outcomes only. History is private to your account; no betting controls or live advice.',root,'sx-caption');
  const status=make('p','Check access to begin.',root,'sx-caption');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
  const privacy=make('div',null,root,'sx-card');
  make('p','Opt in to sync your permitted history to CoreStaxx. Withdrawing pauses sync but retains existing records.',privacy,'sx-caption');
  const check=make('button','Check private access',privacy),optIn=make('button','Allow history sync',privacy),withdraw=make('button','Pause history sync',privacy);
  const controls=make('div',null,root,'sx-card');
  const rangeLabel=make('label','Report range',controls),range=make('select',null,rangeLabel);
  for(const [value,label] of [['7','Last 7 days'],['30','Last 30 days']]){const option=make('option',label,range);option.value=value;}
  range.value='7';
  const consentLabel=make('label',null,controls,'sx-row'),confirmation=make('input',null,consentLabel);
  confirmation.type='checkbox';confirmation.checked=false;make('span','Confirm one manual history import',consentLabel);
  const importButton=make('button','Import observations',controls),reportButton=make('button','Load report',controls);
  for(const button of [check,optIn,withdraw,importButton,reportButton])button.type='button';
  make('p','Imports contain settled observations, not verified financial totals or complete coverage.',controls,'sx-caption');
  const reportHost=make('div',null,root);
  const handle=controller.open(reportHost,()=>{
   if(live())try{render();}catch{retire(s);}
  });
  if(handle.status!=='OPEN'){root.remove();return Object.freeze({status:'UNAVAILABLE'});}
  const s={root,handle,timer:null,stop:null,closed:false,serial:0,confirmed:false};active=s;
  const live=()=>active===s&&!s.closed;
  function render(){
   if(!live())return;
   if(s.timer!==null){cancelExpiry(s.timer);s.timer=null;}
   const m=handle.model();
   if(m.status!=='OPEN'){retire(s);return;}
   check.disabled=!m.canCheck;optIn.disabled=!m.canOptIn;withdraw.disabled=!m.canWithdraw;
   range.disabled=m.busy||(!m.canRead&&!m.canImport);confirmation.disabled=!m.canImport;
   if(!m.canImport){confirmation.checked=false;s.confirmed=false;}
   importButton.disabled=!m.canImport||!confirmation.checked||!s.confirmed;reportButton.disabled=!m.canRead;
   if(m.remainingMs>0){
    s.timer=scheduleExpiry(()=>{s.timer=null;if(live())try{status.textContent='History access expired. Check access again.';render();}catch{retire(s);}},m.remainingMs+1);
    if(s.timer===null||s.timer===undefined)throw Error('Unable to schedule access expiry');
   }
  }
  function rangeQuery(){
   const days=Number(range.value),seconds=Math.floor(now()/1000);
   if(![7,30].includes(days)||!Number.isSafeInteger(seconds)||seconds<1||seconds>253402300799)return null;
   return {from:Math.max(1,seconds-days*86400+1),to:seconds,groupBy:'day',inactivitySeconds:1800};
  }
  function bind(button,operation){
   button.addEventListener('click',async event=>{
    if(!live()||button.disabled||!isManualEvent(event))return;
    const ticket=++s.serial;
    try{
     const op=operation();render();
     const reply=await op;
     if(!live())return;
     // A newer operation owns the status, but older completion can release
     // a controller busy flag. Always render current controls while alive.
     // Do not keep private counts or raw responses in the controls.
     if(ticket===s.serial)status.textContent=messages[reply?.status]||messages.FAILED;
     render();
    }catch{if(live()){if(ticket===s.serial)status.textContent=messages.FAILED;try{render();}catch{retire(s);}}}
   });
  }
  bind(check,()=>handle.checkConsent());
  bind(optIn,()=>handle.optIn());
  bind(withdraw,()=>handle.withdraw());
  bind(importButton,()=>{
   const q=rangeQuery();
   if(!s.confirmed||!confirmation.checked||!q)return Promise.resolve({status:'INVALID_QUERY'});
   confirmation.checked=false;s.confirmed=false;
   return handle.importRange({version:1,confirmed:true,from:q.from,to:q.to});
  });
  bind(reportButton,()=>{const q=rangeQuery();return q?handle.loadReport(q):Promise.resolve({status:'INVALID_QUERY'});});
  confirmation.addEventListener('change',event=>{s.confirmed=isManualEvent(event)&&confirmation.checked===true;if(!s.confirmed)confirmation.checked=false;if(live())try{render();}catch{retire(s);}});
  try{
   const stop=authority.subscribe(()=>retire(s));
   if(typeof stop!=='function')throw Error('Invalid authority unsubscribe');
   s.stop=stop;
   if(!live()){retire(s);return Object.freeze({status:'STALE'});}
   host.appendChild(root);render();
   if(!live())return Object.freeze({status:'STALE'});
   return Object.freeze({status:'MOUNTED',dispose:()=>retire(s)});
  }catch{retire(s);return Object.freeze({status:'UNAVAILABLE'});}
 }
 return Object.freeze({mount,close:()=>retire(active)});
}
return createRrPilotView;})();
 const createNativeRrPilot=(()=>{
function createNativeRrPilot({readState,readKey,workerHttp,baseUrl,make,toolbar,metricCard,setWorkspaceState,
 now=Date.now,elapsedNow=()=>performance.now(),scheduleExpiry,cancelExpiry,isManualEvent=e=>e?.isTrusted===true}={}){
 if(![readState,readKey,workerHttp,make,toolbar,metricCard,setWorkspaceState,now,elapsedNow,scheduleExpiry,cancelExpiry,isManualEvent].every(f=>typeof f==='function')||
 typeof baseUrl!=='string'||!/^https:\/\/[^/?#]+\/v3\/faction\/$/.test(baseUrl))throw Error('Invalid native Casino dependencies');
 const listeners=new Set();let scope=null,revision=0,timer=null,view=null,retiring=false;
 const count=n=>Number.isSafeInteger(n)&&n>=0;
 const keys=(v,expected)=>v&&typeof v==='object'&&Object.keys(v).length===expected.length&&expected.every(k=>Object.hasOwn(v,k));
 const deny=()=>Object.assign(Error('Private Casino access unavailable'),{status:403});
 function current(){
  try{
   const s=readState(),id=s?.identity?.id,t=s?.session,w=now();
   if(!count(id)||id===0||id>9999999999||s.approvedOwner!==id||s.identity.member!==true||s.verified?.id!==id||
    s.connectionConsent!==true||s.foreground!==true||t?.id!==id||!/^[a-f0-9]{64}$/.test(t.token||'')||
    !count(t.expires)||!count(w)||t.expires<=w||!count(s.connectionEpoch))return null;
   const normal=s.casinoEnabled===true&&s.verified.permissions?.includes('personal')===true,privacy=s.privacyTransportEnabled===true;
   if(!normal&&!privacy)return null;
   const key=JSON.stringify([id,t.token,t.expires,s.connectionEpoch,normal,privacy,s.context]);
   return {key,normal,privacy,wall:w,state:{identity:{id,member:true},verified:{id,permissions:normal?['personal']:[]},
    session:{id,token:t.token,expires:t.expires},foreground:true,connectionConsent:true,casinoEnabled:normal,privacyTransportEnabled:privacy,
    connectionEpoch:s.connectionEpoch,admissionEpoch:revision,consentEpoch:revision}};
  }catch{return null;}
 }
 function transition(){
  if(retiring)return;retiring=true;scope=null;revision++;
  try{
   if(timer!==null){cancelExpiry(timer);timer=null;}
   for(const fn of [...listeners])try{fn();}catch{}
   view?.close();
  }finally{retiring=false;}
 }
 function live(){
  const c=current();
  if(!scope||!c||c.key!==scope.key||c.wall<scope.wall){if(scope)transition();return null;}
  scope.wall=c.wall;return c;
 }
 const authority={readState:()=>live()?.state||{},subscribe(fn){listeners.add(fn);return ()=>listeners.delete(fn);}};
 function range(from,to,max){return count(from)&&from>0&&count(to)&&to>=from&&to<=253402300799&&to<=Math.floor(now()/1000)&&to-from+1<=max*86400;}
 async function dispatch(route,method,headers,body,privacy=false){
  const c=live(),ticket=scope;
  if(!c||!(privacy?c.privacy:c.normal)||headers.Authorization!=='Bearer '+c.state.session.token)throw deny();
  let res;
  try{res=await workerHttp(baseUrl+route,method,headers,body);}catch{throw Object.assign(Error('Private Casino service unavailable'),{status:503});}
  if(!live()||scope!==ticket)throw deny();
  if(res?.status===401||res?.status===403){transition();throw deny();}
  return res;
 }
 async function request(route,method,auth,body){
  const c=live();if(!c||auth!==c.state.session.token)throw deny();
  const privacy=route==='casino-history-withdrawal';
  const m=typeof route==='string'&&/^casino-rr-history\?from=([1-9][0-9]{0,11})&to=([1-9][0-9]{0,11})&groupBy=(day|month)&inactivitySeconds=([1-9][0-9]{0,4})$/.exec(route);
  const allowed=privacy?method==='PUT'&&keys(body,['version','enabled'])&&body.version===1&&body.enabled===false:
   route==='casino-history-consent'?(method==='GET'&&body===null)||(method==='PUT'&&keys(body,['version','expectedGeneration','enabled'])&&body.version===1&&body.enabled===true&&count(body.expectedGeneration)):
   m&&m[0]===route&&method==='GET'&&body===null&&range(Number(m[1]),Number(m[2]),366)&&Number(m[4])>=60&&Number(m[4])<=86400;
  if(!allowed)throw deny();
  const res=await dispatch(route,method,{Authorization:'Bearer '+auth,Accept:'application/json',...(body?{'Content-Type':'application/json'}:{})},body?JSON.stringify(body):undefined,privacy);
  if(res?.ok!==true)throw Object.assign(Error('Private Casino service unavailable'),{status:[400,404,405,409,413,429,503].includes(res?.status)?res.status:503});
  return res.data;
 }
 function ownKey(){const c=live();if(!c?.normal)return null;const k=readKey();return typeof k==='string'&&/^[A-Za-z0-9]{16}$/.test(k)?k:null;}
 async function send(route,method,headers,body){
  const c=live(),k=ownKey();let input;
  try{input=JSON.parse(body);}catch{throw deny();}
  if(!c?.normal||!k||route!=='casino-rr-import'||method!=='PUT'||!keys(headers,['Authorization','X-CoreStaxx-Casino-Key','Accept','Content-Type'])||
   headers.Authorization!=='Bearer '+c.state.session.token||headers['X-CoreStaxx-Casino-Key']!=='ApiKey '+k||headers.Accept!=='application/json'||headers['Content-Type']!=='application/json'||
   !keys(input,['version','confirmed','from','to'])||input.version!==1||input.confirmed!==true||!range(input.from,input.to,31))throw deny();
  return dispatch(route,method,headers,JSON.stringify(input));
 }
 const controller=createRrPilotController({enabled:true,privacyEnabled:true,authority,request,send,readKey:ownKey,make,toolbar,metricCard,setWorkspaceState,now,elapsedNow,scheduleExpiry,cancelExpiry});
 view=createRrPilotView({controller,authority,make,toolbar,now,scheduleExpiry,cancelExpiry,isManualEvent});
 function mount(host){
  transition();const c=current();if(!c)return {status:'UNAVAILABLE'};
  scope={key:c.key,wall:c.wall};
  try{
   timer=scheduleExpiry(transition,Math.min(2147483647,c.state.session.expires-now()));
   if(timer===null||timer===undefined)throw deny();
   const result=view.mount(host);if(result.status!=='MOUNTED')transition();return result;
  }catch{transition();return {status:'UNAVAILABLE'};}
 }
 return Object.freeze({mount,transition,available:()=>!!current()});
}
return createNativeRrPilot;})();
 const gated=deps=>({...deps,readState:()=>({...deps.readState(),casinoEnabled:false})});
 return Object.freeze({createNativeRrPilot:deps=>createNativeRrPilot({...deps,readState:()=>fsCasinoRuntimeEnabled()||fsCasinoPrivacyTransportEnabled()?({...deps.readState(),approvedOwner:fsCasinoApprovedOwner(),casinoEnabled:fsCasinoRuntimeEnabled(),privacyTransportEnabled:fsCasinoPrivacyTransportEnabled()}):({})}),createTransport:deps=>transport(gated(deps)),createNavigation:deps=>navigation(gated(deps)),createAdmission:deps=>admission(gated(deps)),createWithdrawal:deps=>withdrawal({...deps,readState:()=>({...deps.readState(),privacyTransportEnabled:false})}),createPrivateScope:deps=>createCasinoPrivateScope({...deps,readState:()=>({...deps.readState(),casinoEnabled:false,privacyTransportEnabled:false})}),createScopeLifecycle:()=>createCasinoScopeLifecycle({subscribe:()=>()=>{},createScope:()=>null}),createAuthorityConnection:()=>createCasinoAuthorityConnection({authority:{readState:()=>({}),subscribe:()=>()=>{}},context:{snapshot:()=>({revision:0,foreground:false}),subscribe:()=>()=>{}},request:()=>{throw Error('Casino runtime disabled');},readRegistry:()=>null,mountDashboard:()=>null,mountSettings:()=>null}),createCoreTransport:()=>createCasinoCoreTransport({readState:()=>({}),request:()=>null}),createRrHistoryClient:()=>rrHistory.createCasinoRrHistoryClient({readState:()=>({}),request:()=>null}),createRrHistoryDashboard:()=>createRrHistoricalDashboard({make:()=>null,toolbar:()=>null,metricCard:()=>null,setWorkspaceState:()=>null,authority:{readState:()=>({}),subscribe:()=>()=>{}}}),createRrHistoryWorkspace:()=>createRrHistoryWorkspace({authority:{readState:()=>({}),subscribe:()=>()=>{}},request:()=>null,make:()=>null,toolbar:()=>null,metricCard:()=>null,setWorkspaceState:()=>null,scheduleExpiry:()=>null,cancelExpiry:()=>{}}),createHistoryAdmission:()=>createCasinoHistoryAdmission({readState:()=>({}),request:()=>null,blockHistoryAccess:()=>true}),createRrImportTransport:()=>createRrImportTransport({readState:()=>({}),readKey:()=>null,send:()=>null})});
}
// Native private Settings entry. All three release gates remain deliberately
// unavailable until CoreStaxx provisioning, compliance and pilot acceptance.
function fsCasinoPrivacyTransportEnabled(){return false;}
function fsCasinoApprovedOwner(){return null;}
let fsCasinoNativePilot=null,fsCasinoNativeEntry=null,fsCasinoNativeCleanup=null;
function fsCasinoNativeState(){
 return {identity,verified,session,connectionEpoch,approvedOwner:fsCasinoApprovedOwner(),
  casinoEnabled:fsCasinoRuntimeEnabled(),privacyTransportEnabled:fsCasinoPrivacyTransportEnabled(),
  connectionConsent:!!identity?.id&&consentFor(identity.id),
  foreground:!connecting&&!recognizing&&!identityWarning&&!panel.hidden&&!identityBox.hidden&&identityBox.dataset.fsSettingsCategory==='privacy'&&!document.hidden&&document.hasFocus(),
  context:location.href};
}
function fsCasinoNativeTransition(){
 if(fsCasinoNativeCleanup){fsCasinoNativeCleanup();fsCasinoNativeCleanup=null;}
 fsCasinoNativePilot?.transition();
 if(fsCasinoNativeEntry){fsCasinoNativeEntry.remove();fsCasinoNativeEntry=null;}
}
function fsCasinoSyncNativeSettings(){
 // No native allocation, listeners, entry or transport while gated off.
 if(!fsCasinoRuntimeEnabled()&&!fsCasinoPrivacyTransportEnabled()){fsCasinoNativeTransition();return;}
 try{
  const s=fsCasinoNativeState();
  if(!s.foreground||s.approvedOwner!==s.identity?.id||s.verified?.id!==s.approvedOwner||!s.connectionConsent||s.session?.id!==s.approvedOwner||s.session.expires<=Date.now()||
   !(s.privacyTransportEnabled||s.casinoEnabled&&s.verified.permissions?.includes('personal'))){fsCasinoNativeTransition();return;}
  if(fsCasinoNativeEntry)return;
  const entry=make('section',null,identityBox,'fs-settings-section');entry.dataset.fsSettingsGroup='privacy';fsCasinoNativeEntry=entry;
  make('h3','Private Casino history',entry);
  const launch=make('button','Open Russian Roulette history',entry);launch.type='button';
  const close=make('button','Close private history',entry);close.type='button';
  const host=make('div',null,entry);
  close.addEventListener('click',e=>{if(e.isTrusted===true&&fsCasinoNativeEntry===entry){fsCasinoNativePilot?.transition();host.replaceChildren();launch.textContent='Open Russian Roulette history';}});
  launch.addEventListener('click',e=>{
   if(e.isTrusted!==true||fsCasinoNativeEntry!==entry||!fsCasinoNativeState().foreground)return;
   try{
    if(!fsCasinoNativePilot)fsCasinoNativePilot=fsCreateCasinoRuntime().createNativeRrPilot({readState:fsCasinoNativeState,readKey:()=>PDA_KEY,
     workerHttp,baseUrl:V3,make,toolbar:fsToolbar,metricCard:fsMetricCard,setWorkspaceState:fsSetWorkspaceState,
     scheduleExpiry:(fn,ms)=>setTimeout(fn,ms),cancelExpiry:clearTimeout});
    host.replaceChildren();
    const result=fsCasinoNativePilot.mount(host);
    if(result.status!=='MOUNTED')make('p','Private history unavailable.',host,'sx-caption');
    launch.textContent='Reopen Russian Roulette history';
   }catch{fsCasinoNativeTransition();}
  });
  const events=[[window,'blur'],[window,'pagehide'],[window,'offline'],[window,'popstate'],[window,'hashchange'],[window,'storage'],[document,'visibilitychange']];
  const revoke=()=>fsCasinoNativeTransition();
  fsCasinoNativeCleanup=()=>{for(const [target,type] of events)target.removeEventListener(type,revoke);};
  for(const [target,type] of events)target.addEventListener(type,revoke);
 }catch{fsCasinoNativeTransition();}
}
