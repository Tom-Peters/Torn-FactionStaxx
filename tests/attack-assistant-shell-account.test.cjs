'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {renderAttackTransport}=require('../development/attack-assistant/render-transport.cjs');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
function target(){
 const handlers=new Map();
 return {addEventListener:(name,fn)=>handlers.set(name,fn),removeEventListener:(name,fn)=>{if(handlers.get(name)===fn)handlers.delete(name);},fire:(name,e)=>handlers.get(name)?.(e),handlers};
}
function setup(){
 const window=target(),document=target(),localStorage={},state={identity:{id:123,member:true},verified:{id:123,permissions:['personal','status_bar','war']},session:{id:123,token:'a'.repeat(64),expires:Date.now()+100000},connectionEpoch:1,connecting:false};
 let allowed=true,factories=0;
 const context={...state,window,document,localStorage,consentFor:()=>allowed,fsCreateSharedModuleFactories:()=>{factories++;return {};}};
 const source=read('src/features/settings/module-pilot-lifecycle.js'),start=source.indexOf('function fsModulePilotTransportTransition(){'),end=source.indexOf('function fsModulePilotGymForeground()',start);
 assert.ok(start>=0&&end>start);
 Object.assign(context,{fsModulePilotClearCoordinatedConsent(){},fsModulePilotTransportOwner:null});
 const api=vm.runInNewContext(renderAttackTransport(read)+'\n'+source.slice(start,end)+'\n({sharedTransition:fsModulePilotTransportTransition,open:fsAttackOpenAccountSettings,choose:fsAttackSetAccountChoice,snapshot:fsAttackAccountSnapshot,read:fsAttackReadAdmissionState,close:fsAttackCloseAccountSettings,transition:fsAttackTransportTransition,owner:fsAttackTransportOwner,dispatch:fsAttackTransportDispatch})',context);
 return {api,window,document,localStorage,context,factories:()=>factories,allow:v=>allowed=v};
}
function optIn(api){
 assert.equal(api.choose(api.open(),'featureConsent',true),true);
 assert.equal(api.choose(api.open(),'attackDeveloperOptIn',true),true);
 assert.equal(api.read().featureConsent,true);assert.equal(api.read().attackDeveloperOptIn,true);
}
function revoked(api){
 assert.equal(api.read().featureConsent,false);
 assert.equal(api.read().attackDeveloperOptIn,false);
}
test('canonical shell remains dormant before explicit Settings opening',async()=>{
 const {api,window,document,factories}=setup();
 assert.equal(api.owner(),null);revoked(api);api.transition();
 assert.equal(factories(),0);assert.equal(window.handlers.size+document.handlers.size,0);
 assert.equal(await api.dispatch('me','GET','x',()=>42),42);
});
test('real account fields, permissions, session and connection consent fence settings',()=>{
 const {api,context,allow}=setup();
 optIn(api);assert.equal(api.snapshot().actorId,123);assert.equal(api.owner(),null);
 const view=api.open();context.connecting=true;assert.equal(api.choose(view,'featureConsent',true),false);revoked(api);
 context.connecting=false;optIn(api);context.verified.permissions.pop();revoked(api);
 context.verified.permissions.push('war');optIn(api);allow(false);revoked(api);
 allow(true);optIn(api);context.connectionEpoch++;revoked(api);
});
test('cross-tab consent restoration, window retirement and offline transitions revoke without extra reads',()=>{
 const {api,window,document,localStorage}=setup();
 optIn(api);window.fire('storage',{storageArea:localStorage,key:'factionstaxx-consent-999'});assert.equal(api.read().featureConsent,true);
 window.fire('storage',{storageArea:localStorage,key:'factionstaxx-consent-123'});revoked(api);
 optIn(api);window.fire('storage',{storageArea:localStorage,key:null});revoked(api);
 optIn(api);window.fire('offline');revoked(api);
 optIn(api);window.fire('pagehide');revoked(api);
 optIn(api);document.hidden=true;document.fire('visibilitychange');revoked(api);
});
test('failed listener registration leaves consent closed and removes partial registration',()=>{
 const {api,window,document}=setup();
 document.addEventListener=()=>{throw Error('unsupported');};
 assert.equal(api.open(),null);assert.equal(window.handlers.size,0);revoked(api);
});
test('shared account transition invalidates choices synchronously including restored authority',()=>{
 const {api}=setup();optIn(api);const stale=api.open();api.sharedTransition();revoked(api);
 assert.equal(api.choose(stale,'featureConsent',true),false);
});
