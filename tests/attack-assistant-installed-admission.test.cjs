'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {createResourceScope}=require('../development/module-resource-scope.cjs');
const {renderAttackTransport}=require('../development/attack-assistant/render-transport.cjs');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
function fixture(){
 const auth='a'.repeat(64),permissions=['personal','status_bar','war'],grant={version:1,enabled:true,audience:'developer',playerId:123,modules:['feature.attack-assistant']};
 let now=200000000,elapsed=1000,next=0,sends=0;
 const timers=new Map(),events=new Map(),target={addEventListener:(name,fn)=>events.set(name,fn),removeEventListener:name=>events.delete(name)};
 const ctx={identity:{id:123,member:true},verified:{id:123,permissions,attackAssistantPilot:grant},session:{id:123,token:auth,expires:now+120000},connectionEpoch:1,connecting:false,consentFor:()=>true,window:target,document:{...target,hidden:false},localStorage:{},Date:{now:()=>now},performance:{now:()=>elapsed},setTimeout:(fn,ms)=>{const n=++next;timers.set(n,{fn,ms});return n;},clearTimeout:n=>timers.delete(n),fsCreateSharedModuleFactories:()=>({createResourceScope})};
 const api=vm.runInNewContext(renderAttackTransport(read)+'\n({owner:fsAttackTransportOwner,open:fsAttackOpenAccountSettings,choose:fsAttackSetAccountChoice,dispatch:fsAttackTransportDispatch,transition:fsAttackTransportTransition})',ctx);
 const response={ok:true,data:{id:123,permissions,attackAssistantPilot:grant}};
 const send=(route='me',body=response,token=auth,method='GET')=>api.dispatch(route,method,token,()=>{sends++;return Promise.resolve(body);});
 const optIn=()=>{assert.equal(api.choose(api.open(),'featureConsent',true),true);assert.equal(api.choose(api.open(),'attackDeveloperOptIn',true),true);};
 return {api,ctx,auth,grant,response,send,optIn,timers,sends:()=>sends,advance:ms=>{now+=ms;elapsed+=ms}};
}
test('existing dispatch creates transport only after both choices and exact advertised account',async()=>{
 const f=fixture();assert.equal(f.api.owner(),null);assert.equal(await f.send(),f.response);assert.equal(f.api.owner(),null);
 f.optIn();await f.send('resources');assert.equal(f.api.owner(),null);
 await f.send('me',f.response,'b'.repeat(64));assert.equal(f.api.owner(),null);
 await f.send('me',f.response,f.auth,'PUT');assert.equal(f.api.owner(),null);
 f.ctx.verified.attackAssistantPilot={...f.grant,playerId:456};await f.send();assert.equal(f.api.owner(),null);
 f.ctx.verified.attackAssistantPilot=f.grant;assert.equal(await f.send(),f.response);
 assert.equal(f.api.owner().approvedPlayer(),123);assert.equal(f.sends(),6);assert.equal(f.timers.size,1);
});
test('server advertisement alone never admits, invalid authenticated response denies, successful one is scoped and expires',async()=>{
 const f=fixture();f.optIn();await f.send('me',{ok:true,data:{id:123,permissions:f.response.data.permissions}});
 assert.equal(f.api.owner().approvedPlayer(),null);assert.equal(f.timers.size,0);
 await f.send();const scope=f.api.owner().acquireScope();assert.ok(scope);assert.equal(scope.isCurrent(),true);
 f.advance(60000);[...f.timers.values()][0].fn();assert.equal(scope.signal.aborted,true);assert.equal(f.api.owner().approvedPlayer(),null);assert.equal(f.timers.size,0);
});
test('consent withdrawal at in-flight dispatch rejects late grant without changing transport response',async()=>{
 const f=fixture();f.optIn();let resolve;const pending=f.api.dispatch('me','GET',f.auth,()=>new Promise(r=>resolve=r));
 assert.equal(f.api.choose(f.api.open(),'featureConsent',false),true);resolve(f.response);
 assert.equal(await pending,f.response);assert.equal(f.api.owner().approvedPlayer(),null);assert.equal(f.timers.size,0);
});
test('shared transition synchronously retires the real installed transport scope',async()=>{
 const f=fixture();f.optIn();await f.send();const scope=f.api.owner().acquireScope();let disposed=0;scope.own(()=>disposed++);
 f.api.transition();assert.equal(scope.signal.aborted,true);assert.equal(f.api.owner().approvedPlayer(),null);assert.equal(await f.api.owner().whenSettled(),true);assert.equal(disposed,1);
});

test('ordinary member advertisement and authenticated member grant use the same scoped consent and cleanup path',async()=>{
 const f=fixture();f.grant.audience='member';await f.send();assert.equal(f.api.owner(),null);f.optIn();await f.send();
 assert.equal(f.api.owner().approvedPlayer(),123);const scope=f.api.owner().acquireScope();assert.ok(scope);
 f.api.choose(f.api.open(),'attackDeveloperOptIn',false);assert.equal(scope.signal.aborted,true);assert.equal(f.api.owner().approvedPlayer(),null);
});
