'use strict';
const {readReadableBundle}=require('./readable-bundle.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const bundle=readReadableBundle(),source=read('src/features/settings/module-pilot-lifecycle.js'),core=read('src/core/registry/integration-runtime.js');
const extract=(a,b)=>{const i=bundle.indexOf(a),j=bundle.indexOf(b,i);assert.ok(i>=0&&j>i);return bundle.slice(i,j);};
const transport=extract('async function v3(route,','// Reserve the fast lane')+extract('async function v3Request(route,','async function keyProof()');
function fixture(enabled){
 let now=1000,seq=0,calls=0,reply=null,consent=true;
 const window=new EventTarget(),document=new EventTarget(),localStorage={},registered=[];
 const add=window.addEventListener.bind(window);window.addEventListener=(type,fn)=>{registered.push(type);add(type,fn);};
 const token='a'.repeat(64),timers=new Map(),requests=[];
 const env={fsDeveloperBegin:()=>null,fsDeveloperComplete(){},fsDeveloperFail(){},fsDeveloperSync(){},fsDeveloperTransition(){},URL,AbortController,Date:{now:()=>now},performance:{now:()=>now},identity:{id:123,member:true},verified:{id:123,permissions:['personal','status_bar']},session:{id:123,token,expires:200000},connectionEpoch:1,consentFor:()=>consent,window,document,localStorage,V3:'https://fixture.invalid/',warWorkspaceActive:()=>false,
  setTimeout:(fn,delay)=>{timers.set(++seq,{fn,delay});return seq;},clearTimeout:id=>timers.delete(id),
  fsDashboardReadScope:()=>'',fsWorkerReadKey:r=>r,fsDashboardReadTTL:()=>0,dashboardReads:new Map(),inFlightReads:new Map(),featureCacheRevision:0,
  clearPageCache:()=>{},workerHttp:(url,method,headers)=>{calls++;requests.push({url,method,headers});return reply();}
 };
 const lifecycle=enabled?source.replace('function fsModulePilotTransportEnabled(){return false;}','function fsModulePilotTransportEnabled(){return true;}'):source;
 const api=vm.runInNewContext(core+'\n'+lifecycle+'\n'+transport+'\n({v3,v3Request,transition:fsModulePilotTransportTransition,owner:()=>fsModulePilotTransportOwner,gate:fsModulePilotApprovedPlayer})',env);
 const grant={id:123,permissions:['personal','status_bar'],modulePreferencePilot:{version:1,enabled:true,modules:['training.gym-summary']}};
 return {api,env,token,grant,timers,requests,registered,calls:()=>calls,reply:fn=>{reply=fn;},consent:v=>{consent=v;},tick:n=>{now+=n;},storage:(key,area=localStorage)=>{const e=new Event('storage');Object.defineProperties(e,{key:{value:key},storageArea:{value:area}});window.dispatchEvent(e);}};
}
test('installed disabled transport returns legacy response without creating engine, timer or authority',async()=>{
 const f=fixture(false);f.reply(()=>({ok:true,data:f.grant}));
 assert.equal(await f.api.v3Request('me','GET',f.token,null),f.grant);
 assert.equal(f.api.owner(),null);assert.deepEqual(f.registered,[]);assert.equal(f.api.gate(),null);assert.equal(f.timers.size,0);assert.equal(f.calls(),1);
});
test('enabled fixture accepts only actual exact fresh bearer dispatch; joined calls do not start another request',async()=>{
 const f=fixture(true);let release;
 f.reply(()=>new Promise(resolve=>{release=resolve;}));
 const a=f.api.v3('me'),b=f.api.v3('me');assert.equal(f.calls(),1);
 release({ok:true,data:f.grant});await Promise.all([a,b]);
 const l=f.api.owner().lifecycle;assert.equal(l.approvedPlayer(),123);assert.equal(f.timers.size,1);assert.equal(f.api.gate(),null);
 f.reply(()=>({ok:true,data:f.grant}));
 await f.api.v3Request('me?other=1','GET',f.token,null);
 await f.api.v3Request('me','GET','b'.repeat(64),null);
 assert.equal(l.approvedPlayer(),123);assert.equal(f.timers.size,1);assert.equal(f.calls(),3);
});
test('failed or superseded real dispatch never revives pilot admission',async()=>{
 const f=fixture(true);let release;f.reply(()=>new Promise(resolve=>{release=resolve;}));
 const a=f.api.v3Request('me','GET',f.token,null);f.api.transition();release({ok:true,data:f.grant});await a;
 assert.equal(f.api.owner().lifecycle.approvedPlayer(),null);
 f.reply(()=>({ok:true,data:f.grant}));await f.api.v3Request('me','GET',f.token,null);
 assert.equal(f.api.owner().lifecycle.approvedPlayer(),123);
 f.reply(()=>({ok:false,status:503,data:{error:'unavailable'}}));
 await assert.rejects(f.api.v3Request('me','GET',f.token,null),/unavailable/);
 assert.equal(f.api.owner().lifecycle.approvedPlayer(),null);assert.equal(f.timers.size,0);
});
test('runtime transport is explicitly dormant and hooked only inside actual dispatch, not the cached wrapper',()=>{
 assert.match(source,/function fsModulePilotTransportEnabled\(\)\{return false;\}/);
 assert.match(source,/function fsModulePilotApprovedPlayer\(\)\{return null;\}/);
 assert.doesNotMatch(extract('async function v3(route,','// Reserve the fast lane'),/fsModulePilotTransport/);
 assert.match(extract('async function v3Request(route,','async function keyProof()'),/pilotHandle=fsModulePilotTransportBegin\(route,method,auth\)/);
 assert.match(bundle,/function invalidateConnection\(\)\{fsModulePilotTransportTransition\(\)/);
});

test('cross-tab withdrawal and restoration both invalidate existing and pending authority without extra requests',async()=>{
 const f=fixture(true);f.reply(()=>({ok:true,data:f.grant}));
 await f.api.v3Request('me','GET',f.token,null);const l=f.api.owner().lifecycle;
 assert.equal(l.approvedPlayer(),123);
 f.storage('factionstaxx-consent-456');f.storage('factionstaxx-consent-123',{});assert.equal(l.approvedPlayer(),123);
 f.consent(false);f.storage('factionstaxx-consent-123');assert.equal(l.approvedPlayer(),null);assert.equal(f.timers.size,0);
 f.consent(true);f.storage('factionstaxx-consent-123');assert.equal(l.approvedPlayer(),null);assert.equal(f.calls(),1);
 let release;f.reply(()=>new Promise(resolve=>{release=resolve;}));
 const pending=f.api.v3Request('me','GET',f.token,null);f.storage(null);release({ok:true,data:f.grant});await pending;
 assert.equal(l.approvedPlayer(),null);assert.equal(f.timers.size,0);assert.equal(f.calls(),2);
 assert.deepEqual(f.registered,['storage','offline','pagehide','pageshow','focus']);
});
test('offline and pagehide revoke; focus and visibility recheck expiry without polling',async()=>{
 const f=fixture(true);f.reply(()=>({ok:true,data:f.grant}));const admit=()=>f.api.v3Request('me','GET',f.token,null);
 await admit();const l=f.api.owner().lifecycle;
 f.env.window.dispatchEvent(new Event('offline'));assert.equal(l.approvedPlayer(),null);
 await admit();f.env.window.dispatchEvent(new Event('pagehide'));f.env.window.dispatchEvent(new Event('pageshow'));assert.equal(l.approvedPlayer(),null);
 await admit();f.tick(60000);f.env.document.dispatchEvent(new Event('visibilitychange'));assert.equal(f.timers.size,0);
 assert.equal(l.approvedPlayer(),null);assert.equal(f.calls(),3);
});
test('current account 401 from another real route invalidates pilot, unrelated token failure does not',async()=>{
 const f=fixture(true);f.reply(()=>({ok:true,data:f.grant}));await f.api.v3Request('me','GET',f.token,null);
 const l=f.api.owner().lifecycle;f.reply(()=>({ok:false,status:401,data:{error:'unauthorised'}}));
 await assert.rejects(f.api.v3Request('resources','GET','b'.repeat(64),null));assert.equal(l.approvedPlayer(),123);
 await assert.rejects(f.api.v3Request('resources','GET',f.token,null));assert.equal(l.approvedPlayer(),null);assert.equal(f.timers.size,0);
});
