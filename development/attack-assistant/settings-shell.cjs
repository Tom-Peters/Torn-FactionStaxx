'use strict';
// Settings composition. Advertisement is only a visibility hint. A fresh
// transport admission independently gates all preference reads and writes.
const {createAttackPreferencePolicy}=require('./preferences.cjs');
const {createAttackSettingsSession,mountAttackSettingsEntry}=require('./settings-entry.cjs');
const {mountAttackSettings}=require('./settings-renderer.cjs');
function createAttackSettingsPreview({document,host,make,policy=createAttackPreferencePolicy()}){
 const root=make('section',null,host,'fs-aa-default-preview');make('h3','Attack Assistant preferences',root);
 const form=mountAttackSettings({document,host:root,policy,showDefaults:true,onSave:()=>{}});
 form.render({permitted:false,message:'Default values shown. Verify access to view and edit your saved preferences.'});
 return {destroy(){form.destroy();root.remove();}};
}
function createAttackSettingsShell({document,host,make,makeSwitch,readAdvertised,readAdmitted,account,request,openCombatSettings,verifyAccess=()=>Promise.resolve(false),onVerifiedRecord=()=>{},clock=Date.now,readDiagnostics=()=>null,automatic=false}={}){
 if(!document||!host||[make,makeSwitch,readAdvertised,readAdmitted,request,openCombatSettings,verifyAccess,readDiagnostics,onVerifiedRecord,clock,account?.open,account?.close,account?.snapshot,account?.choose].some(f=>typeof f!=='function'))throw TypeError('Attack Settings dependencies required');
 let view=null,closed=false;
 const policy=createAttackPreferencePolicy({memberDefaults:automatic});
 const valid=s=>s&&Number.isSafeInteger(s.actorId)&&s.actorId>0&&typeof s.auth==='string'&&/^[a-f0-9]{64}$/.test(s.auth)&&Number.isSafeInteger(s.connectionEpoch)&&s.connectionEpoch>=0;
 const same=(a,b)=>valid(a)&&valid(b)&&a.actorId===b.actorId&&a.auth===b.auth&&a.connectionEpoch===b.connectionEpoch;
 function advertised(){try{const s=readAdvertised();return !closed&&valid(s)?s:null;}catch{return null;}}
 function drop(){
  const p=view;view=null;if(!p)return;
  try{account.close(p.ticket);}finally{try{p.entry?.dispose();p.preview?.destroy();}finally{p.root.remove();}}
 }
 function scope(p){
  try{
   const a=advertised(),s=readAdmitted();
   if(view!==p||!same(a,p.owner)||!same(s,a)||s.featureConsent!==true||s.attackDeveloperOptIn!==true||!Number.isSafeInteger(s.consentEpoch)||s.consentEpoch<0||!Number.isSafeInteger(s.admissionEpoch)||s.admissionEpoch<0)return null;
   return {actorId:a.actorId,auth:a.auth,epoch:JSON.stringify([a.connectionEpoch,s.consentEpoch,s.admissionEpoch]),available:true,permitted:true,consent:true,settingsVisible:true,category:'combat'};
  }catch{return null;}
 }
 function paint(p){
  if(view!==p)return;
  const s=account.snapshot();
  if(!same(advertised(),p.owner)||!s.available||s.actorId!==p.owner.actorId){drop();return;}
  p.feature.checked=s.featureConsent===true;p.developer.checked=s.attackDeveloperOptIn===true;
  const admitted=scope(p);
  p.verify.hidden=!!admitted;p.verify.disabled=p.verifying||!p.feature.checked||!p.developer.checked;
  p.status.textContent=admitted?(automatic?'Attack Assistant access verified.':'Verified Attack Assistant access. Load preferences to make changes.'):p.feature.checked&&p.developer.checked?(p.verifyFailed?'Attack Assistant access could not be verified. Try again.':p.verifying?'Verifying access...':'Verify access to load preferences.'):'Both optional choices are needed to enable the assistant.';
  p.entry?.refresh();
  if(automatic&&!admitted&&p.feature.checked&&p.developer.checked&&!p.verifying&&!p.verifyFailed&&!p.autoAttempted){
   p.autoAttempted=true;void Promise.resolve().then(()=>verify(p));
  }
  if(automatic&&p.formHost){if(admitted){p.preview?.destroy();p.preview=null;}else if(!p.preview){p.preview=createAttackSettingsPreview({document,host:p.formHost,make,policy});}}
 }
 async function verify(p){
  if(view!==p||p.verifying||p.verify.hidden||p.verify.disabled||!same(advertised(),p.owner))return;
  p.verifying=true;p.verifyFailed=false;paint(p);
  try{p.verifyFailed=await verifyAccess()!==true;}catch{p.verifyFailed=true;}
  finally{p.verifying=false;if(view===p)paint(p);}
 }
 function refresh(){
  const a=advertised();if(!a){drop();return;}
  if(view&&same(a,view.owner)){paint(view);return;}
  drop();
  const ticket=account.open();if(!ticket)return;
  const s=account.snapshot();if(!same(a,advertised())||!s.available||s.actorId!==a.actorId){account.close(ticket);return;}
  const root=make('section',null,host,'fs-settings-section');const p={root,owner:a,ticket,entry:null};view=p;
  try{
   make('h3','Attack Assistant access',root);
   const controls=make('div',null,root,'fs-ds-switch-group');
   p.feature=makeSwitch(controls,{label:'Allow Attack Assistant data access',hint:automatic?'Optional. Enables manual recommendations on first consent. Both switches are remembered for this account on this device.':'Optional, retained across navigation in this verified browser session only.',checked:s.featureConsent===true});
   p.developer=makeSwitch(controls,{label:'Use Attack Assistant',hint:'Enable manual recommendations for this account. Membership and permissions are verified.',checked:s.attackDeveloperOptIn===true});
   p.status=make('p','',root,'sx-caption');p.status.setAttribute('role','status');
   p.verify=make('button','Verify access',root,'sx-primary');p.verify.type='button';p.verifying=false;p.verifyFailed=false;
   p.verify.addEventListener('click',event=>{if(event.isTrusted===true)void verify(p);});
   const edit=(key,control)=>event=>{
    if(event.isTrusted!==true||view!==p||!same(advertised(),p.owner)){if(view===p)paint(p);return;}
    p.verifyFailed=false;p.autoAttempted=false;const applied=account.choose(p.ticket,key,control.checked===true);
    if(view!==p){refresh();return;}
    if(applied){account.close(p.ticket);p.ticket=account.open();if(!p.ticket){drop();return;}}
    paint(p);
   };
   p.feature.addEventListener('change',edit('featureConsent',p.feature));
   p.developer.addEventListener('change',edit('attackDeveloperOptIn',p.developer));
   const formHost=make('div',null,root);p.formHost=formHost;
   p.entry=mountAttackSettingsEntry({document,settingsRoot:formHost,readContext:()=>scope(p),subscribe:()=>()=>{},policy,
    createSession:({onChange})=>createAttackSettingsSession({policy,onChange,readScope:()=>scope(p),request:(route,method,auth,body)=>{
     const current=scope(p);if(!current||auth!==current.auth||route!=='attack-preferences'||!['GET','PUT'].includes(method))throw Error('Unverified Attack Assistant settings');
     const at=clock(),guard=()=>{const next=scope(p);return !!next&&next.actorId===current.actorId&&next.auth===current.auth&&next.epoch===current.epoch;};
     return Promise.resolve(request(route,method,auth,body,guard)).then(raw=>{
      if(guard())try{
       const record=policy.record(raw,current.actorId);
       if(method==='GET'||body&&record.revision>body.expectedRevision&&Object.entries(body.patch||{}).every(([k,v])=>record.values[k]===v))onVerifiedRecord(record,at,current);
      }catch{}
      return raw;
     });
    }}),mountForm:mountAttackSettings,openCombatSettings,readDiagnostics,automatic});
   paint(p);
  }catch{drop();}
 }
 return Object.freeze({refresh,drop,dispose(){closed=true;drop();}});
}
module.exports={createAttackSettingsShell,createAttackSettingsPreview};
