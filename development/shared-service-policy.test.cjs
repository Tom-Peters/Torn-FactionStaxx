'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {planSharedServices}=require('./shared-service-policy.cjs');
const service=(id,requires=[],options={})=>({id,requires,permitted:true,available:true,...options});
const consumer=(id,requires=[],options={})=>({id,requires,permitted:true,available:true,enabled:true,requested:true,...options});
test('shared data remains available to another authorized consumer when a page module is disabled',()=>{
 const services=[service('training-data',['api-cache']),service('api-cache')];
 const gym=consumer('gym',['training-data'],{enabled:false}),dashboard=consumer('dashboard',['training-data']);
 const result=planSharedServices(services,[gym,dashboard],['api-cache','training-data']);
 assert.deepEqual(result.retain,['api-cache','training-data']);assert.deepEqual(result.stop,[]);
 assert.deepEqual(result.consumers.map(x=>x.selected),[false,true]);
 const none=planSharedServices(services,[gym,{...dashboard,requested:false}],result.required);
 assert.deepEqual(none.stop,['training-data','api-cache']);
});
test('transitive prerequisites start before consumers and denied dependencies fail closed',()=>{
 const services=[service('war-data',['faction-data']),service('faction-data',['api-cache']),service('api-cache')];
 assert.deepEqual(planSharedServices(services,[consumer('war',['war-data'])]).start,['api-cache','faction-data','war-data']);
 const denied=services.map(s=>s.id==='faction-data'?{...s,permitted:false}:s);
 const result=planSharedServices(denied,[consumer('war',['war-data']),consumer('other',['api-cache'])],['api-cache','faction-data','war-data']);
 assert.deepEqual(result.stop,['war-data','faction-data']);assert.deepEqual(result.retain,['api-cache']);
 assert.equal(result.consumers[0].reason,'DEPENDENCY_PERMISSION_REQUIRED');
});
test('unavailable dependencies and absent permission never select consumers or acquire services',()=>{
 const services=[service('cache',[],{available:false}),service('other')];
 const result=planSharedServices(services,[consumer('a',['cache']),consumer('b',['other'],{permitted:undefined})]);
 assert.deepEqual(result.required,[]);assert.deepEqual(result.consumers.map(x=>x.reason),['DEPENDENCY_UNAVAILABLE','PERMISSION_REQUIRED']);
});
test('malformed dependency graphs and active service IDs are rejected; plans are immutable',()=>{
 assert.throws(()=>planSharedServices([service('a',['b']),service('b',['a'])],[]),/cycle/);
 assert.throws(()=>planSharedServices([service('a',['b'])],[]),/Missing/);
 assert.throws(()=>planSharedServices([service('a'),service('a')],[]),/Invalid service declaration/);
 assert.throws(()=>planSharedServices([service('a')],[consumer('x',['b'])]),/Invalid service consumer/);
 assert.throws(()=>planSharedServices([service('a')],[],['b']),/Invalid active/);
 const result=planSharedServices([service('a')],[consumer('x',['a'])]);
 assert.equal(Object.isFrozen(result),true);assert.equal(Object.isFrozen(result.start),true);assert.equal(Object.isFrozen(result.consumers[0]),true);
});
