'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {developerGrant,projectDeveloperReport,createDeveloperDiagnosticsController,diagnosticRows,mountDeveloperDiagnostics}=require('../development/developer-diagnostics.cjs');
const now=1800000000000,auth='a'.repeat(64),permissions=['personal','reports'],actor=123;
const me={id:actor,permissions,developerDiagnostics:{version:1,enabled:true,audience:'developer',playerId:actor}};
const raw={version:1,asOf:now,worker:{status:'responding',deploymentVersion:'PRIVATE'},collector:{status:'healthy',observedAt:now-500},sync:{status:'verified',observedAt:now-200},transport:{scope:'worker-isolate-and-transport',observedAt:now,windowMinutes:60,providers:{torn:{attempted:5,failed:1,providerLimited:0,locallyThrottled:1},ffscouter:{attempted:0,failed:0,providerLimited:0,locallyThrottled:0}}}};
const click={isTrusted:true};
function fixture(handler=async()=>raw){
 let state={identity:{id:actor,member:true},verified:{id:actor,permissions},session:{id:actor,token:auth,expires:now+600000},connectionConsent:true,connectionEpoch:1,visible:true},clock=now,requests=0;
 const controller=createDeveloperDiagnosticsController({readState:()=>state,clock:()=>clock,clientVersion:'0.7.220',request:async(...args)=>{requests++;assert.deepEqual(args.slice(0,4),['developer-diagnostics','GET',auth,null]);return handler(...args);}});
 return {controller,admit(){return controller.acceptMe(controller.beginMe('me','GET',auth),me);},state(patch){state={...state,...patch};},clock(t){clock=t;},requests:()=>requests};
}
test('exact server grant only',()=>{assert.equal(developerGrant(me,actor),true);for(const value of [null,{...me,developerDiagnostics:null},{...me,developerDiagnostics:{...me.developerDiagnostics,playerId:9}},{...me,developerDiagnostics:{...me.developerDiagnostics,extra:true}},{...me,permissions:['personal']}])assert.equal(developerGrant(value,actor),false);});
test('fixed projection shows unknown deployment version, not raw payload',()=>{
 const report=projectDeveloperReport({...raw,collector:{status:'PRIVATE',observedAt:now-100},transport:{...raw.transport,providers:{torn:{attempted:-1,failed:'PRIVATE'}}}},now,'0.7.220');
 assert.equal(report.worker.deploymentVersion,null);assert.equal(report.collector.status,'unknown');assert.equal(report.transport.providers.torn.failed,null);
 assert.doesNotMatch(JSON.stringify(report),/PRIVATE/);assert.equal(projectDeveloperReport({...raw,version:2},now,'0.7.220'),null);
 assert.equal(projectDeveloperReport(raw,now+120001,'0.7.220'),null);assert.equal(diagnosticRows(report).find(x=>x[0]==='Deployed Worker version')[1],'Not verified');
});
test('no implicit request, no fake click, direct explicit guarded read',async()=>{
 const f=fixture();assert.equal(f.controller.snapshot().permitted,false);assert.equal(await f.controller.refresh(click),false);
 assert.equal(f.admit(),true);assert.equal(f.controller.snapshot().permitted,true);assert.equal(await f.controller.refresh({isTrusted:false}),false);
 assert.equal(f.requests(),0);assert.equal(await f.controller.refresh(click),true);assert.equal(f.requests(),1);assert.equal(f.controller.snapshot().status,'READY');
 assert.doesNotMatch(JSON.stringify(f.controller.snapshot()),/a{64}|PRIVATE/);
});
test('login, stale superseded me, missing grant, wrong token fail closed',()=>{
 const f=fixture(),c=f.controller;assert.equal(c.beginMe('session','PUT',auth),null);assert.equal(c.beginMe('me','GET','b'.repeat(64)),null);
 const t=c.beginMe('me','GET',auth),t2=c.beginMe('me','GET',auth);assert.equal(c.acceptMe(t,me),false);
 assert.equal(c.acceptMe(t2,{id:actor,permissions}),false);assert.equal(c.snapshot().permitted,false);
 const t3=c.beginMe('me','GET',auth);f.clock(now+120001);assert.equal(c.acceptMe(t3,me),false);assert.equal(c.snapshot().permitted,false);
});
test('session, permission, consent, expiry and account changes clear report',async()=>{
 for(const patch of [{connectionEpoch:2},{connectionConsent:false},{verified:{id:actor,permissions:['personal']}},{session:{id:actor,token:'b'.repeat(64),expires:now+600000}},{identity:{id:456,member:true}},{visible:false}]){
  const f=fixture();assert.equal(f.admit(),true);await f.controller.refresh(click);f.state(patch);assert.equal(f.controller.snapshot().report,null);assert.equal(f.controller.snapshot().permitted,false);
 }
 const f=fixture();f.admit();await f.controller.refresh(click);f.clock(now+120001);assert.equal(f.controller.snapshot().report,null);assert.equal(f.controller.snapshot().permitted,false);
});
test('dispatch fence rejects late navigation or permission revocation and duplicate requests',async()=>{
 let resolve,guard;const f=fixture((...args)=>{guard=args[4];return new Promise(r=>resolve=r);});f.admit();const p=f.controller.refresh(click);assert.equal(guard(),true);assert.equal(await f.controller.refresh(click),false);
 f.state({visible:false});assert.equal(guard(),false);resolve(raw);assert.equal(await p,false);assert.equal(f.controller.snapshot().report,null);assert.equal(f.requests(),1);
});
test('server withdrawal clears admission; generic errors fixed, no raw messages',async()=>{
 for(const status of [401,403,404,503]){const f=fixture(async()=>{throw Object.assign(Error('SECRET'),{status});});f.admit();assert.equal(await f.controller.refresh(click),false);assert.equal(f.controller.snapshot().report,null);assert.doesNotMatch(JSON.stringify(f.controller.snapshot()),/SECRET/);assert.equal(f.controller.snapshot().permitted,status===503);}
});
test('panel hides before admission, renders fixed labels after trusted refresh, removes on dispose',async()=>{
 const make=tag=>({tag,children:[],hidden:false,append(e){this.children.push(e);e.parent=this;},replaceChildren(){this.children=[];},setAttribute(){},addEventListener(k,fn){this[k]=fn;},removeEventListener(k){delete this[k];},remove(){this.parent.children=this.parent.children.filter(x=>x!==this);}});
 const parent=make('root'),document={createElement:make};const f=fixture();const timers=new Map();let n=0;const panel=mountDeveloperDiagnostics({parent,controller:f.controller,document,setTimer:(fn,delay)=>{assert.ok(delay>0);timers.set(++n,fn);return n;},clearTimer:id=>timers.delete(id)});const root=parent.children[0];assert.equal(root.hidden,true);f.admit();panel.paint();assert.equal(root.hidden,false);
 const button=root.children.find(x=>x.tag==='button');await button.click(click);assert.equal(f.requests(),1);
 const rows=root.children.at(-1).children;assert.ok(rows.some(r=>r.children[0].textContent==='Deployed Worker version'&&r.children[1].textContent==='Not verified'));
 assert.equal(timers.size,1);f.clock(now+120001);const [key,fn]=timers.entries().next().value;timers.delete(key);fn();assert.equal(root.hidden,true);assert.equal(root.children.at(-1).children.length,0);assert.equal(timers.size,0);panel.dispose();assert.equal(parent.children.length,0);
});

