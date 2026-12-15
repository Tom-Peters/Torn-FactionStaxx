'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {renderCasinoRuntimeSource}=require('./casino-runtime-source.cjs');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
test('canonical Casino runtime is generated from tested components and matches the installed region',()=>{
 const source=renderCasinoRuntimeSource(read),bundle=read('FactionStaxx.user.js');
 assert.equal(source,read('src/features/casino/casino-runtime.js'));
 assert.ok(bundle.includes('// BEGIN CASINO RUNTIME\n'+source.slice(0,-1)+'\n// END CASINO RUNTIME'));
 assert.equal((bundle.match(/function fsCreateCasinoRuntime\(/g)||[]).length,1);
 assert.throws(()=>renderCasinoRuntimeSource(p=>p.endsWith('casino-private-client-transport.cjs')?read(p).replace('const plain=','const altered='):read(p)));
});
test('native factories remain disabled even when caller supplies simulated positive admission',async()=>{
 const unexpected=()=>{throw Error('Unexpected live work');};
 const api=vm.runInNewContext(renderCasinoRuntimeSource(read)+'\n({enabled:fsCasinoRuntimeEnabled,create:fsCreateCasinoRuntime})',{URL,fetch:unexpected,localStorage:{getItem:unexpected,setItem:unexpected}});
 assert.equal(api.enabled(),false);
 const state={casinoEnabled:true,foreground:true,connectionConsent:true,settingsAdmitted:true,settingsConsent:true,
 identity:{id:123,member:true},verified:{id:123,permissions:['personal']},session:{id:123,token:'a'.repeat(64),expires:2000},
 casinoGrant:{owner:123,allowed:true,expiresAt:1900},connectionEpoch:1,admissionEpoch:1,consentEpoch:1,settingsConsentEpoch:1};
 const f=api.create(),deps={readState:()=>state,now:()=>1000};
 const client=f.createTransport({...deps,request:unexpected});
 assert.equal((await client.load()).status,'UNAVAILABLE');
 const nav=f.createNavigation({...deps,readRegistry:()=>({get:()=>({id:'feature.casino',version:'0.1.0'})}),mountDashboard:unexpected,mountSettings:unexpected});
 assert.equal(nav.model().available,false);assert.equal(nav.model().entries.length,0);
 assert.equal(nav.transition({key:'@casino'},{}).status,'UNAVAILABLE');
 const admission=f.createAdmission({...deps,elapsedNow:()=>1000,request:unexpected});
 assert.equal((await admission.load()).status,'UNAVAILABLE');
 assert.equal(admission.model().available,false);
 const withdrawal=f.createWithdrawal({...deps,readState:()=>({...state,privacyTransportEnabled:true}),elapsedNow:()=>1000,request:unexpected,blockPrivateAccess:unexpected});
 assert.equal((await withdrawal.withdraw()).status,'UNAVAILABLE');
 const scope=f.createPrivateScope({...deps,readState:()=>({...state,privacyTransportEnabled:true}),elapsedNow:()=>1000,request:unexpected,readRegistry:()=>({get:()=>({id:'feature.casino',version:'0.1.0'})}),mountDashboard:unexpected,mountSettings:unexpected});
 assert.equal((await scope.loadConsent()).status,'UNAVAILABLE');
 assert.equal((await scope.loadPreferences()).status,'UNAVAILABLE');
 assert.equal((await scope.withdraw()).status,'UNAVAILABLE');
 assert.equal(scope.model().navigation.available,false);assert.equal(scope.model().privacy.blocked,true);
 let attempted=0;
 const authority=f.createScopeLifecycle({subscribe:()=>{attempted++;return ()=>{};},createScope:()=>{attempted++;return scope;}});
 assert.equal(authority.open().status,'UNAVAILABLE');
 for(const name of ['loadConsent','enableConsent','loadPreferences','savePreferences','navigate','model','withdraw'])assert.equal(authority[name]().status,'UNAVAILABLE');
 assert.equal(authority.snapshot().open,false);assert.equal(authority.close().status,'CLOSED');assert.equal(attempted,0);
 const connection=f.createAuthorityConnection({authority:{readState:unexpected,subscribe:unexpected},context:{snapshot:unexpected,subscribe:unexpected},request:unexpected,readRegistry:unexpected,mountDashboard:unexpected,mountSettings:unexpected});
 assert.equal(connection.open().status,'UNAVAILABLE');assert.equal(connection.snapshot().open,false);
 for(const name of ['loadConsent','enableConsent','loadPreferences','savePreferences','navigate','model','withdraw'])assert.equal(connection[name]().status,'UNAVAILABLE');
 assert.equal(connection.close().status,'CLOSED');
 scope.dispose();client.dispose();nav.dispose();admission.dispose();withdrawal.dispose();
});
