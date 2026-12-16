'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createRrPilotController}=require('./casino-rr-pilot-controller.cjs');
const {createRrPilotView}=require('./casino-rr-pilot-view.cjs');
class Node{
 constructor(tag='',text=null){this.children=[];this.dataset={};this.tag=tag;this.textContent=text;this.events={};this.disabled=false;}
 addEventListener(name,fn){this.events[name]=fn;}
 async fire(name){return this.events[name]?.();}
 appendChild(n){n.parent=this;this.children.push(n);return n;}
 setAttribute(){}
 remove(){if(this.parent){this.parent.children=this.parent.children.filter(n=>n!==this);this.parent=null;}}
}
const id=11,token='a'.repeat(64),key='SyntheticKey1234',clock=1000000,q={from:1,to:1000,groupBy:'day',inactivitySeconds:1800};
const input={version:1,confirmed:true,from:1,to:1000};
const report=(owner=id,generation=2)=>({version:1,owner,generation,query:{...q},report:{scope:'rr-settled-outcomes-v1',financialCoverageVerified:false,
 coverage:{from:1,to:1000,coveredSeconds:0,totalSeconds:1000,state:'missing',gaps:[{from:1,to:1000}]},
 calendar:[{period:'1970-01-01',from:1,to:1000,coverage:'missing',coveredSeconds:0,totalSeconds:1000,observed:0,wins:0,losses:0,count:null}],sessions:[]}});
