'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {prepareServerAdmittedTraining}=require('./server-admitted-training-candidate.cjs');
const {prepareTrainingRenewal}=require('./training-renewal-candidate.cjs');
const {readReadableBundle}=require('./readable-bundle.cjs');
const source=fs.readFileSync(path.resolve(__dirname,'../src/features/settings/module-pilot-lifecycle.js'),'utf8');
function fixture(enabled){
 const calls=[],env={fsDeveloperBegin:()=>null,fsDeveloperComplete(){},fsDeveloperFail(){},fsDeveloperSync(){},fsDeveloperTransition(){},Date,window:{},document:{},statusBarAnchor:()=>null,fsReadSharedGymSummary:()=>null,fsSubscribeSharedGymSummary:()=>()=>{},fsCreateTrainingContextRegistration:()=>({adapters:[],readPlan:()=>({mounts:[],services:[]})}),fsCreateVerifiedIntegrationSession:()=>({refresh:async()=>({status:'APPLIED'})}),validId:id=>Number.isSafeInteger(id)&&id>0,identity:{id:123,member:true},verified:{id:123,permissions:['personal','status_bar']},session:{id:123,token:'a'.repeat(64),expires:Date.now()+60000},connectionEpoch:1,consentFor:()=>true,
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


 // Exercise the actual generated browser factory and native gym boundary together.
const readPilotSource=p=>fs.readFileSync(path.resolve(__dirname,'../src/features',p),'utf8');
const bundle=readReadableBundle();
const start=bundle.indexOf('async function v3Request(route,'),end=bundle.indexOf('async function keyProof()',start);
assert.ok(start>=0&&end>start);
const realTransport=bundle.slice(start,end);
const sharedSources=[
 fs.readFileSync(path.resolve(__dirname,'../src/core/registry/integration-runtime.js'),'utf8'),
 readPilotSource('training/gym-summary.js'),
 readPilotSource('settings/module-pilot-runtime.js')
].join('\n');
const composedSource=sharedSources+'\n'+source.replace('function fsModulePilotApprovedPlayer(){return null;}','function fsModulePilotApprovedPlayer(){return 123;}');
class PilotNode extends EventTarget{
 constructor(tag,doc){super();this.tag=tag;this.ownerDocument=doc;this.children=[];this.disabled=false;this.checked=false;this.attrs={};this.isConnected=true;}
 append(...nodes){for(const node of nodes){node.parent=this;this.children.push(node);}}
 replaceChildren(...nodes){for(const node of this.children)node.parent=null;this.children=[];this.append(...nodes);}
 setAttribute(k,v){this.attrs[k]=v;}
 closest(){return null;}
 getClientRects(){return [1];}
 focus(){this.ownerDocument.activeElement=this;}
 remove(){if(this.parent){this.parent.children=this.parent.children.filter(node=>node!==this);this.parent=null;}}
}
function integratedFixture(coordinated=false,renewal=false){
 const calls=[],gymCalls=[],now=Date.now(),doc=new EventTarget(),win=new EventTarget(),timers=new Map();
 let timerId=0;const expiryTimers=new Map();doc.activeElement=null;doc.hidden=false;doc.hasFocus=()=>true;
 win.location={href:'https://www.torn.com/gym.php'};
 win.setInterval=fn=>{timers.set(++timerId,fn);return timerId;};win.clearInterval=id=>timers.delete(id);
 doc.createElement=tag=>new PilotNode(tag,doc);
 const display=doc.createElement('div'),gymHost=doc.createElement('main'),barTrainCell={hidden:false,setAttribute(){}};
 const store=()=>{const entries=new Map();return {getItem:key=>entries.get(key)??null,setItem:(key,value)=>entries.set(key,value),removeItem:key=>entries.delete(key)};};
 let record={userId:'123',version:1,revision:0,values:{'training.gym-summary':true}},hold=null;
 let grant={id:123,permissions:['personal','status_bar'],modulePreferencePilot:{version:1,enabled:true,modules:['training.gym-summary']}},meFailure=null;const meCalls=[];
 let clock=now,loginHint=true,savedSession=null,loginCalls=0;
 const env={fsDeveloperBegin:()=>null,fsDeveloperComplete(){},fsDeveloperFail(){},fsDeveloperSync(){},fsDeveloperTransition(){},Date,URL,AbortController,performance:{now:()=>Date.now()},setTimeout:(fn,delay)=>{expiryTimers.set(++timerId,{fn,delay});return timerId;},clearTimeout:id=>expiryTimers.delete(id),window:win,document:doc,validId:id=>Number.isSafeInteger(id)&&id>0,
  identity:{id:123,member:true},verified:{id:123,permissions:['personal','status_bar'],war:{phase:'training'}},
  session:{id:123,token:'a'.repeat(64),expires:now+60000},connectionEpoch:1,consentFor:()=>true,
  identityBox:{hidden:false,dataset:{fsSettingsCategory:'appearance'}},fsDisplaySettings:display,
  make:(tag,text,parent)=>{const node=doc.createElement(tag);parent.append(node);return node;},
  fsDsSwitch:(parent,options)=>{const node=doc.createElement('input');node.checked=options.checked;parent.append(node);return node;},
  statusBarAnchor:()=>gymHost,paintStatusBar:()=>{},statusBarAllowed:()=>env.verified.permissions.includes('status_bar'),
  barTrainCell,barData:{classList:{toggle(){}}},barValues:{trains:{textContent:'',style:{}}},
  localStorage:store(),sessionStorage:store(),location:{pathname:'/gym.php'},
  warWorkspaceActive:()=>false,fsChristmasDisplayMode:()=>'',fsOtherActiveEvent:()=>false,fsWarEnergy:()=>100,
  fsReadPublicReference:async()=>{gymCalls.push('catalog');return {body:{gyms:[{id:1,name:'Gym',energy_cost:10}]},observedAt:now};},
  fsReadTornUrl:()=>{throw Error('Unexpected reference request');},
  tornRead:async()=>{gymCalls.push('gym');return {gym:{id:1}};},
  v3Request:async(route,method,auth,body)=>{
   assert.equal(route,'module-preferences');assert.equal(auth,'a'.repeat(64));calls.push(method);
   if(method==='PUT'){assert.equal(body.expectedRevision,record.revision);record={...record,revision:record.revision+1,values:{...record.values,...body.patch}};}
   const response=JSON.parse(JSON.stringify(record));
   if(hold){const pending=hold;hold=null;await pending;}
   return response;
  }
 };
 const requestPreference=env.v3Request;
 if(renewal){env.Date=class extends Date{static now(){return clock;}};env.performance={now:()=>clock};}
 env.V3='https://fixture.invalid/';
 env.workerHttp=async(url,method,headers,body)=>{
  const route=url.slice(env.V3.length);
  if(renewal&&route==='session'){loginCalls++;assert.match(headers.Authorization,/^ApiKey /);return {ok:true,data:{id:123,permissions:['personal','status_bar'],token:'a'.repeat(64),expires:clock+1200000,war:{phase:'training'},...(loginHint?{modulePreferencePilotHint:1}:{})}};}
  assert.equal(headers.Authorization,'Bearer '+env.session.token);
  if(route==='me'){meCalls.push(method);return meFailure?{ok:false,status:meFailure,data:{error:'unavailable'}}:{ok:true,data:grant};}
  return {ok:true,data:await requestPreference(route,method,env.session.token,body?JSON.parse(body):null)};
 };
 const candidate=renewal?prepareTrainingRenewal({lifecycle:source,connection:fs.readFileSync(path.resolve(__dirname,'../src/core/connection/session.js'),'utf8')}):null;
 let api;
 if(renewal){
  const noop=()=>{},zero=()=>0,off=()=>false;
  Object.assign(env,{session:null,verified:null,connecting:false,identityKeyProof:null,sessionCache:'session',resumeCache:'resume',readSession:()=>savedSession,writeSession:(key,value)=>{if(key==='session')savedSession=value;},PDA_KEY:'abcdefghijklmnop',SESSION_POLICY:'fixture',lastSessionAttempt:0,fsTornGuard:noop,gymConsentFor:off,resourceConsentFor:off,activityConsentFor:off,stackingEnergyConsentFor:off,stackingDrugConsentFor:off,setGymWithdrawalPending:noop,gymWithdrawalPending:off,fsTornCooldownUntil:zero,warMode:d=>d?.phase,accessSignature:d=>JSON.stringify(d?.permissions),clearPageCache:noop,fsCacheStorage:{init:async()=>{}},setReliabilityWarning:noop,fsRestoreNavSnapshot:noop,updateBriefingNotice:noop,fsWarDisplayState:noop,fsQueueLiveTacticalRefresh:noop,fsPollNativeMember:noop,fsUiValid:off,fsUiRoute:null,activeFeature:null,warViewNodes:null,clearProfile:noop,renderFeatureAccess:noop,syncProfile:noop,identityNote:{},clearOrders:noop,current:{},note:{},status:{},metrics:{},phaseName:x=>x,updateBar:noop,hideBar:noop,refreshRecommendation:noop,refreshDevelopmentAlerts:noop,drawIdentity:()=>api.sync(),temporaryWorkerError:off,invalidateConnection:()=>{env.session=null;env.verified=null;env.connectionEpoch++;},v3:(route,method='GET',auth=env.session?.token,body=null)=>api.request(route,method,auth,body)});
 }
 const runtime=renewal?sharedSources+'\n'+candidate.lifecycle+'\n'+realTransport+'\n'+candidate.connection:coordinated?sharedSources+'\n'+prepareServerAdmittedTraining(source)+'\n'+realTransport:composedSource;
 api=vm.runInNewContext(runtime+'\n({sync:fsSyncModulePilotSettings,view:()=>fsModulePilotView,instance:()=>fsModulePilotInstance,paint:fsPaintGymTrains,enabled:fsGymSummaryEnabled,refresh:fsRefreshGymReading,notify:fsNotifySharedGymSummary,coordinatedView:()=>fsModulePilotCoordinatedView,consent:fsModulePilotConsentState,owner:()=>fsModulePilotTransportOwner,transition:fsModulePilotTransportTransition,begin:fsModulePilotTransportBegin,complete:fsModulePilotTransportComplete,request:v3Request,legacyGate:fsModulePilotApprovedPlayer'+(renewal?',connect,refreshView:()=>fsModulePilotRefreshView':'')+'})',env);
 return {api,env,calls,gymCalls,now,barTrainCell,display,gymHost,timers,expiryTimers,meCalls,loginCalls:()=>loginCalls,seedResume:()=>{savedSession={id:123,token:'a'.repeat(64),expires:clock+1200000};},setLoginHint:v=>{loginHint=v;},advance:ms=>{clock+=ms;},setGrant:v=>{grant=v;},setMeFailure:v=>{meFailure=v;},holdNext(){let release;hold=new Promise(resolve=>{release=resolve;});return release;}};
}
const settlePilot=()=>new Promise(resolve=>setImmediate(resolve));
function descendants(node,tag){return [...(node.tag===tag?[node]:[]),...node.children.flatMap(child=>descendants(child,tag))];}
test('composed pilot: explicit load and edit suppress gym display and module reads across Settings and Torn navigation',async()=>{
 const f=integratedFixture();f.api.sync();assert.deepEqual(f.calls,[]);
 const view=f.api.view();view.opt.checked=true;view.opt.onchange();assert.deepEqual(f.calls,[]);
 descendants(view.host,'button')[0].dispatchEvent(new Event('click'));await settlePilot();
 assert.deepEqual(f.calls,['GET']);assert.equal(f.api.enabled(),true);
 const control=descendants(view.host,'input')[0];assert.equal(control.checked,true);assert.equal(control.disabled,false);
 control.checked=false;control.dispatchEvent(new Event('change'));await settlePilot();
 assert.deepEqual(f.calls,['GET','GET','PUT']);assert.equal(f.api.enabled(),false);
 f.api.paint(f.now,'training');assert.equal(f.barTrainCell.hidden,true);
 await f.api.refresh(f.now);assert.deepEqual(f.gymCalls,[]);
 f.env.identityBox.dataset.fsSettingsCategory='advanced';f.api.sync();assert.equal(f.api.view(),null);
 f.env.location.pathname='/factions.php';await f.api.refresh(f.now);assert.deepEqual(f.gymCalls,[]);
 f.env.identityBox.dataset.fsSettingsCategory='appearance';f.api.sync();assert.equal(descendants(f.api.view().host,'input')[0].checked,false);
 assert.deepEqual(f.calls,['GET','GET','PUT']);
 control.dispatchEvent(new Event('change'));await settlePilot();assert.deepEqual(f.calls,['GET','GET','PUT']);
 f.env.verified.permissions=[];f.api.sync();f.api.paint(f.now,'training');assert.equal(f.api.instance(),null);assert.equal(f.barTrainCell.hidden,true);
 await f.api.refresh(f.now);assert.deepEqual(f.gymCalls,[]);
});
test('composed pilot: a delayed read cannot attach preferences or controls after session revocation',async()=>{
 const f=integratedFixture();f.api.sync();const view=f.api.view();
 view.opt.checked=true;view.opt.onchange();const release=f.holdNext();
 descendants(view.host,'button')[0].dispatchEvent(new Event('click'));assert.deepEqual(f.calls,['GET']);
 f.env.session=null;f.env.verified.permissions=[];f.env.connectionEpoch++;f.api.sync();
 assert.equal(f.api.instance(),null);assert.equal(f.display.children.length,0);
 release();await settlePilot();assert.equal(f.api.view(),null);assert.equal(f.display.children.length,0);
 f.api.paint(f.now,'training');assert.equal(f.barTrainCell.hidden,true);await f.api.refresh(f.now);assert.deepEqual(f.gymCalls,[]);
 assert.deepEqual(f.calls,['GET']);
});

test('Settings lifecycle owns one admitted integration observer and retires it on opt-out and permission loss',async()=>{
 const f=integratedFixture();f.api.sync();assert.equal(f.timers.size,0);
 let view=f.api.view();view.opt.checked=true;view.opt.onchange();await settlePilot();
 assert.equal(f.timers.size,1);assert.deepEqual(f.calls,[]);
 f.env.identityBox.hidden=true;f.api.sync();await settlePilot();assert.equal(f.timers.size,1);
 f.env.identityBox.hidden=false;f.api.sync();await settlePilot();assert.equal(f.timers.size,1);
 view=f.api.view();view.opt.checked=false;view.opt.onchange();await settlePilot();assert.equal(f.timers.size,0);
 view.opt.checked=true;view.opt.onchange();await settlePilot();assert.equal(f.timers.size,1);
 f.env.session={...f.env.session,token:'b'.repeat(64)};f.api.sync();await settlePilot();assert.equal(f.timers.size,0);assert.equal(f.api.view().opt.checked,false);
 view=f.api.view();view.opt.checked=true;view.opt.onchange();await settlePilot();assert.equal(f.timers.size,1);
 f.env.verified.permissions=[];f.api.sync();await settlePilot();assert.equal(f.timers.size,0);assert.equal(f.api.view(),null);assert.deepEqual(f.calls,[]);assert.deepEqual(f.gymCalls,[]);
});

test('Settings-controlled Training mount requires a confirmed preference, cleans up and reuses the native cache',async()=>{
 const f=integratedFixture(),panel=()=>f.gymHost.children.find(n=>n.attrs['data-fs-module']==='training.gym-context');
 f.env.sessionStorage.setItem('factionstaxx-active-gym-v1:123',JSON.stringify({owner:123,at:f.now,cost:10,name:'Example gym'}));
 f.api.sync();const view=f.api.view();view.opt.checked=true;view.opt.onchange();await settlePilot();
 assert.equal(panel(),undefined);assert.deepEqual(f.calls,[]);
 descendants(view.host,'button')[0].dispatchEvent(new Event('click'));await settlePilot();
 assert.ok(panel());assert.equal(panel().children[2].textContent,'10 available trains');
 f.env.fsWarEnergy=()=>80;f.api.notify();assert.equal(panel().children[2].textContent,'8 available trains');
 const control=descendants(view.host,'input')[0];control.checked=false;control.dispatchEvent(new Event('change'));await settlePilot();
 assert.equal(panel(),undefined);assert.deepEqual(f.calls,['GET','GET','PUT']);
 const enable=descendants(view.host,'input')[0];enable.checked=true;enable.dispatchEvent(new Event('change'));await settlePilot();
 assert.ok(panel());
 f.env.window.location.href='https://www.torn.com/item.php';f.env.location.pathname='/item.php';
 f.env.window.dispatchEvent(new Event('popstate'));await settlePilot();assert.equal(panel(),undefined);
 f.env.window.location.href='https://www.torn.com/gym.php';f.env.location.pathname='/gym.php';
 f.env.window.dispatchEvent(new Event('popstate'));await settlePilot();assert.ok(panel());
 f.env.verified.war.phase='war';f.api.notify();assert.equal(panel().hidden,true);
 f.api.sync();await settlePilot();assert.equal(panel(),undefined);
 f.env.verified.war.phase='training';f.api.sync();await settlePilot();assert.ok(panel());
 f.env.verified.permissions=[];f.api.sync();await settlePilot();
 assert.equal(panel(),undefined);assert.equal(f.timers.size,0);assert.deepEqual(f.gymCalls,[]);
});

async function grantCoordinated(f){
 await f.api.request('me','GET',f.env.session.token,null);
 assert.equal(f.api.legacyGate(),null);
 assert.ok(f.api.coordinatedView());
}
test('coordinated actual Settings switch requires fresh grant and explicit consent, preserves controller on close and retires on opt-out',async()=>{
 const f=integratedFixture(true);f.api.sync();assert.equal(f.api.coordinatedView(),null);
 await grantCoordinated(f);let view=f.api.coordinatedView();assert.ok(view);assert.equal(view.opt.checked,false);assert.equal(f.api.instance(),null);assert.deepEqual(f.calls,[]);
 view.opt.checked=true;view.opt.onchange();await settlePilot();
 assert.equal(f.api.consent().preferenceConsent,true);assert.equal(f.api.instance(),null);assert.deepEqual(f.calls,[]);
 descendants(view.host,'button')[0].dispatchEvent(new Event('click'));await settlePilot();
 const input=descendants(view.host,'input')[0];input.checked=false;input.dispatchEvent(new Event('change'));await settlePilot();
 assert.equal(f.api.enabled(),false);assert.deepEqual(f.calls,['GET','GET','PUT']);
 f.env.identityBox.hidden=true;f.api.sync();assert.equal(f.api.coordinatedView(),null);assert.equal(f.api.enabled(),false);
 f.env.identityBox.hidden=false;f.api.sync();view=f.api.coordinatedView();assert.equal(view.opt.checked,true);assert.equal(descendants(view.host,'input')[0].checked,false);assert.deepEqual(f.calls,['GET','GET','PUT']);
 view.opt.checked=false;view.opt.onchange();assert.equal(f.api.consent().preferenceConsent,false);assert.equal(f.api.coordinatedView(),null);assert.equal(f.api.enabled(),true);
 await f.api.owner().lifecycle.whenSettled();assert.equal(f.timers.size,0);assert.equal(f.expiryTimers.size,0);
 view.opt.checked=true;view.opt.onchange();assert.equal(f.api.consent().preferenceConsent,false);
 await grantCoordinated(f);assert.equal(f.api.coordinatedView().opt.checked,false);assert.deepEqual(f.calls,['GET','GET','PUT']);f.api.transition();
});
test('coordinated actual switch rejects late load after authority transition and does not replay consent',async()=>{
 const f=integratedFixture(true);await grantCoordinated(f);const view=f.api.coordinatedView();view.opt.checked=true;view.opt.onchange();
 const release=f.holdNext();descendants(view.host,'button')[0].dispatchEvent(new Event('click'));assert.deepEqual(f.calls,['GET']);
 f.api.transition();release();await settlePilot();await f.api.owner().lifecycle.whenSettled();
 assert.equal(f.api.coordinatedView(),null);assert.equal(f.display.children.length,0);assert.equal(f.api.enabled(),true);
 assert.equal(f.api.consent().preferenceConsent,false);assert.equal(f.timers.size,0);assert.deepEqual(f.calls,['GET']);
 await grantCoordinated(f);assert.equal(f.api.coordinatedView().opt.checked,false);f.api.transition();
});

test('server-admitted candidate: no grant, wrong account, missing capability, and failed refresh remove unconsented view',async()=>{
 const f=integratedFixture(true),admit=()=>f.api.request('me','GET',f.env.session.token,null);
 const grant={id:123,permissions:['personal','status_bar'],modulePreferencePilot:{version:1,enabled:true,modules:['training.gym-summary']}};
 f.env.verified.modulePreferencePilot=grant.modulePreferencePilot;
 f.api.sync();assert.equal(f.api.coordinatedView(),null);
 for(const denial of [{id:123,permissions:grant.permissions},{...grant,id:456},{...grant,permissions:['personal']},{...grant,modulePreferencePilot:{...grant.modulePreferencePilot,modules:['training.gym-summary','other']}}]){
  f.setGrant(grant);await admit();assert.ok(f.api.coordinatedView());
  f.setGrant(denial);await admit();assert.equal(f.api.coordinatedView(),null);
  assert.equal(f.expiryTimers.size,0);
 }
 f.setGrant(grant);await admit();const stale=f.api.coordinatedView();
 f.setMeFailure(503);await assert.rejects(admit(),/unavailable/);
 assert.equal(f.api.coordinatedView(),null);assert.equal(f.expiryTimers.size,0);
 stale.opt.checked=true;stale.opt.onchange();
 assert.equal(f.api.consent().preferenceConsent,false);assert.deepEqual(f.calls,[]);
 assert.equal(f.timers.size,0);assert.equal(f.meCalls.length,10);
});
test('server-admitted candidate: fresh grant mounts real contextual training only after explicit load and removes it on revocation',async()=>{
 const f=integratedFixture(true),panel=()=>f.gymHost.children.find(n=>n.attrs['data-fs-module']==='training.gym-context');
 f.env.sessionStorage.setItem('factionstaxx-active-gym-v1:123',JSON.stringify({owner:123,at:f.now,cost:10,name:'Example gym'}));
 await grantCoordinated(f);const view=f.api.coordinatedView();
 assert.equal(panel(),undefined);assert.deepEqual(f.calls,[]);
 view.opt.checked=true;view.opt.onchange();await settlePilot();assert.equal(panel(),undefined);
 descendants(view.host,'button')[0].dispatchEvent(new Event('click'));await settlePilot();
 assert.ok(panel());assert.equal(panel().children[2].textContent,'10 available trains');
 f.env.window.location.href='https://www.torn.com/item.php';f.env.location.pathname='/item.php';
 f.env.window.dispatchEvent(new Event('popstate'));await settlePilot();assert.equal(panel(),undefined);
 f.env.window.location.href='https://www.torn.com/gym.php';f.env.location.pathname='/gym.php';
 f.env.window.dispatchEvent(new Event('popstate'));await settlePilot();assert.ok(panel());
 f.setGrant({id:123,permissions:['personal','status_bar']});
 await f.api.request('me','GET',f.env.session.token,null);await f.api.owner().lifecycle.whenSettled();
 assert.equal(panel(),undefined);assert.equal(f.api.coordinatedView(),null);
 assert.equal(f.api.consent().preferenceConsent,false);assert.equal(f.timers.size,0);
 assert.deepEqual(f.calls,['GET']);assert.deepEqual(f.gymCalls,[]);assert.equal(f.meCalls.length,2);
});

test('server-admitted candidate: expiry removes the unconsented switch even without focus or further requests',async()=>{
 const f=integratedFixture(true);await grantCoordinated(f);
 const old=f.api.coordinatedView();assert.equal(f.expiryTimers.size,1);
 const [id,timer]=[...f.expiryTimers.entries()][0];f.expiryTimers.delete(id);timer.fn();
 assert.equal(f.api.coordinatedView(),null);assert.equal(f.api.consent().preferenceConsent,false);
 old.opt.checked=true;old.opt.onchange();
 assert.equal(f.api.consent().preferenceConsent,false);assert.deepEqual(f.calls,[]);assert.equal(f.meCalls.length,1);
});

test('renewal candidate: actual connect installs verified state before one hinted fresh bearer admission',async()=>{
 const f=integratedFixture(true,true);
 await f.api.connect();await settlePilot();
 assert.equal(f.loginCalls(),1);assert.deepEqual(f.meCalls,['GET']);
 assert.ok(f.api.coordinatedView());assert.equal(f.api.coordinatedView().opt.checked,false);
 assert.equal(f.api.legacyGate(),null);assert.equal(f.expiryTimers.size,1);assert.deepEqual(f.calls,[]);
 const view=f.api.coordinatedView();view.opt.checked=true;view.opt.onchange();await settlePilot();
 assert.equal(f.expiryTimers.size,2);
 const renewal=[...f.expiryTimers.entries()].find(([,timer])=>timer.delay===45000);assert.ok(renewal);
 f.advance(45000);f.expiryTimers.delete(renewal[0]);renewal[1].fn();await settlePilot();
 assert.deepEqual(f.meCalls,['GET','GET']);assert.ok(f.api.coordinatedView());assert.equal(f.api.consent().preferenceConsent,true);
 f.env.document.hidden=true;f.env.document.dispatchEvent(new Event('visibilitychange'));assert.equal(f.expiryTimers.size,1);
 f.api.transition();await f.api.owner().lifecycle.whenSettled();assert.equal(f.expiryTimers.size,0);
 assert.equal(f.api.coordinatedView(),null);assert.equal(f.api.refreshView(),null);assert.deepEqual(f.calls,[]);
});
test('renewal candidate: ordinary login has no extra bearer read, timer, or Settings pilot',async()=>{
 const f=integratedFixture(true,true);f.setLoginHint(false);
 await f.api.connect();await settlePilot();
 assert.equal(f.loginCalls(),1);assert.deepEqual(f.meCalls,[]);assert.equal(f.api.owner(),null);
 assert.equal(f.api.coordinatedView(),null);assert.equal(f.api.refreshView(),null);assert.equal(f.expiryTimers.size,0);
});
test('renewal candidate: unconsented expiry offers owner-only manual recheck, no automatic poll',async()=>{
 const f=integratedFixture(true,true);await f.api.connect();await settlePilot();
 const [id,timer]=[...f.expiryTimers.entries()][0];f.advance(60000);f.expiryTimers.delete(id);timer.fn();
 assert.equal(f.api.coordinatedView(),null);const retry=f.api.refreshView();assert.ok(retry);
 assert.deepEqual(f.meCalls,['GET']);assert.equal(f.expiryTimers.size,0);
 await retry.button.onclick();await settlePilot();assert.deepEqual(f.meCalls,['GET','GET']);assert.ok(f.api.coordinatedView());
 assert.equal(f.api.coordinatedView().opt.checked,false);assert.equal(f.api.refreshView(),null);
 f.api.transition();await retry.button.onclick();assert.equal(f.meCalls.length,2);
});

test('renewal candidate: restored session needs a post-verification dispatch, ordinary resume does not',async()=>{
 const f=integratedFixture(true,true);f.seedResume();
 await f.api.connect();await settlePilot();
 assert.equal(f.loginCalls(),0);assert.deepEqual(f.meCalls,['GET','GET']);assert.ok(f.api.coordinatedView());f.api.transition();
 const ordinary=integratedFixture(true,true);ordinary.seedResume();ordinary.setGrant({id:123,permissions:['personal','status_bar']});
 await ordinary.api.connect();await settlePilot();
 assert.equal(ordinary.loginCalls(),0);assert.deepEqual(ordinary.meCalls,['GET']);
 assert.equal(ordinary.api.coordinatedView(),null);assert.equal(ordinary.api.refreshView(),null);assert.equal(ordinary.expiryTimers.size,0);
});
