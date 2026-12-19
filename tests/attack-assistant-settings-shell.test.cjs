'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {createAttackSettingsShell}=require('../development/attack-assistant/settings-shell.cjs');
const {renderAttackRuntime}=require('../development/attack-assistant/render-runtime.cjs');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
class N{
 constructor(tag){this.tag=tag;this.children=[];this.dataset={};this.events={};this.textContent='';this.checked=false;this.value='';}
 append(...nodes){for(const n of nodes){this.children.push(n);n.parent=this;}}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(n=>n!==this);}
 setAttribute(){} addEventListener(name,fn){this.events[name]=fn;} removeEventListener(name){delete this.events[name];}
}
const all=n=>[n,...n.children.flatMap(all)];
function fixture(factory,automatic=false){
 const host=new N('host'),document={createElement:t=>new N(t)},auth='a'.repeat(64);
 const owner={actorId:123,auth,connectionEpoch:2};let advertised=null,admitted=false,feature=false,developer=false,epoch=0,ticket=null,opens=0,verifications=0;
 const requests=[],accepted=[];
 const make=(tag,text,parent)=>{const n=new N(tag);n.textContent=text??'';parent.append(n);return n;};
 const shell=factory({document,host,make,automatic,makeSwitch:(p,opts)=>{const n=make('input',opts.label,p);n.checked=opts.checked;return n;},
  readAdvertised:()=>advertised,readAdmitted:()=>admitted?{...owner,featureConsent:feature,attackDeveloperOptIn:developer,consentEpoch:epoch,admissionEpoch:1}:null,
  account:{open(){opens++;return ticket={};},close(t){if(t===ticket)ticket=null;},snapshot:()=>({available:!!advertised,actorId:123,featureConsent:feature,attackDeveloperOptIn:developer,consentEpoch:epoch}),choose(t,k,v){if(t!==ticket)return false;if(k==='featureConsent')feature=v;else developer=v;epoch++;ticket=null;return true;}},
  request:async(route,method,token,body,guard)=>{requests.push({route,method,token,body,guard});return {actorId:123,version:1,revision:0,values:{}};},verifyAccess:async()=>{verifications++;return false;},onVerifiedRecord:(record,at,scope)=>accepted.push({record,at,scope}),openCombatSettings(){}});
 return {shell,host,requests,accepted,opens:()=>opens,verifications:()=>verifications,advertise:()=>advertised=owner,admit:()=>admitted=true,revoke:()=>{advertised=null;admitted=false;},choice:(label)=>all(host).find(n=>n.textContent===label),load:()=>all(host).find(n=>n.textContent==='Load / reload preferences')};
}
for(const [name,factory] of [['source',createAttackSettingsShell],['generated',vm.runInNewContext(renderAttackRuntime(read)+'\nfsCreateAttackAssistantFactories().createAttackSettingsShell',{})]]){
 test(name+' settings advertisement is not admission and manual requests are fenced',async()=>{
  const x=fixture(factory);
  x.shell.refresh();assert.equal(x.host.children.length,0);assert.equal(x.opens(),0);
  x.advertise();x.shell.refresh();assert.equal(x.host.children.length,1);assert.equal(x.load(),undefined);
  const feature=x.choice('Allow Attack Assistant data access');feature.checked=true;feature.events.change({isTrusted:false});assert.equal(feature.checked,false);
  feature.checked=true;feature.events.change({isTrusted:true});
  const developer=x.choice('Use Attack Assistant');developer.checked=true;developer.events.change({isTrusted:true});
  assert.equal(x.load(),undefined);assert.equal(x.requests.length,0);
  const verify=x.choice('Verify access');assert.ok(verify&&!verify.disabled);await verify.events.click({isTrusted:false});assert.equal(x.verifications(),0);const first=verify.events.click({isTrusted:true});await verify.events.click({isTrusted:true});await first;assert.equal(x.verifications(),1);
  x.admit();x.shell.refresh();const load=x.load();assert.ok(load);assert.equal(x.requests.length,0);
  load.events.click({isTrusted:false});assert.equal(x.requests.length,0);
  load.events.click({isTrusted:true});assert.equal(x.requests.length,1);
  assert.equal(x.requests[0].guard(),true);x.revoke();x.shell.refresh();assert.equal(x.host.children.length,0);
  assert.equal(x.requests[0].guard(),false);load.events.click({isTrusted:true});assert.equal(x.requests.length,1);
  await Promise.resolve();x.shell.dispose();
 });
}
test('actual scheduler checks request authority after background queue and preserves other traffic',async()=>{
 const sent=[];let finish,allowed=true;
 const api=vm.runInNewContext(read('src/core/api/worker-scheduler.js')+'\n({request:v3Request,reads:()=>backgroundWorkerReads})',{
  V3:'https://fixture.invalid/',warWorkspaceActive:()=>true,fsModulePilotTransportBegin:()=>null,fsModulePilotTransportComplete(){},fsModulePilotTransportFail(){},
  fsDeveloperBegin:()=>null,fsDeveloperComplete(){},fsDeveloperFail(){},
  workerHttp:(url)=>{sent.push(url);if(url.endsWith('reports'))return new Promise(resolve=>finish=()=>resolve({ok:true,data:{}}));return Promise.resolve({ok:true,data:{}});}
 });
 const first=api.request('reports','GET','key');await Promise.resolve();
 const queued=api.request('attack-preferences','GET','key',null,()=>allowed);allowed=false;finish();
 await first;await assert.rejects(queued,/Request authority changed/);assert.equal(sent.length,1);assert.equal(api.reads(),0);
 await api.request('reports2','GET','key');assert.equal(sent.length,2);
});
test('actual Combat Settings shell checks exact server advertisement and independent scope generation',()=>{
 const body=read('src/features/settings/combat.js'),i=body.indexOf('var fsAttackCombatView=');assert.ok(i>=0);
 const auth='a'.repeat(64),state={identity:{id:123,member:true},verified:{id:123,permissions:['personal','status_bar','war']},session:{id:123,token:auth,expires:Date.now()+100000},connectionConsent:true,connectionEpoch:1};
 let transport=null,scope={isCurrent:()=>true};
 const ctx={panel:{hidden:false},identityBox:{hidden:false,dataset:{fsSettingsCategory:'attack'}},identityWarning:false,recognizing:false,validId:id=>Number.isSafeInteger(id)&&id>0,fsAttackReadAccountAuthority:()=>state,fsAttackTransportOwner:()=>transport};
 const api=vm.runInNewContext(body.slice(i)+'\n({advertised:fsAttackAdvertisedSettings,admitted:fsAttackAdmittedSettings})',ctx);
 assert.equal(api.advertised(),null);
 const grant={version:1,enabled:true,audience:'developer',playerId:123,modules:['feature.attack-assistant']};
 state.verified.attackAssistantPilot={...grant,playerId:456};assert.equal(api.advertised(),null);
 state.verified.attackAssistantPilot=grant;assert.equal(api.advertised().actorId,123);assert.equal(api.admitted(),null);
 transport={approvedPlayer:()=>123,guardedState:()=>({pilotEnabled:true,pilotPlayerId:123,session:state.session,connectionEpoch:1,featureConsent:true,attackDeveloperOptIn:true,consentEpoch:2}),acquireScope:()=>scope};
 const first=api.admitted();assert.equal(first.admissionEpoch,1);assert.equal(api.admitted().admissionEpoch,1);
 scope={isCurrent:()=>true};assert.equal(api.admitted().admissionEpoch,2);
 ctx.identityBox.dataset.fsSettingsCategory='account';assert.equal(api.advertised(),null);assert.equal(api.admitted(),null);
 ctx.identityBox.dataset.fsSettingsCategory='attack';state.verified.permissions.pop();assert.equal(api.advertised(),null);
});

