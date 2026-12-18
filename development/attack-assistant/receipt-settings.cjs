'use strict';
// Explicit Settings-only consent controls. No receipt producer or delivery owner.
const {createReceiptConsentClient}=require('./receipt-client.cjs');
const {createIntentJournal}=require('./intent-journal.cjs');
function createReceiptSettingsShell({host,make,readScope,readWithdrawalScope,request,storage}={}){
 if(!host||!storage||[make,readScope,readWithdrawalScope,request].some(f=>typeof f!=='function'))throw TypeError('Receipt settings dependencies required');
 let view=null,closed=false;
 const safeRead=fn=>{try{return !closed?fn():null;}catch{return null;}};
 const privacy=()=>safeRead(readWithdrawalScope);
 const normal=()=>safeRead(readScope);
 const same=(a,b)=>!!a&&!!b&&['actorId','auth','epoch','deviceScope'].every(k=>a[k]===b[k]);
 const valid=s=>s?.withdrawalPermitted===true&&s.foreground===true&&Number.isSafeInteger(s.actorId)&&s.actorId>0&&typeof s.auth==='string'&&/^[a-f0-9]{64}$/.test(s.auth)&&typeof s.epoch==='string'&&!!s.epoch&&typeof s.deviceScope==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(s.deviceScope);
 const choiceKey=(a,d)=>'fs-aa-receipt-choice-v1:'+a+':'+d;
 const readChoice=(a,d)=>{const raw=storage.getItem(choiceKey(a,d));if(raw===null)return null;const c=JSON.parse(raw);if(typeof c?.enabled!=='boolean'||typeof c.withdrawalPending!=='boolean')throw Error('Invalid choice');return c;};
 const writeChoice=(a,d,c)=>{const key=choiceKey(a,d),raw=JSON.stringify(c);storage.setItem(key,raw);return storage.getItem(key)===raw;};
 function drop(){const p=view;view=null;if(p){p.client?.dispose();p.root.remove();}}
 function current(p){const s=privacy();return view===p&&valid(s)&&same(s,p.owner)?s:null;}
 function admitted(p){
  const a=current(p),s=normal();
  return a&&s?.available===true&&s.permitted===true&&s.consent===true&&s.foreground===true&&s.actorId===a.actorId&&s.auth===a.auth&&s.deviceScope===a.deviceScope?s:null;
 }
 function paint(p){
  if(!current(p)){if(view===p)drop();return;}
  const s=p.client.snapshot(),a=admitted(p);
  p.load.hidden=!a;p.enable.hidden=!a;
  p.load.disabled=s.busy||!a;
  p.enable.disabled=s.busy||!a||a.activityConsent!==true||!s.record||s.withdrawalPending||s.shareReceipts;
  // A normal load or enable must not prevent a privacy withdrawal.
  p.withdraw.disabled=p.withdrawing;
  const states={LOADING:'Loading consent...',SAVING:'Saving consent...',CONFLICT:'Consent changed. Reload before enabling.',ACCESS_REQUIRED:'Reconnect to verify access.',UNAVAILABLE:'Consent service unavailable.',FAILED:'Could not load or save consent.',WITHDRAWN:'Sharing withdrawn and stored receipts erased.',WITHDRAWAL_PENDING:'Withdrawal not yet confirmed. Retry to finish.',LOCAL_CLEANUP_REQUIRED:'Server or local cleanup requires attention. Retry withdrawal.',STALE:'Consent is stale. Reload before enabling.',CONFIRM_REQUIRED:'Load current consent before enabling.'};
  p.status.textContent=p.withdrawing?'Withdrawing sharing...':s.withdrawalPending?(states[s.status]||states.WITHDRAWAL_PENDING):s.status==='WITHDRAWN'?states.WITHDRAWN:s.shareReceipts?'Consent enabled. Receipt collection is not active.':states[s.status]||(s.record?'Receipt sharing is not enabled in this session.':a?'Load current consent to change sharing.':'You can withdraw sharing without pilot access.');
 }
 function refresh(){
  const s=privacy();if(!valid(s)){drop();return;}
  if(view&&same(s,view.owner)){paint(view);return;}
  drop();const root=make('section',null,host,'fs-settings-section');root.dataset.fsSettingsGroup='combat';
  const p={root,owner:{...s},client:null,withdrawing:false};view=p;
  try{
   make('h3','Attack Assistant receipt privacy',root);
   make('p','Optional sharing of verified attack receipts with CoreStaxx. Withdrawal disables sharing and deletes stored receipts. No attack receipts are collected by this release.',root,'sx-caption');
   p.status=make('p','',root,'sx-caption');p.status.setAttribute('role','status');
   const actions=make('div',null,root,'sx-tabs fs-aa-receipt-actions');
   const makeButton=(label,call)=>{const b=make('button',label,actions);b.type='button';b.setAttribute('data-fs-ui','button');b.addEventListener('click',async event=>{if(event.isTrusted!==true||b.disabled||b.hidden||!current(p))return;try{await call();}finally{if(view===p)paint(p);}});return b;};
   const journal=createIntentJournal({storage,readScope:()=>admitted(p)});
   p.client=createReceiptConsentClient({readScope:()=>admitted(p),readWithdrawalScope:()=>current(p),readChoice,writeChoice,eraseJournal:journal.erase,request,requestWithdrawal:request,onChange:()=>{if(view===p)paint(p);}});
   p.load=makeButton('Load receipt consent',()=>p.client.load());
   p.enable=makeButton('Enable receipt sharing',()=>{const a=admitted(p),c=p.client.snapshot();if(a?.activityConsent!==true||!c.record||c.busy||c.withdrawalPending)return;return p.client.enable({confirmed:true,expectedRevision:c.record.revision});});
   p.withdraw=makeButton('Withdraw and erase receipts',async()=>{if(p.withdrawing)return;p.withdrawing=true;paint(p);try{await p.client.withdraw();}finally{p.withdrawing=false;}});p.withdraw.setAttribute('data-fs-tone','danger');
   paint(p);
  }catch{drop();}
 }
 return Object.freeze({refresh,drop,dispose(){closed=true;drop();}});
}
module.exports={createReceiptSettingsShell};