const receipt=(owner=id,generation=2)=>({status:200,ok:true,data:{version:1,owner,generation,result:{status:'OBSERVED',pages:1,inserted:1,duplicates:0,providerEndObserved:true,outcomeCoverageVerified:false,financialCoverageVerified:false}}});
function fixture(overrides={}){
 const state={casinoEnabled:true,privacyTransportEnabled:true,foreground:true,connectionConsent:true,
  identity:{id,member:true},verified:{id,permissions:['personal']},session:{id,token,expires:clock+60000},connectionEpoch:1,admissionEpoch:1,consentEpoch:1,
  historyConsent:true,historyGeneration:99,casinoGrant:{owner:id,allowed:true,expiresAt:clock+60000}};
 const host=new Node(),listeners=new Set(),timers=new Map(),calls=[],sends=[];let readKeys=0,seq=0,w=clock,e=0,server={version:1,owner:id,generation:1,enabled:false},response=null,sendResponse=null;
 const authority={readState:()=>state,subscribe(fn){listeners.add(fn);return ()=>listeners.delete(fn);}};
 const make=(tag,text,parent)=>{const n=new Node(tag,text);if(parent)parent.appendChild(n);return n;};
 const scheduleExpiry=(fn,ms)=>{const k=++seq;timers.set(k,{fn,ms});return k;},cancelExpiry=k=>timers.delete(k);
 const controller=createRrPilotController({enabled:true,privacyEnabled:true,authority,
  request:async(route,method,auth,body)=>{calls.push([route,method,auth,body]);if(response)return response(route,method,auth,body);
   if(route==='casino-history-consent'){if(method==='PUT'){assert.equal(body.expectedGeneration,server.generation);server={...server,generation:server.generation+1,enabled:true};}return server;}
   if(route==='casino-history-withdrawal'){server={...server,generation:server.generation+1,enabled:false};return {version:1,withdrawn:true};}
   return report(server.owner,server.generation);
  },
  send:async(...args)=>{sends.push(args);return sendResponse?sendResponse():receipt(server.owner,server.generation);},
  readKey:()=>{readKeys++;return key;},make,toolbar(){},metricCard(){},setWorkspaceState(){},
  now:()=>w,elapsedNow:()=>e,scheduleExpiry,cancelExpiry,...overrides});
 return {state,host,listeners,timers,calls,sends,controller,authority,make,scheduleExpiry,cancelExpiry,now:()=>w,keys:()=>readKeys,advance:(dw,de=dw)=>{w+=dw;e+=de;},notify:()=>{for(const fn of [...listeners])fn();},respond:fn=>{response=fn;},sendRespond:fn=>{sendResponse=fn;}};
}
test('pilot is off by default and never trusts pre-supplied history grant or settings consent',async()=>{
 const off=fixture({enabled:undefined,privacyEnabled:undefined});assert.equal(off.controller.open(off.host).status,'UNAVAILABLE');assert.equal(off.listeners.size,0);
 const f=fixture(),p=f.controller.open(f.host);assert.equal(p.status,'OPEN');
 assert.equal(p.model().consent,null);assert.equal(p.model().canImport,false);
 assert.equal((await p.loadReport(q)).status,'ACCESS_REQUIRED');assert.equal((await p.importRange(input)).status,'UNAVAILABLE');
 assert.equal(f.calls.length,0);assert.equal(f.sends.length,0);assert.equal(f.keys(),0);
 assert.equal((await p.optIn()).status,'ACCESS_REQUIRED');assert.equal(f.calls.length,0);
 p.dispose();assert.equal(f.listeners.size,0);
});
test('explicit consent, import and report share one owner grant with no implicit refresh',async()=>{
 const f=fixture(),p=f.controller.open(f.host);
 assert.equal((await p.checkConsent()).status,'READY');assert.equal(p.model().consent,false);assert.equal(p.model().canOptIn,true);
 assert.equal((await p.optIn()).status,'SAVED');assert.equal(p.model().canImport,true);
 assert.deepEqual(f.calls.slice(0,2),[['casino-history-consent','GET',token,null],['casino-history-consent','PUT',token,{version:1,expectedGeneration:1,enabled:true}]]);
 const imported=await p.importRange(input);assert.equal(imported.status,'OBSERVED');assert.equal(imported.record.inserted,1);assert.equal(imported.record.financialCoverageVerified,false);
 assert.equal(f.calls.length,2);assert.equal(f.sends.length,1);assert.equal(f.host.children.length,0);
 assert.equal(f.sends[0][0],'casino-rr-import');assert.equal(f.sends[0][2]['X-CoreStaxx-Casino-Key'],'ApiKey '+key);
 assert.equal((await p.loadReport(q)).status,'MOUNTED');assert.equal(f.calls[2][0],'casino-rr-history?from=1&to=1000&groupBy=day&inactivitySeconds=1800');
 assert.equal(f.host.children.length,1);assert.ok(!JSON.stringify([p.model(),imported]).includes(token));assert.ok(!JSON.stringify(imported).includes(key));
 assert.equal((await p.withdraw()).status,'WITHDRAWN');assert.equal(f.host.children.length,0);assert.equal(p.model().consent,null);
 assert.equal((await p.loadReport(q)).status,'ACCESS_REQUIRED');assert.equal(f.calls.length,4);
 assert.equal(f.controller.close().status,'CLOSED');assert.equal(f.listeners.size,0);assert.equal(f.timers.size,0);
});
test('owner mismatch, observed grant expiry or permission/connection transition removes private content',async()=>{
 for(const change of [f=>{f.state.identity={id:22,member:true};f.notify();},f=>{f.state.verified.permissions=[];f.notify();},f=>{f.state.foreground=false;},f=>f.advance(30000)]){
  const f=fixture(),p=f.controller.open(f.host);await p.checkConsent();await p.optIn();assert.equal((await p.loadReport(q)).status,'MOUNTED');
  change(f);assert.equal(p.model().canRead,false);assert.equal(f.host.children.length,0);f.controller.close();assert.equal(f.timers.size,0);
 }
 const f=fixture(),p=f.controller.open(f.host);f.respond(()=>({version:1,owner:22,generation:2,enabled:true}));
 assert.equal((await p.checkConsent()).status,'FAILED');assert.equal(p.model().canRead,false);assert.equal(f.keys(),0);
});
test('withdrawal immediately clears a mounted report and fences concurrent import even if reply is late',async()=>{
 const f=fixture(),p=f.controller.open(f.host);await p.checkConsent();await p.optIn();await p.loadReport(q);
 let finish;f.sendRespond(()=>new Promise(r=>{finish=r;}));const ongoing=p.importRange(input);assert.equal(p.model().busy,true);
 assert.equal((await p.importRange(input)).status,'BUSY');
 assert.equal((await p.withdraw()).status,'WITHDRAWN');assert.equal(f.host.children.length,0);
 finish(receipt());assert.equal((await ongoing).status,'STALE');assert.equal(p.model().canRead,false);assert.equal(f.sends.length,1);
});
test('authority replacement cannot dispatch a second import until the old transport settles',async()=>{
 const f=fixture(),p=f.controller.open(f.host);await p.checkConsent();await p.optIn();let finish;
 f.sendRespond(()=>new Promise(r=>{finish=r;}));const old=p.importRange(input);
 f.state.connectionEpoch++;f.notify();assert.equal(p.model().status,'STALE');assert.equal(f.listeners.size,0);
 const replacement=f.controller.open(f.host);assert.equal(replacement.status,'OPEN');await replacement.checkConsent();
 assert.equal(replacement.model().canImport,false);assert.equal((await replacement.importRange(input)).status,'BUSY');
 finish(receipt());assert.equal((await old).status,'STALE');assert.equal(replacement.model().canImport,true);
 f.controller.dispose();assert.equal(f.listeners.size,0);
});
test('privacy-only scope can withdraw without personal history permission, no history request or key access',async()=>{
 const f=fixture();f.state.casinoEnabled=false;f.state.verified.permissions=[];const p=f.controller.open(f.host);
 assert.equal(p.status,'OPEN');assert.equal(p.model().canCheck,false);assert.equal(p.model().canWithdraw,true);
 assert.equal((await p.checkConsent()).status,'UNAVAILABLE');assert.equal((await p.withdraw()).status,'WITHDRAWN');
 assert.deepEqual(f.calls,[['casino-history-withdrawal','PUT',token,{version:1,enabled:false}]]);assert.equal(f.keys(),0);
});
function nodes(root){return [root,...root.children.flatMap(nodes)];}
function buildView(f){return createRrPilotView({controller:f.controller,authority:f.authority,make:f.make,toolbar(){},now:f.now,scheduleExpiry:f.scheduleExpiry,cancelExpiry:f.cancelExpiry});}
test('pilot view offers explicit actions, requires manual confirmation, and never automatically loads or imports',async()=>{
 const f=fixture(),view=buildView(f),m=view.mount(f.host);assert.equal(m.status,'MOUNTED');assert.equal(f.calls.length,0);assert.equal(f.sends.length,0);
 const find=text=>nodes(f.host).find(n=>n.textContent===text),check=find('Check private access'),optIn=find('Allow history sync'),withdraw=find('Pause history sync'),imp=find('Import observations'),read=find('Load report');
 const confirm=nodes(f.host).find(n=>n.type==='checkbox');
 assert.equal(check.disabled,false);assert.equal(optIn.disabled,true);assert.equal(imp.disabled,true);assert.equal(read.disabled,true);
 await imp.fire('click');assert.equal(f.sends.length,0);
 await check.fire('click');assert.equal(optIn.disabled,false);await optIn.fire('click');
 assert.equal(read.disabled,false);assert.equal(imp.disabled,true);
 confirm.checked=true;await confirm.fire('change');assert.equal(imp.disabled,false);
 await imp.fire('click');assert.equal(f.sends.length,1);assert.equal(f.calls.length,2);assert.equal(confirm.checked,false);assert.equal(imp.disabled,true);
 assert.ok(find('Import completed. Select Load report to view observations.'));
 await read.fire('click');assert.equal(f.calls.length,3);assert.ok(find('Historical report loaded.'));
 await withdraw.fire('click');assert.ok(find('History sync paused. Existing records are retained.'));assert.equal(read.disabled,true);
 f.notify();assert.equal(f.host.children.length,0);assert.equal(f.timers.size,0);assert.equal(f.listeners.size,0);
 await check.fire('click');assert.equal(f.calls.length,4);
});
test('pilot view expiry disables data actions without a network request',async()=>{
 const f=fixture(),view=buildView(f);assert.equal(view.mount(f.host).status,'MOUNTED');
 const find=text=>nodes(f.host).find(n=>n.textContent===text);
 await find('Check private access').fire('click');await find('Allow history sync').fire('click');
 assert.equal(find('Load report').disabled,false);f.advance(30001);
 for(const [id,t] of [...f.timers]){f.timers.delete(id);t.fn();}
 assert.equal(find('Load report').disabled,true);assert.equal(f.calls.length,2);assert.equal(f.sends.length,0);view.close();
});
test('withdrawal status survives a superseded import completion and current controls recover',async()=>{
 for(const reject of [false,true]){
  const f=fixture(),view=buildView(f);assert.equal(view.mount(f.host).status,'MOUNTED');
  const find=text=>nodes(f.host).find(n=>n.textContent===text);
  const check=find('Check private access'),optIn=find('Allow history sync'),withdraw=find('Pause history sync'),imp=find('Import observations');
  await check.fire('click');await optIn.fire('click');
  const confirm=nodes(f.host).find(n=>n.type==='checkbox');confirm.checked=true;await confirm.fire('change');
  let settle;
  f.sendRespond(()=>new Promise((resolve,rejectFn)=>{settle=()=>reject?rejectFn(Error('synthetic failure')):resolve(receipt());}));
  const pending=imp.fire('click');assert.equal(check.disabled,true);assert.equal(withdraw.disabled,false);
  await withdraw.fire('click');assert.ok(find('History sync paused. Existing records are retained.'));
  assert.equal(check.disabled,true);assert.equal(f.timers.size,0);
  settle();await pending;
  assert.equal(check.disabled,false);assert.equal(imp.disabled,true);
  assert.ok(find('History sync paused. Existing records are retained.'));
  await check.fire('click');assert.equal(optIn.disabled,false);view.close();
 }
});

