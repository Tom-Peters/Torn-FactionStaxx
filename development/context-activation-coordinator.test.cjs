'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createTornContextManager}=require('./torn-context-manager.cjs');
const {createActivationExecutor}=require('./module-activation-executor.cjs');
const {createContextActivationCoordinator}=require('./context-activation-coordinator.cjs');
function fixture({gymHook,cleanupHook}={}){
 const events=[],manager=createTornContextManager();
 let allowed=true,enabled=true,available=true,invalid=false,serviceAllowed=true;
 const adapter=(id,required,hook)=>({id,required,initialize(){events.push('init '+id);},activate(scope){
  events.push('start '+id);scope.own(()=>{if(id==='gym')cleanupHook?.();events.push('stop '+id);});return hook?.(scope);
 }});
 const executor=createActivationExecutor([adapter('gym',['data'],gymHook),adapter('dashboard',['data']),adapter('data',[])]);
 const coordinator=createContextActivationCoordinator({manager,executor,readPlan:()=>({
  mounts:[{id:'gym',contexts:['gym'],requires:['data'],permitted:allowed,available,enabled},
   {id:'dashboard',contexts:['gym','faction'],requires:['data'],permitted:true,available:true,enabled:true}],
  services:invalid?[]:[{id:'data',requires:[],permitted:serviceAllowed,available:true}]
 })});
 return {events,manager,executor,coordinator,change:values=>{if('allowed'in values)allowed=values.allowed;if('enabled'in values)enabled=values.enabled;if('available'in values)available=values.available;if('invalid'in values)invalid=values.invalid;if('serviceAllowed'in values)serviceAllowed=values.serviceAllowed;}};
}
test('context coordinator mounts gym only on matching foreground pages and retains shared data for another consumer',async()=>{
 const f=fixture(),c=f.coordinator;
 f.manager.update('https://www.torn.com/gym.php',true);
 assert.deepEqual(f.events,[]);assert.equal((await c.start()).status,'APPLIED');
 assert.deepEqual(f.events,['init data','start data','init gym','start gym','init dashboard','start dashboard']);
 const before=c.snapshot().generation;
 f.manager.update('https://www.torn.com/gym.php?__factionstaxx_ui=settings',true);
 assert.equal(c.snapshot().generation,before);
 f.manager.update('https://www.torn.com/factions.php',true);await c.refresh();
 assert.equal(f.events.at(-1),'stop gym');assert.equal(f.executor.snapshot().find(x=>x.id==='data').state,'active');
 f.manager.update('https://www.torn.com/factions.php',false);await c.refresh();
 assert.deepEqual(f.events.slice(-2),['stop dashboard','stop data']);
 assert.equal((await c.close()).status,'APPLIED');
 f.manager.update('https://www.torn.com/gym.php',true);await Promise.resolve();assert.equal(f.events.at(-1),'stop data');
 assert.throws(()=>c.refresh(),/not active/);
});
test('permission, module preference and dependency changes replan without another page navigation',async()=>{
 const f=fixture(),c=f.coordinator;f.manager.update('https://www.torn.com/gym.php',true);await c.start();
 f.change({enabled:false});await c.refresh();assert.equal(f.events.at(-1),'stop gym');
 f.change({enabled:true,allowed:false});await c.refresh();assert.equal(f.events.at(-1),'stop gym');
 f.change({allowed:true,available:false});await c.refresh();assert.equal(f.events.at(-1),'stop gym');
 f.change({available:true});await c.refresh();assert.equal(f.events.at(-1),'start gym');
 f.change({serviceAllowed:false});await c.refresh();assert.deepEqual(f.events.slice(-3),['stop dashboard','stop gym','stop data']);
 await c.close();
});
test('latest context supersedes pending activation and rolls back before the next mount',async()=>{
 let finish,signal;const f=fixture({gymHook:scope=>{signal=scope.signal;return new Promise(resolve=>{finish=resolve;});}});
 f.manager.update('https://www.torn.com/gym.php',true);
 const first=f.coordinator.start();while(!finish)await Promise.resolve();
 f.manager.update('https://www.torn.com/factions.php',true);assert.equal(signal.aborted,true);
 f.manager.update('https://www.torn.com/gym.php',false);
 const latest=f.coordinator.refresh();finish();
 assert.equal((await first).status,'APPLIED');assert.equal((await latest).status,'APPLIED');
 assert.deepEqual(f.events,['init data','start data','init gym','start gym','stop gym','stop data']);
 assert.ok(f.executor.snapshot().every(x=>['disposed','uninitialised'].includes(x.state)));await f.coordinator.close();
});
test('invalid dependency plan disposes previously active features and reports a redacted failure',async()=>{
 const f=fixture(),c=f.coordinator;f.manager.update('https://www.torn.com/gym.php',true);await c.start();
 f.change({invalid:true});assert.equal((await c.refresh()).status,'PLAN_FAILED');
 assert.ok(f.executor.snapshot().every(x=>x.state==='disposed'));await c.close();
});
test('closing during activation invalidates the hook and never reopens on context changes',async()=>{
 let finish,signal;const f=fixture({gymHook:scope=>{signal=scope.signal;return new Promise(resolve=>{finish=resolve;});}});
 f.manager.update('https://www.torn.com/gym.php',true);const first=f.coordinator.start();
 while(!finish)await Promise.resolve();const closing=f.coordinator.close();assert.equal(signal.aborted,true);
 f.manager.update('https://www.torn.com/factions.php',true);finish();await first;
 assert.equal((await closing).status,'APPLIED');assert.ok(f.executor.snapshot().every(x=>['disposed','uninitialised'].includes(x.state)));
 assert.throws(()=>f.coordinator.start(),/already started/);
});
test('failed cleanup blocks replacement and a closed coordinator permits explicit cleanup retry only',async()=>{
 let fail=true;const f=fixture({cleanupHook:()=>{if(fail)throw Error('private detail');}});
 f.manager.update('https://www.torn.com/gym.php',true);await f.coordinator.start();
 assert.equal((await f.coordinator.close()).status,'CLEANUP_FAILED');
 fail=false;assert.equal((await f.coordinator.close()).status,'APPLIED');
 assert.ok(f.executor.snapshot().every(x=>x.state==='disposed'));
});
