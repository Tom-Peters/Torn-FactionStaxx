'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.resolve(__dirname,'../src/features/settings/module-pilot-lifecycle.js'),'utf8');
function fixture(enabled){
 const calls=[],env={Date,validId:id=>Number.isSafeInteger(id)&&id>0,identity:{id:123,member:true},verified:{id:123,permissions:['personal','status_bar']},session:{id:123,token:'a'.repeat(64),expires:Date.now()+60000},connectionEpoch:1,consentFor:()=>true,
  identityBox:{hidden:false,dataset:{fsSettingsCategory:'appearance'}},fsDisplaySettings:{},paintStatusBar:()=>calls.push('paint'),v3Request:()=>{throw Error('Unexpected network')},
  make:()=>({remove:()=>calls.push('remove')}),
  fsDsSwitch:(root,options)=>({checked:options.checked}),
  fsCreateModulePreferencePilot:deps=>{
   calls.push('create');
   return {mount:()=>{calls.push('mount');return {refresh:()=>calls.push('refresh'),dispose:()=>calls.push('dispose')};},bindGymSummary:()=>{calls.push('bind');return ()=>calls.push('unbind');},deps};
  }
 };
 const runtime=enabled?source.replace('function fsModulePilotApprovedPlayer(){return null;}','function fsModulePilotApprovedPlayer(){return 123;}'):source;
 const api=vm.runInNewContext(runtime+'\n({sync:fsSyncModulePilotSettings,view:()=>fsModulePilotView,instance:()=>fsModulePilotInstance})',env);
 return {api,env,calls};
}
test('production pilot gate creates no factory, DOM or request',()=>{
 const f=fixture(false);f.api.sync();assert.deepEqual(f.calls,[]);assert.equal(f.api.view(),null);
});
test('admitted session mounts only after explicit consent; closing settings disposes view not binding',()=>{
 const f=fixture(true);f.api.sync();assert.deepEqual(f.calls,['create']);
 const view=f.api.view();view.opt.checked=true;view.opt.onchange();
 assert.deepEqual(f.calls,['create','bind','mount','paint']);assert.equal(f.api.instance().pilot.deps.readState().preferenceConsent,true);
 f.env.identityBox.hidden=true;f.api.sync();assert.equal(f.api.view(),null);assert.ok(f.calls.includes('dispose'));assert.equal(f.calls.includes('unbind'),false);
 f.env.identityBox.hidden=false;f.api.sync();assert.equal(f.api.view().opt.checked,true);
 f.api.view().opt.checked=false;f.api.view().opt.onchange();assert.ok(f.calls.includes('unbind'));assert.equal(f.api.instance().pilot.deps.readState().preferenceConsent,false);
});
test('account/session generation change invalidates old reader and consent; stale controls cannot rebind',()=>{
 const f=fixture(true);f.api.sync();const old=f.api.view();old.opt.checked=true;old.opt.onchange();
 const deps=f.api.instance().pilot.deps;f.env.connectionEpoch=2;
 assert.equal(deps.readState().pilotEnabled,false);f.api.sync();assert.equal(f.api.instance().optedIn,false);assert.ok(f.calls.includes('unbind'));
 const count=f.calls.filter(x=>x==='bind').length;old.opt.onchange();assert.equal(f.calls.filter(x=>x==='bind').length,count);
 f.env.verified.permissions=['personal'];f.api.sync();assert.equal(f.api.instance(),null);assert.equal(f.api.view(),null);
});
