'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createReceiptConsentClient,createReceiptOffer}=require('../development/attack-assistant/receipt-client.cjs');
async function fixtures(make,makeOffer,check){
 const now=200000000;
 function setup(){
  let s={actorId:1,deviceScope:'tab-a',epoch:'e1',auth:'fixture-session',now,maxConsentAgeMs:60000,available:true,permitted:true,consent:true,activityConsent:true,foreground:true,providerAvailable:true,withdrawalPermitted:true},local=null,remote={revision:0,enabled:false,enabledAt:null},calls=[],erases=0,hook=null,failWrite=false;
  const request=async(route,method,auth,body,beforeSend)=>{
   calls.push({route,method,body});if(hook)await hook(route,method);
   if(beforeSend&&beforeSend()!==true)throw Object.assign(Error('stale'),{status:403});
   if(route==='attack-receipt-withdrawal'){remote={revision:remote.revision+1,enabled:false,enabledAt:null};return {withdrawn:true};}
   if(route==='attack-receipt-consent'){
    if(method==='GET')return {...remote};
    if(body.expectedRevision!==remote.revision)throw Object.assign(Error(),{status:409});
    if(!body.enabled||!remote.enabled)remote={revision:remote.revision+1,enabled:body.enabled,enabledAt:body.enabled?s.now:null};
    return {...remote};
   }
   return {status:'durably-recorded',actorId:body.actorId,attackId:body.attackId,intentId:body.intentId,combatState:'combat-confirmed',intentVerified:false};
  };
  const c=make({readScope:()=>s,readChoice:()=>local,writeChoice:(a,d,v)=>{if(failWrite)return false;local=v;return true;},eraseJournal:()=>{erases++;return true},request,readWithdrawalScope:()=>s,requestWithdrawal:request});
  const offer=makeOffer({readScope:()=>s,consent:c,request});
  const enable=async()=>{await c.load();await c.enable({confirmed:true,expectedRevision:c.snapshot().record.revision});};
  const receipt={intentId:'i1',attackId:80,actorId:1,targetId:20,mode:'chain-save',warId:5,startedAt:now,endedAt:now,outcome:'win',consentRevision:1};
  return {c,offer,enable,receipt,calls,get local(){return local},get erases(){return erases},set:v=>s={...s,...v},remote:v=>remote=v,hook:f=>hook=f,failWrite:()=>failWrite=true};
 }
 const send=(x,r=x.receipt)=>x.offer({receipt:r,epoch:'e1',priority:'normal'});
 const cases=[
 ['malformed receipt never reaches shared transport',async()=>{const x=setup();await x.enable();for(const patch of [{consentRevision:2},{consentRevision:null},{intentId:'bad id'},{attackId:0},{targetId:1},{targetId:'20'},{mode:'invalid'},{mode:'war',warId:null},{warId:null},{warId:'5'},{outcome:'unknown'},{endedAt:now-1},{startedAt:now+1}])if(await send(x,{...x.receipt,...patch})!==null)return false;return x.calls.every(c=>c.route!=='attack-receipts')}],
 ['normal chain outside war permits null war ID',async()=>{const x=setup();await x.enable();return (await send(x,{...x.receipt,mode:'chain',warId:null}))?.status==='durably-recorded'}],
 ['receipt retains exact mode and outcome without granting credit',async()=>{const x=setup();await x.enable();for(const mode of ['war','chain-save']){const ack=await send(x,{...x.receipt,mode,outcome:'draw'});if(!ack||Object.hasOwn(ack,'combatState')||x.calls.at(-1).body.mode!==mode||x.calls.at(-1).body.outcome!=='draw')return false;}return true}],
 ['invalid consent metadata blocks transport',async()=>{let calls=0;const scope={actorId:1,deviceScope:'tab-a',epoch:'e1',auth:'fixture',now,available:true,permitted:true,consent:true,activityConsent:true,foreground:true,providerAvailable:true};for(const patch of [{sharingRevision:null},{sharingRevision:0},{sharingEnabledAt:null},{sharingEnabledAt:now+1}]){const offer=makeOffer({readScope:()=>scope,consent:{snapshot:()=>({shareReceipts:true,sharingRevision:1,sharingEnabledAt:now,...patch})},request:async()=>{calls++;}});if(await offer({receipt:setup().receipt,epoch:'e1',priority:'normal'})!==null)return false;}return calls===0}],
 ['construction no requests and sharing off',()=>{const x=setup();return !x.c.snapshot().shareReceipts&&x.calls.length===0}],
 ['server enabled alone does not opt in local device',async()=>{const x=setup();x.remote({revision:1,enabled:true,enabledAt:now});await x.c.load();return !x.c.snapshot().shareReceipts}],
 ['explicit opt-in after read',async()=>{const x=setup();await x.enable();return x.c.snapshot().shareReceipts&&x.local.revision===1&&x.erases===1}],
 ['confirmation required',async()=>{const x=setup();await x.c.load();await x.c.enable({expectedRevision:0});return !x.c.snapshot().shareReceipts&&x.calls.length===1}],
 ['activity sharing required',async()=>{const x=setup();x.set({activityConsent:false});await x.enable();return !x.c.snapshot().shareReceipts&&x.calls.every(c=>c.method!=='PUT')}],
 ['stale consent stops delivery',async()=>{const x=setup();await x.enable();x.set({now:now+60001});return await send(x)===null}],
 ['exact receipt sent through shared transport',async()=>{const x=setup();await x.enable();const ack=await send(x,{...x.receipt,deviceScope:'private',pageToken:'private'});return ack?.status==='durably-recorded'&&Object.keys(x.calls.at(-1).body).length===10&&!Object.hasOwn(ack,'intentVerified')}],
 ['pre-opt-in receipt not sent',async()=>{const x=setup();await x.enable();return await send(x,{...x.receipt,startedAt:now-1})===null&&x.calls.every(c=>c.route!=='attack-receipts')}],
 ['account mismatch blocked',async()=>{const x=setup();await x.enable();return await send(x,{...x.receipt,actorId:2})===null}],
 ['background blocked',async()=>{const x=setup();await x.enable();x.set({foreground:false});return await send(x)===null}],
 ['activity withdrawal stops receipt offer',async()=>{const x=setup();await x.enable();x.set({activityConsent:false});return await send(x)===null}],
 ['server revision changed fails closed',async()=>{const x=setup();await x.enable();x.remote({revision:2,enabled:true,enabledAt:now});await x.c.load();return !x.c.snapshot().shareReceipts}],
 ['explicit withdrawal clears local before server call',async()=>{const x=setup();await x.enable();let off=false;x.hook(()=>{off=x.local.enabled===false&&x.erases>=2;});await x.c.withdraw();return off&&!x.c.snapshot().shareReceipts&&x.c.snapshot().status==='WITHDRAWN'}],
 ['failed withdrawal stays pending and blocked',async()=>{const x=setup();await x.enable();x.hook(()=>{throw Error('offline')});await x.c.withdraw();return x.local.withdrawalPending===true&&!x.c.snapshot().shareReceipts}],
 ['pending withdrawal prevents opt-in',async()=>{const x=setup();await x.enable();x.hook(()=>{throw Error('offline')});await x.c.withdraw();x.hook(null);await x.c.load();await x.c.enable({confirmed:true,expectedRevision:1});return !x.c.snapshot().shareReceipts}],
 ['late ack ignored after scope change',async()=>{const x=setup();await x.enable();x.hook(route=>{if(route==='attack-receipts')x.set({epoch:'e2'});});return await send(x).then(v=>v===null,e=>e.status===403)}],
 ['local persistence failure never enables',async()=>{const x=setup();x.failWrite();await x.enable();return !x.c.snapshot().shareReceipts}],
 ['consent revision conflict no silent retry',async()=>{const x=setup();await x.c.load();x.remote({revision:1,enabled:false,enabledAt:null});await x.c.enable({confirmed:true,expectedRevision:0});return x.c.snapshot().status==='CONFLICT'&&x.calls.every(c=>c.method!=='PUT')}],
 ['withdrawal during pending opt-in blocks delayed completion',async()=>{const x=setup();await x.c.load();let done;x.hook((r,m)=>r==='attack-receipt-consent'&&m==='PUT'?new Promise(resolve=>done=resolve):undefined);const p=x.c.enable({confirmed:true,expectedRevision:0});for(let i=0;i<10&&!done;i++)await Promise.resolve();if(!done)return false;await x.c.withdraw();done();await p;return !x.c.snapshot().shareReceipts&&x.local.withdrawalPending===false}],
 ['withdraw works after pilot is removed',async()=>{const x=setup();await x.enable();x.set({permitted:false,available:false,consent:false});await x.c.withdraw();return x.calls.at(-1).route==='attack-receipt-withdrawal'&&!x.c.snapshot().shareReceipts&&x.local.withdrawalPending===false&&x.c.snapshot().status==='WITHDRAWN'}],
 ['disposed no delivery',async()=>{const x=setup();await x.enable();x.c.dispose();return await send(x)===null}]
 ];for(const [n,f] of cases)await check(n,f);
}
test('receipt client',async t=>{await fixtures(createReceiptConsentClient,createReceiptOffer,async(n,f)=>{await t.test(n,async()=>assert.equal(await f(),true));});});

