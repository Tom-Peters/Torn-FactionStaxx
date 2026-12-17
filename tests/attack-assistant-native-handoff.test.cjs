'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createNativeHandoff}=require('../development/attack-assistant/native-handoff.cjs');
function fixture(){
 let state={actorId:1,epoch:'1',pageToken:'p1',auth:'fixture',foreground:true,now:10000},published=0,pulses=0,inputs=0;
 const input={actorId:1,epoch:'1',pageToken:'p1',session:{token:'fixture'},now:1,sources:{energy:{at:9000}}};
 const opts={runtime:{current:()=>state},signals:{publish(){published++},async pulse(){pulses++;return true}},readInput(){inputs++;return input},project:x=>x};
 return {opts,input,create:()=>createNativeHandoff(opts),state:()=>state,set:s=>{state=s},counts:()=>({published,pulses,inputs})};
}
test('native evidence timestamps survive shell redraws',()=>{const f=fixture(),h=f.create();assert.equal(h.readObservations().now,10000);f.state().now=11000;assert.equal(h.readObservations().sources.energy.at,9000);assert.equal(f.input.now,1)});
test('wrong account, page or auth rejected',()=>{for(const [k,v] of [['actorId',2],['pageToken','p2'],['epoch','2'],['auth','other']]){const f=fixture(),h=f.create();f.state()[k]=v;assert.equal(h.readObservations(),null)}});
test('context changed during projection rejects previous output',()=>{const f=fixture();f.opts.project=x=>{f.set({...f.state(),pageToken:'p2'});return x};assert.equal(f.create().readObservations(),null)});
test('native refresh publishes without reading or pulsing',()=>{const f=fixture(),h=f.create();assert.equal(h.onNativeRefresh(),true);assert.deepEqual(f.counts(),{published:1,pulses:0,inputs:0})});
test('hidden or lost runtime causes lifecycle publication but no pulse',async()=>{const f=fixture(),h=f.create();f.state().foreground=false;assert.equal(h.readObservations(),null);assert.equal(await h.onShellTick(),false);f.set(null);assert.equal(h.onNativeRefresh(),true);assert.deepEqual(f.counts(),{published:2,pulses:0,inputs:0})});
test('one existing shell tick permits one pulse',async()=>{const f=fixture(),h=f.create();assert.equal(await h.onShellTick(),true);assert.deepEqual(f.counts(),{published:0,pulses:1,inputs:0})});
test('overlapping ticks do not start a second asynchronous pulse',async()=>{const f=fixture();let release;f.opts.signals.pulse=()=>new Promise(r=>{release=r});const h=f.create(),p=h.onShellTick();assert.equal(await h.onShellTick(),false);assert.equal(f.counts().published,1);release(true);assert.equal(await p,true)});
test('disposed handoff does not read, publish or pulse',async()=>{const f=fixture(),h=f.create();h.dispose();assert.equal(h.readObservations(),null);assert.equal(h.onNativeRefresh(),false);assert.equal(await h.onShellTick(),false);assert.deepEqual(f.counts(),{published:0,pulses:0,inputs:0})});
test('projection failure fails closed',()=>{const f=fixture();f.opts.project=()=>{throw Error('bad observation')};assert.equal(f.create().readObservations(),null)});
