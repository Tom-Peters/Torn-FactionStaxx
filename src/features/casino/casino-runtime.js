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
 let active=null,disposed=false;
 const capture=()=>disposed?null:casinoNavigationScope(readState(),readRegistry(),now());
 const result=(status)=>Object.freeze({status});
 function close(){
  const previous=active;active=null;
  if(!previous)return;
  try{previous.handle?.dispose();}finally{previous.root.remove();}
 }
 function safeClose(){try{close();return true;}catch{return false;}}
 function model(){
  let admitted=false,context=null;
  try{admitted=!!capture();context=classifyCasinoCandidate(readState()?.href);}catch{}
  return Object.freeze({available:admitted,entries:admitted?routes:Object.freeze([]),
   context,contextControlVisible:false});
 }
 function transition(route,host){
  if(disposed)return result('CLOSED');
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
 const gated=deps=>({...deps,readState:()=>({...deps.readState(),casinoEnabled:false})});
 return Object.freeze({createTransport:deps=>transport(gated(deps)),createNavigation:deps=>navigation(gated(deps))});
}
