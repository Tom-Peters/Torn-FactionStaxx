'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const src=require('./support/readable-bundle.cjs').readReadableBundle();
function segment(name){const i=src.indexOf('function '+name+'('),j=src.indexOf('\nfunction ',i+1);return src.slice(i,j<0?src.length:j);}
test('workspace UI state is bounded and isolated by permissions, connection and war',()=>{
 const factory=new Function("let verified={id:1,war:{warId:7},permissions:['war']},connectionEpoch=1;const accessSignature=a=>JSON.stringify([a.id,a.permissions]);const fsViewStates=new Map();let fsViewStateOwner=null;\n"+['fsClearViewStates','fsViewOwner','fsViewState'].map(segment).join('\n')+"\nreturn {state:fsViewState,clear:fsClearViewStates,change:()=>verified.permissions=[],war:()=>verified.war.warId++,reconnect:()=>connectionEpoch++,size:()=>fsViewStates.size};");
 const v=factory(),a=v.state('enemy',()=>({limit:20}));a.limit=40;assert.equal(v.state('enemy',()=>({limit:20})).limit,40);
 v.change();assert.equal(v.state('enemy',()=>({limit:20})).limit,20);v.state('enemy',()=>({})).limit=50;v.war();assert.equal(v.state('enemy',()=>({limit:20})).limit,20);v.reconnect();assert.equal(v.size(),1);v.state('new',()=>({}));assert.equal(v.size(),1);
 for(let i=0;i<40;i++)v.state(String(i),()=>({}));assert.equal(v.size(),24);v.clear();assert.equal(v.size(),0);
});
test('lazy details build once, only while connected and authorised',()=>{
 let render=0,allowed=false;const handlers={};const card={open:false,isConnected:true,addEventListener(k,fn){handlers[k]=fn}};
 const lazy=new Function(segment('fsLazyDetails')+'\n;return fsLazyDetails')();lazy(card,()=>allowed,()=>render++);
 card.open=true;handlers.toggle();assert.equal(render,0);allowed=true;card.isConnected=false;handlers.toggle();assert.equal(render,0);card.isConnected=true;handlers.toggle();handlers.toggle();assert.equal(render,1);
});
test('bounded lists preserve all matches and guard refresh against stale access',()=>{
 const roster=segment(src.includes('function selectFeatureLegacy(')?'selectFeatureLegacy':'selectFeature'),enemy=segment('renderEnemyRoster'),war=segment('renderWarContribution');
 assert.ok(roster.includes('filtered.slice(0,rosterLimit)'));assert.ok(roster.includes('fsMoreRows(rows,filtered.length,rosterLimit'));
 assert.ok(roster.includes('activityReads.get(key)'));if(src.includes('function fsUiRestoreScroll(')){
  assert.ok(roster.includes("previousFeature===k&&fresh()&&output.dataset.workspaceState==='ready'"));
  assert.ok(roster.includes('fsUiRestoreScroll(previousScroll,fresh)'));
  assert.ok(segment('fsUiRestoreScroll').includes('if(live())panel.scrollTop=top'));
 }else assert.ok(roster.includes('force&&previousFeature===k&&fresh()'));
 assert.ok(enemy.includes('if(summaryData!==data)'));assert.ok(war.includes('if(summaryData!==data)'));
 assert.ok(enemy.includes('fsLazyDetails(item,live'));assert.ok(war.includes('fsLazyDetails(card,live'));
 assert.ok(src.includes("if(!keepUi||!session?.token||session.expires<=Date.now()||fsViewStateOwner!==fsViewOwner())fsClearViewStates()"));
 assert.doesNotThrow(()=>new Function(src));assert.doesNotMatch(src,/[^\x00-\x7f]/);
});

