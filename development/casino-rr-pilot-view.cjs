'use strict';
// Private RR historical pilot UI. No game-page interaction, polling, automatic
// import, raw history exposure or persistent UI state. The caller supplies the
// verified authority and shared workspace primitives; controller owns privacy.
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
module.exports={createRrPilotView};
