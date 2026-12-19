'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {outsideSearchPath,outsideProfileObservation,projectOutsideFeeds,createOutsideDiscovery,discoverTargets}=require('../development/attack-assistant/discovery.cjs');
const {adaptExistingFS}=require('../development/attack-assistant/fs-adapter.cjs');
const now=2000000000000,day=86400000;
const scope={actorId:1,epoch:'e1',pageToken:'p1',auth:'fixture'};
const limits=Object.fromEntries(['authorization','location','status','relationship','reservation','discovery','ff','ffSource','order'].map(k=>[k+'Ms',60000]));limits.maxDemand=3;
const profile=(id,at,extra={})=>({profile:{id,faction_id:null,level:30,status:{state:'Okay'},last_action:{timestamp:Math.floor((at-28*day)/1000),status:'Offline'},...extra}});
function fixture(){
 let ctx={...scope,now,authorizationAt:now,enabled:true,foreground:true,location:'Torn',travelling:false,mode:'chain',revision:1,preferences:{enabled:true,outsideTargets:{minLevel:20,blacklist:'3'}}};
 let calls=[],handler=(path)=>path.includes('/search?')?{search:[{id:1,faction_id:0,level:30},{id:2,faction_id:0,level:30},{id:3,faction_id:null,level:30},{id:4,faction_id:9,level:30},{id:5,faction_id:0,level:10}],_metadata:{links:{next:'https://api.torn.com/v2/user/search?cursor=next-token'}}}:profile(Number(path.split('/')[3]),ctx.now);
 const service=createOutsideDiscovery({readContext:()=>ctx,request:async(path,live)=>{calls.push(path);assert.equal(live(),true);return {status:200,original:true,at:ctx.now,body:await handler(path)}}});
 return {service,calls,patch:v=>ctx={...ctx,...v},advance:ms=>ctx={...ctx,now:ctx.now+ms,authorizationAt:ctx.now+ms},handler:f=>handler=f,get ctx(){return ctx}};
}
test('official search and cursor shape; no arbitrary URLs or filters',()=>{
 assert.equal(outsideSearchPath('chain'),'/v2/user/search?filters=notInFaction&sortby=last_action&sort=ASC');
 assert.match(outsideSearchPath('mug','opaque+token'),/sort=DESC&cursor=opaque%2Btoken$/);
 assert.equal(outsideSearchPath('war'),null);assert.equal(outsideSearchPath('chain','x y'),null);
});
test('search alone never establishes ready targets; bounded fresh profile recheck',async()=>{
 const f=fixture();assert.equal(await f.service.tick(),true);assert.equal(f.service.snapshot(),null);
 assert.equal(await f.service.tick(),false);
 f.advance(5000);assert.equal(await f.service.tick(),true);
 assert.match(f.calls[1],/\/2\/profile\?timestamp=/);
 const r=f.service.snapshot();assert.equal(r.rows.chain[0].id,2);assert.equal(r.rows.chain[0].statusAt,f.ctx.now);
 f.advance(15001);assert.equal(f.service.snapshot(),null);
 assert.equal(await f.service.tick(),false);
 f.advance(45000);assert.equal(await f.service.tick(),true);assert.match(f.calls[2],/cursor=next-token$/);
});
test('profile rejects wrong ID, faction, travel, hospital and invalid last action',()=>{
 const base=profile(2,now);
 assert.equal(outsideProfileObservation(base,2,now).factionId,null);
 for(const extra of [{id:7},{faction_id:0},{faction_id:9},{faction_id:undefined},{level:0},{status:{state:'Abroad'}},{status:{state:'Hospital'}},{last_action:{timestamp:now/1000+1,status:'Offline'}},{last_action:{timestamp:0,status:'Offline'}}])assert.equal(outsideProfileObservation(profile(2,now,extra),2,now),null);
});
test('no request while disabled, in flight, wrong mode or background',async()=>{
 for(const patch of [{foreground:false},{enabled:false},{travelling:true},{location:'Japan'},{mode:'war'}]){const f=fixture();f.patch(patch);assert.equal(await f.service.tick(),false);assert.equal(f.calls.length,0);}
});
test('rejected or missing original dispatch proof enters cooldown',async()=>{
 let ctx={...scope,now,authorizationAt:now,enabled:true,foreground:true,location:'Torn',travelling:false,mode:'chain',revision:1};
 let calls=0;const f=createOutsideDiscovery({readContext:()=>ctx,request:async()=>{calls++;return {status:200,original:false,at:now,body:{search:[]}}}});
 assert.equal(await f.tick(),false);ctx={...ctx,now:now+5000};assert.equal(await f.tick(),false);assert.equal(calls,1);
});
test('changed account/page/preference while awaiting response cannot enter queue',async()=>{
 const f=fixture();let release;f.handler(()=>new Promise(r=>release=r));
 const pending=f.service.tick();f.patch({pageToken:'p2'});release({search:[{id:2,faction_id:0,level:30}]});assert.equal(await pending,false);assert.equal(f.service.snapshot(),null);
});
test('at most six read offers per rolling minute, even with unqualified profiles',async()=>{
 const f=fixture();f.handler(path=>path.includes('/search?')?{search:Array.from({length:25},(_,i)=>({id:i+100,level:30,faction_id:0}))}:profile(Number(path.split('/')[3]),f.ctx.now,{faction_id:99}));
 for(let i=0;i<12;i++){await f.service.tick();f.advance(5000)}
 assert.equal(f.calls.length,6);
});
test('outside feed requires independent scoped policy; integrates with FS and FF demand',()=>{
 const row=outsideProfileObservation(profile(2,now),2,now);
 const profiles={...scope,source:'torn-outside-profiles',verified:true,at:now,rows:{chain:[row]}};
 const policy={...scope,source:'verified-outside-target-policy',verified:true,at:now,rows:new Map([[2,{relationship:'opponent',relationshipAt:now,excluded:false,difficulty:'standard',reservation:{blocked:false,at:now}}]])};
 const args={scope,now,limits,profiles,policy};
 assert.deepEqual(projectOutsideFeeds({...args,policy:null}),{});
 assert.deepEqual(projectOutsideFeeds({...args,policy:{...policy,actorId:9}}),{});
 assert.equal(projectOutsideFeeds({...args,policy:{...policy,rows:new Map([[2,{...policy.rows.get(2),reservation:{blocked:true,at:now}}]])}}).chain.rows.length,0);
 const outsideFeeds=projectOutsideFeeds(args);
 const raw=adaptExistingFS({now,identity:{id:1,member:true},verified:{id:1,permissions:['personal'],war:{mode:'peace'}},session:{authenticated:true,expires:now+1000},scope:{...scope,permitted:true,consent:true,at:now,warAt:now},limits,warActive:false,location:{actorId:1,verified:true,at:now,name:'Torn',travelling:false},outsideFeeds,ff:{actorId:1,keyOwnerId:1,ownerVerified:true,ownerAt:now,rows:new Map()}},{});
 const d=discoverTargets({...raw,now,limits,preferences:{enabled:true}});
 assert.deepEqual(d.ffDemand,[2]);assert.deepEqual(d.targets.chain,[]);
 raw.ffCache.rows.set(2,{ff:1,at:now});assert.equal(discoverTargets({...raw,now,limits,preferences:{enabled:true}}).targets.chain[0].id,2);
});

const vm=require('node:vm'),fs=require('node:fs');
test('shared Torn governor rechecks scope after budget wait before dispatch',async()=>{
 let permitted=true,fetches=0;
 const sandbox={URL,Date,Map,JSON,Error,fsTornResponseCache:new Map(),fsTornPending:new Map(),fsTornGuard(){},staxxReserveTorn:async()=>{permitted=false},fsApiMetric(){},fetch:async()=>{fetches++;throw Error('unexpected dispatch')}};
 const code=fs.readFileSync(require('node:path').join(__dirname,'../src/core/api/torn-transport.js'),'utf8');
 vm.runInNewContext(code,sandbox);
 await assert.rejects(sandbox.fsReadTornUrl('https://api.torn.com/v2/user/search?filters=notInFaction','fixture',true,()=>{},()=>permitted),/scope changed/);
 assert.equal(fetches,0);
});
