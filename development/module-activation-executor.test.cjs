'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {createActivationExecutor}=require('./module-activation-executor.cjs');
const adapter=(id,required,events)=>({id,required,initialize(){events.push('init '+id);},activate(s){events.push('start '+id);s.own(()=>events.push('stop '+id));}});
test('executor starts prerequisites first and retains shared services across context changes',async()=>{
 const events=[],e=createActivationExecutor([adapter('gym',['data'],events),adapter('dashboard',['data'],events),adapter('data',[],events)]);
 assert.equal((await e.reconcile(['gym','data','dashboard'],()=>true)).status,'APPLIED');
 assert.deepEqual(events,['init data','start data','init gym','start gym','init dashboard','start dashboard']);
 assert.equal((await e.reconcile(['data','dashboard'],()=>true)).status,'APPLIED');assert.equal(events.at(-1),'stop gym');
 assert.equal((await e.reconcile([],()=>true)).status,'APPLIED');assert.deepEqual(events.slice(-2),['stop dashboard','stop data']);
});
test('invalid desired dependency and stale authorization cannot start adapters',async()=>{
 const events=[],e=createActivationExecutor([adapter('gym',['data'],events),adapter('data',[],events)]);
 await assert.rejects(()=>e.reconcile(['gym'],()=>true),/Missing desired dependency/);
 assert.equal((await e.reconcile(['data','gym'],()=>false)).status,'STALE');assert.deepEqual(events,[]);
});
test('invalidation cancels pending activation and rolls back newly introduced prerequisites',async()=>{
 let finish;const events=[];
 const e=createActivationExecutor([adapter('data',[],events),{id:'gym',required:['data'],initialize(){},activate(s){s.own(()=>events.push('stop gym'));return new Promise(resolve=>{finish=resolve;});}}]);
 const pending=e.reconcile(['data','gym'],()=>true);
 while(!finish)await Promise.resolve();
 assert.equal(e.invalidate(),true);await assert.rejects(()=>e.reconcile([],()=>true),/already running/);
 finish();const result=await pending;assert.equal(result.status,'STALE');assert.deepEqual(events,['init data','start data','stop gym','stop data']);
 assert.ok(e.snapshot().every(s=>s.state==='disposed'));
});
test('failed teardown blocks subsequent activation rather than skipping cleanup',async()=>{
 let fail=true;const events=[];
 const e=createActivationExecutor([{id:'old',required:[],initialize(){},activate(s){s.own(()=>{if(fail)throw Error('private');events.push('stop old');});}},adapter('new',[],events)]);
 await e.reconcile(['old'],()=>true);
 assert.equal((await e.reconcile(['new'],()=>true)).status,'CLEANUP_FAILED');assert.deepEqual(events,[]);
 fail=false;assert.equal((await e.reconcile(['new'],()=>true)).status,'APPLIED');assert.deepEqual(events,['stop old','init new','start new']);
});

test('same desired set retries failed activation cleanup before reinitialising and retains active dependencies',async()=>{
 const events=[];let failCleanup=true,attempts=0;
 const e=createActivationExecutor([adapter('data',[],events),adapter('dashboard',['data'],events),{
  id:'gym',required:['data'],initialize(){events.push('init gym');},activate(s){
   events.push('start gym');attempts++;
   s.own(()=>{events.push('cleanup gym');if(failCleanup)throw Error('private');});
   if(attempts===1)throw Error('activation failed');
  }
 }]);
 const desired=['data','dashboard','gym'];
 const failed=await e.reconcile(desired,()=>true);
 assert.equal(failed.status,'CLEANUP_FAILED');assert.equal(failed.id,'gym');
 assert.equal(failed.modules.find(x=>x.id==='gym').pendingCleanup,1);
 const blocked=await e.reconcile(desired,()=>true);
 assert.equal(blocked.status,'CLEANUP_FAILED');assert.equal(blocked.id,'gym');assert.equal(attempts,1);
 failCleanup=false;
 assert.equal((await e.reconcile(desired,()=>true)).status,'APPLIED');
 assert.deepEqual(events,['init data','start data','init dashboard','start dashboard','init gym','start gym','cleanup gym','cleanup gym','cleanup gym','init gym','start gym']);
 assert.ok(e.snapshot().every(x=>x.state==='active'));
 await e.reconcile([],()=>true);
});
test('same desired retry releases failed initialise resources before a fresh activation',async()=>{
 let fail=true,attempts=0;const events=[];
 const e=createActivationExecutor([{id:'fixture',required:[],initialize(s){
  attempts++;s.own(()=>{events.push('cleanup init');if(fail)throw Error('private');});
  if(attempts===1)throw Error('init failed');
 },activate(){events.push('activate');}}]);
 assert.equal((await e.reconcile(['fixture'],()=>true)).status,'CLEANUP_FAILED');
 fail=false;
 assert.equal((await e.reconcile(['fixture'],()=>true)).status,'APPLIED');
 assert.deepEqual(events,['cleanup init','cleanup init','activate']);
 await e.reconcile([],()=>true);
});
test('failed dependent cleanup completes before removal of its prerequisite',async()=>{
 let fail=true;const events=[];
 const e=createActivationExecutor([adapter('data',[],events),{
  id:'gym',required:['data'],initialize(){},activate(s){
   s.own(()=>{events.push('cleanup gym');if(fail)throw Error('private');});throw Error('activation failed');
  }
 }]);
 await e.reconcile(['data','gym'],()=>true);
 assert.equal((await e.reconcile([],()=>true)).status,'CLEANUP_FAILED');
 assert.equal(e.snapshot().find(x=>x.id==='data').state,'active');
 fail=false;
 assert.equal((await e.reconcile([],()=>true)).status,'APPLIED');
 assert.deepEqual(events,['init data','start data','cleanup gym','cleanup gym','cleanup gym','stop data']);
});
