'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {readReadableBundle}=require('../development/readable-bundle.cjs');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
test('official chain handoff uses original timestamp and never display-time fallback',()=>{
 const source=read('src/features/attack-assistant/owner.js');
 const calls=[],ticket={},value={count:50,timeout:60,cooldown:0},now=2000000000000;
 const record=vm.runInNewContext(source+'\nfsAttackRuntimeInstance=fixtureOwner;\nfsAttackRecordOfficialChain',{fsAttackTransportOwner:()=>({approvedPlayer:()=>1}),fixtureOwner:{recordNativeEvidence(...args){calls.push(args);return true}}});
 assert.equal(record(ticket,{timestamp:now-1000},value,now),true);
 assert.equal(calls[0][0],'chain');assert.equal(calls[0][1],ticket);assert.equal(calls[0][2].at,now-1000);assert.equal(calls[0][2].value,value);
 assert.equal(record(ticket,{timestamp:(now-2000)/1000},value,now),true);
 assert.equal(calls[1][2].at,now-2000);
 for(const body of [{},{timestamp:null},{timestamp:0},{timestamp:now+1},{timestamp:String(now)},{timestamp:1.5}])assert.equal(record(ticket,body,value,now),false);
 assert.equal(record(null,{timestamp:now},value,now),false);
 assert.equal(calls.length,2);
});
test('chain lane captures before the existing combined request and records after context check',()=>{
 const source=readReadableBundle(),start=source.indexOf('async function fsPollOfficialWar(){'),end=source.indexOf('// END MODULAR WAR OFFICIAL TELEMETRY POLL',start);
 assert.ok(start>=0&&end>start);const lane=source.slice(start,end);
 const capture=lane.indexOf('const attackChainTicket='),request=lane.indexOf('sharedFeed=fsReadUnifiedLiveFeed('),check=lane.indexOf('if(fsLiveContext()!==key)return;',request),parse=lane.indexOf('const parsed=parse(body)',check),record=lane.indexOf('fsAttackRecordOfficialChain(attackChainTicket,body,parsed,Date.now())');
 assert.ok(capture>=0&&capture<request&&request<check&&check<parse&&parse<record);
 assert.equal((lane.match(/fsAttackRecordOfficialChain\(/g)||[]).length,1);
});

test('personal history uses conservative dispatch time and original provider timestamp if present',()=>{
 const source=read('src/features/attack-assistant/owner.js');
 const calls=[],ticket={},now=2000000000000,start=now-1000,body={attacks:[]};
 const record=vm.runInNewContext(source+'\nfsAttackRuntimeInstance=fixtureOwner;\nfsAttackRecordPersonalHistory',{fsAttackTransportOwner:()=>({approvedPlayer:()=>1}),fixtureOwner:{recordNativeEvidence(...args){calls.push(args);return true}}});
 assert.equal(record(ticket,body,start,now),true);assert.equal(calls[0][0],'history');assert.equal(calls[0][2].at,start);assert.equal(calls[0][2].body,body);
 assert.equal(record(ticket,{attacks:[],timestamp:(now-2000)/1000},start,now),true);assert.equal(calls[1][2].at,now-2000);
 assert.equal(record(ticket,{attacks:[],timestamp:now},start,now),true);assert.equal(calls[2][2].at,start);
 for(const invalid of [{},{attacks:[],timestamp:0},{attacks:[],timestamp:now+1},{attacks:[],timestamp:null}])assert.equal(record(ticket,invalid,start,now),false);
 assert.equal(record(ticket,body,null,now),false);assert.equal(record(ticket,body,now+1,now),false);assert.equal(calls.length,3);
});
test('Torn observation callback only runs on successful original dispatch',async()=>{
 const source=readReadableBundle(),i=source.indexOf('async function fsReadTornUrl('),j=source.indexOf('function fsTornStampRoster(',i);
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
 const source=readReadableBundle(),i=source.indexOf('async function fsPollPersonalFights(){'),j=source.indexOf('// END MODULAR COMBAT PERSONAL FIGHT READS',i);
 assert.ok(i>=0&&j>i);const body=source.slice(i,j),capture=body.indexOf('const attackHistoryTicket='),request=body.indexOf('const body=await fsReadTornUrl('),check=body.indexOf('if(cache!==fsPersonalFights',request),parse=body.indexOf('const parsed=fsPersonalAttackRows(',check),record=body.indexOf('fsAttackRecordPersonalHistory(');
 assert.ok(capture>=0&&capture<request&&request<check&&check<parse&&parse<record);assert.equal((body.match(/fsReadTornUrl\(/g)||[]).length,1);
});

test('existing roster lane captures before reading and publishes original provider time only',()=>{
 const source=readReadableBundle(),i=source.indexOf('async function fsPollOfficialWar(){'),j=source.indexOf('// END MODULAR WAR OFFICIAL TELEMETRY POLL',i),lane=source.slice(i,j);
 const cap=lane.indexOf('const attackRosterTickets='),combined=lane.indexOf('sharedFeed=fsReadUnifiedLiveFeed('),ticket=lane.indexOf('const attackRosterTicket='),request=lane.indexOf('if(roster)body=await readRoster(id)'),check=lane.indexOf('if(fsLiveContext()!==key)return;',request),record=lane.indexOf('fsAttackRecordNativeEvidence(kind,attackRosterTicket');
 assert.ok(cap>=0&&cap<combined&&combined<ticket&&ticket<request&&request<check&&check<record);assert.ok(lane.includes('const stamp=body.timestamp'));assert.ok(lane.includes("id===(kind==='friendly'?faction:w.opponentId)"));
});

test('FF proof hooks only attach to actual original Torn basic dispatch',()=>{
 const source=readReadableBundle(),i=source.indexOf('async function fsReadTornUrl('),j=source.indexOf('function fsTornStampRoster(',i),body=source.slice(i,j);
 const cache=body.indexOf('if(ttl&&cached'),join=body.indexOf('if(fsTornPending.has(key))'),cap=body.indexOf('const attackFFTicket='),send=body.indexOf('body=await fsFetchTornUrl('),confirm=body.indexOf('fsAttackConfirmFFOwner(attackFFTicket,body,requestedAt)');
 assert.ok(cache>=0&&cache<join&&join<cap&&cap<send&&send<confirm);
 assert.ok(body.includes("url==='https://api.torn.com/v2/user/basic'"));
});

test('member-safe reservation feed is captured before existing request and after war context validation',()=>{
 const source=readReadableBundle(),i=source.indexOf('async function fsPollNativeMember(){'),j=source.indexOf('// END MODULAR WAR NATIVE MEMBER FEED',i),body=source.slice(i,j);
 const cap=body.indexOf('const attackReservationTicket='),req=body.indexOf("await v3('war-native-roster'"),check=body.indexOf('if(fsNativeMemberKey()!==key)return;',req),record=body.indexOf("fsAttackRecordNativeEvidence('reservations'");
 assert.ok(cap>=0&&cap<req&&req<check&&check<record);
 assert.equal((body.match(/await v3\(/g)||[]).length,1);
});

test('real official telemetry poll captures both roster tickets before combined request, records original evidence and rejects changed context',async()=>{
 const src=read('src/features/war/official-telemetry-poll.js');
 const now=2000000000000,providerAt=now-2000;let context='war-key',calls=[],reads=0,seq=0,change=false;
 const scope={actorId:1,epoch:'e1',pageToken:'p1',auth:'fixture',warId:5,foreground:true,now};
 const {createNativeEvidenceBuffer}=require('../development/attack-assistant/native-evidence-buffer.cjs');
 const buffer=createNativeEvidenceBuffer({current:()=>scope}),tickets=new WeakMap();
 const record=(kind,ticket,data)=>{calls.push([kind,tickets.get(ticket),data.at]);return buffer.record(kind,ticket,data);};
 const ownerSource=read('src/features/attack-assistant/owner.js');
 const recordChain=vm.runInNewContext(ownerSource+'\nfsAttackRuntimeInstance=fixtureOwner;\nfsAttackRecordOfficialChain',{fsAttackTransportOwner:()=>({approvedPlayer:()=>1}),fixtureOwner:{recordNativeEvidence:record}});
 const w={warId:5,opponentId:9},roster={timestamp:providerAt,members:[{id:2}]},chain={timestamp:providerAt,chain:{current:5}},map=new Map([[2,{status:'ready'}]]);
 const item=()=>({at:0,retryAt:0,pendingDue:0});
 const c={fsResetLiveContext:()=>context,fsLiveContext:()=>context,document:{hidden:false},barHost:{hidden:false},fsCombatPref:()=>true,verified:{war:w},Date:{now:()=>now},location:{pathname:'/factions.php',hash:'#/war'},fsLiveVisible:false,faction:1,session:{token:'fixture'},fsLiveReads:{roster:item(),friendly:item(),score:item(),chain:item()},fsLiveInFlight:new Map(),fsNavHydrated:{},fsWarRosterInterval:()=>15000,fsLiveLaneInterval:(kind,item,visible,time,interval)=>interval,
  fsParseOfficialRoster:()=>new Map(map),fsParseOfficialScore:()=>({}),fsParseOfficialChain:()=>({count:5,timeout:60,cooldown:0}),
  fsAttackCaptureNativeEvidence:()=>{const ticket=buffer.capture();tickets.set(ticket,++seq);calls.push(['capture',seq]);return ticket;},
  fsReadUnifiedLiveFeed:async()=>{reads++;calls.push(['read']);if(change){context='changed';scope.epoch='e2';}return {version:1};},
  fsLiveFeedSection:(_,kind)=>({kind}),fsCoreLiveRosterSide:()=>roster,fsCoreLiveTelemetryBody:(_,kind)=>kind==='chain'?chain:{timestamp:now},
  fsPendingTelemetryKinds:()=>[],fsRetainPendingLive:()=>false,fsLiveObservedAt:body=>body.timestamp,fsWarDisplayObserve(){},fsPaintLiveWarStrip(){},fsSyncNativeCombat(){},
  fsAttackRecordOfficialChain:recordChain,
  fsAttackRecordNativeEvidence:record
 };
 const poll=vm.runInNewContext(src+'\nfsPollOfficialWar',c);await poll();
 assert.equal(reads,1);assert.deepEqual(calls.slice(0,4).map(x=>x[0]),['capture','capture','capture','read']);
 for(const kind of ['roster','friendly','chain'])assert.equal(calls.filter(x=>x[0]===kind).length,1);
 assert.ok(calls.filter(x=>['roster','friendly','chain'].includes(x[0])).every(x=>x[2]===providerAt));
 const observed=buffer.snapshot();for(const kind of ['roster','friendly','chain'])assert.equal(observed[kind].at,providerAt);
 assert.equal(observed.roster.rows.get(2).observedAt,providerAt);assert.equal(observed.chain.value.remaining,60);
 for(const value of Object.values(c.fsLiveReads))value.at=0;
 calls=[];change=true;await poll();assert.equal(reads,2);assert.equal(calls.filter(x=>['roster','friendly','chain'].includes(x[0])).length,0);assert.deepEqual(buffer.snapshot(),{});
});
test('FF ownership hooks execute for one original basic dispatch, never joined, cached or unrelated activity',async()=>{
 const src=read('src/core/api/torn-transport.js'),start=src.indexOf('async function fsReadTornUrl('),end=src.indexOf('function fsTornStampRoster(',start);
 const pending=new Map(),cache=new Map(),calls=[];let finish,fetches=0,now=2000000000000,fail=false;
 const run=vm.runInNewContext(src.slice(start,end)+'\nfsReadTornUrl',{PDA_KEY:'fixture',fsTornResponseTTL:()=>10000,fsTornPending:pending,fsTornResponseCache:cache,Date:{now:()=>now},fsTornGuard(){},staxxReserveTorn:async()=>{},fsTornStampRoster:(_,body)=>body,fsFetchTornUrl:()=>{fetches++;return new Promise((resolve,reject)=>{finish=()=>fail?reject(Error('offline')):resolve({profile:{id:1}})})},fsAttackCaptureFFOwner:key=>{calls.push(['capture',key]);return {}},fsAttackConfirmFFOwner:(_,body,at)=>calls.push(['confirm',body.profile.id,at])});
 const basic='https://api.torn.com/v2/user/basic';const first=run(basic),joined=run(basic);
 await new Promise(setImmediate);finish();await Promise.all([first,joined]);assert.equal(fetches,1);assert.equal(calls.length,2);assert.equal(calls[1][2],now);
 await run(basic);assert.equal(fetches,1);assert.equal(calls.length,2);
 const other=run('https://api.torn.com/v2/user/bars');await new Promise(setImmediate);finish();await other;assert.equal(calls.length,2);
 now+=20000;fail=true;const failed=run(basic);await new Promise(setImmediate);finish();await assert.rejects(failed,/offline/);assert.equal(calls.filter(x=>x[0]==='confirm').length,1);
});

test('war advice callback runs only for the original dispatched Worker read',async()=>{
 const source=read('src/core/api/worker-reads.js'),i=source.indexOf('async function v3(');
 assert.ok(i>=0);let finish,fetches=0,captures=0,now=2000000000000,ttl=0;
 const factory=new Function('dashboardReads','inFlightReads','fsDashboardReadScope','fsWorkerReadKey','fsDashboardReadTTL','fsDashboardReadMatches','v3Request','Date','featureCacheRevision',source.slice(i)+'\nreturn v3;');
 const cache=new Map(),pending=new Map(),v3=factory(cache,pending,()=> 'scope',r=>r,()=>ttl,()=>true,()=>{fetches++;return new Promise(resolve=>{finish=resolve;});},{now:()=>now},1);
 const observe=()=>captures++;
 const first=v3('war-advice','GET','fixture',null,observe),joined=v3('war-advice','GET','fixture',null,observe);
 assert.equal(fetches,1);assert.equal(captures,1);finish({order:'hold'});await first;await joined;
 ttl=10000;const third=v3('war-advice','GET','fixture',null,observe);assert.equal(fetches,2);finish({order:'hold'});await third;
 await v3('war-advice','GET','fixture',null,observe);assert.equal(fetches,2);assert.equal(captures,2);
});
test('advice and tactical decision hooks preserve existing read and render boundaries',()=>{
 const advice=read('src/features/war/advice-refresh.js'),render=read('src/features/combat/native-render.js');
 const a=advice.indexOf("const data=await v3('war-advice'"),c=advice.indexOf('if(adviceContext()!==key)return;',a),r=advice.indexOf("fsAttackRecordNativeEvidence('advice'",c);
 assert.ok(a>=0&&c>a&&r>c);assert.match(advice,/reference:personalWarAdvice/);
 const ticket=render.indexOf('const attackDecisionTicket='),clock=render.indexOf('const now=Date.now();',ticket),decision=render.indexOf('fsLocalWarDecision=personalRows.size?',clock),publish=render.indexOf("fsAttackRecordNativeEvidence('decision'",decision);
 assert.ok(ticket>=0&&clock>ticket&&decision>clock&&publish>decision);
});