test('privacy withdrawal operations are scoped independently and old completion never changes a new owner',async()=>{
 for(const change of [{actorId:2},{auth:'replacement'},{epoch:'new'},{deviceScope:'tab-b'}]){
  let scope={actorId:1,auth:'session',epoch:'e1',deviceScope:'tab-a',foreground:true,withdrawalPermitted:true,now:200000000};
  const choices=new Map(),erases=[],requests=[];
  const key=(a,d)=>a+':'+d;
  const c=createReceiptConsentClient({readScope:()=>null,readWithdrawalScope:()=>scope,
   readChoice:(a,d)=>choices.get(key(a,d))??null,writeChoice:(a,d,v)=>{choices.set(key(a,d),v);return true;},
   eraseJournal:(a,d)=>{erases.push(key(a,d));return true;},request:()=>{throw Error('Unexpected normal dispatch');},
   requestWithdrawal:(route,method,auth,body,fence)=>new Promise(resolve=>requests.push({route,method,auth,body,fence,resolve}))});
  const oldKey=key(scope.actorId,scope.deviceScope),old=c.withdraw();
  assert.equal(requests.length,1);assert.equal(requests[0].fence(),true);
  scope={...scope,...change};
  const newKey=key(scope.actorId,scope.deviceScope),next=c.withdraw();
  assert.equal(requests.length,2);assert.equal(requests[0].fence(),false);assert.equal(requests[1].fence(),true);
  assert.equal(choices.get(newKey).withdrawalPending,true);assert.equal(erases.at(-1),newKey);
  // Resolve the old request first while the new request is still in flight.
  requests[0].resolve({withdrawn:true});await old;
  assert.equal(c.snapshot().busy,true);assert.equal(choices.get(newKey).withdrawalPending,true);
  assert.equal(requests[1].fence(),true);
  requests[1].resolve({withdrawn:true});await next;
  assert.equal(c.snapshot().status,'WITHDRAWN');assert.equal(c.snapshot().busy,false);
  assert.equal(choices.get(newKey).withdrawalPending,false);
  if(oldKey!==newKey)assert.equal(choices.get(oldKey).withdrawalPending,true);
 }
});
test('retiring pilot access alone does not retire an in-flight independent privacy withdrawal',async()=>{
 let scope={actorId:1,auth:'session',epoch:'e1',deviceScope:'tab-a',foreground:true,withdrawalPermitted:true,now:200000000,available:true,permitted:true,consent:true,maxConsentAgeMs:60000};
 let choice=null,release,guard;
 const c=createReceiptConsentClient({readScope:()=>scope,readWithdrawalScope:()=>scope,readChoice:()=>choice,writeChoice:(a,d,v)=>{choice=v;return true},eraseJournal:()=>true,request:()=>{throw Error('Unexpected normal dispatch')},requestWithdrawal:(r,m,a,b,f)=>new Promise(resolve=>{release=resolve;guard=f})});
 const p=c.withdraw();scope={...scope,permitted:false,available:false,consent:false};
 assert.equal(c.snapshot().busy,true);assert.equal(guard(),true);
 release({withdrawn:true});await p;assert.equal(c.snapshot().status,'WITHDRAWN');assert.equal(choice.withdrawalPending,false);
});
