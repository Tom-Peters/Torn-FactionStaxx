'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createAttackRegistryEntry}=require('../development/attack-assistant/registry-entry.cjs');
const {createActivationExecutor}=require('../development/module-activation-executor.cjs');
const {createContextActivationCoordinator}=require('../development/context-activation-coordinator.cjs');
const {createTornContextManager}=require('../development/torn-context-manager.cjs');
function fixture(){
 const key={actorId:1,epoch:'1',pageToken:'p1'};
 let s={...key,foreground:true},r={...key,preferenceRecord:{actorId:1,values:{enabled:true}}},permitted=true,host=true,mounts=0,cleanups=0,pulses=0,refreshes=0;
 const manager=createTornContextManager();manager.update('https://www.torn.com/index.php',true);
 const entry=createAttackRegistryEntry({manager,runtime:{current:()=>s,snapshot:()=>r},isAdmitted:()=>permitted,isHostAvailable:()=>host,binding:{id:'feature.attack-assistant',initialize(){},activate(scope){mounts++;scope.own(()=>cleanups++)},onShellTick(){pulses++;return Promise.resolve(true)},onNativeRefresh(){refreshes++;return true}}});
 const executor=createActivationExecutor([entry.adapter]),coordinator=createContextActivationCoordinator({manager:entry.contextManager,executor,readPlan:entry.readPlan});
 return {entry,executor,coordinator,manager,s:()=>s,r:()=>r,permit:v=>permitted=v,host:v=>host=v,counts:()=>({mounts,cleanups,pulses,refreshes})};
}
test('global status-bar context includes ordinary pages without altering shared manager',()=>{const f=fixture();assert.deepEqual(f.manager.snapshot().contexts,[]);assert.deepEqual(f.entry.contextManager.snapshot().contexts,['status-bar'])});
test('global mount uses real coordinator and executor without dummy registry adapter',async()=>{const f=fixture();assert.equal((await f.coordinator.start()).status,'APPLIED');assert.equal(f.executor.snapshot()[0].state,'active');assert.equal(f.counts().mounts,1);await f.coordinator.close();assert.equal(f.counts().cleanups,1)});
test('other classified page retains its context',()=>{const f=fixture();f.manager.update('https://www.torn.com/gym.php',true);assert.deepEqual(f.entry.contextManager.snapshot().contexts,['gym','status-bar'])});
test('permission withdrawal tears down on shared refresh',async()=>{const f=fixture();await f.coordinator.start();f.permit(false);assert.equal(await f.entry.onShellTick(),false);await f.coordinator.refresh();assert.equal(f.counts().cleanups,1);assert.equal(f.executor.snapshot()[0].state,'disposed');await f.coordinator.close()});
test('disabled personal preference never selects module',async()=>{const f=fixture();f.r().preferenceRecord.values.enabled=false;await f.coordinator.start();assert.equal(f.counts().mounts,0);await f.coordinator.close()});
test('wrong account, epoch, page or preference owner cannot select',()=>{for(const [k,v] of [['actorId',2],['epoch','2'],['pageToken','p2']]){const f=fixture();f.r()[k]=v;assert.equal(f.entry.readPlan().mounts[0].permitted,false)}const f=fixture();f.r().preferenceRecord.actorId=2;assert.equal(f.entry.readPlan().mounts[0].enabled,false)});
test('hidden or unavailable host denies context',()=>{const f=fixture();f.host(false);assert.deepEqual(f.entry.contextManager.snapshot().contexts,[]);f.host(true);f.manager.update('https://www.torn.com/index.php',false);assert.deepEqual(f.entry.contextManager.snapshot().contexts,[])});
test('shared shell tick only pulses when allowed',async()=>{const f=fixture();assert.equal(await f.entry.onShellTick(),true);f.permit(false);assert.equal(await f.entry.onShellTick(),false);assert.equal(f.counts().pulses,1);assert.equal(f.entry.onNativeRefresh(),true)});
test('activation rechecks admission rather than trusting old plan',()=>{const f=fixture();assert.equal(f.entry.readPlan().mounts[0].available,true);f.host(false);assert.throws(()=>f.entry.adapter.activate({}))});