test('dashboard request cache excludes access verification, readiness and writes',()=>{
 const ttl=new Function(segment('fsDashboardReadTTL')+'\nreturn fsDashboardReadTTL')();
 assert.equal(ttl('competition-home'),30000);
 assert.equal(ttl('roster?xanax=7&energy=1'),15000);
 for(const route of ['me','session','war-stacking','medical-readiness','resources','admin','leaderboard?withAccess=1','roster?days=7'])assert.equal(ttl(route),0,route);
});
test('persistent leaderboard cache is scoped, short-lived and never stores credentials',()=>{
 const i=src.indexOf('const PAGE_CACHE_MS='),j=src.indexOf('function featureCacheKey(',i),source=src.slice(i,j);
 const store=new Map(),local={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
 const now=Date.now(),session={token:'session-secret',expires:now+100000},identity={id:7},verified={id:7,permissions:['leaderboard']};
 const cache={get:k=>JSON.parse(store.get(k)||'null'),set:(k,v)=>v?store.set(k,JSON.stringify(v)):store.delete(k)};
 const api=new Function('fsCacheStorage','session','identity','verified','faction','allowedFeature','accessSignature',source+'return {load:fsDashboardLocalLoad,save:fsDashboardLocalSave,clear:fsDashboardLocalClear}')(cache,session,identity,verified,3,()=>verified.permissions.includes('leaderboard'),v=>JSON.stringify(v.permissions));
 const result={kind:'objective-completion',rows:[{name:'Player',score:2}]};
 api.save('leaderboard','leaderboard?period=today',result,now);
 assert.equal(store.size,1);assert.ok(![...store.values()][0].includes(session.token));
 assert.deepEqual(api.load('leaderboard','leaderboard?period=today',session.token,now+1).data,result);
 assert.equal(api.load('leaderboard','leaderboard?period=today',session.token,now+30000),null);
 assert.equal(api.load('leaderboard','leaderboard?period=today','wrong-token',now+1),null);
 api.save('personal','history',result,now);assert.equal(store.size,1);
 verified.permissions=[];assert.equal(api.load('leaderboard','leaderboard?period=today',session.token,now+1),null);
 api.clear();assert.equal(store.size,0);
});

test('native cache hydrates and migrates once, batches writes, and clears only owned cache keys',async()=>{
 const factory=new Function('const start=0;'+src.slice(src.indexOf('function fsCreateCacheStorage('),src.indexOf('const fsCacheStorage='))+'return fsCreateCacheStorage')();
 const war='factionstaxx-war-display-local-v1',dashboard='factionstaxx-dashboard-cache-v1',old=new Map([[war,JSON.stringify({at:1})],['unrelated','keep']]),db=new Map(),batches=[];
 const legacy={getItem:k=>old.get(k),setItem:(k,v)=>old.set(k,v),removeItem:k=>old.delete(k)};
 const native={getMany:async keys=>Object.fromEntries(keys.map(k=>[k,db.get(k)??null])),setMany:async values=>{batches.push(values);for(const [k,v] of Object.entries(values))db.set(k,v);},usage:async()=>({used:50,quota:1000})};
 const cache=factory(native,null,legacy,10000);await cache.init();assert.deepEqual(cache.get(war),{at:1});assert.equal(old.has(war),true);
 cache.set(war,{at:2});cache.set(dashboard,{at:3});await cache.flush();
 assert.equal(batches.length,1);assert.deepEqual(db.get(war),{at:2});assert.deepEqual(db.get(dashboard),{at:3});assert.equal(old.has(war),false);
 assert.equal((await cache.info()).mode,'PDA native');assert.equal((await cache.info()).usage.quota,1000);
 const restart=factory(native,null,legacy,10000);await restart.init();assert.deepEqual(restart.get(war),{at:2});restart.set(war,null);await restart.flush();assert.equal(db.get(war),null);assert.equal(old.get('unrelated'),'keep');
 const desktop=new Map(),gm={get:k=>desktop.get(k),set:(k,v)=>desktop.set(k,v)};
 const other=factory(null,gm,legacy,10000);await other.init();other.set(war,{at:4});await other.flush();assert.deepEqual(desktop.get(war),{at:4});assert.equal((await other.info()).mode,'Userscript storage');
});

test('failed native cache writes retain newest updates and clears across queued flushes',async()=>{
 const factory=new Function(src.slice(src.indexOf('function fsCreateCacheStorage('),src.indexOf('const fsCacheStorage='))+'return fsCreateCacheStorage')();
 const war='factionstaxx-war-display-local-v1',dashboard='factionstaxx-dashboard-cache-v1',db=new Map(),batches=[];
 let rejectFirst,started;
 const entered=new Promise(resolve=>{started=resolve;});
 const native={getMany:async()=>({}),setMany:async values=>{
  batches.push(values);
  if(batches.length===1){await new Promise((_,reject)=>{rejectFirst=reject;started();});}
  for(const [k,v] of Object.entries(values))db.set(k,v);
 }};
 const cache=factory(native,null,null,10000);await cache.init();
 cache.set(war,{at:1});cache.set(dashboard,{at:2});const first=cache.flush();await entered;
 cache.set(war,null);const second=cache.flush();rejectFirst(Error('Temporary failure'));
 await first;await second;
 assert.equal(batches.length,2);assert.equal(db.get(war),null);assert.deepEqual(db.get(dashboard),{at:2});
 const info=await cache.info();assert.equal(info.pending,0);assert.equal(info.error,'');assert.equal(info.writes,2);
});
test('quota failure retains RAM display and pending snapshot for explicit retry',async()=>{
 const factory=new Function(src.slice(src.indexOf('function fsCreateCacheStorage('),src.indexOf('const fsCacheStorage='))+'return fsCreateCacheStorage')();
 const war='factionstaxx-war-display-local-v1',db=new Map();let blocked=true;
 const native={getMany:async()=>({}),setMany:async values=>{
  if(blocked)throw Object.assign(Error('Full'),{name:'QuotaExceededError'});
  for(const [k,v] of Object.entries(values))db.set(k,v);
 }};
 const cache=factory(native,null,null,10000);await cache.init();cache.set(war,{at:3});await cache.flush();
 assert.deepEqual(cache.get(war),{at:3});assert.equal((await cache.info()).pending,1);assert.equal((await cache.info()).error,'Storage quota exceeded');
 blocked=false;await cache.flush();assert.deepEqual(db.get(war),{at:3});assert.equal((await cache.info()).pending,0);assert.equal((await cache.info()).error,'');
});

test('CoreStaxx reads share equivalent query order without merging repeated parameters or access envelopes',()=>{
 const key=new Function(segment('fsWorkerReadKey')+'return fsWorkerReadKey')();
 assert.equal(key('roster?energy=1&xanax=7'),key('roster?xanax=7&energy=1'));
 assert.notEqual(key('roster?scope=all&scope=members'),key('roster?scope=members&scope=all'));
 assert.notEqual(key('leaderboard?withAccess=1'),key('leaderboard'));
 const ttl=new Function(segment('fsDashboardReadTTL')+'return fsDashboardReadTTL')();
 assert.equal(ttl('war-contribution?scope=members'),5000);assert.equal(ttl('war-contribution?scope=all'),5000);
 assert.equal(ttl('war-opponent-history?report=123'),30000);
 for(const route of ['me','war-native-roster','war-native-combat','war-advice','war-stacking','war-contribution?scope=all&withAccess=1','war-opponent-history?report=123&report=456'])assert.equal(ttl(route),0);
});
test('CoreStaxx request sharing is scoped to permissions and war, with no stale response recaching',async()=>{
 const i=src.indexOf('function fsDashboardReadTTL('),j=src.indexOf('// Reserve the fast lane',i);
 const verified={id:7,permissions:['war'],war:{warId:10,opponentId:20,mode:'war'}},identity={id:7},session={token:'token',expires:Date.now()+60000};
 let calls=0,finish;
 const transport=()=>{calls++;return new Promise(resolve=>{finish=resolve;});};
 const api=new Function('session','verified','identity','accessSignature','validId','warMode','v3Request','const inFlightReads=new Map(),dashboardReads=new Map();let featureCacheRevision=0;'+src.slice(i,j)+'return {read:v3,cache:dashboardReads,clear:()=>{featureCacheRevision++;inFlightReads.clear();dashboardReads.clear();}}')(session,verified,identity,v=>JSON.stringify(v.permissions),Number.isSafeInteger,w=>w.mode,transport);
 const a=api.read('roster?energy=1&xanax=7'),b=api.read('roster?xanax=7&energy=1');assert.equal(calls,1);finish({rows:[1]});
 const [x,y]=await Promise.all([a,b]);assert.notEqual(x,y);x.rows.push(2);assert.deepEqual(y.rows,[1]);
 assert.deepEqual(await api.read('roster?energy=1&xanax=7'),{rows:[1]});assert.equal(calls,1);
 const c=api.read('war-contribution?scope=members');finish({phase:{warId:10,opponentId:20},rows:[3]});await c;
 assert.deepEqual((await api.read('war-contribution?scope=members')).rows,[3]);assert.equal(calls,2);
 verified.war.warId=11;const d=api.read('war-contribution?scope=members');assert.equal(calls,3);finish({phase:{warId:10,opponentId:20}});await d;
 const e=api.read('war-contribution?scope=members');assert.equal(calls,4);api.clear();finish({phase:{warId:11,opponentId:20}});await e;assert.equal(api.cache.size,0);
});

test('phase-aware API budget reserves more priority capacity during war and computes correct retry',()=>{
 const build=new Function(segment('fsTornBudgetLimit')+segment('fsTornBudgetRetry')+'return {limit:fsTornBudgetLimit,retry:fsTornBudgetRetry}')();
 for(const [mode,limit] of [['normal',20],['preparing',15],['stacking',12],['war',10]]){
  assert.equal(build.limit(mode),limit);assert.equal(build.limit(mode,true),26);assert.equal(build.limit(mode,'identity'),30);assert.equal(build.limit(mode,'war-critical'),mode==='war'?30:26);
 }
 const now=100000,hits=Array.from({length:20},(_,i)=>now-59000+i*1000);
 assert.equal(build.retry(hits,10,now),11000);
 assert.equal(build.retry(hits,20,now),1000);
 assert.equal(build.retry(hits,30,now),0);
 const saturated=Array(26).fill(now-1000);
 assert.equal(build.retry(saturated,build.limit('normal',true),now),59000);
 assert.equal(build.retry(saturated,build.limit('normal','identity'),now),0);
 assert.equal(build.retry([...saturated,...Array(4).fill(now)],30,now),59000);
});
test('Torn transport never retries a known HTTP cooldown and preserves priority on bridge fallback',async()=>{
 const i=src.indexOf('async function fsFetchTornUrl('),j=src.indexOf('function identityFrom(',i);
 const reservations=[],calls=[];let mode='rate';
 const fetch=async()=>{if(mode==='bridge')throw Error('CSP');return {status:429,ok:false,json:async()=>{throw Error('non-JSON');}};};
 const worker=async()=>{calls.push('bridge');return {ok:true,status:200,data:{members:[]}};};
 const error=(res)=>res.ok?null:Object.assign(Error('HTTP '+res.status),{status:res.status});
 const read=new Function('fetch','workerHttp','fsTornGuard','staxxReserveTorn','tornApiError','fsTornRecordLimit',src.slice(i,j)+'return fsFetchTornUrl')(fetch,worker,()=>{},p=>reservations.push(p),error,e=>calls.push(e.status));
 await assert.rejects(read('https://api.torn.com/v2/faction/1/members','test',true),/HTTP 429/);
 assert.deepEqual(calls,[429]);assert.deepEqual(reservations,[]);
 mode='bridge';assert.deepEqual(await read('https://api.torn.com/v2/faction/1/members','test',true),{members:[]});assert.deepEqual(reservations,[true]);assert.deepEqual(calls,[429,'bridge']);
});

test('local API metrics distinguish reused reads from player lookups, failures and blocked requests',()=>{
 const code=src.slice(src.indexOf('function fsCreateApiMetrics('),src.indexOf('const fsApiMetrics='));
 const create=new Function(code+'return fsCreateApiMetrics')(),m=create(123);
 m.add('Torn','dispatched',3);m.add('Torn','cached',2);m.add('Torn','shared',1);m.add('Torn','blocked');m.add('Torn','failed');m.add('Torn','fallback');
 m.add('FFScouter','playersCached',12);m.add('FFScouter','playersShared',4);m.add('FFScouter','dispatched');
 m.add('Torn','cached',-1);m.add('bad-key','cached',2);m.add('Torn','secret',1);
 const s=m.snapshot(),t=s.rows[0],f=s.rows[2];
 assert.equal(s.since,123);assert.equal(t.rate,50);assert.equal(t.reused,3);assert.equal(t.blocked,1);assert.equal(t.failed,1);assert.equal(t.fallback,1);
 assert.equal(f.reused,0);assert.equal(f.playersCached,12);assert.equal(f.playersShared,4);assert.equal(s.rows[1].rate,null);
 assert.ok(!JSON.stringify(s).includes('bad-key'));assert.ok(!JSON.stringify(s).includes('secret'));
 t.cached=999;assert.equal(m.snapshot().rows[0].cached,2);
});
test('CoreStaxx telemetry records real reuse and does not count joined failure twice',async()=>{
 const i=src.indexOf('function fsDashboardReadTTL('),j=src.indexOf('// Reserve the fast lane',i),events=[];
 const verified={id:7,permissions:['war']},identity={id:7},session={token:'test',expires:Date.now()+60000};
 let resolve,reject;
 const api=new Function('session','verified','identity','accessSignature','v3Request','fsApiMetric','const inFlightReads=new Map(),dashboardReads=new Map();let featureCacheRevision=0;'+src.slice(i,j)+'return v3')(session,verified,identity,v=>JSON.stringify(v.permissions),()=>new Promise((a,b)=>{resolve=a;reject=b;}),(p,k)=>events.push([p,k]));
 const a=api('competition-home'),b=api('competition-home');resolve({rows:[]});await Promise.all([a,b]);await api('competition-home');
 assert.deepEqual(events.map(x=>x[1]),['dispatched','shared','cached']);
 const c=api('me'),d=api('me');reject(Error('offline'));await Promise.allSettled([c,d]);
 assert.deepEqual(events.map(x=>x[1]),['dispatched','shared','cached','dispatched','shared','failed']);
});

test('rolling API history survives same-tab reload, expires minute buckets and separates player counts',()=>{
 const code=src.slice(src.indexOf('function fsCreateApiHistory('),src.indexOf('const fsApiHistory='));
 const create=new Function(code+'return fsCreateApiHistory')(),db=new Map();
 const storage={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)};
 let now=2000*60000;const clock=()=>now;
 const a=create(storage,clock,10000);a.add('Torn','dispatched',4);a.add('Torn','cached',3);a.add('FFScouter','playersCached',9);a.flush();
 const b=create(storage,clock,10000);b.add('Torn','shared',1);b.flush();
 assert.equal(b.snapshot(60).rows[0].rate,50);assert.equal(b.snapshot(1440).rows[2].playersCached,9);
 now+=60*60000;assert.equal(b.snapshot(60).rows[0].dispatched,0);assert.equal(b.snapshot(1440).rows[0].dispatched,4);
 now+=1380*60000;assert.equal(b.snapshot(1440).rows[0].dispatched,0);b.flush();
 assert.deepEqual(JSON.parse([...db.values()][0]).rows,[]);
});
test('API history storage failure retains page metrics and rejects malformed persisted records',()=>{
 const code=src.slice(src.indexOf('function fsCreateApiHistory('),src.indexOf('const fsApiHistory='));
 const create=new Function(code+'return fsCreateApiHistory')(),now=2000*60000;
 const invalid={v:1,rows:[[2000,Array(24).fill(-1)],[2001,Array(24).fill(1)],[500,Array(24).fill(1)]]};
 const h=create({getItem:()=>JSON.stringify(invalid),setItem:()=>{throw Error('quota')}},()=>now,10000);
 assert.equal(h.snapshot(60).since,null);h.add('CoreStaxx','cached',2);h.add('CoreStaxx','cached',-2);h.flush();
 assert.equal(h.snapshot(60).rows[1].cached,2);assert.equal(h.snapshot(60).error,'History could not be saved');
});

test('only current-key account basic and faction reads can claim reserved identity capacity',async()=>{
 const start=src.indexOf('function fsTornResponseTTL('),end=src.indexOf('async function fsFetchTornUrl(',start),seen=[];
 const read=new Function('PDA_KEY','fsTornGuard','staxxReserveTorn','fsFetchTornUrl','const fsTornResponseCache=new Map(),fsTornPending=new Map();'+src.slice(start,end)+'return fsReadTornUrl')('current',()=>{},priority=>seen.push(priority),async()=>({ok:true}));
 const get=(path,key='current',purpose='identity')=>read('https://api.torn.com'+path,key,false,null,null,purpose);
 await get('/v2/user/basic');await get('/v2/user/faction');
 await get('/v2/user/basic','other');await get('/v2/user/basic','current','');
 await get('/v2/user/bars');await get('/v2/faction/57819/chain');
 await get('/v2/user/log');
 assert.deepEqual(seen,['identity','identity',true,true,true,'war-critical',false]);
});
