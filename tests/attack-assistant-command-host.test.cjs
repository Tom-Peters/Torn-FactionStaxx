'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../src/features/attack-assistant/owner.js'),'utf8');
const installed=fs.readFileSync(path.join(__dirname,'../development/FactionStaxx.readable.user.js'),'utf8');
const start=source.indexOf('function fsAttackReadStatusHost('),end=source.indexOf('function fsAttackRuntimeOwner(',start);
assert(start>=0&&end>start);assert(installed.includes(source.slice(start,end)));
test('passive production host reader preserves account and cached-status fences',()=>{
 const actor={actorId:123,auth:'scope',epoch:'1',pageToken:'page'},barHost={hidden:false,isConnected:true},bar={},barMain={},commandHost={},identity={id:123},session={token:'scope'};
 let allowed=true,enabled=true,admitted=true,resuming=false;
 const reader=()=>new Function('fsAttackReadNativeInput','barResuming','statusBarAllowed','barEnabled','barHost','identity','session','bar','barMain','fsAttackCommandHost','getComputedStyle','document',source.slice(start,end)+'\nreturn fsAttackReadStatusHost;')(()=>admitted?{}:null,resuming,()=>allowed,()=>enabled,barHost,identity,session,bar,barMain,commandHost,()=>({}),{documentElement:{clientWidth:320}});
 assert.deepEqual(reader()(actor),{actorId:123,epoch:'1',pageToken:'page',verified:true,resuming:false,barHost,bar,barMain,commandStrip:true,commandHost});
 for(const toggle of [v=>allowed=v,v=>enabled=v,v=>admitted=v]){toggle(false);assert.equal(reader()(actor),null);toggle(true);}
 resuming=true;assert.equal(reader()(actor),null);resuming=false;
 barHost.hidden=true;assert.equal(reader()(actor),null);barHost.hidden=false;barHost.isConnected=false;assert.equal(reader()(actor),null);barHost.isConnected=true;
 assert.equal(reader()({...actor,actorId:456}),null);assert.equal(reader()({...actor,auth:'other'}),null);
});
test('release host remains restricted to the verified visible status host and admitted account',()=>{assert.match(source,/readStatusHost:fsAttackReadStatusHost,isHostAvailable:s=>fsAttackReadStatusHost\(s\)!==null/);});
