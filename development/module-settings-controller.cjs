'use strict';
// Development-only settings controller. No live UI, storage or runtime module activation.
const {readPreferenceRecord}=require('./account-preference-sync.cjs');
const {buildModuleSettingsView,changeModuleSetting}=require('./module-settings-view-model.cjs');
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
module.exports={createModuleSettingsController};
