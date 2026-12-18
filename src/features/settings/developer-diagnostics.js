function fsCreateDeveloperDiagnosticsFactories(){
'use strict';
// Account-scoped controller and panel. Never store the grant or report.
const id=n=>Number.isSafeInteger(n)&&n>0&&n<=9999999999;
const count=n=>Number.isSafeInteger(n)&&n>=0?n:null;
const time=(n,now)=>Number.isSafeInteger(n)&&n>0&&n<=now?n:null;
const version=/^\d{1,5}\.\d{1,5}\.\d{1,5}$/;
const grantKeys=['audience','enabled','playerId','version'];
const sameKeys=(r,keys)=>!!r&&typeof r==='object'&&!Array.isArray(r)&&Object.keys(r).sort().join(',')===keys.join(',');
function developerGrant(me,actorId){
 const g=me?.developerDiagnostics;
 return me?.id===actorId&&sameKeys(g,grantKeys)&&g.version===1&&g.enabled===true&&g.audience==='developer'&&g.playerId===actorId&&Array.isArray(me.permissions)&&['personal','reports'].every(p=>me.permissions.includes(p));
}
const collectorStates=['healthy','failed','stale','unknown'];
const syncStates=['verified','rate_limited','key_restricted','selection_denied','timeout','request_failed','invalid_response','stale','unknown','disabled','permission_disabled'];
function signal(raw,states,asOf,now,maxAge){
 const observedAt=time(raw?.observedAt,asOf);
 let status=states.includes(raw?.status)?raw.status:'unknown';
 if(status==='disabled'||status==='permission_disabled')return {status,observedAt:null};
 if(observedAt===null)return {status:'unknown',observedAt:null};
 if(now-observedAt>maxAge)status='stale';
 return {status,observedAt};
}
function projectDeveloperReport(raw,now,clientVersion){
 const asOf=time(raw?.asOf,now);
 if(raw?.version!==1||asOf===null||now-asOf>120000||raw.worker?.status!=='responding'||raw.transport?.scope!=='worker-isolate-and-transport')return null;
 const providers=Object.fromEntries(['torn','ffscouter'].map(p=>[p,Object.fromEntries(['attempted','failed','providerLimited','locallyThrottled'].map(k=>[k,count(raw.transport.providers?.[p]?.[k])]))]));
 // Contract v1 does not establish the actual deployed build. Never infer it
 // from response time, release markers, or a client version supplied by server.
 return {contractVersion:1,clientVersion:typeof clientVersion==='string'&&version.test(clientVersion)?clientVersion:null,asOf,
  worker:{status:'responding',deploymentVersion:null},
  collector:signal(raw.collector,collectorStates,asOf,now,900000),
  sync:signal(raw.sync,syncStates,asOf,now,1200000),
  transport:{scope:'worker-isolate-and-transport',observedAt:time(raw.transport.observedAt,asOf),windowMinutes:raw.transport.windowMinutes===60?60:null,providers}};
}
function createDeveloperDiagnosticsController({readState,request,clock=Date.now,clientVersion,onChange=()=>{}}){
 if(typeof readState!=='function'||typeof request!=='function')throw TypeError('Missing diagnostic services');
 let owner=null,ticket=null,admission=null,report=null,pending=null,status='UNAVAILABLE',closed=false;
 function capture(){
  const s=readState(),a=s?.identity,v=s?.verified,t=s?.session,now=clock();
  if(closed||!id(a?.id)||a.member!==true||v?.id!==a.id||t?.id!==a.id||typeof t.token!=='string'||!(/^[a-f0-9]{64}$/).test(t.token)||!Number.isSafeInteger(t.expires)||t.expires<=now||s.connectionConsent!==true||!Number.isSafeInteger(s.connectionEpoch)||s.connectionEpoch<0||!Array.isArray(v.permissions)||!['personal','reports'].every(p=>v.permissions.includes(p)))return null;
  return {id:a.id,auth:t.token,epoch:s.connectionEpoch,permissions:v.permissions.slice().sort().join(','),visible:s.visible===true,now};
 }
 const same=(a,b)=>!!a&&!!b&&['id','auth','epoch','permissions'].every(k=>a[k]===b[k]);
 function reset(){ticket=null;admission=null;report=null;pending=null;status='UNAVAILABLE';}
 function current(){
  const s=capture();
  if(!same(owner,s)){reset();owner=s;}
  if(admission&&(!same(admission,s)||s.now-admission.at>120000||s.now<admission.at)){reset();}
  if(!s?.visible){report=null;pending=null;status=admission?'IDLE':'UNAVAILABLE';}
  return s;
 }
 function snapshot(){
  const s=current();
  if(report&&s.now-report.asOf>120000){report=null;status='IDLE';}
  return {permitted:!!admission&&!!s?.visible,busy:!!pending,status,expiresInMs:admission&&s?.visible?Math.max(1,Math.min(admission.at+120001,report?report.asOf+120001:Infinity)-s.now):null,report:report?JSON.parse(JSON.stringify(report)):null};
 }
 const notify=()=>{try{onChange(snapshot());}catch{}};
 function beginMe(route,method,auth){
  const s=current();
  if(!s||route!=='me'||method!=='GET'||auth!==s.auth)return null;
  // Any new original /me request invalidates the preceding admission.
  reset();ticket={scope:s};notify();return ticket;
 }
 function acceptMe(candidate,me){
  const s=current();
  if(!ticket||ticket!==candidate||!same(ticket.scope,s))return false;
  const started=ticket.scope.now;ticket=null;
  if(s.now<started||s.now-started>120000||!developerGrant(me,s.id)||me.permissions.slice().sort().join(',')!==s.permissions){reset();notify();return false;}
  admission={...s,at:s.now};status='IDLE';notify();return true;
 }
 function failMe(candidate){if(candidate&&ticket===candidate){reset();notify();}}
 async function refresh(event){
  const s=current();
  if(event?.isTrusted!==true||!s?.visible||!admission||pending)return false;
  const op={};pending=op;report=null;status='LOADING';notify();
  const live=()=>{const a=current();return pending===op&&!!admission&&a?.visible===true&&same(s,a);};
  try{
   if(!live())return false;
   const result=await request('developer-diagnostics','GET',s.auth,null,live);
   if(!live())return false;
   const next=projectDeveloperReport(result,clock(),clientVersion);
   if(!next){status='UNSUPPORTED';return false;}
   report=next;status='READY';return true;
  }catch(e){
   if(live()){if(e?.status===401||e?.status===403||e?.status===404){reset();}else status='UNAVAILABLE';}
   return false;
  }finally{if(pending===op)pending=null;notify();}
 }
 return {beginMe,acceptMe,failMe,refresh,snapshot,reconcile:notify,transition(){reset();owner=null;notify();},dispose(){closed=true;reset();owner=null;notify();}};
}
const LABELS=Object.freeze({healthy:'Healthy',failed:'Failed',stale:'Stale',unknown:'Unknown',verified:'Verified',rate_limited:'Rate limited',key_restricted:'Key restricted',selection_denied:'Selection denied',timeout:'Timed out',request_failed:'Request failed',invalid_response:'Invalid response',disabled:'Disabled',permission_disabled:'Permission disabled'});
function diagnosticRows(report){
 if(!report)return [];
 const value=(v)=>Number.isSafeInteger(v)&&v>=0?String(v):'Unknown';
 const rows=[['Installed FactionStaxx',report.clientVersion||'Unknown'],['CoreStaxx contract','v'+report.contractVersion],['Worker response','Responding'],['Deployed Worker version','Not verified'],['Collector',LABELS[report.collector.status]||'Unknown'],['Your sync',LABELS[report.sync.status]||'Unknown']];
 for(const [key,label] of [['torn','Torn API'],['ffscouter','FFScouter']]){
  const p=report.transport.providers[key];for(const [k,s] of [['attempted','attempts'],['failed','failures'],['providerLimited','provider limits'],['locallyThrottled','local blocks']])rows.push([label+' '+s,value(p[k])]);
 }
 return rows;
}
// Mount only inside the existing Advanced & storage section; no new global
// navigation or polling. A local one-shot expiry removes stale content. Integrator calls paint on scope change.
function mountDeveloperDiagnostics({parent,controller,document=parent?.ownerDocument,setTimer=setTimeout,clearTimer=clearTimeout}){
 if(!parent||!document||!controller)throw TypeError('Missing diagnostic mount');
 const make=(tag,text,host,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;host.append(e);return e;};
 const root=make('section','',parent,'sx-card');root.hidden=true;
 make('h3','Developer diagnostics',root);
 make('p','Read-only cached health. Transport counts cover this Worker isolate, not the whole account.',root,'sx-caption');
 const refresh=make('button','Refresh diagnostics',root);refresh.type='button';
 const notice=make('p','',root,'sx-caption');notice.setAttribute('role','status');
 const content=make('div','',root);let timer=null,disposed=false;
 function paint(){
  if(disposed)return;
  if(timer!==null){clearTimer(timer);timer=null;}
  const state=controller.snapshot();root.hidden=!state.permitted;content.replaceChildren();notice.textContent='';refresh.disabled=state.busy||!state.permitted;
  if(!state.permitted)return;
  // Local one-shot expiry, never a network refresh. Clear on every repaint
  // and disposal; host visibility/access transitions still reconcile immediately.
  if(Number.isSafeInteger(state.expiresInMs)&&state.expiresInMs>0)timer=setTimer(()=>{timer=null;paint();},state.expiresInMs);
  notice.textContent=({IDLE:'Press refresh to read current diagnostics.',LOADING:'Reading diagnostics\u2026',READY:'Read-only snapshot.',UNSUPPORTED:'Diagnostic contract unsupported.',UNAVAILABLE:'Diagnostics unavailable.'})[state.status]||'Diagnostics unavailable.';
  for(const [label,value] of diagnosticRows(state.report)){const row=make('div','',content,'sx-row');make('span',label,row);make('strong',value,row);}
 }
 const click=async event=>{const work=controller.refresh(event);paint();await work;paint();};
 refresh.addEventListener('click',click);
 paint();
 return {paint,dispose(){disposed=true;if(timer!==null){clearTimer(timer);timer=null;}refresh.removeEventListener('click',click);controller.dispose();root.remove();}};
}
return {developerGrant,projectDeveloperReport,createDeveloperDiagnosticsController,diagnosticRows,mountDeveloperDiagnostics};
}
// Native Settings adapter; all access is still rechecked by CoreStaxx.
let fsDeveloperController=null,fsDeveloperView=null,fsDeveloperSeen=null,fsDeveloperRefreshQueued=false,fsDeveloperListeners=null;
const fsDeveloperFactories=fsCreateDeveloperDiagnosticsFactories();
function fsDeveloperReadState(){
 return {identity,verified,session,connectionEpoch,connectionConsent:!!identity?.id&&consentFor(identity.id),visible:!document.hidden&&document.hasFocus()&&!connecting&&!recognizing&&!identityWarning&&!panel.hidden&&!identityBox.hidden&&identityBox.dataset.fsSettingsCategory==='advanced'};
}
function fsDeveloperScope(){
 try{
  const s=fsDeveloperReadState(),id=s.identity?.id,t=s.session;
  if(!validId(id)||s.identity.member!==true||s.verified?.id!==id||t?.id!==id||!(/^[a-f0-9]{64}$/).test(t.token||'')||t.expires<=Date.now()||!s.connectionConsent||!['personal','reports'].every(p=>s.verified.permissions?.includes(p)))return null;
  return {id,auth:t.token,epoch:s.connectionEpoch,signature:accessSignature(s.verified),visible:s.visible};
 }catch{return null;}
}
function fsDeveloperSame(a,b){return !!a&&!!b&&['id','auth','epoch','signature'].every(k=>a[k]===b[k]);}
function fsDeveloperAdvertised(s){
 return !!s&&(fsDeveloperSame(s,fsDeveloperSeen)||fsDeveloperFactories.developerGrant(verified,s.id));
}
function fsDeveloperQueueSync(){
 if(fsDeveloperRefreshQueued)return;
 fsDeveloperRefreshQueued=true;void Promise.resolve().then(()=>{fsDeveloperRefreshQueued=false;fsDeveloperSync();}).catch(()=>{});
}
function fsDeveloperEnsure(){
 if(!fsDeveloperController)fsDeveloperController=fsDeveloperFactories.createDeveloperDiagnosticsController({readState:fsDeveloperReadState,request:v3Request,clientVersion:fsVersion,onChange:fsDeveloperQueueSync});
 return fsDeveloperController;
}
function fsDeveloperTransition(){
 const view=fsDeveloperView,controller=fsDeveloperController,cleanup=fsDeveloperListeners;
 fsDeveloperView=null;fsDeveloperController=null;fsDeveloperSeen=null;fsDeveloperListeners=null;
 if(cleanup)cleanup();
 if(view)view.dispose();else controller?.dispose();
 // This button is never itself a grant, and no stale privileged report survives.
 if(typeof fsDeveloperAccessButton!=='undefined'){fsDeveloperAccessButton.hidden=true;fsDeveloperAccessStatus.textContent='';}
}
function fsDeveloperInstallListeners(){
 if(fsDeveloperListeners)return;
 const events=[[window,'offline'],[window,'pagehide'],[window,'blur'],[window,'popstate'],[window,'hashchange'],[document,'visibilitychange'],[window,'storage']];
 const revoke=()=>fsDeveloperTransition(),listen=(target,type,fn)=>target.addEventListener(type,fn);
 const storage=e=>{try{if(e.storageArea===localStorage&&(e.key===null||e.key==='factionstaxx-consent-'+identity?.id))revoke();}catch{revoke();}};
 const entries=events.map(([target,type])=>[target,type,type==='storage'?storage:revoke]);
 for(const [target,type,fn] of entries)listen(target,type,fn);
 fsDeveloperListeners=()=>{for(const [target,type,fn] of entries)target.removeEventListener(type,fn);};
}
function fsDeveloperBegin(route,method,auth){
 if(route!=='me'||method!=='GET')return null;
 const s=fsDeveloperScope();
 if(!s||s.auth!==auth)return null;
 try{
  const controller=fsDeveloperEnsure(),ticket=controller.beginMe(route,method,auth);
  return ticket?{controller,ticket,scope:s}:null;
 }catch{return null;}
}
function fsDeveloperComplete(handle,data){
 if(!handle||handle.controller!==fsDeveloperController)return;
 try{
  const s=fsDeveloperScope();
  if(!fsDeveloperSame(s,handle.scope)||accessSignature(data)!==s.signature){handle.controller.failMe(handle.ticket);return;}
  if(handle.controller.acceptMe(handle.ticket,data)){fsDeveloperSeen=s;fsDeveloperInstallListeners();}
  else{fsDeveloperSeen=null;}
  fsDeveloperSync();
 }catch{fsDeveloperTransition();}
}
function fsDeveloperFail(handle){if(handle&&handle.controller===fsDeveloperController)handle.controller.failMe(handle.ticket);}
function fsDeveloperSync(){
 try{
  const s=fsDeveloperScope();
  if(!s){if(fsDeveloperController||fsDeveloperView)fsDeveloperTransition();return;}
  const advertised=fsDeveloperAdvertised(s);
  fsDeveloperAccessButton.hidden=!advertised;
  if(!advertised)fsDeveloperAccessStatus.textContent='';
  const state=fsDeveloperController?.snapshot();
  if(state?.permitted&&!fsDeveloperView){fsDeveloperInstallListeners();fsDeveloperView=fsDeveloperFactories.mountDeveloperDiagnostics({parent:fsCacheSettings,controller:fsDeveloperController,document});}
  else fsDeveloperView?.paint();
 }catch{try{fsDeveloperTransition();}catch{}}
}
async function fsDeveloperCheckAccess(event){
 const s=fsDeveloperScope();
 if(event?.isTrusted!==true||!s?.visible||!fsDeveloperAdvertised(s)||fsDeveloperAccessButton.disabled)return;
 const live=()=>{const next=fsDeveloperScope();return fsDeveloperSame(s,next)&&next.visible;};
 fsDeveloperAccessButton.disabled=true;fsDeveloperAccessStatus.textContent='Checking developer access...';
 try{
  const me=await v3Request('me','GET',s.auth,null,live);
  if(!live())return;
  fsDeveloperAccessStatus.textContent=fsDeveloperFactories.developerGrant(me,s.id)&&fsDeveloperController?.snapshot().permitted?'Developer access verified.':'Developer access unavailable.';
 }catch{if(live())fsDeveloperAccessStatus.textContent='Developer access unavailable.';}
 finally{fsDeveloperAccessButton.disabled=false;fsDeveloperSync();}
}
