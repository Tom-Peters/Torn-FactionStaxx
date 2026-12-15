'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {renderAttackOwner}=require('../development/attack-assistant/render-owner.cjs');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
test('canonical runtime owner uses the shared factories and matches the draft',()=>{
 const source=renderAttackOwner(read),installed=read('FactionStaxx.user.js');
 assert.equal(source,read('src/features/attack-assistant/owner.js'));
 assert.ok(installed.includes('// BEGIN ATTACK ASSISTANT OWNER\n'+source.slice(0,-1)+'\n// END ATTACK ASSISTANT OWNER'));
 assert.equal((installed.match(/void fsAttackRuntimeShellTick\(\)/g)||[]).length,1);
 assert.equal((installed.match(/fsAttackRuntimeNativeRefresh\(\);/g)||[]).length,1);
 const shared=vm.runInNewContext(read('src/core/registry/integration-runtime.js')+'\nfsCreateSharedModuleFactories();',{});
 assert.equal(typeof shared.createActivationExecutor,'function');assert.equal(typeof shared.createContextActivationCoordinator,'function');
});
test('disabled owner does not construct shared factories or callbacks',async()=>{
 const api=vm.runInNewContext(renderAttackOwner(read)+'\n({owner:fsAttackRuntimeOwner,tick:fsAttackRuntimeShellTick,refresh:fsAttackRuntimeNativeRefresh})',{fsCreateSharedModuleFactories:()=>{throw Error('Unexpected construction')}});
 assert.equal(api.owner(),null);assert.equal(await api.tick(),false);assert.equal(api.refresh(),false);
});
test('enabled fixture dispatches existing callbacks without a second timer',async()=>{
 const source=renderAttackOwner(read).replace('function fsAttackRuntimeOwner(){return null;}','function fsAttackRuntimeOwner(){return fixtureOwner;}');
 let ticks=0,refreshes=0;const api=vm.runInNewContext(source+'\n({tick:fsAttackRuntimeShellTick,refresh:fsAttackRuntimeNativeRefresh})',{fixtureOwner:{tick:async()=>{ticks++;return true},nativeRefresh:()=>{refreshes++;return true}}});
 assert.equal(await api.tick(),true);assert.equal(api.refresh(),true);assert.equal(ticks,1);assert.equal(refreshes,1);
});

test('generated owner and transport retire an admitted generation with an outstanding explicit load',async()=>{
 const api=vm.runInNewContext(
  read('src/core/registry/integration-runtime.js')+'\n'+
  read('src/features/attack-assistant/transport.js')+'\n'+
  read('src/features/attack-assistant/owner.js')+'\n'+
  '({createTransport:fsCreateAttackTransportLifecycle,createOwner:fsCreateAttackRuntimeOwner})',
  {AbortController}
 );
 const now=200000000,token='a'.repeat(64);
 const state={identity:{id:1,member:true},verified:{id:1,permissions:['personal','status_bar','war']},session:{id:1,token,expires:now+120000},connectionConsent:true,featureConsent:true,attackDeveloperOptIn:true,connectionEpoch:1,consentEpoch:1};
 const transport=api.createTransport({readState:()=>state,now:()=>now,elapsedNow:()=>100,setTimer:()=>1,clearTimer:()=>{}});
 const counts={created:0,disposed:0,mounted:0,removed:0,pulses:0,refreshes:0,loads:0};
 let resolveLoad;
 const manager={snapshot:()=>({contexts:['status-bar'],foreground:true}),subscribe:()=>()=>{}};
 const factories={
  createRuntime(){counts.created++;return {dispose(){counts.disposed++},load(){counts.loads++;return new Promise(resolve=>{resolveLoad=resolve})}}},
  createAttackBrowserCandidate({isAdmitted}){
   const adapter={id:'feature.attack-assistant',required:[],initialize(){},activate(scope){counts.mounted++;scope.own(()=>counts.removed++)}};
   return {adapter,contextManager:manager,readPlan:()=>({mounts:[{id:adapter.id,contexts:['status-bar'],requires:[],permitted:isAdmitted(),enabled:true,available:true}],services:[]}),onShellTick:async()=>{counts.pulses++;return true},onNativeRefresh(){counts.refreshes++;return true}};
  }
 };
 const owner=api.createOwner({transport,factories,manager,request:()=>{throw Error('Unexpected request')},clock:()=>now});
 assert.equal(await owner.tick(),false);assert.equal(counts.created,0);
 assert.equal(transport.completeDispatch(transport.beginDispatch('me','GET',token),{id:1,permissions:state.verified.permissions,attackAssistantPilot:{version:1,enabled:true,audience:'developer',playerId:1,modules:['feature.attack-assistant']}}),true);
 assert.equal(await owner.tick(),true);assert.equal(await owner.tick(),true);
 assert.equal(counts.mounted,1);assert.equal(counts.loads,0);assert.equal(counts.pulses,2);
 assert.equal(owner.nativeRefresh(),true);assert.equal(counts.refreshes,1);
 const pending=owner.load('preferences');assert.equal(counts.loads,1);
 state.featureConsent=false;
 assert.equal(owner.nativeRefresh(),false);assert.equal(await owner.tick(),false);
 await transport.whenSettled();
 assert.equal(counts.removed,1);assert.equal(counts.disposed,1);
 resolveLoad(true);assert.equal(await pending,false);
 assert.equal(counts.refreshes,1);assert.equal(counts.pulses,2);
 assert.equal(await owner.close(),true);
});

