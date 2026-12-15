'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createCasinoPrivacyFence}=require('./casino-privacy-fence.cjs');
function fixture({fail=false}={}){
 const calls=[];let fence,failed=fail;
 let current={casinoEnabled:true,settingsAdmitted:true,settingsConsent:true,casinoGrant:{allowed:true},privacyTransportEnabled:true,connectionConsent:true};
 const handle=(name,result)=>({dispose(){calls.push(name);assert.equal(fence.readState().casinoEnabled,false);assert.equal(fence.readState().casinoGrant,null);if(name==='admission'&&failed)throw Error('private');return result;}});
 fence=createCasinoPrivacyFence({readState:()=>current,admission:handle('admission'),preferences:handle('preferences'),navigation:handle('navigation',{status:'CLOSED'})});
 return {fence,calls,recover:()=>{failed=false;},replace:()=>{current={...current,casinoEnabled:true,settingsAdmitted:true,casinoGrant:{allowed:true}};}};
}
test('blocks before disposing all scopes, preserves privacy-only transport, never auto reopens',()=>{
 const {fence,calls,replace}=fixture();assert.equal(fence.readState().casinoEnabled,true);
 assert.equal(fence.blockPrivateAccess(),true);assert.deepEqual(calls,['admission','preferences','navigation']);
 assert.equal(fence.readState().privacyTransportEnabled,true);assert.equal(fence.readState().connectionConsent,true);
 assert.equal(fence.readState().settingsAdmitted,false);assert.equal(fence.readState().settingsConsent,false);
 replace();assert.equal(fence.readState().casinoEnabled,false);assert.equal(fence.readState().casinoGrant,null);
 assert.equal(fence.blockPrivateAccess(),true);assert.equal(calls.length,3);
 assert.deepEqual(fence.model(),{blocked:true,cleaned:true});
});
test('cleanup failure blocks, attempts every disposer and requires explicit retry',()=>{
 const {fence,calls,recover}=fixture({fail:true});assert.equal(fence.blockPrivateAccess(),false);
 assert.deepEqual(calls,['admission','preferences','navigation']);assert.deepEqual(fence.model(),{blocked:true,cleaned:false});
 recover();assert.equal(fence.blockPrivateAccess(),true);assert.equal(calls.length,6);assert.equal(fence.readState().casinoEnabled,false);
});
test('unexpected async disposer or failed navigation denies withdrawal dispatch',()=>{
 for(const options of [{a:{then(){}},n:{status:'CLOSED'}},{a:undefined,n:{status:'FAILED'}}]){
  const f=createCasinoPrivacyFence({readState:()=>({casinoEnabled:true}),admission:{dispose:()=>options.a},preferences:{dispose(){}},navigation:{dispose:()=>options.n}});
  assert.equal(f.blockPrivateAccess(),false);assert.equal(f.model().blocked,true);
 }
});
test('reentrant block is not acknowledged until outer cleanup completes',()=>{
 let f;f=createCasinoPrivacyFence({readState:()=>({casinoEnabled:true}),admission:{dispose(){assert.equal(f.blockPrivateAccess(),false);}},preferences:{dispose(){}},navigation:{dispose:()=>({status:'CLOSED'})}});
 assert.equal(f.blockPrivateAccess(),true);
});