test('replacement pilot view refreshes when retired import settles without restoring stale status',async()=>{
 for(const reject of [false,true]){
  const f=fixture(),view=buildView(f);assert.equal(view.mount(f.host).status,'MOUNTED');
  const find=text=>nodes(f.host).find(n=>n.textContent===text);
  await find('Check private access').fire('click');await find('Allow history sync').fire('click');
  const oldConfirm=nodes(f.host).find(n=>n.type==='checkbox');
  oldConfirm.checked=true;await oldConfirm.fire('change');
  let settle;
  f.sendRespond(()=>new Promise((resolve,rejectFn)=>{settle=()=>reject?rejectFn(Error('synthetic failure')):resolve(receipt());}));
  const pending=find('Import observations').fire('click');
  assert.equal(f.sends.length,1);f.state.connectionEpoch++;f.notify();
  assert.equal(f.host.children.length,0);assert.equal(f.listeners.size,0);
  assert.equal(view.mount(f.host).status,'MOUNTED');await find('Check private access').fire('click');
  const confirmation=nodes(f.host).find(n=>n.type==='checkbox'),button=find('Import observations');
  assert.equal(confirmation.disabled,true);assert.equal(button.disabled,true);
  const requests=f.calls.length;
  settle();await pending;
  assert.equal(confirmation.disabled,false);assert.equal(confirmation.checked,false);assert.equal(button.disabled,true);
  assert.ok(find('Access checked.'));assert.equal(f.calls.length,requests);assert.equal(f.sends.length,1);
  confirmation.checked=true;await confirmation.fire('change');assert.equal(button.disabled,false);
  view.close();assert.equal(f.listeners.size,0);assert.equal(f.timers.size,0);
 }
});