test('owner evidence tickets are single-use and retired with their generation',async()=>{
 let valid=true,cleanups=[],captureCount=0,recordCount=0,retired=0,constructed=0;
 const scope={isCurrent:()=>valid,own:fn=>cleanups.push(fn)};
 const shared={createActivationExecutor:()=>({}),createContextActivationCoordinator:()=>({start:async()=>({status:'APPLIED'}),refresh:async()=>({status:'APPLIED'}),close:async()=>({status:'APPLIED'})})};
 const make=vm.runInNewContext(read('src/features/attack-assistant/owner.js')+'\nfsCreateAttackRuntimeOwner',{fsCreateSharedModuleFactories:()=>shared});
 const transport={acquireScope:()=>valid?scope:null,guardedState:()=>({}),transition(){valid=false;},async close(){valid=false;for(const fn of cleanups.splice(0).reverse())await fn();return true;}};
 const manager={snapshot:()=>({}),subscribe:()=>()=>{}};
 const factories={createRuntime(){constructed++;return {dispose(){}}},createAttackBrowserCandidate(){return {adapter:{},contextManager:manager,readPlan:()=>({}),onShellTick:()=>true,captureNativeEvidence(){captureCount++;return {}},recordNativeEvidence(){recordCount++;return true},retireNativeEvidence(){retired++}}}};
 const owner=make({transport,factories,manager,request:()=>{throw Error('unexpected request')}});
 assert.equal(owner.captureNativeEvidence(),null);assert.equal(constructed,0);
 assert.equal(await owner.tick(),true);const ticket=owner.captureNativeEvidence();assert.equal(captureCount,1);
 assert.equal(owner.recordNativeEvidence('energy',{},{}),false);
 assert.equal(owner.recordNativeEvidence('energy',ticket,{}),true);
 assert.equal(owner.recordNativeEvidence('energy',ticket,{}),false);
 const late=owner.captureNativeEvidence();valid=false;
 assert.equal(owner.recordNativeEvidence('energy',late,{}),false);
 assert.equal(owner.captureNativeEvidence(),null);
 await owner.close();assert.equal(retired,1);assert.equal(recordCount,1);
});
test('native energy uses the original visible read; fallback is never published',()=>{
 const source=read('FactionStaxx.user.js'),i=source.indexOf('function fsWarEnergy('),j=source.indexOf('function fsNativeEnergyMutation(',i);
 assert.ok(i>=0&&j>i);
 let native={current:125,maximum:150},captures=0,reads=0,records=0;
 const ticket={},doc={};
 const energy=new Function('verified','identity','document','fsAttackCaptureNativeEvidence','fsAttackRecordNativeEvidence','fsReadNativeEnergy','warStackSummary','freshWarResources',source.slice(i,j)+'return fsWarEnergy;')(
  {id:1,permissions:['personal']},{id:1},doc,()=>{captures++;return ticket},(kind,t,payload)=>{assert.equal(kind,'energy');assert.equal(t,ticket);assert.equal(payload.source,'native-energy');assert.equal(payload.value,native);records++},d=>{assert.equal(d,doc);reads++;return native},()=>({energy:40}),()=>({}));
 assert.equal(energy(),125);assert.equal(captures,1);assert.equal(reads,1);assert.equal(records,1);
 native=null;assert.equal(energy(),40);assert.equal(captures,2);assert.equal(reads,2);assert.equal(records,1);
});

