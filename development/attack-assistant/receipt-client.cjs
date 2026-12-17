'use strict';
// Explicit adapters for shared v3 transport; no automatic registration.
function suiteDefaultDecision({acceptedPolicy,activityConsent,localChoice,serverRecord}={}){
 // Current version must be explicitly accepted through the shared onboarding flow.
 // This decision does not imply consent for new categories outside that notice.
 if(acceptedPolicy!=='staxx-shared-data-v1'||activityConsent!==true)return 'blocked';
 if(localChoice!==null)return 'preserve-local';
 if(!serverRecord||typeof serverRecord.enabled!=='boolean'||!Number.isSafeInteger(serverRecord.revision)||serverRecord.revision<0)return 'blocked';
 if(serverRecord.enabled===true&&serverRecord.revision>0&&Number.isSafeInteger(serverRecord.enabledAt)&&serverRecord.enabledAt>0)return 'adopt';
 if(serverRecord.enabled===false&&serverRecord.revision===0&&serverRecord.enabledAt===null)return 'initialize';
 // A disabled record at any positive revision is an opt-out/tombstone.
 return 'preserve-server';
}
function createReceiptConsentClient({readScope,readChoice,writeChoice,eraseJournal,request,readWithdrawalScope=readScope,requestWithdrawal=request,onChange=()=>{}}={}){
 if([readScope,readChoice,writeChoice,eraseJournal,request,readWithdrawalScope,requestWithdrawal].some(f=>typeof f!=='function'))throw TypeError('Receipt consent services required');
 let owner=null,record=null,observedAt=null,pending=null,blocked=false,status='IDLE',disposed=false,withdrawOp=null;
 const id=v=>Number.isSafeInteger(v)&&v>0;
 function capture(){
  const s=readScope();
  if(disposed||s?.available!==true||s.permitted!==true||s.consent!==true||!id(s.actorId)||typeof s.deviceScope!=='string'||!/^[A-Za-z0-9_-]{1,128}$/.test(s.deviceScope)||typeof s.epoch!=='string'||!s.epoch||typeof s.auth!=='string'||!s.auth||!id(s.now)||!id(s.maxConsentAgeMs))return null;
  return {...s};
 }
 function privacy(){
  if(readWithdrawalScope===readScope)return capture();
  const s=readWithdrawalScope();
  return !disposed&&s?.withdrawalPermitted===true&&s.foreground===true&&id(s.actorId)&&typeof s.deviceScope==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(s.deviceScope)&&typeof s.epoch==='string'&&!!s.epoch&&typeof s.auth==='string'&&!!s.auth&&id(s.now)?{...s}:null;
 }
 const same=(a,b)=>!!a&&!!b&&a.actorId===b.actorId&&a.deviceScope===b.deviceScope&&a.epoch===b.epoch&&a.auth===b.auth;
 function reconcile(){
  const s=capture();
  if((s||owner)&&!same(s,owner)){owner=s;record=null;observedAt=null;pending=null;blocked=false;status=s?'IDLE':'UNAVAILABLE';}
  // Privacy authority is independent of pilot authority. Retire only when its own owner changes.
  if(withdrawOp&&!same(withdrawOp.owner,privacy())){withdrawOp=null;record=null;observedAt=null;status=s?'IDLE':'UNAVAILABLE';}
  return s;
 }
 function decode(r,s){
  if(!r||!Number.isSafeInteger(r.revision)||r.revision<0||typeof r.enabled!=='boolean'||(r.enabled?!(r.revision>0&&id(r.enabledAt)&&r.enabledAt<=s.now):r.enabledAt!==null))throw Error('Invalid server consent');
  return {revision:r.revision,enabled:r.enabled,enabledAt:r.enabledAt};
 }
 function choice(s){try{return s?readChoice(s.actorId,s.deviceScope):null;}catch{return null;}}
 function snapshot(){
  const s=reconcile(),c=choice(s??privacy()),fresh=!!s&&!!record&&id(observedAt)&&observedAt<=s.now&&s.now-observedAt<=s.maxConsentAgeMs;
  const enabled=!!s&&!blocked&&!pending&&!withdrawOp&&fresh&&s.activityConsent===true&&record.enabled===true&&c?.enabled===true&&c.revision===record.revision&&c.enabledAt===record.enabledAt;
  return {permitted:!!s,record:fresh?{...record}:null,shareReceipts:enabled,sharingEnabledAt:enabled?record.enabledAt:null,sharingRevision:enabled?record.revision:null,busy:!!pending||!!withdrawOp,status:record&&!fresh?'STALE':status,withdrawalPending:blocked||c?.withdrawalPending===true};
 }
 const notify=()=>{try{onChange(snapshot());}catch{}};
 const live=(s,op)=>pending===op&&same(s,reconcile());
 function localOff(s,withdrawalPending=true){
  blocked=true;
  let stored=false,erased=false;
  try{stored=writeChoice(s.actorId,s.deviceScope,{enabled:false,withdrawalPending})===true;}catch{}
  try{erased=eraseJournal(s.actorId,s.deviceScope)===true;}catch{}
  return stored&&erased;
 }
 async function run(kind,edit){
  const s=reconcile();if(!s)return snapshot();
  if(pending||withdrawOp)return snapshot();
  if(kind==='default'&&(s.suiteSharingPolicy!=='staxx-shared-data-v1'||s.activityConsent!==true||choice(s)!==null||blocked))return snapshot();
  if(kind==='enable'&&(edit?.confirmed!==true||s.activityConsent!==true||choice(s)?.withdrawalPending===true||!record||edit.expectedRevision!==record.revision)){status='CONFIRM_REQUIRED';notify();return snapshot();}
  const base=record,op={};pending=op;status=kind==='load'?'LOADING':'SAVING';notify();
  async function get(){const at=capture()?.now;const raw=await request('attack-receipt-consent','GET',s.auth,null,()=>live(s,op));if(!live(s,op))return null;return {record:decode(raw,capture()),at};}
  try{
   const latest=await get();if(!latest||!live(s,op))return snapshot();
   record=latest.record;observedAt=latest.at;
   if(kind==='load'){status='READY';return snapshot();}
   if(kind==='default'){
    const current=capture(),decision=suiteDefaultDecision({acceptedPolicy:current?.suiteSharingPolicy,activityConsent:current?.activityConsent,localChoice:choice(current),serverRecord:record});
    if(decision==='adopt'){
     if(eraseJournal(s.actorId,s.deviceScope)===true&&writeChoice(s.actorId,s.deviceScope,{enabled:true,revision:record.revision,enabledAt:record.enabledAt,withdrawalPending:false})===true){blocked=false;status='READY';}else{localOff(s);status='LOCAL_CLEANUP_REQUIRED';}return snapshot();
    }
    if(decision!=='initialize'){status='READY';return snapshot();}
   }
   if(kind==='enable'&&(base?.revision!==record.revision||capture()?.activityConsent!==true)){status='CONFLICT';return snapshot();}
   if(!live(s,op))return snapshot();
   const at=capture()?.now;
   try{
    const desired=true;
    const raw=await request('attack-receipt-consent','PUT',s.auth,{enabled:desired,expectedRevision:record.revision},()=>live(s,op)&&capture()?.activityConsent===true&&(kind!=='default'||capture()?.suiteSharingPolicy==='staxx-shared-data-v1'));
    if(!live(s,op))return snapshot();
    const next=decode(raw,capture());
    if(next.enabled!==desired||next.revision<record.revision||!desired&&next.revision<=record.revision||desired&&(!record.enabled&&next.revision<=record.revision))throw Error('Unconfirmed consent change');
    record=next;observedAt=at;
    if(desired){
     if(capture()?.activityConsent!==true||kind==='default'&&capture()?.suiteSharingPolicy!=='staxx-shared-data-v1'||!eraseJournal(s.actorId,s.deviceScope)||writeChoice(s.actorId,s.deviceScope,{enabled:true,revision:next.revision,enabledAt:next.enabledAt,withdrawalPending:false})!==true){localOff(s);status='WITHDRAWAL_PENDING';return snapshot();}
     blocked=false;status='SAVED';
    }
   }catch(e){
    if(!live(s,op))return snapshot();
    if(e?.status!==409)throw e;
    const newer=await get();if(!newer||!live(s,op))return snapshot();
    record=newer.record;observedAt=newer.at;status='CONFLICT';
   }
  }catch(e){if(live(s,op)){record=null;observedAt=null;status=[401,403].includes(e?.status)?'ACCESS_REQUIRED':[404,503].includes(e?.status)?'UNAVAILABLE':'FAILED';}}
  finally{if(pending===op){pending=null;notify();}}
  return snapshot();
 }
 async function withdraw(){
  reconcile();
  const s=privacy();if(!s||withdrawOp)return snapshot();
  const op={owner:s};withdrawOp=op;pending=null;record=null;observedAt=null;
  localOff(s);status='WITHDRAWAL_PENDING';notify();
  const stillCurrent=()=>withdrawOp===op&&same(s,privacy());
  try{
   const result=await requestWithdrawal('attack-receipt-withdrawal','PUT',s.auth,{enabled:false},stillCurrent);
   if(!stillCurrent())return snapshot();
   if(result?.withdrawn!==true)throw Error('Unconfirmed withdrawal');
   if(localOff(s,false)){blocked=false;status='WITHDRAWN';}
   else {localOff(s);status='LOCAL_CLEANUP_REQUIRED';}
  }catch{if(stillCurrent())status='WITHDRAWAL_PENDING';}
  finally{if(withdrawOp===op){withdrawOp=null;notify();}}
  return snapshot();
 }
 return {snapshot,load:()=>run('load'),initializeDefault:()=>run('default'),enable:edit=>run('enable',edit),withdraw,dispose(){disposed=true;record=null;pending=null;withdrawOp=null;}};
}
function createReceiptOffer({readScope,consent,request}={}){
 if(typeof readScope!=='function'||typeof consent?.snapshot!=='function'||typeof request!=='function')throw TypeError('Receipt offer services required');
 const id=v=>Number.isSafeInteger(v)&&v>0;
 const token=v=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(v);
 const modes=['war','chain','mug','overseas','retaliation','manual','chain-save'];
 function capture(){
  const s=readScope(),c=consent.snapshot();
  if(s?.available!==true||s.permitted!==true||s.consent!==true||s.activityConsent!==true||s.foreground!==true||s.providerAvailable!==true||c.shareReceipts!==true||!id(s.actorId)||!token(s.deviceScope)||typeof s.epoch!=='string'||!s.epoch||typeof s.auth!=='string'||!s.auth||!id(s.now)||!id(c.sharingRevision)||!id(c.sharingEnabledAt)||c.sharingEnabledAt>s.now)return null;
  return {...s,sharingRevision:c.sharingRevision,sharingEnabledAt:c.sharingEnabledAt};
 }
 const same=(a,b)=>!!a&&!!b&&['actorId','deviceScope','epoch','auth','sharingRevision','sharingEnabledAt'].every(k=>a[k]===b[k]);
 return async ({receipt,epoch,priority}={})=>{
  const s=capture();
  if(!s||epoch!==s.epoch||priority!=='normal'||receipt?.actorId!==s.actorId||receipt.consentRevision!==s.sharingRevision||!token(receipt.intentId)||!id(receipt.attackId)||!id(receipt.targetId)||receipt.targetId===s.actorId||!modes.includes(receipt.mode)||!(receipt.warId===null||id(receipt.warId))||['war','chain-save'].includes(receipt.mode)&&!id(receipt.warId)||!['win','loss','draw','interrupted'].includes(receipt.outcome)||!id(receipt.startedAt)||receipt.startedAt<s.sharingEnabledAt||!id(receipt.endedAt)||receipt.endedAt<receipt.startedAt||receipt.endedAt>s.now||receipt.endedAt-receipt.startedAt>3600000||s.now-receipt.endedAt>=86400000)return null;
  const fields=['intentId','attackId','actorId','targetId','mode','warId','startedAt','endedAt','outcome','consentRevision'];
  if(fields.some(k=>!Object.hasOwn(receipt,k)))return null;
  const body=Object.fromEntries(fields.map(k=>[k,receipt[k]]));
  const r=await request('attack-receipts','POST',s.auth,body,()=>same(s,capture()));
  if(!same(s,capture())||r?.status!=='durably-recorded'||r.actorId!==body.actorId||r.attackId!==body.attackId||r.intentId!==body.intentId||r.intentVerified!==false||!['awaiting-archive','combat-confirmed','combat-mismatch'].includes(r.combatState))return null;
  // Delivery acknowledgment only. Never turn client intent into confirmed credit.
  return {status:r.status,actorId:r.actorId,attackId:r.attackId,intentId:r.intentId};
 };
}
module.exports={suiteDefaultDecision,createReceiptConsentClient,createReceiptOffer};
