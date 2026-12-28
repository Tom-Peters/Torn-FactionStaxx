'use strict';
// Disconnected existing Settings combat-category adapter, no live registration.
function createAttackSettingsSession({policy,request,readScope,onChange=()=>{}}){
 if(!policy||typeof request!=='function'||typeof readScope!=='function')throw TypeError('Settings services required');
 let owner=null,record=null,state='IDLE',pending=null,closed=false;
 const capture=()=>{const s=readScope();return !closed&&s?.available===true&&s.permitted===true&&s.consent===true&&Number.isSafeInteger(s.actorId)&&s.actorId>0&&typeof s.epoch==='string'&&s.epoch&&typeof s.auth==='string'&&s.auth?{actorId:s.actorId,epoch:s.epoch,auth:s.auth}:null;};
 const same=(a,b)=>!!a&&!!b&&a.actorId===b.actorId&&a.epoch===b.epoch&&a.auth===b.auth;
 function reconcile(){const s=capture();if(!same(owner,s)){owner=s;record=null;pending=null;state=s?'IDLE':'UNAVAILABLE';}return s;}
 function snapshot(){const s=reconcile();return {permitted:!!s,actorId:s?.actorId??null,record,busy:!!pending,status:state};}
 const notify=()=>{try{onChange(snapshot());}catch{}};
 const live=(s,op)=>pending===op&&same(s,reconcile());
 async function run(action,edit){
  const s=reconcile();if(!s||pending||action==='save'&&!record)return snapshot();
  const base=record;
  if(action==='save'&&(edit?.actorId!==s.actorId||edit.expectedRevision!==base.revision)){state='CONFLICT';notify();return snapshot();}
  const op={};pending=op;state=action==='load'?'LOADING':'SAVING';notify();
  const get=async()=>policy.record(await request('attack-preferences','GET',s.auth,null),s.actorId);
  try{
   if(!live(s,op))return snapshot();
   const latest=await get();if(!live(s,op))return snapshot();
   if(action==='load'){record=latest;state='READY';return snapshot();}
   let plan;try{plan=policy.prepare(base,latest,edit.edits,s.actorId);}catch{record=latest;state='INVALID';return snapshot();}
   if(plan.status!=='READY'){record=latest;state=plan.status;return snapshot();}
   if(!live(s,op))return snapshot();
   // Backend derives account from session. Never transmit actorId in body.
   const {version,expectedRevision,patch}=plan.write;
   try{
    const raw=await request('attack-preferences','PUT',s.auth,{version,expectedRevision,patch});
    if(!live(s,op))return snapshot();
    const saved=policy.record(raw,s.actorId);
    if(saved.revision<=latest.revision||Object.entries(patch).some(([k,v])=>saved.values[k]!==v))throw Error('Unverified save');
    record=saved;state='SAVED';
   }catch(e){
    if(!live(s,op))return snapshot();
    if(e?.status!==409)throw e;
    const newer=await get();if(!live(s,op))return snapshot();
    record=newer;state='CONFLICT';
   }
  }catch(e){if(live(s,op)){record=null;state=e?.status===401||e?.status===403?'ACCESS_REQUIRED':e?.status===404||e?.status===503?'UNAVAILABLE':'FAILED';}}
  finally{if(pending===op){pending=null;notify();}}
  return snapshot();
 }
 return {snapshot,load:()=>run('load'),save:edit=>run('save',edit),dispose(){closed=true;owner=null;record=null;pending=null;state='UNAVAILABLE';}};
}
// Read-only diagnostic presentation. Accept only the current account/epoch
// and fixed status vocabulary; never display raw provider errors or secrets.
function attackDiagnosticRows(scope,diagnostics,sync){
 const matches=v=>scope?.permitted===true&&scope.consent===true&&Number.isSafeInteger(scope.actorId)&&scope.actorId>0&&typeof scope.epoch==='string'&&!!scope.epoch&&v?.actorId===scope.actorId&&v.epoch===scope.epoch;
 const labels={preferences:'Preferences',policy:'War policy',seeds:'Historical targets',contribution:'Contribution report'};
 const states={'ready':'Ready','loading':'Loading','not-loaded':'Not loaded','stale':'Refresh required','access-required':'Reconnect account','unavailable':'Provider unavailable','failed':'Refresh failed','not-applicable':'Not applicable'};
 const age=ms=>Number.isSafeInteger(ms)&&ms>=0?ms<60000?Math.floor(ms/1000)+'s old':Math.floor(ms/60000)+'m old':null;
 const rows=Object.entries(labels).map(([key,label])=>{
  const r=matches(diagnostics)?diagnostics.sources?.[key]:null;
  const state=Object.hasOwn(states,r?.status)?states[r.status]:'Unknown';
  const details=age(r?.ageMs);
  const retained=key==='preferences'&&r?.retained===true&&['failed','unavailable'].includes(r.status)&&details!==null;
  return {label,value:state+(retained?' - using last verified preferences':'')+(details?' ('+details+')':'')};
 });
 const receipt=matches(sync)?sync:null;
 const sharing=receipt?.shareReceipts===true?'Enabled':receipt?.shareReceipts===false?'Disabled':'Unknown';
 const count=receipt?.shareReceipts===true&&Number.isSafeInteger(receipt.pendingReceipts)&&receipt.pendingReceipts>=0&&receipt.pendingReceipts<=100?String(receipt.pendingReceipts):'Unknown';
 rows.push({label:'Receipt sharing',value:sharing},{label:'Pending receipts',value:count});
 const native=matches(diagnostics)?diagnostics.native:null;
 const combat={idle:'Idle verified',active:'Active fight verified',finished:'Finished fight verified'};
 rows.push({label:'Live combat state',value:Object.hasOwn(combat,native?.combat)?combat[native.combat]:'Unknown'},
  {label:'Current war advice',value:native?.warAdvice==='verified'?'Verified':'Unknown'},
  {label:'Current target evidence',value:native?.targetEvidence==='verified'?'Verified':'Unknown'});
 if(native?.combatPage) {
  const reasons={'not-focused':'Not focused','outside-attack-page':'Not on attack page','native-root-unavailable':'Native attack panel unavailable','ambiguous-controls':'Combat controls ambiguous','fight-or-finish-pending':'Fight or finish pending','current-page-preflight':'Current page: ready to start','native-terminal-confirmed':'Current page: fight finished','native-state-unconfirmed':'Native state unconfirmed'};
  if(Object.hasOwn(reasons,native.combatPage))rows.push({label:'Combat page observation',value:reasons[native.combatPage]});
 }
 return rows;
}
// Optional wiring for an admitted settings owner and existing receipt services.
function createAttackDiagnosticReaders({owner,readScope,consent,journal}={}){
 if(typeof readScope!=='function')throw TypeError('Diagnostic scope required');
 function capture(){
  const s=readScope();
  return s?.available===true&&s.permitted===true&&s.consent===true&&Number.isSafeInteger(s.actorId)&&s.actorId>0&&typeof s.epoch==='string'&&s.epoch&&typeof s.auth==='string'&&s.auth?{actorId:s.actorId,epoch:s.epoch,auth:s.auth,deviceScope:s.deviceScope}:null;
 }
 const same=(a,b)=>!!a&&!!b&&['actorId','epoch','auth','deviceScope'].every(k=>a[k]===b[k]);
 function readDiagnostics(){
  try{const s=capture();if(!s)return null;const d=owner?.diagnosticSnapshot?.();return d?.actorId===s.actorId&&d.epoch===s.epoch&&same(s,capture())?d:null;}catch{return null;}
 }
 function readSyncStatus(){
  try{
   const s=capture();if(!s||typeof s.deviceScope!=='string'||!/^[A-Za-z0-9_-]{1,128}$/.test(s.deviceScope))return null;
   const c={...consent?.snapshot?.()};if(c?.permitted!==true||typeof c.shareReceipts!=='boolean'||!same(s,capture()))return null;
   const enabled=c.shareReceipts===true;
   if(enabled&&(!Number.isSafeInteger(c.sharingRevision)||c.sharingRevision<=0||!Number.isSafeInteger(c.sharingEnabledAt)||c.sharingEnabledAt<=0))return null;
   const count=enabled?journal?.count?.(s.actorId,s.deviceScope):null;
   const latest=consent?.snapshot?.();
   if(!same(s,capture())||latest?.permitted!==true||['shareReceipts','sharingRevision','sharingEnabledAt'].some(k=>latest[k]!==c[k]))return null;
   return {actorId:s.actorId,epoch:s.epoch,shareReceipts:enabled,pendingReceipts:enabled&&Number.isSafeInteger(count)&&count>=0&&count<=100?count:null};
  }catch{return null;}
 }
 return Object.freeze({readDiagnostics,readSyncStatus});
}
function mountAttackSettingsEntry({document,settingsRoot,readContext,subscribe,createSession,mountForm,policy,openCombatSettings,diagnosticServices,readDiagnostics,readSyncStatus,automatic=false}={}){
 if(!document||!settingsRoot||[readContext,subscribe,createSession,mountForm,openCombatSettings].some(f=>typeof f!=='function'))throw TypeError('Missing settings entry services');
 const readers=diagnosticServices?createAttackDiagnosticReaders(diagnosticServices):null;
 readDiagnostics=readDiagnostics??readers?.readDiagnostics??(()=>null);
 readSyncStatus=readSyncStatus??readers?.readSyncStatus??(()=>null);
 if([readDiagnostics,readSyncStatus].some(f=>typeof f!=='function'))throw TypeError('Invalid diagnostic readers');
 let current=null,disposed=false;
 function clear(){const p=current;current=null;if(p){try{p.session?.dispose();}finally{try{p.form?.destroy();}finally{p.root.remove();}}}}
 const messages={IDLE:'Load your Attack Assistant preferences.',LOADING:'Loading preferences…',SAVING:'Saving preferences…',READY:'Preferences loaded.',SAVED:'Preferences saved.',UNCHANGED:'No changes.',CONFLICT:'Settings changed elsewhere. Review the latest values before saving again.',INVALID:'Check your settings.',ACCESS_REQUIRED:'Reconnect your account.',UNAVAILABLE:'Attack Assistant settings are unavailable.',FAILED:'Could not verify settings. Reload to try again.'};
 function context(){const c=readContext();return !disposed&&c?.available===true&&c.permitted===true&&c.consent===true&&Number.isSafeInteger(c.actorId)&&c.actorId>0&&typeof c.epoch==='string'&&c.epoch?c:null;}
 function sync(){
  const c=context();if(!c||c.settingsVisible!==true||c.category!=='combat'){clear();return;}
  if(current?.actorId===c.actorId&&current?.epoch===c.epoch){current.paint();return;}
  clear();
  const root=document.createElement('section');root.className='fs-aa-settings-entry';root.dataset.fsSettingsGroup='combat';
  const heading=document.createElement('h3');heading.textContent='Attack Assistant preferences';
  const status=document.createElement('p');status.setAttribute('role','status');
  const load=document.createElement('button');load.type='button';load.setAttribute('data-fs-ui','button');load.textContent=automatic?'Retry preferences':'Load / reload preferences';
  const diagnostics=document.createElement('details');diagnostics.className='fs-aa-diagnostics';diagnostics.setAttribute('data-fs-ui','disclosure');
  const summary=document.createElement('summary');summary.textContent='Connection and data status';
  const list=document.createElement('dl');diagnostics.append(summary,list);
  // A current combat-page observation adds a row and can disappear on the next refresh.
  const diagnosticNodes=[];
  function paintDiagnostics(rows){
   while(diagnosticNodes.length>rows.length){const {dt,dd}=diagnosticNodes.pop();dt.remove();dd.remove();}
   rows.forEach(({label,value},i)=>{
    if(!diagnosticNodes[i]){
     const dt=document.createElement('dt'),dd=document.createElement('dd');
     list.append(dt,dd);diagnosticNodes.push({dt,dd});
    }
    const {dt,dd}=diagnosticNodes[i];
    if(dt.textContent!==label)dt.textContent=label;
    if(dd.textContent!==value)dd.textContent=value;
   });
  }
  const host=document.createElement('div');root.append(heading,status,load,diagnostics,host);settingsRoot.append(root);
  const p={actorId:c.actorId,epoch:c.epoch,root,session:null,form:null};current=p;
  const valid=()=>{const t=context();return current===p&&t?.actorId===p.actorId&&t.epoch===p.epoch&&t.settingsVisible===true&&t.category==='combat';};
  p.paint=()=>{if(!valid()||!p.session||!p.form)return;const s=p.session.snapshot();status.textContent=automatic&&['IDLE','READY','SAVED','UNCHANGED'].includes(s.status)?(s.status==='READY'?'Your saved preferences':s.status==='IDLE'?'Checking saved preferences…':messages[s.status]):messages[s.status]||messages.FAILED;load.disabled=s.busy||!s.permitted;load.hidden=automatic&&!['FAILED','ACCESS_REQUIRED','UNAVAILABLE'].includes(s.status);p.form.render({...s,permitted:s.permitted&&!!s.record,message:''});
   let d=null,r=null;try{d=readDiagnostics();}catch{}try{r=readSyncStatus();}catch{}
   if(!valid())return;
   paintDiagnostics(attackDiagnosticRows(c,d,r));
  };
  try{
   p.session=createSession({onChange:p.paint});
   p.form=mountForm({document,host,policy,showDefaults:automatic,onSave:edit=>{if(valid())return p.session.save(edit);}});
   load.addEventListener('click',event=>{if(event.isTrusted===true&&valid()&&!load.disabled)void p.session.load();});
   p.paint();if(automatic&&valid())void p.session.load();
  }catch{clear();}
 }
 const unsubscribe=subscribe(sync);if(typeof unsubscribe!=='function')throw Error('Settings cleanup required');sync();
 return {refresh:sync,open(){const c=context();if(!c)return false;openCombatSettings();return true;},dispose(){if(disposed)return;disposed=true;try{unsubscribe();}finally{clear();}}};
}
module.exports={createAttackSettingsSession,mountAttackSettingsEntry,attackDiagnosticRows,createAttackDiagnosticReaders};
