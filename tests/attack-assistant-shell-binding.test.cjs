'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createAttackShellBinding}=require('../development/attack-assistant/shell-binding.cjs');
const {createNativeHandoff}=require('../development/attack-assistant/native-handoff.cjs');
const {createAttackShellSignals}=require('../development/attack-assistant/shell-registration.cjs');
function fixture(){
 const key={actorId:1,epoch:'e1',pageToken:'p1'},host={id:'factionstaxx-status-host',isConnected:true,hidden:false},bar={isConnected:true,parentElement:host,classList:{contains:v=>v==='sx-bar'}},main={parentElement:bar};
 let state={...key,auth:'fixture',foreground:true,now:100},h={...key,verified:true,resuming:false,barHost:host,bar,barMain:main},live=true,opts,pulses=0,refreshes=0,clean=[];
 const dependencies={runtime:{current:()=>state,snapshot:()=>key},document:{},readInput:()=>({...key,session:{token:'fixture'}}),readStatusHost:()=>h,helpers:{},services:{},parts:{createAttackShellSignals,createNativeHandoff,projectNativeObservations:x=>x,createAttackShellRegistration:o=>{opts=o;return {activate(scope){scope.own(o.signals.subscribe(()=>refreshes++));scope.own(o.signals.subscribeTick(()=>{pulses++}));}}}}};
 const binding=createAttackShellBinding(dependencies),scope={isCurrent:()=>live,own:f=>clean.push(f)};
 return {binding,scope,dependencies,opts:()=>opts,host,bar,main,h:()=>h,state:()=>state,counts:()=>({pulses,refreshes}),close:()=>{live=false;for(const f of clean.reverse())f();},invalidate:()=>{live=false;}};
}
test('no activation or scheduler work on construction',async()=>{const f=fixture();assert.equal(await f.binding.onShellTick(),false);assert.equal(f.binding.onNativeRefresh(),false);assert.equal(f.opts(),undefined)});
test('registration receives actual signal and handoff functions',async()=>{const f=fixture();f.binding.activate(f.scope);assert.equal(f.opts().readHost().barMain,f.main);assert.equal(f.opts().readObservations().now,100);assert.equal(await f.binding.onShellTick(),true);assert.deepEqual(f.counts(),{pulses:1,refreshes:1});assert.equal(f.binding.onNativeRefresh(),true);assert.deepEqual(f.counts(),{pulses:1,refreshes:2})});
test('host replacement with unverified or resuming state rejected',()=>{const f=fixture();f.binding.activate(f.scope);f.h().resuming=true;assert.equal(f.opts().readHost(),null);f.h().resuming=false;f.h().verified=false;assert.equal(f.opts().readHost(),null)});
test('host identity mismatch rejected',()=>{const f=fixture();f.binding.activate(f.scope);f.h().pageToken='p2';assert.equal(f.opts().readHost(),null);assert.equal(f.opts().readObservations().actorId,1)});
test('detached or hidden bar rejected',()=>{const f=fixture();f.binding.activate(f.scope);f.host.hidden=true;assert.equal(f.opts().readHost(),null);f.host.hidden=false;f.bar.parentElement=null;assert.equal(f.opts().readHost(),null)});
test('context change during host read rejected',()=>{const f=fixture();f.dependencies.readStatusHost=()=>{f.state().epoch='e2';return f.h()};const binding=createAttackShellBinding(f.dependencies);binding.activate(f.scope);assert.equal(f.opts().readHost(),null)});
test('double activation denied',()=>{const f=fixture();f.binding.activate(f.scope);assert.throws(()=>f.binding.activate(f.scope))});
test('scope closure stops callbacks before cleanup',async()=>{const f=fixture();f.binding.activate(f.scope);f.invalidate();assert.equal(await f.binding.onShellTick(),false);assert.equal(f.binding.onNativeRefresh(),false);f.close();assert.equal(await f.binding.onShellTick(),false);assert.deepEqual(f.counts(),{pulses:0,refreshes:0})});
test('failed activation releases binding and transport',()=>{const f=fixture();let attempts=0;f.dependencies.parts.createAttackShellRegistration=()=>({activate(){attempts++;throw Error('fixture')}});const binding=createAttackShellBinding(f.dependencies);assert.throws(()=>binding.activate(f.scope));assert.throws(()=>binding.activate(f.scope));assert.equal(attempts,2);assert.equal(binding.onNativeRefresh(),false)});

test('verified dedicated command host passed through; detached host denied without fallback',()=>{const f=fixture(),row={isConnected:true,parentElement:f.host,classList:{contains:v=>v==='fs-command-strip'}},commandHost={isConnected:true,parentElement:row,classList:{contains:v=>v==='fs-command-actions'}};Object.assign(f.h(),{commandStrip:true,commandHost});f.binding.activate(f.scope);assert.equal(f.opts().readHost().commandHost,commandHost);assert.equal(f.opts().readHost().commandStrip,true);row.parentElement=null;assert.equal(f.opts().readHost(),null);});
