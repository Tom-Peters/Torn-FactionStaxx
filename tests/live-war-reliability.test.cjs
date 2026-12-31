'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const src=require('./support/readable-bundle.cjs').readReadableBundle();
const part=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i+1);assert.ok(i>=0&&j>i);return src.slice(i,j);};
const status=part('function fsNativeStatus(','function fsOrderNativeRows(');
const shared=part('function fsSharedPublicRoster(','function fsLiveClock(');
const now=1760000000000;
test('CoreStaxx public observations recover hospital countdown and last action without extending freshness',()=>{
 const parse=new Function(status+shared+'return fsSharedPublicRoster')();
 const rows=new Map([[1,{state:'Hospital',stateUntil:now/1000+120,last:now/1000-60,actionStatus:'Idle',observedAt:now-180000}],[2,{state:'Okay',observedAt:now-600001}],[3,{state:'Okay',observedAt:now+1}]]);
 const r=parse(rows,now);
 assert.equal(r.size,1);assert.equal(r.get(1).until,now+120000);assert.equal(r.get(1).lastAt,now-60000);assert.equal(r.get(1).status,'hospital');assert.equal(r.get(1).source,'CoreStaxx');
 assert.equal(parse(rows,now+600002),null);
});
test('fresh official status wins over shared state and incompatible hospital deadlines are not borrowed',()=>{
 const official=new Map([[1,{status:'ready',until:null,lastAt:null,lastStatus:''}],[2,{status:'hospital',until:null,lastAt:null}]]);
 const rows=new Map([[1,{state:'Hospital',stateUntil:now/1000+120,last:now/1000-60,observedAt:now-1000}],[2,{state:'Hospital',stateUntil:now/1000+90,observedAt:now-1000}]]);
 const effective=new Function('fsLiveValue','fsNativeMemberData',status+part('const fsCountryPatterns=','function fsClearCountryHeadings(')+shared+'return fsEffectiveEnemyRoster')(()=>official,()=>({enemies:rows}));
 const r=effective(now);assert.equal(r.get(1).status,'ready');assert.equal(r.get(1).until,null);assert.equal(r.get(1).lastAt,now-60000);assert.equal(r.get(2).until,now+90000);
});
test('score orientation can be recovered from the visible verified opponent header without an API score',()=>{
 const label={textContent:'LEAD TARGET 846 / 2,700',contains:()=>false};
 const header={textContent:'Animal farm vs Syndicate of the Godless'};
 const cell=(text,position)=>({textContent:text,childElementCount:0,getClientRects:()=>[{}],compareDocumentPosition:()=>position});
 const left=cell('189',4),right=cell('1,035',2);
 const box={textContent:header.textContent+' '+left.textContent+' '+label.textContent+' '+right.textContent,contains:el=>el===box,querySelectorAll:()=>[header,left,right],parentElement:null};
 label.parentElement=box;
 const doc={body:{},createTreeWalker:el=>{let pending=true;return {nextNode:()=>pending?(pending=false,{nodeValue:el.textContent}):null};}};
 const read=new Function('document','NodeFilter','Node','verified',part('function fsReadFinishNative(','function fsFinishForecast(')+'return fsReadFinishNative')(doc,{SHOW_TEXT:4},{DOCUMENT_POSITION_FOLLOWING:4,DOCUMENT_POSITION_PRECEDING:2},{war:{opponentName:'Animal farm'}});
 const result=read({label,box},null);
 assert.deepEqual(result,{net:846,ours:1035,theirs:189,target:2700,lead:846,nativeSigned:true});
 assert.equal(read({label,box},{enemyName:'Other faction',gap:99}).nativeSigned,false);
});
test('member layout keeps advisory skull semantics and removes duplicate energy only when top bar is visible',()=>{
 assert.match(src,/skullSignal\?\.kind==='potential'\?'Potential Black Skull'/);
 assert.match(src,/energyLine\.hidden=!barHost\.hidden&&!fsLiveWarStrip\.hidden/);
 assert.match(src,/feedLine\.hidden=!canViewWarReadiness\(verified\)/);
 assert.match(src,/\.fsnw-enhanced > \.fsnw-skull-mark\{position:absolute!important;right:4px!important/);
 assert.doesNotThrow(()=>new Function(src));
});

test('borrowed last action keeps its original observation time and cannot inherit unrelated online status',()=>{
 const official=new Map([[1,{status:'ready',lastAt:null,lastStatus:'',observedAt:now-1000}],[2,{status:'ready',lastAt:now-1000,lastStatus:'',observedAt:now-1000}]]);
 const rows=new Map([[1,{state:'Okay',last:now/1000-120,actionStatus:'Online',observedAt:now-120000}],[2,{state:'Okay',last:now/1000-120,actionStatus:'Online',observedAt:now-120000}]]);
 const effective=new Function('fsLiveValue','fsNativeMemberData',status+part('const fsCountryPatterns=','function fsClearCountryHeadings(')+shared+'return fsEffectiveEnemyRoster')(()=>official,()=>({enemies:rows}));
 const result=effective(now);
 assert.equal(result.get(1).lastObservedAt,now-120000);
 assert.equal(result.get(1).lastStatus,'Online');
 assert.equal(result.get(2).lastObservedAt,now-1000);
 assert.equal(result.get(2).lastStatus,'');
});
test('explicit native travel destination overrides conflicting cached location; stale presence remains historical',()=>{
 const old={status:'away',destination:'Japan',observedAt:now-120000,lastAt:now-60000,lastStatus:'Online'};
 const live={...old,observedAt:now-1000,lastObservedAt:now-120000};
 const display=new Function('fsWarDisplayState','fsWarDisplayMax',part('const fsCountryPatterns=','function fsClearCountryHeadings(')+part('function fsWarDisplayPlayer(','function fsWarDisplayArrival(')+'return fsWarDisplayPlayer')(()=>({roster:new Map([[1,old]])}),1800000);
 const result=display('roster',1,live,'away',now,'Traveling to Canada');
 assert.match(result.description,/Canada/);
 assert.equal(result.placeCached,false);
 assert.equal(result.lastSeenCached,true);
 const fallback=display('roster',1,null,'away',now,'Traveling');
 assert.equal(fallback.destination,'Japan');
 assert.equal(fallback.placeCached,true);
});
test('official roster observation times are attached once at ingestion, never on repaint',()=>{
 assert.equal((src.match(/for\(const p of parsed\.values\(\)\)p\.observedAt=item\.observedAt/g)||[]).length,2);
});

test('member-safe roster cache can warm away from the war page and immediately after verification',()=>{
 const poll=part('async function fsPollNativeMember(','function fsNativeEnemyKey(');
 assert.match(poll,/now-fsNativeMember.at<60000/);
 assert.doesNotMatch(poll,/location\.hash|querySelector\('\.faction-war/);
 assert.match(poll,/fsWarDisplayObserve\('roster'/);
 assert.match(src,/updateBriefingNotice\(\);\s*\/\/ Hydrate cached native war rows[^\n]*\n\s*fsWarDisplayState\(\);fsQueueLiveTacticalRefresh\(\);void fsPollNativeMember\(\);/);
});
test('war list measures FFScouter visibility only after row writes and country grouping',()=>{
 const paint=part('function fsSyncNativeCombat(',src.includes('function fsSyncChainBubble(')?'function fsSyncChainBubble(':'function fsSyncCombat(');
 assert.match(paint,/ffCandidates\.push\(\[id,row\]\)/);
 assert.ok(paint.indexOf('fsGroupNativeCountries(')<paint.indexOf('for(const [id,row] of ffCandidates)'));
 assert.ok(paint.indexOf('for(const [id,row] of ffCandidates)')<paint.indexOf('void fsFetchCombatFF(visibleIds)'));
 assert.equal((paint.match(/row\.getBoundingClientRect\(\)/g)||[]).length,1);
});

test('historical flight estimates survive beyond the general roster expiry but clear on a known arrival',()=>{
 const old={destination:'Japan',arrival:{at:now-45*60000,earliest:now+60000,latest:now+120000}};
 const state={flights:new Map([[1,old]])};
 const read=new Function('fsWarDisplayState','fsWarDisplaySave',part('const fsCountryPatterns=','function fsClearCountryHeadings(')+part('function fsNativeArrivalWindow(','function fsNativeArrival(')+part('function fsWarDisplayArrival(','function fsEffectiveEnemyRoster(')+'return fsWarDisplayArrival')(()=>state,()=>{});
 const travelling={status:'away',destination:'Japan'};
 const value=read(1,travelling,{destination:'Japan',displayArrival:old.arrival},now,'away');
 assert.equal(value.cachedFlight,true);assert.equal(value.arrival.at,old.arrival.at);
 assert.equal(read(1,{status:'ready'},null,now,'ready'),null);assert.equal(state.flights.size,0);
});

test('local war display cache restores across restarts only for the verified match and respects per-field expiry',()=>{
 const key='1:2:3:4',slot='factionstaxx-war-display-local-v1',data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
 const cache={get:k=>JSON.parse(data.get(k)||'null'),set:(k,v)=>v?data.set(k,JSON.stringify(v)):data.delete(k)};
 const build=(verified)=>new Function('fsCacheStorage','readSession','writeSession','verified','fsCombatAllowed','warMode','validId','identity','faction',part('const fsWarDisplaySlot=','function fsWarDisplayObserve(')+'return {state:fsWarDisplayState,save:fsWarDisplaySave,clear:fsClearWarDisplay}')(cache,()=>null,()=>{},verified,()=>!!verified,()=> 'war',n=>Number.isSafeInteger(n)&&n>0,{id:1},2);
 const access={permissions:['war'],war:{warId:3,opponentId:4}};
 const first=build(access),state=first.state(now);
 state.roster.set(10,{observedAt:now-60000});state.roster.set(11,{observedAt:now-1800001});state.flights.set(12,{observedAt:now-3600000});
 first.save(state,now);
 assert.equal(JSON.parse(data.get(slot)).key,key);
 const restarted=build(access).state(now);assert.ok(restarted.roster.has(10));assert.ok(!restarted.roster.has(11));assert.ok(restarted.flights.has(12));
 assert.equal(build(null).state(now).roster.size,0);
 assert.equal(build({...access,war:{warId:5,opponentId:4}}).state(now).roster.size,0);
 first.clear();assert.equal(data.has(slot),false);
});
test('phase-aware roster polling keeps active war page responsive and reduces background reads',()=>{
 const interval=new Function(part('function fsWarRosterInterval(','async function fsPollOfficialWar(')+'return fsWarRosterInterval')();
 assert.equal(interval('war',true),30000);assert.equal(interval('war',false),120000);
 assert.equal(interval('stacking',true),60000);assert.equal(interval('preparing',true),120000);
});

test('roster-derived ETA survives loss of worker data and keeps its provenance',()=>{
 const state={flights:new Map()};let saves=0;
 const code=part('const fsCountryPatterns=','function fsClearCountryHeadings(')+part('function fsNativeArrivalWindow(','function fsNativeArrival(')+part('function fsWarDisplayFlights(','function fsWarDisplayPlayer(')+part('function fsWarDisplayArrival(','function fsEffectiveEnemyRoster(');
 const api=new Function('fsWarDisplayState','fsWarDisplaySave','fsWarFlightDisplayMax','validId',code+'return {save:fsWarDisplayFlights,read:fsWarDisplayArrival}')( ()=>state,()=>saves++,6*3600000,id=>Number.isSafeInteger(id)&&id>0);
 state.key='1:2:3:4';
 const travel={status:'away',destination:'Japan'};
 const inferred={at:now-60000,earliest:now+60000,latest:now+180000,source:'roster'};
 api.save([[1,{destination:'Japan',inferredArrival:inferred}]],now);
 assert.equal(saves,1);
 const restored=api.read(1,travel,null,now+1000,'away');
 assert.equal(restored.inferredFlight,true);assert.equal(restored.cachedFlight,true);assert.equal(restored.arrival.latest,inferred.latest);
 const confirmed={at:inferred.at,earliest:now+90000,latest:now+120000};
 api.save([[1,{destination:'Japan',arrival:confirmed}]],now);
 assert.equal(api.read(1,travel,null,now,'away').inferredFlight,false);
 api.save([[1,{destination:'Japan',inferredArrival:{...inferred,at:now}}]],now);
 assert.equal(api.read(1,travel,null,now,'away').arrival.latest,confirmed.latest);
 const later={at:now+130000,earliest:now+180000,latest:now+240000,source:'roster'};
 api.save([[1,{destination:'Japan',inferredArrival:later}]],now+130000);
 assert.equal(api.read(1,travel,null,now+130000,'away').inferredFlight,true);
 assert.equal(api.read(1,{status:'away',destination:'Canada'},null,now+130000,'away'),null);
 assert.equal(state.flights.size,0);
});

test('presence chooses the latest action and newest observation without borrowing status from older data',()=>{
 const official=new Map([[1,{status:'ready',lastAt:now-90000,lastStatus:'Offline',observedAt:now-30000}],[2,{status:'ready',lastAt:now-60000,lastStatus:'Online',observedAt:now-30000}]]);
 const rows=new Map([[1,{state:'Okay',last:(now-10000)/1000,actionStatus:'Online',observedAt:now-5000}],[2,{state:'Okay',last:(now-60000)/1000,actionStatus:'Offline',observedAt:now-5000}]]);
 const effective=new Function('fsLiveValue','fsNativeMemberData',status+part('const fsCountryPatterns=','function fsClearCountryHeadings(')+shared+'return fsEffectiveEnemyRoster')(()=>official,()=>({enemies:rows}));
 const result=effective(now);
 assert.equal(result.get(1).lastAt,now-10000);assert.equal(result.get(1).lastStatus,'Online');
 assert.equal(result.get(2).lastStatus,'Offline');assert.equal(result.get(2).lastObservedAt,now-5000);
});
test('last-seen evidence expires independently of country and keeps actual action age',()=>{
 const old={status:'away',destination:'Japan',observedAt:now-10000,lastObservedAt:now-300001,lastAt:now-3600000,lastStatus:'Online'};
 const display=new Function('fsWarDisplayState','fsWarDisplayMax',part('const fsCountryPatterns=','function fsClearCountryHeadings(')+part('function fsWarDisplayPlayer(','function fsWarDisplayArrival(')+'return fsWarDisplayPlayer')(()=>({roster:new Map([[1,old]])}),1800000);
 const expired=display('roster',1,null,'away',now,'Traveling');
 assert.equal(expired.destination,'Japan');assert.equal(expired.lastAt,null);
 const fresh={...old,lastObservedAt:now-1000,lastAt:now-3600000,lastStatus:'Offline'};
 const result=display('roster',1,fresh,'away',now,'Traveling');
 assert.equal(result.lastAt,now-3600000);assert.equal(result.lastSeenCached,false);
 const stale=display('roster',1,{...fresh,lastObservedAt:now-60001},'away',now,'Traveling');
 assert.equal(stale.lastSeenCached,true);
});

test('unchanged war chips do not write DOM attributes again',()=>{
 const patch=new Function(part('function fsPatchNativeChip(','function fsClearNativeRow(')+'return fsPatchNativeChip')();
 let writes=0;const state={className:'fsnw-chip live',textContent:'Seen 2m',title:'Fresh'};
 const chip=new Proxy(state,{set(o,k,v){writes++;o[k]=v;return true;}});
 patch(chip,'Seen 2m','live','Fresh');assert.equal(writes,0);
 patch(chip,'Seen 3m','live','Fresh');assert.equal(writes,1);
 patch(chip,'Seen 3m','stale','Cached');assert.equal(writes,3);
});
test('country headings retain node identity on counts and moves, remove only obsolete groups',()=>{
 const children=[],list={querySelectorAll:()=>children.filter(n=>n.className==='fsnw-country-heading'),insertBefore(n,b){n.remove();children.splice(children.indexOf(b),0,n);n.parentNode=list;}};
 const node=()=>({dataset:{},className:'',textContent:'',parentNode:null,style:{setProperty(){},removeProperty(){}},get nextElementSibling(){return children[children.indexOf(this)+1]||null;},remove(){const i=children.indexOf(this);if(i>=0)children.splice(i,1);this.parentNode=null;}});
 const a=node(),b=node();children.push(a,b);a.parentNode=b.parentNode=list;
 const patch=new Function('document',part('function fsPatchCountryHeadings(','function fsPatchNativeChip(')+'return fsPatchCountryHeadings')({createElement:node});
 patch(list,[{key:'Torn',first:a,label:'Torn 1',own:true},{key:'Japan',first:b,label:'Japan 1',own:false}]);
 const [t,j]=list.querySelectorAll();assert.equal(t.nextElementSibling,a);assert.equal(j.nextElementSibling,b);
 patch(list,[{key:'Torn',first:a,label:'Torn 2',own:true},{key:'Japan',first:b,label:'Japan 1',own:false}]);
 assert.equal(list.querySelectorAll()[0],t);assert.equal(t.textContent,'Torn 2');
 patch(list,[{key:'Japan',first:a,label:'Japan 2',own:false}]);assert.equal(list.querySelectorAll()[0],j);assert.equal(j.nextElementSibling,a);assert.equal(t.parentNode,null);
});

test('hospital clock updates preserve countdowns and force tactical processing at threshold crossings',()=>{
 const clockCode=part('function fsNativeClockStep(','function fsTickNativeClocks(');
 const hospitalCode=part('function fsHospitalShort(','// Fixed-score forecast');
 const timeCode=part('function fsLiveClock(','// A single display snapshot');
 const step=new Function(hospitalCode+timeCode+clockCode+'return fsNativeClockStep')();
 const clock={until:now+302000,tier:'warning',source:'native',expanded:true};
 assert.equal(step(clock,now).changed,false);
 assert.equal(step(clock,now+1000).text,'H 5:01');
 assert.equal(step(clock,now+2000).changed,true);
 assert.equal(step(clock,now+2000).tier,'soon');
 assert.match(step(clock,now+1000).title,/native Torn timer/);
 assert.equal(step({...clock,tier:'soon'},now+302000).tier,'due');
});
test('lightweight clock ticks update only existing chips and invalidate stale row identities',()=>{
 const code=part('function fsTickNativeClocks(','function fsTickNativeCombat(');
 const row={isConnected:true},chip={isConnected:true,textContent:'H 0:10',title:''};
 const rows=new Map([[row,{id:7,chip,blocked:false}]]),ids=new Map([[row,7]]);
 const tick=new Function('fsNativeClockRows','fsCombatRows','fsNativeClockStep','fsNativeReleaseClock','fsLiveClock',code+'return fsTickNativeClocks')(rows,ids,()=>({changed:false,text:'H 0:09',title:'Timer'}),null,()=> '');
 assert.equal(tick(now),false);assert.equal(chip.textContent,'H 0:09');
 rows.get(row).blocked=true;chip.textContent='NO HIT';
 assert.equal(tick(now),false);assert.equal(chip.textContent,'NO HIT');
 ids.set(row,8);assert.equal(tick(now),true);
 assert.match(src,/now-fsNativePaintAt>=3000\|\|fsTickNativeClocks\(now\)/);
});

test('FFScouter overlapping estimate requests fetch each missing player once per active scope',async()=>{
 const coalesce=new Function(part('const fsFFEstimateBatches=','async function fsFFReadEstimates(')+'return fsFFCoalesceEstimates')();
 const cache=new Set(),batches=[];let release;
 const gate=new Promise(resolve=>{release=resolve;});
 const load=async ids=>{batches.push(ids);if(batches.length===1)await gate;ids.forEach(id=>cache.add(id));};
 const missing=id=>!cache.has(id),live=()=>true;
 const a=coalesce('scope:1',[1,2],missing,load,live);
 const b=coalesce('scope:1',[2,3],missing,load,live);
 const c=coalesce('scope:1',[1,3],missing,load,live);
 await Promise.resolve();assert.deepEqual(batches,[[1,2]]);
 release();await Promise.all([a,b,c]);assert.deepEqual(batches,[[1,2],[3]]);
 await coalesce('scope:1',[1,2,3],missing,load,live);assert.equal(batches.length,2);
});
test('FFScouter coalescing denies stale access and does not retry rejected active batches',async()=>{
 const coalesce=new Function(part('const fsFFEstimateBatches=','async function fsFFReadEstimates(')+'return fsFFCoalesceEstimates')();
 let fail,calls=0;const gate=new Promise((_,reject)=>{fail=reject;});
 const load=async()=>{calls++;await gate;};
 const a=coalesce('scope:1',[1],()=>true,load,()=>true);
 const b=coalesce('scope:1',[1,2],()=>true,load,()=>true);
 await Promise.resolve();fail(Error('cooldown'));
 const results=await Promise.allSettled([a,b]);assert.equal(calls,1);assert.ok(results.every(r=>r.status==='rejected'));
 await assert.rejects(coalesce('scope:2',[1],()=>true,load,()=>false),/Invalid FFScouter/);assert.equal(calls,1);
});

test('FFScouter empty refresh preserves the true age and bounds retry while rejecting invalid cached observations',()=>{
 const helper=new Function('const fsFFDeviceRetentionMs=7*86400000,fsFFDeviceRefreshMs=86400000,fsFFEmptyRetryMs=1800000;const fsCombatTarget=id=>Number.isSafeInteger(id)&&id>0;'+part(' function fsFFDeviceValid(',' function fsFFDeviceLoad(')+'return {fsFFNeedsRefresh,fsFFMergeEstimate,fsFFCheckedAt};')();
 const {fsFFNeedsRefresh:needs,fsFFMergeEstimate:merge,fsFFCheckedAt:checked}=helper;
 const previous={at:now-86400001,ff:2,total:10,updatedAt:now-90000000},empty={at:now,ff:null,total:null};
 assert.equal(needs(1,previous,now),true);
 const retained=merge(1,previous,empty,now);
 assert.equal(retained.at,previous.at);assert.equal(retained.updatedAt,previous.updatedAt);assert.equal(retained.checkedAt,now);
 assert.equal(needs(1,retained,now),false);assert.equal(needs(1,retained,now+1800000),true);
 assert.equal(needs(1,{...previous,at:now+1},now),true);
 assert.equal(needs(1,{...previous,at:now-8*86400000},now),true);
 assert.equal(checked({...previous,checkedAt:now+1},now),0);
 assert.equal(checked({...previous,checkedAt:previous.at-1},now),0);
 assert.equal(needs(1,empty,now),false);assert.equal(needs(1,empty,now+1800000),false);assert.equal(needs(1,empty,now+86400000),true);
 const fresh={at:now,ff:3,total:12};assert.equal(merge(1,retained,fresh,now),fresh);
 assert.equal(merge(1,{...previous,at:now-8*86400000},empty,now),empty);
 assert.match(src,/data\.source,fsFFCheckedAt\(data,now\)\]/);
 assert.match(src,/checkedAt:fsFFCheckedAt\(\{at,checkedAt\},now\)/);
});

test('FFScouter cross-tab snapshots merge by evidence age, retain known data and keep independent rows',()=>{
 const merge=new Function('const fsFFDeviceRetentionMs=7*86400000,fsFFDeviceRefreshMs=86400000,fsFFEmptyRetryMs=1800000,fsFFDeviceLimit=1500;const fsCombatTarget=id=>Number.isSafeInteger(id)&&id>0;'+part(' function fsFFDeviceValid(',' function fsFFDeviceSave(')+'return fsFFMergeDeviceSnapshot;')();
 const cache=new Map([[1,{at:now-2000,ff:2,total:10}],[2,{at:now-1000,ff:3,total:20}],[5,{at:now-8*86400000,ff:3,total:20}]]);
 const snapshot=rows=>JSON.stringify({v:1,rows});
 merge(cache,snapshot([[1,null,null,now,null,''],[2,4,30,now-3000,null,''],[3,3,40,now,null,''],[4,2,40,now+1,null,'']]),now);
 assert.equal(cache.get(1).at,now-2000);assert.equal(cache.get(1).checkedAt,now);
 assert.equal(cache.get(2).total,20);assert.equal(cache.get(3).total,40);
 assert.equal(cache.has(4),false);assert.equal(cache.has(5),false);
 merge(cache,snapshot([[1,4,50,now,null,'']]),now);assert.equal(cache.get(1).total,50);
 merge(cache,snapshot([[1,2,10,now-2000,null,'',now]]),now);assert.equal(cache.get(1).total,50);
});
test('FFScouter device locking serializes overlapping reads and never repeats an entered failing callback',async()=>{
 const lock=new Function(part('async function fsFFWithDeviceLock(',' // One estimate batch per scope')+'return fsFFWithDeviceLock;')();
 let queue=Promise.resolve(),calls=0;const shared=new Set();
 const locks={request:(name,opts,run)=>{assert.equal(name,'factionstaxx-ffs-batch:fixture');const task=queue.then(run);queue=task.catch(()=>{});return task;}};
 const read=ids=>lock(locks,'fixture',async()=>{const missing=ids.filter(id=>!shared.has(id));if(missing.length){calls++;missing.forEach(id=>shared.add(id));}});
 await Promise.all([read([1,2]),read([2,3]),read([1,2,3])]);assert.equal(calls,2);
 let attempts=0;await assert.rejects(lock(locks,'fixture',()=>{attempts++;throw Error('failure');}),/failure/);assert.equal(attempts,1);
 assert.equal(await lock(null,'fixture',()=>42),42);
 assert.equal(await lock({request:()=>Promise.reject(Error('unsupported'))},'fixture',()=>43),43);
 const waiting={request:(name,opts)=>new Promise((resolve,reject)=>opts.signal.addEventListener('abort',()=>reject(Error('aborted'))))};
 await assert.rejects(lock(waiting,'fixture',()=>{attempts++;},5),/aborted/);assert.equal(attempts,1);
 assert.match(src,/fsFFDeviceLoad\(true\);const remaining=needed\.filter\(missing\)/);
});

test('Torn cross-tab roster keeps original observation and excludes unrelated API fields',()=>{
 const code=part(' function fsParseOfficialRoster(',' function fsLiveContext(')+part(' function fsTornRosterProjection(',' async function fsReadWarRoster(');
 const build=new Function('const fsOfficialRows=v=>Array.isArray(v)?v:[];const fsOfficialNumber=v=>Number(v)||null;const fsNativeStatus=v=>v;'+code+'return {project:fsTornRosterProjection,read:fsTornSharedRoster};')();
 const raw={timestamp:now-5000,members:[{id:1,secret:'not shared',status:{state:'Hospital',until:now/1000+60,description:'Hospital',details:'x'},last_action:{timestamp:now/1000-30,status:'Idle'},travel:{destination:'Japan'}}],secret:'not shared'};
 const body=build.project(raw,now);assert.equal(body.timestamp,now-5000);assert.equal(body.members[0].travel.destination,'Japan');assert.equal(body.members[0].status.until,now/1000+60);assert.equal(body.members[0].secret,undefined);assert.equal(body.secret,undefined);
 const saved=JSON.stringify({v:1,scope:'one',body});
 assert.equal(build.read(saved,'one',now).timestamp,now-5000);
 assert.equal(build.read(saved,'other',now),null);assert.equal(build.read(saved,'one',now+5000),null);
 assert.equal(build.read(JSON.stringify({v:1,scope:'one',body:{...body,timestamp:now+1}}),'one',now),null);
 const stamp=new Function(part('function fsTornStampRoster(','async function fsFetchTornUrl(')+'return fsTornStampRoster;')();
 assert.equal(stamp('https://api.torn.com/v2/faction/1/members',{members:[]},now).timestamp,now);
 assert.equal(stamp('https://api.torn.com/v2/faction/1/members',raw,now).timestamp,now-5000);
 assert.deepEqual(stamp('https://api.torn.com/v2/faction/1/chain',{chain:{}},now),{chain:{}});
});
test('Torn budget locks serialize reservations and do not retry a rejected reservation',async()=>{
 const lock=new Function(part('async function fsTornBrowserLock(','function fsTornBrowserLocks(')+'return fsTornBrowserLock;')();
 let tail=Promise.resolve(),calls=0;const locks={request:(name,opts,run)=>{assert.equal(name,'budget');const task=tail.then(run);tail=task.catch(()=>{});return task;}};
 const reserve=()=>lock(locks,'budget',async()=>{const n=calls;await Promise.resolve();calls=n+1;});
 await Promise.all([reserve(),reserve(),reserve()]);assert.equal(calls,3);
 await assert.rejects(lock(locks,'budget',()=>{calls++;throw Error('blocked');}),/blocked/);assert.equal(calls,4);
 assert.equal(await lock(null,'budget',()=>7),7);
 const busy={request:(name,opts)=>new Promise((resolve,reject)=>opts.signal.addEventListener('abort',()=>reject(Error('aborted'))))};
 await assert.rejects(lock(busy,'budget',()=>{calls++;},5),e=>e.retryable===true);assert.equal(calls,4);
});
test('Torn pending reads coalesce before the asynchronous reservation completes',async()=>{
 const code=part('async function fsReadTornUrl(','async function fsFetchTornUrl(');
 let release,reservations=0,dispatches=0;const gate=new Promise(resolve=>{release=resolve;});const events=[];
 const read=new Function('fsTornPending','fsTornResponseCache','fsTornResponseTTL','fsTornGuard','staxxReserveTorn','fsFetchTornUrl','fsApiMetric',code+'return fsReadTornUrl;')(new Map(),new Map(),()=>10000,()=>{},async()=>{reservations++;await gate;},async()=>{dispatches++;return {members:[]};},(provider,kind)=>events.push(kind));
 const url='https://api.torn.com/v2/faction/1/members';
 const a=read(url,'fixture'),b=read(url,'fixture');assert.equal(reservations,1);assert.equal(dispatches,0);release();
 const [x,y]=await Promise.all([a,b]);assert.equal(dispatches,1);assert.equal(x.timestamp,y.timestamp);assert.deepEqual(events,['shared','dispatched']);
});

test('Pre-war roster reuse retains bounded display names only when requested',()=>{
 const code=part(' function fsOfficialNumber(',' function fsLiveContext(');
 const parse=new Function('const fsNativeStatus=v=>v;'+code+'return fsParseOfficialRoster;')();
 const body={members:{123:{name:'  Matched player  '},456:{name:'x'.repeat(100)},789:{name:42}}};
 assert.equal(parse(body).get(123).name,undefined);
 const rows=parse(body,true);
 assert.equal(rows.get(123).name,'Matched player');
 assert.equal(rows.get(456).name.length,40);
 assert.equal(rows.get(789).name,undefined);
});