test('verified preference response is handed off only while the original Settings scope remains current',async()=>{
 const x=fixture(createAttackSettingsShell);x.advertise();x.shell.refresh();
 for(const label of ['Allow Attack Assistant data access','Use Attack Assistant']){const control=x.choice(label);control.checked=true;control.events.change({isTrusted:true});}
 x.admit();x.shell.refresh();x.load().events.click({isTrusted:true});
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(x.accepted.length,1);assert.equal(x.accepted[0].record.actorId,123);assert.equal(x.accepted[0].record.revision,0);assert.equal(x.requests.length,1);
 x.load().events.click({isTrusted:true});x.revoke();x.shell.refresh();await new Promise(resolve=>setImmediate(resolve));
 assert.equal(x.accepted.length,1);assert.equal(x.host.children.length,0);
});

test('production continuous settings show locked defaults, then fetch once on verified admission',async()=>{
 const x=fixture(createAttackSettingsShell,true);x.advertise();x.shell.refresh();
 assert.equal(x.requests.length,0);assert.ok(x.choice('Attack Assistant preferences'));
 const locked=all(x.host).filter(n=>n.tag==='input'&&n.type==='number');assert.ok(locked.length>0);assert.ok(locked.every(n=>n.disabled===true));
 assert.ok(x.choice('Default values shown. Verify access to view and edit your saved preferences.'));
 for(const label of ['Allow Attack Assistant data access','Use Attack Assistant']){const control=x.choice(label);control.checked=true;control.events.change({isTrusted:true});}
 assert.equal(x.requests.length,0);x.admit();x.shell.refresh();x.shell.refresh();
 await new Promise(resolve=>setImmediate(resolve));assert.equal(x.requests.length,1);
 assert.equal(x.requests[0].method,'GET');assert.equal(x.accepted.length,1);
 assert.ok(x.choice('Your saved preferences'));assert.equal(x.choice('Retry preferences').hidden,true);
 assert.ok(all(x.host).filter(n=>n.tag==='input'&&n.type==='number').every(n=>!n.disabled));
 x.shell.refresh();assert.equal(x.requests.length,1);
 x.revoke();x.shell.refresh();assert.equal(x.host.children.length,0);assert.equal(x.requests[0].guard(),false);
});

test('automatic settings verification makes one attempt after both affirmative choices and permits retry',async()=>{
 const x=fixture(createAttackSettingsShell,true);x.advertise();x.shell.refresh();
 await Promise.resolve();assert.equal(x.verifications(),0);
 const feature=x.choice('Allow Attack Assistant data access');feature.checked=true;feature.events.change({isTrusted:true});
 await Promise.resolve();assert.equal(x.verifications(),0);
 const use=x.choice('Use Attack Assistant');use.checked=true;use.events.change({isTrusted:true});
 await new Promise(resolve=>setImmediate(resolve));assert.equal(x.verifications(),1);
 x.shell.refresh();x.shell.refresh();await Promise.resolve();assert.equal(x.verifications(),1);
 await x.choice('Verify access').events.click({isTrusted:true});await new Promise(resolve=>setImmediate(resolve));assert.equal(x.verifications(),2);
 x.revoke();x.shell.refresh();assert.equal(x.host.children.length,0);assert.equal(x.requests.length,0);
});
