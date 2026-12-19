'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const source=read('src/features/settings/combat.js').split('var fsAttackCombatView=')[1];
const grant=id=>({version:1,enabled:true,audience:'developer',playerId:id,modules:['feature.attack-assistant']});
function fixture({hint=1}={}){
 const id=123,auth='a'.repeat(64),permissions=['personal','status_bar','war'];
 const owner={id,groups:['member'],permissions,attackAssistantPilotHint:hint};
 const state={identity:{id,member:true},session:{id,token:auth,expires:Date.now()+600000},verified:owner,connectionEpoch:1,foreground:true,pageToken:'1',connectionConsent:true};
 const messages=[],requests=[];let mounts=0;
 const ctx={panel:{hidden:false},identityBox:{hidden:false,dataset:{fsSettingsCategory:'attack'}},identityWarning:false,recognizing:false,validId:n=>Number.isSafeInteger(n)&&n>0,fsAttackSettings:{},Date,verified:owner,
  fsAttackReadAccountAuthority:()=>({...state,verified:ctx.verified}),accessSignature:a=>JSON.stringify([a?.id,[...(a?.groups||[])].sort(),[...(a?.permissions||[])].sort(),a?.competitionsEnabled===true]),
  make:(_,text)=>{const status={textContent:text,removed:false,setAttribute(){},addEventListener(name,fn){this[name]=fn;},remove(){this.removed=true;}};messages.push(status);return status;},
  v3Request:(route,method,token,body,guard)=>new Promise((resolve,reject)=>requests.push({route,method,token,body,guard,resolve,reject})),
  fsAttackTransportOwner:()=>null,fsAttackDropWarPolicySettings(){},onMount:()=>mounts++};
 const api=vm.runInNewContext('var fsAttackCombatView='+source+'\nfsAttackSyncCombatSettings=()=>onMount();\n({refresh:fsAttackRefreshDiscovery,clear:fsAttackClearDiscovery,advertised:fsAttackAdvertisedSettings,admitted:fsAttackAdmittedSettings})',ctx);
 const response=(patch={})=>({id,groups:['member'],permissions:[...permissions],attackAssistantPilot:grant(id),...patch});
 return {api,ctx,state,requests,messages,mounts:()=>mounts,response,owner};
}
const settle=()=>new Promise(resolve=>setImmediate(resolve));
test('only exact hint triggers one authenticated read, not admission; fresh grant mounts',async()=>{
 const x=fixture();assert.equal(x.api.advertised(),null);
 x.api.refresh();x.api.refresh();assert.equal(x.requests.length,1);const r=x.requests[0];assert.equal(r.route,'me');assert.equal(r.method,'GET');assert.equal(r.token,x.state.session.token);assert.equal(r.guard(),true);
 r.resolve(x.response());await settle();assert.equal(x.api.advertised().actorId,123);assert.equal(x.api.admitted(),null);assert.equal(x.mounts(),1);assert.equal(x.messages[0].removed,true);assert.equal(x.api.advertised().auth,x.state.session.token);
 x.api.refresh();assert.equal(x.requests.length,1);
});
test('no extra ordinary, disabled or malformed hint requests',()=>{
 for(const hint of [undefined,0,true,'1',2]){const x=fixture({hint});if(hint===undefined)delete x.ctx.verified.attackAssistantPilotHint;x.api.refresh();assert.equal(x.requests.length,0);}
 const x=fixture();x.ctx.verified.attackAssistantPilot=grant(456);x.api.refresh();assert.equal(x.requests.length,0);
});
test('denied, wrong actor and changed permissions stay closed and only manual reopen retries',async()=>{
 for(const patch of [{attackAssistantPilot:undefined},{attackAssistantPilot:grant(456)},{id:456},{permissions:['personal','status_bar']}]){
  const x=fixture();x.api.refresh();x.requests[0].resolve(x.response(patch));await settle();assert.equal(x.api.advertised(),null);assert.equal(x.mounts(),0);assert.match(x.messages[0].textContent,/reopen/i);x.api.refresh();assert.equal(x.requests.length,1);x.api.clear();x.api.refresh();assert.equal(x.requests.length,2);
 }
});
test('late response rejected across account, session, permission, page, visibility and consent transitions',async()=>{
 for(const change of [
  x=>x.state.identity={id:456,member:true},x=>x.state.session={...x.state.session,token:'b'.repeat(64)},x=>x.state.connectionEpoch++,
  x=>x.ctx.verified={...x.owner,permissions:['personal']},x=>x.ctx.identityBox.dataset.fsSettingsCategory='account',x=>x.ctx.panel.hidden=true,
  x=>x.state.pageToken='2',x=>x.state.foreground=false,x=>x.state.connectionConsent=false,x=>x.api.clear()
 ]){
  const x=fixture();x.api.refresh();const r=x.requests[0];change(x);assert.equal(r.guard(),false);r.resolve(x.response());await settle();assert.equal(x.ctx.verified.attackAssistantPilot,undefined);assert.equal(x.mounts(),0);
 }
});
test('failure is safe, redacted and not retried automatically',async()=>{
 const x=fixture();x.api.refresh();x.requests[0].reject(Error('secret should not appear'));await settle();assert.equal(x.api.advertised(),null);assert.match(x.messages[0].textContent,/could not be verified/);assert.doesNotMatch(x.messages[0].textContent,/secret/);x.api.refresh();assert.equal(x.requests.length,1);
});

