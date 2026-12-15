'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {renderModulePilotRuntime}=require('./sync-feature-sources.cjs');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const source=read('src/features/settings/module-pilot-runtime.js'),core=read('src/core/registry/integration-runtime.js');
test('browser pilot factory is deterministically derived from existing tested components',()=>{
 assert.equal(source,renderModulePilotRuntime(read));
 assert.throws(()=>renderModulePilotRuntime(p=>p.endsWith('module-preference-transport.cjs')?read(p).replace('./account-preference-sync.cjs','./unapproved.cjs'):read(p)),/Unexpected coordinated pilot dependency/);
 assert.doesNotMatch(source,/\brequire\s*\(|\bmodule\.exports\b/);
});
test('browser pilot factory is dormant until explicit load or binding and can use the existing gym presentation boundary',async()=>{
 let bound=null,calls=0,record={userId:'123',version:1,revision:0,values:{}};
 let state={pilotEnabled:true,pilotPlayerId:123,identity:{id:123,member:true},verified:{id:123,permissions:['personal','status_bar']},session:{id:123,token:'a'.repeat(64),expires:2000},connectionConsent:true,preferenceConsent:true,connectionEpoch:1,consentEpoch:1};
 const make=vm.runInNewContext(core+'\n'+source+'\nfsCreateModulePreferencePilot',{fsBindGymSummaryPreference:reader=>{bound=reader;return ()=>{bound=null;};}});
 const pilot=make({readState:()=>state,now:()=>1000,request:async(route,method,auth,body)=>{
  calls++;assert.equal(route,'module-preferences');
  if(method==='PUT')record={...record,revision:record.revision+1,values:{...record.values,...body.patch}};
  return structuredClone(record);
 }});
 assert.equal(calls,0);assert.equal(bound,null);assert.equal(typeof pilot.mount,'function');
 const dispose=pilot.bindGymSummary();assert.equal(bound(),null);
 assert.equal((await pilot.controller.load()).status,'READY');assert.equal(bound(),true);
 assert.equal((await pilot.controller.change('training.gym-summary',false)).status,'SAVED');assert.equal(bound(),false);
 state={...state,preferenceConsent:false,consentEpoch:2};assert.equal(bound(),null);
 dispose();assert.equal(bound,null);assert.equal(calls,3);
});