test('official chain handoff uses original timestamp and never display-time fallback',()=>{
 const source=read('src/features/attack-assistant/owner.js').replace('function fsAttackRuntimeOwner(){return null;}','function fsAttackRuntimeOwner(){return fixtureOwner;}');
 const calls=[],ticket={},value={count:50,timeout:60,cooldown:0},now=2000000000000;
 const record=vm.runInNewContext(source+'\nfsAttackRecordOfficialChain',{fixtureOwner:{recordNativeEvidence(...args){calls.push(args);return true}}});
 assert.equal(record(ticket,{timestamp:now-1000},value,now),true);
 assert.equal(calls[0][0],'chain');assert.equal(calls[0][1],ticket);assert.equal(calls[0][2].at,now-1000);assert.equal(calls[0][2].value,value);
 assert.equal(record(ticket,{timestamp:(now-2000)/1000},value,now),true);
 assert.equal(calls[1][2].at,now-2000);
 for(const body of [{},{timestamp:null},{timestamp:0},{timestamp:now+1},{timestamp:String(now)},{timestamp:1.5}])assert.equal(record(ticket,body,value,now),false);
 assert.equal(record(null,{timestamp:now},value,now),false);
 assert.equal(calls.length,2);
});
test('chain lane captures before the existing combined request and records after context check',()=>{
 const source=read('FactionStaxx.user.js'),start=source.indexOf('async function fsPollOfficialWar(){'),end=source.indexOf('let fsPrewarRosterScope=',start);
 assert.ok(start>=0&&end>start);const lane=source.slice(start,end);
 const capture=lane.indexOf('const attackChainTicket='),request=lane.indexOf('sharedFeed=fsReadUnifiedLiveFeed('),check=lane.indexOf('if(fsLiveContext()!==key)return;',request),parse=lane.indexOf('const parsed=parse(body)',check),record=lane.indexOf('fsAttackRecordOfficialChain(attackChainTicket,body,parsed,Date.now())');
 assert.ok(capture>=0&&capture<request&&request<check&&check<parse&&parse<record);
 assert.equal((lane.match(/fsAttackRecordOfficialChain\(/g)||[]).length,1);
});

test('personal history uses conservative dispatch time and original provider timestamp if present',()=>{
 const source=read('src/features/attack-assistant/owner.js').replace('function fsAttackRuntimeOwner(){return null;}','function fsAttackRuntimeOwner(){return fixtureOwner;}');
 const calls=[],ticket={},now=2000000000000,start=now-1000,body={attacks:[]};
 const record=vm.runInNewContext(source+'\nfsAttackRecordPersonalHistory',{fixtureOwner:{recordNativeEvidence(...args){calls.push(args);return true}}});
 assert.equal(record(ticket,body,start,now),true);assert.equal(calls[0][0],'history');assert.equal(calls[0][2].at,start);assert.equal(calls[0][2].body,body);
 assert.equal(record(ticket,{attacks:[],timestamp:(now-2000)/1000},start,now),true);assert.equal(calls[1][2].at,now-2000);
 assert.equal(record(ticket,{attacks:[],timestamp:now},start,now),true);assert.equal(calls[2][2].at,start);
 for(const invalid of [{},{attacks:[],timestamp:0},{attacks:[],timestamp:now+1},{attacks:[],timestamp:null}])assert.equal(record(ticket,invalid,start,now),false);
 assert.equal(record(ticket,body,null,now),false);assert.equal(record(ticket,body,now+1,now),false);assert.equal(calls.length,3);
});
test('Torn observation callback only runs on successful original dispatch',async()=>{
 const source=read('FactionStaxx.user.js'),i=source.indexOf('async function fsReadTornUrl('),j=source.indexOf('function fsTornStampRoster(',i);
 assert.ok(i>=0&&j>i);
 const cache=new Map(),pending=new Map(),calls=[],url='https://api.torn.com/v2/user/attacksfull?sort=DESC&limit=1000&from=1';
 let finish,fetches=0,fail=false,now=2000000000000;
 const readUrl=new Function('PDA_KEY','fsTornResponseTTL','fsTornResponseCache','fsTornPending','fsTornGuard','staxxReserveTorn','fsFetchTornUrl','fsTornStampRoster','Date',source.slice(i,j)+'return fsReadTornUrl;')(
  'fixture',()=>10000,cache,pending,()=>{},async()=>{},()=>{fetches++;return new Promise((resolve,reject)=>{finish=()=>fail?reject(Error('failed')):resolve({attacks:[]});})},(_u,body)=>body,{now:()=>now});
 const first=readUrl(url,undefined,false,at=>calls.push(['first',at]));
 const joined=readUrl(url,undefined,false,at=>calls.push(['joined',at]));
 await Promise.resolve();await Promise.resolve();assert.equal(fetches,1);now+=1000;finish();await first;await joined;
 assert.equal(calls.length,1);assert.equal(calls[0][0],'first');assert.equal(calls[0][1],now-1000);
 await readUrl(url,undefined,false,()=>calls.push(['cached']));assert.equal(fetches,1);assert.equal(calls.length,1);
 now+=20000;fail=true;const failed=readUrl(url,undefined,false,()=>calls.push(['failed']));
 await Promise.resolve();await Promise.resolve();finish();await assert.rejects(failed,/failed/);assert.equal(calls.length,1);
});
test('history poll captures before existing read and publishes only after context check and successful parse',()=>{
 const source=read('FactionStaxx.user.js'),i=source.indexOf('async function fsPollPersonalFights(){'),j=source.indexOf('function fsPersonalAllocationRole(',i);
 assert.ok(i>=0&&j>i);const body=source.slice(i,j),capture=body.indexOf('const attackHistoryTicket='),request=body.indexOf('const body=await fsReadTornUrl('),check=body.indexOf('if(cache!==fsPersonalFights',request),parse=body.indexOf('const parsed=fsPersonalAttackRows(',check),record=body.indexOf('fsAttackRecordPersonalHistory(');
 assert.ok(capture>=0&&capture<request&&request<check&&check<parse&&parse<record);assert.equal((body.match(/fsReadTornUrl\(/g)||[]).length,1);
});

test('existing roster lane captures before reading and publishes original provider time only',()=>{
 const source=read('FactionStaxx.user.js'),i=source.indexOf('async function fsPollOfficialWar(){'),j=source.indexOf('let fsPrewarRosterScope=',i),lane=source.slice(i,j);
 const cap=lane.indexOf('const attackRosterTicket='),request=lane.indexOf('if(roster)body=await readRoster(id)'),check=lane.indexOf('if(fsLiveContext()!==key)return;',request),record=lane.indexOf('fsAttackRecordNativeEvidence(kind,attackRosterTicket');
 assert.ok(cap>=0&&cap<request&&request<check&&check<record);assert.ok(lane.includes('const stamp=body.timestamp'));assert.ok(lane.includes("id===(kind==='friendly'?faction:w.opponentId)"));
});

test('FF proof hooks only attach to actual original Torn basic dispatch',()=>{
 const source=read('FactionStaxx.user.js'),i=source.indexOf('async function fsReadTornUrl('),j=source.indexOf('function fsTornStampRoster(',i),body=source.slice(i,j);
 const cache=body.indexOf('if(ttl&&cached'),join=body.indexOf('if(fsTornPending.has(key))'),cap=body.indexOf('const attackFFTicket='),send=body.indexOf('body=await fsFetchTornUrl('),confirm=body.indexOf('fsAttackConfirmFFOwner(attackFFTicket,body,requestedAt)');
 assert.ok(cache>=0&&cache<join&&join<cap&&cap<send&&send<confirm);
 assert.ok(body.includes("url==='https://api.torn.com/v2/user/basic'"));
});

test('member-safe reservation feed is captured before existing request and after war context validation',()=>{
 const source=read('FactionStaxx.user.js'),i=source.indexOf('async function fsPollNativeMember(){'),j=source.indexOf('function fsNativeEnemyKey(',i),body=source.slice(i,j);
 const cap=body.indexOf('const attackReservationTicket='),req=body.indexOf("await v3('war-native-roster'"),check=body.indexOf('if(fsNativeMemberKey()!==key)return;',req),record=body.indexOf("fsAttackRecordNativeEvidence('reservations'");
 assert.ok(cap>=0&&cap<req&&req<check&&check<record);
 assert.equal((body.match(/await v3\(/g)||[]).length,1);
});