test('canonical boot adapter: actual scheduler admits exact original me, manual refresh, and revokes on navigation',async()=>{
 const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
 const source=fs.readFileSync(path.join(__dirname,'../src/features/settings/developer-diagnostics.js'),'utf8');
 const scheduler=fs.readFileSync(path.join(__dirname,'../src/core/api/worker-scheduler.js'),'utf8');
 const make=tag=>({tag,children:[],hidden:false,disabled:false,append(e){this.children.push(e);e.parent=this;},replaceChildren(){this.children=[];},setAttribute(){},addEventListener(k,fn){this[k]=fn;},removeEventListener(k){delete this[k];},remove(){this.parent.children=this.parent.children.filter(x=>x!==this);}});
 const settings=make('settings'),button=make('button'),status=make('p'),listeners=new Map();
 const events={addEventListener(type,fn){listeners.set(type,fn);},removeEventListener(type){listeners.delete(type);}};
 const clock={now:()=>now};
 const context={Date:clock,Promise,console,setTimeout:()=>1,clearTimeout:()=>{},identity:{id:actor,member:true},verified:{id:actor,permissions},session:{id:actor,token:auth,expires:now+600000},connectionEpoch:1,connecting:false,recognizing:false,identityWarning:false,panel:{hidden:false},identityBox:{hidden:false,dataset:{fsSettingsCategory:'advanced'}},document:{...events,hidden:false,hasFocus:()=>true,createElement:make},window:events,localStorage:{},fsVersion:'0.7.221',fsCacheSettings:settings,fsDeveloperAccessButton:button,fsDeveloperAccessStatus:status,validId:x=>Number.isSafeInteger(x)&&x>0,consentFor:()=>true,accessSignature:a=>JSON.stringify([a?.id,[...(a?.permissions||[])].sort()]),warWorkspaceActive:()=>false,V3:'https://fixture.invalid/',fsModulePilotTransportBegin:()=>null,fsModulePilotTransportComplete:()=>{},fsModulePilotTransportFail:()=>{},fsModulePilotTransportTransition:()=>{},workerHttp:async()=>({ok:true,data:me})};
 vm.createContext(context);vm.runInContext(source+'\n'+scheduler,context);
 let requests=0;context.workerHttp=async(url)=>{requests++;return {ok:true,data:url.endsWith('/me')?me:raw};};
 vm.runInContext('fsDeveloperSync()',context);assert.equal(settings.children.length,0);assert.equal(button.hidden,true);assert.equal(requests,0);
 await vm.runInContext("v3Request('me','GET',session.token,null)",context);assert.equal(requests,1);assert.equal(settings.children.length,1);assert.equal(settings.children[0].hidden,false);
 const refresh=settings.children[0].children.find(x=>x.tag==='button');await refresh.click(click);assert.equal(requests,2);
 assert.equal(settings.children[0].children.at(-1).children.length>0,true);
 context.identityBox.dataset.fsSettingsCategory='account';vm.runInContext('fsDeveloperSync()',context);assert.equal(settings.children[0].hidden,true);assert.equal(settings.children[0].children.at(-1).children.length,0);
 listeners.get('offline')?.();assert.equal(settings.children.length,0);
 context.identityBox.dataset.fsSettingsCategory='advanced';context.workerHttp=async()=>{requests++;return {ok:true,data:{id:actor,permissions}};};
 await vm.runInContext("v3Request('me','GET',session.token,null)",context);assert.equal(settings.children.length,0);assert.equal(button.hidden,true);assert.equal(requests,3);
});
