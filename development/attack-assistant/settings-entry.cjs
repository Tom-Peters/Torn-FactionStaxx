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
function mountAttackSettingsEntry({document,settingsRoot,readContext,subscribe,createSession,mountForm,policy,openCombatSettings}={}){
 if(!document||!settingsRoot||[readContext,subscribe,createSession,mountForm,openCombatSettings].some(f=>typeof f!=='function'))throw TypeError('Missing settings entry services');
 let current=null,disposed=false;
 function clear(){const p=current;current=null;if(p){try{p.session?.dispose();}finally{try{p.form?.destroy();}finally{p.root.remove();}}}}
 const messages={IDLE:'Load your Attack Assistant preferences.',LOADING:'Loading preferences…',SAVING:'Saving preferences…',READY:'Preferences loaded.',SAVED:'Preferences saved.',UNCHANGED:'No changes.',CONFLICT:'Settings changed elsewhere. Review the latest values before saving again.',INVALID:'Check your settings.',ACCESS_REQUIRED:'Reconnect your account.',UNAVAILABLE:'Attack Assistant settings are unavailable.',FAILED:'Could not verify settings. Reload to try again.'};
 function context(){const c=readContext();return !disposed&&c?.available===true&&c.permitted===true&&c.consent===true&&Number.isSafeInteger(c.actorId)&&c.actorId>0&&typeof c.epoch==='string'&&c.epoch?c:null;}
 function sync(){
  const c=context();if(!c||c.settingsVisible!==true||c.category!=='combat'){clear();return;}
  if(current?.actorId===c.actorId&&current?.epoch===c.epoch){current.paint();return;}
  clear();
  const root=document.createElement('section');root.className='fs-aa-settings-entry';root.dataset.fsSettingsGroup='combat';
  const heading=document.createElement('h3');heading.textContent='Attack Assistant';
  const status=document.createElement('p');status.setAttribute('role','status');
  const load=document.createElement('button');load.type='button';load.textContent='Load / reload preferences';
  const host=document.createElement('div');root.append(heading,status,load,host);settingsRoot.append(root);
  const p={actorId:c.actorId,epoch:c.epoch,root,session:null,form:null};current=p;
  const valid=()=>{const t=context();return current===p&&t?.actorId===p.actorId&&t.epoch===p.epoch&&t.settingsVisible===true&&t.category==='combat';};
  p.paint=()=>{if(!valid()||!p.session||!p.form)return;const s=p.session.snapshot();status.textContent=messages[s.status]||messages.FAILED;load.disabled=s.busy||!s.permitted;p.form.render({...s,permitted:s.permitted&&!!s.record,message:''});};
  try{
   p.session=createSession({onChange:p.paint});
   p.form=mountForm({document,host,policy,onSave:edit=>{if(valid())return p.session.save(edit);}});
   load.addEventListener('click',()=>{if(valid()&&!load.disabled)void p.session.load();});
   p.paint();
  }catch{clear();}
 }
 const unsubscribe=subscribe(sync);if(typeof unsubscribe!=='function')throw Error('Settings cleanup required');sync();
 return {refresh:sync,open(){const c=context();if(!c)return false;openCombatSettings();return true;},dispose(){if(disposed)return;disposed=true;try{unsubscribe();}finally{clear();}}};
}
module.exports={createAttackSettingsSession,mountAttackSettingsEntry};
