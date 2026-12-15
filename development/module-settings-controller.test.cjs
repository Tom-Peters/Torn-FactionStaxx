'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createModuleSettingsController}=require('./module-settings-controller.cjs');
const {createModulePreferencePolicy}=require('./module-preference-policy.cjs');
const record=(revision,values,userId='123')=>({userId,version:1,revision,values});
function fixture(transport){
 let scope={userId:'123',auth:'fixture',epoch:1,consent:true,enabled:true},authority={training:{permitted:true,available:true},shell:{permitted:true,available:true}};
 const policy=createModulePreferencePolicy([{id:'training',defaultEnabled:true,mandatory:false},{id:'shell',defaultEnabled:true,mandatory:true}]);
 const metadata=[{id:'training',label:'Training',group:'Modules',description:''},{id:'shell',label:'Shell',group:'Core',description:''}];
 return {controller:createModuleSettingsController({policy,metadata,transport,currentScope:()=>scope,currentAuthority:()=>authority}),scope:s=>{scope={...scope,...s};},authority:a=>{authority=a;}};
}
test('settings controller loads saved rows and submits only an explicitly selected field',async()=>{
 const calls=[],f=fixture({load:async()=>({status:'READY',record:record(1,{future:true})}),save:async(...args)=>{calls.push(args);return {status:'SAVED',record:record(2,{training:false,future:true})};}});
 assert.equal((await f.controller.load()).groups[0].rows[0].checked,true);
 const saved=await f.controller.change('training',false);assert.equal(saved.status,'SAVED');assert.equal(saved.groups[0].rows[0].checked,false);
 assert.deepEqual(calls[0][1],{training:false});assert.deepEqual(calls[0][2],['training']);assert.equal(calls[0][0].values.future,true);
});
test('locked or newly restricted settings are not saved',async()=>{
 let writes=0;const f=fixture({load:async()=>({status:'READY',record:record(0,{})}),save:async()=>{writes++;}});
 await f.controller.load();assert.equal((await f.controller.change('shell',false)).status,'SETTING_UNAVAILABLE');
 f.authority({training:{permitted:false,available:true}});assert.equal((await f.controller.change('training',false)).groups.length,0);assert.equal(writes,0);
});
test('conflict shows latest server state without automatically replaying edits',async()=>{
 let writes=0;const f=fixture({load:async()=>({status:'READY',record:record(1,{training:true})}),save:async()=>{writes++;return {status:'CONFLICT',record:record(2,{training:true})};}});
 await f.controller.load();const result=await f.controller.change('training',false);assert.equal(result.status,'CONFLICT');assert.equal(result.groups[0].rows[0].checked,true);assert.equal(writes,1);
});
test('account or consent changes discard pending results and prevent overlapping edits',async()=>{
 let release,writes=0;const f=fixture({load:()=>new Promise(resolve=>{release=resolve;}),save:async()=>{writes++;}});
 const pending=f.controller.load();assert.equal((await f.controller.change('training',false)).busy,true);
 f.scope({userId:'456',epoch:2});assert.equal(f.controller.snapshot().groups.length,0);
 release({status:'READY',record:record(1,{training:false})});const result=await pending;
 assert.equal(result.groups.length,0);assert.equal(result.busy,false);
 f.scope({consent:false});assert.equal((await f.controller.load()).status,'UNAVAILABLE');assert.equal(writes,0);
});