test('manual support check recovers a fresh advertisement without a hint or admission',async()=>{
 const x=fixture();delete x.ctx.verified.attackAssistantPilotHint;x.ctx.identityBox.dataset.fsSettingsCategory='advanced';
 const check=vm.runInNewContext('var fsAttackCombatView='+source+'\nfsAttackCheckSupport',x.ctx);
 const promise=check();assert.equal(x.requests.length,1);assert.equal(x.requests[0].guard(),true);
 x.requests[0].resolve(x.response());assert.match(await promise,/Server access: confirmed/);
 assert.equal(x.ctx.verified.attackAssistantPilot.playerId,123);assert.equal(x.api.admitted(),null);
});
test('manual support check refuses wrong actor, missing grant, and late response',async()=>{
 for(const [patch,change,pattern] of [[{id:456},null,/Account access changed/],[{attackAssistantPilot:undefined},null,/not assigned/],[{},x=>x.state.connectionEpoch++,/Access changed/]]){
  const x=fixture();x.ctx.identityBox.dataset.fsSettingsCategory='advanced';
  const check=vm.runInNewContext('var fsAttackCombatView='+source+'\nfsAttackCheckSupport',x.ctx);
  const promise=check();if(change)change(x);
  x.requests[0].resolve(x.response(patch));assert.match(await promise,pattern);assert.equal(x.ctx.verified.attackAssistantPilot,undefined);
 }
});
test('support check never requests from hidden or wrong settings, missing consent or permissions',async()=>{
 for(const change of [x=>x.ctx.panel.hidden=true,x=>x.ctx.identityBox.dataset.fsSettingsCategory='attack',x=>x.state.connectionConsent=false,x=>x.ctx.verified.permissions=['personal']]){
  const x=fixture();x.ctx.identityBox.dataset.fsSettingsCategory='advanced';change(x);
  const check=vm.runInNewContext('var fsAttackCombatView='+source+'\nfsAttackCheckSupport',x.ctx);
  assert.match(await check(),/unavailable|missing/);assert.equal(x.requests.length,0);
 }
});

test('member hint resolves to own member advertisement but does not grant consent or mount privileged receipt controls',async()=>{
 const x=fixture();x.api.refresh();x.requests[0].resolve(x.response({attackAssistantPilot:{...grant(123),audience:'member'}}));await settle();
 assert.equal(x.api.advertised().actorId,123);assert.equal(x.api.admitted(),null);
 const body=read('src/features/settings/combat.js'),start=body.indexOf('function fsAttackReceiptConsentScope()'),end=body.indexOf('function fsAttackSyncReceiptSettings()',start);
 assert(start>=0&&end>start);
 const privacy={actorId:123,auth:'a'.repeat(64),epoch:'1'},admitted={actorId:123,auth:privacy.auth,connectionEpoch:1,featureConsent:true,attackDeveloperOptIn:true,consentEpoch:2,admissionEpoch:1};
 let audience='member';
 const check=new Function('fsAttackReceiptPrivacyScope','fsAttackAdmittedSettings','fsAttackReadAccountAuthority','activityConsentFor',body.slice(start,end)+'\nreturn fsAttackReceiptConsentScope;')(()=>privacy,()=>admitted,()=>({verified:{attackAssistantPilot:{audience}}}),()=>true);
 assert.equal(check(),null);audience='developer';assert.equal(check().available,true);
});

test('manual combat access check repairs missing advertisement without background reads',async()=>{
 const x=fixture();delete x.ctx.verified.attackAssistantPilotHint;x.api.refresh();assert.equal(x.requests.length,0);
 const retry=x.messages.find(m=>m.textContent==='Check Attack Assistant access');assert.ok(retry);
 retry.onclick({isTrusted:false});assert.equal(x.requests.length,0);
 retry.onclick({isTrusted:true});retry.onclick({isTrusted:true});assert.equal(x.requests.length,1);
 x.requests[0].resolve(x.response());await settle();assert.equal(x.api.advertised().actorId,123);assert.equal(x.api.admitted(),null);assert.equal(retry.removed,true);
});
