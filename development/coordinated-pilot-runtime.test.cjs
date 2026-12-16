'use strict';
const {readReadableBundle}=require('./readable-bundle.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {renderCoordinatedPilotRuntime,regions}=require('./sync-feature-sources.cjs');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
const source=read('development/coordinated-pilot-runtime.js');
test('coordinated pilot is deterministic, ASCII, dependency-closed and not installed',()=>{
 assert.equal(source,renderCoordinatedPilotRuntime(read));
 assert.doesNotMatch(source,/[^\x00-\x7f]/);
 assert.doesNotMatch(source,/\brequire\s*\(|\bmodule\.exports\b/);
 assert.equal(regions.some(r=>r.file.includes('coordinated-pilot')),false);
 assert.doesNotMatch(readReadableBundle(),/function fsCreateCoordinatedPilot\(/);
 assert.throws(()=>renderCoordinatedPilotRuntime(p=>p.endsWith('pilot-settings-integration.cjs')?read(p).replace('./module-pilot-settings.cjs','./unknown.cjs'):read(p)),/Unexpected coordinated pilot dependency/);
 assert.throws(()=>renderCoordinatedPilotRuntime(p=>p.endsWith('pilot-resource-lifecycle.cjs')?null:read(p)),/Missing coordinated pilot source/);
});
test('generated factory evaluates without browser globals and remains dormant on construction',()=>{
 const create=vm.runInNewContext(source+'\nfsCreateCoordinatedPilot',{AbortController,URL});
 let calls=0;const unexpected=()=>{calls++;throw Error('Unexpected work');};
 const bundle=create({readState:unexpected,request:unexpected,now:()=>1000,elapsedNow:()=>1000,setTimer:unexpected,clearTimer:unexpected,platform:{},resolveHost:unexpected,isGymForeground:unexpected,readSummary:unexpected,subscribeSummary:unexpected});
 assert.equal(calls,0);assert.ok(Object.isFrozen(bundle));assert.ok(bundle.lifecycle);assert.ok(bundle.integration);
});
test('generated factory fails closed without server grant or preference consent',()=>{
 const create=vm.runInNewContext(source+'\nfsCreateCoordinatedPilot',{AbortController,URL});
 const token='a'.repeat(64),state={identity:{id:123,member:true},verified:{id:123,permissions:['personal','status_bar']},session:{id:123,token,expires:200000},connectionConsent:true,connectionEpoch:1,preferenceConsent:false,consentEpoch:1};
 let timers=0;const unexpected=()=>{throw Error('Unexpected work');};
 const bundle=create({readState:()=>state,request:unexpected,now:()=>1000,elapsedNow:()=>1000,setTimer:()=>++timers,clearTimer:()=>{},platform:{},resolveHost:unexpected,isGymForeground:unexpected,readSummary:unexpected,subscribeSummary:unexpected});
 const l=bundle.lifecycle;
 assert.equal(l.completeDispatch(l.beginDispatch('me','GET',token),{id:123,permissions:['personal','status_bar']}),false);
 assert.equal(l.approvedPlayer(),null);assert.equal(timers,0);
 assert.equal(l.completeDispatch(l.beginDispatch('me','GET',token),{id:123,permissions:['personal','status_bar'],modulePreferencePilot:{version:1,enabled:true,modules:['training.gym-summary']}}),true);
 assert.equal(timers,1);assert.equal(bundle.integration.attach(null),null);
 l.transition();assert.equal(l.approvedPlayer(),null);
});
