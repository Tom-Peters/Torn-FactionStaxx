'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const src=require('./support/readable-bundle.cjs').readReadableBundle();
function section(from,to){
 const a=src.indexOf(from),b=src.indexOf(to,a+from.length);
 assert.ok(a>=0&&b>a,'Required auth source section must exist');
 return src.slice(a,b);
}
const classify=new Function(section('function tornApiError(res,body){','function tornRead(selection,apiKey=PDA_KEY){')+'return tornApiError')();

test('Torn 200 + API error 5 is a rate limit, not invalid permissions',()=>{
 const e=classify({ok:true,status:200},{error:{code:5,error:'Too many requests'}});
 assert.equal(e.apiCode,5);
 assert.equal(e.retryable,true);
 assert.equal(e.retryDelayMs,90000);
 assert.match(e.message,/rate limit/);
 assert.doesNotMatch(e.message,/key permissions/);
});
test('genuine incorrect keys and insufficient permissions remain terminal',()=>{
 for(const code of [1,2,7,13,16,18]){
  const e=classify({ok:true,status:200},{error:{code,error:'Permission denied'}});
  assert.equal(e.retryable,false,'code '+code+' must not preserve access');
 }
});
test('temporary Torn API failures are recognised and given backoff',()=>{
 for(const code of [5,8,9,12,14,15,17]){
  const e=classify({ok:true,status:200},{error:{code,error:'Temporary error'}});
  assert.equal(e.retryable,true,'code '+code);
 }
 assert.equal(classify({ok:true,status:200},{error:{code:14,error:'Daily limit'}}).retryDelayMs,600000);
 assert.equal(classify({ok:false,status:429},null).retryDelayMs,90000);
 assert.equal(classify({ok:false,status:503},null).retryable,true);
 assert.equal(classify({ok:false,status:401},null).retryable,false);
 assert.equal(classify({ok:true,status:200},null).retryable,true);
 assert.equal(classify({ok:true,status:200},{profile:{id:123}}),null);
});
test('a temporary failure retains only an existing unexpired verified server session',()=>{
 const verify=section('async function recognize(force=false,resumed=null){','async function enableConnection(){');
 assert.match(verify,/liveSession=retryable&&identity\?\.member&&verified\?\.id===identity\.id&&session\?\.expires>Date\.now\(\)/);
 assert.match(verify,/if\(liveSession\)/);
 assert.match(verify,/if\(!retryable\)writeSession\(identityCache,null\)/);
 assert.match(verify,/invalidateConnection\(\)/);
 assert.match(verify,/identityRetryAt=Math\.max\(fsTornCooldownUntil\(\),Date\.now\(\)/);
});
test('resume restores server-authorised access before rechecking stale Torn identity',()=>{
 const resume=section('async function resumeOrRecognize(){','compactSkin.textContent+=');
 assert.match(resume,/identityKeyProof===resume\.proof/);
 assert.match(resume,/const confirmed=await connect\(\);[\s\S]*?if\(!recent\|\|!verified\)void recognize\(false,confirmed===true&&verified&&session\?/);
 assert.doesNotThrow(()=>new Function(src));
});

test('rate limits survive reloads, prevent manual bypass and do not extend when locally blocked',()=>{
 let now=1000000;
 const values=new Map(),storage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)};
 const build=new Function('Date','localStorage','sessionStorage',section('const fsTornCooldownSlot=','const consentFor=')+'return {fsTornCooldownUntil,fsTornRecordLimit,fsTornGuard}');
 const clock={now:()=>now},first=build(clock,storage,storage);
 assert.equal(first.fsTornCooldownUntil(),0);
 first.fsTornRecordLimit({apiCode:5});
 assert.equal(first.fsTornCooldownUntil(),1090000);
 const reopened=build(clock,storage,storage);
 assert.equal(reopened.fsTornCooldownUntil(),1090000);
 assert.throws(()=>reopened.fsTornGuard(),e=>e.cooldownActive===true);
 now+=10000;
 reopened.fsTornRecordLimit({apiCode:5,cooldownActive:true});
 assert.equal(reopened.fsTornCooldownUntil(),1090000);
 now+=80001;
 assert.doesNotThrow(()=>reopened.fsTornGuard());
 reopened.fsTornRecordLimit({apiCode:14});
 assert.equal(reopened.fsTornCooldownUntil(),now+600000);
 const verify=section('async function recognize(force=false,resumed=null){','async function enableConnection(){');
 assert.match(verify,/Date\.now\(\)<Math\.max\(identityRetryAt,fsTornCooldownUntil\(\)\)/);
 assert.doesNotMatch(verify,/!force&&Date\.now\(\)<identityRetryAt/);
});
test('official faction and attack requests use the shared Torn cooldown and in-flight reads',()=>{
 assert.match(src,/return fsReadTornUrl\('https:\/\/api\.torn\.com\/v2\/faction\/'\+id\+'\/'\+route\)/);
 assert.match(src,/const url='https:\/\/api\.torn\.com\/v2\/user\/attacksfull\?sort=DESC&limit=1000&from='\+from/);
 assert.match(src,/await fsReadTornUrl\(url,undefined,false,attackHistoryTicket\?at=>\{attackHistoryAt=at;\}:null\)/);
 const read=section('async function fsReadTornUrl(','function fsTornStampRoster(');
 assert.match(read,/if\(fsTornPending\.has\(key\)\)\{/);
 assert.match(read,/return JSON\.parse\(JSON\.stringify\(await fsTornPending\.get\(key\)\)\)/);
 assert.match(read,/fsTornGuard\(\);await staxxReserveTorn\(priority,url\)/);
 assert.match(read,/fsTornPending\.set\(key,task\)/);
 assert.match(read,/finally\{if\(fsTornPending\.get\(key\)===task\)fsTornPending\.delete\(key\)\}/);
});

test('browser lock hard deadline ignores an abandoned request and late lock grant',async()=>{
 const lock=new Function(section('async function fsTornBrowserLock(','function fsTornBrowserLocks(')+'return fsTornBrowserLock')();
 let late,calls=0;
 const locks={request(name,options,callback){late=callback;return new Promise(()=>{});}};
 await assert.rejects(lock(locks,'budget',()=>{calls++;},5),e=>e.coordinationBusy===true&&e.retryDelayMs===2000);
 await late();assert.equal(calls,0);
 assert.equal(await lock({request(n,o,cb){return cb();}},'budget',()=>++calls,5),1);
 await assert.rejects(lock({request(n,o,cb){return cb();}},'budget',()=>{throw Error('real failure');},5),/real failure/);
});
test('PDA lock recovery reserves normally and never bypasses cooldown or budget',async()=>{
 const code=section('let fsPdaBudgetRecoveryUntil=','function staxxReserveTornNow(');
 let attempts=0,guards=0,reservations=0,now=1000,blocked=false,limit=false;
 const build=pda=>new Function('hasPdaKey','Date','fsTornGuard','staxxReserveTornNow','fsTornBrowserLocks','fsTornBrowserLock',code+'return staxxReserveTorn')(pda,{now:()=>now},()=>{guards++;if(blocked)throw Error('cooldown');},priority=>{reservations++;if(limit)throw Error('budget');return priority;},()=>null,async()=>{attempts++;throw Object.assign(Error('busy'),{coordinationBusy:true});});
 const reserve=build(true);
 assert.equal(await reserve(true),true);assert.equal(attempts,1);assert.equal(reservations,1);
 assert.equal(await reserve(false),false);assert.equal(attempts,1);assert.equal(reservations,2);
 blocked=true;await assert.rejects(reserve(true),/cooldown/);assert.equal(reservations,2);
 blocked=false;limit=true;await assert.rejects(reserve(true),/budget/);assert.equal(reservations,3);
 limit=false;now+=60001;await reserve(true);assert.equal(attempts,2);
 await assert.rejects(build(false)(true),/busy/);assert.equal(attempts,3);
 assert.ok(guards>=5);
});

test('confirmed resume rechecks Torn identity and only reuses unchanged current access',async()=>{
 const vm=require('node:vm');
 const source=section('async function recognize(force=false,resumed=null){','async function enableConnection(){');
 for(const variation of ['same','force','expiry','epoch','role','session','warning','elapsed','withdrawal','different','removed']){
  const now=100000,noop=()=>{},calls=[],id=123;
  let invalid=0;
  const c={Date:{now:()=>now},identity:{id,member:true},session:{id,expires:now+1200000},verified:{id},connectionEpoch:1,recognizing:false,connecting:false,identityRetryAt:0,identityWarning:false,fsTornCooldownUntil:()=>0,
  validApiKey:()=>true,PDA_KEY:'fixture',identityKeyProof:'fixture',verifyButton:{},identityNote:{},fsCasinoNativeTransition:noop,updateConnectionStatus:noop,fsReadTornUrl:async u=>calls.push(u.split('/').at(-1)),
  identityFrom:()=>({id:variation==='different'?456:id,member:variation!=='removed'}),invalidateConnection(){invalid++;c.session=null;c.verified=null},writeSession:noop,identityCache:'test',drawIdentity:noop,consentFor:i=>i===id,chooseDefaultGymSharing:noop,setReliabilityWarning:noop,gymWithdrawalPending:()=>variation==='withdrawal',connect:async()=>calls.push('connect')};
  const r={id,session:c.session,verified:c.verified,epoch:1,at:now};
  if(variation==='expiry')c.session.expires=now+300000;
  if(variation==='epoch')c.connectionEpoch=2;
  if(variation==='role')c.verified={id};
  if(variation==='session')c.session={...c.session};
  if(variation==='elapsed')r.at=now-30000;
  if(variation==='warning')c.identityWarning=true;
  vm.runInNewContext(source,c);
  await c.recognize(variation==='force',r);
  assert.deepEqual(calls,['basic','faction',...(['same','different','removed'].includes(variation)?[]:['connect'])],variation);
  assert.equal(invalid,Number(['removed','different'].includes(variation)),variation);
  assert.equal(c.identityRetryAt,0);
 }
});

test('shared budget accounts for other reservations without logging routes or counting blocked attempts',()=>{
 const vm=require('node:vm'),values=new Map();
 const storage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
 const c={Date,localStorage:storage,sessionStorage:storage,warMode:()=> 'preparing',verified:null,hasPdaKey:true};
 vm.runInNewContext(section('const staxxTornSlots=','// END MODULAR CORE TORN REQUEST GOVERNOR'),c);
 const real=Date.now(),key='staxx-torn-api-budget-v1';
 c.Date=class extends Date{static now(){return real;}};
 for(const [priority,route,fallback] of [['identity','user/basic',false],[true,'user/bars',false],[true,'user/bars',true],[false,'faction/1234/members',false]])
  c.staxxReserveTornNow(priority,'https://api.torn.com/v2/'+route+'?private=fixture',fallback);
 values.set(key,JSON.stringify([...Array(36).fill(real-14000),...JSON.parse(values.get(key))]));
 assert.throws(()=>c.staxxReserveTornNow('identity'),e=>e.retryDelayMs===46000);
 const first=c.fsBudgetSummary(real);
 assert.match(first.current,/40 shared .*4 FactionStaxx .*Account 1 .*Energy 1 .*Faction 1 .*Fallback 1 .*Unattributed 36/);
 assert.match(first.last,/46s/);
 assert.equal(JSON.parse(values.get(key)).length,40);
 assert.doesNotMatch(JSON.stringify([...values]),/https|private|fixture|members|user\//);
 assert.equal(c.fsBudgetSummary(real+65000).last,first.last);
 assert.match(c.fsBudgetSummary(real+65000).current,/0 shared/);
 assert.equal(c.fsBudgetSummary(real+3600000).last,'');
 values.set('factionstaxx-budget-categories-v1','broken');
 assert.match(c.fsBudgetSummary(real).current,/Unattributed 40/);
});

test('PDA routine reads leave one personal slot for Find without spending the eight identity slots',()=>{
 const vm=require('node:vm'),values=new Map(),now=Date.now();
 const store={getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value)};
 const c={Date:{now:()=>now},localStorage:store,sessionStorage:store,warMode:()=> 'preparing',
  verified:{id:123},hasPdaKey:true,fsAttackAccountSnapshot:()=>({available:true,actorId:123,featureConsent:true,attackDeveloperOptIn:true})};
 vm.runInNewContext(section('const staxxTornSlots=','// END MODULAR CORE TORN REQUEST GOVERNOR'),c);
 const key='staxx-torn-api-budget-v1',reset=()=>values.set(key,JSON.stringify(Array(21).fill(now-33000)));
 const read=(path,priority=true)=>c.staxxReserveTornNow(priority,'https://api.torn.com/v2/user/'+path);
 reset();
 for(const path of ['bars','cooldowns'])assert.throws(()=>read(path),e=>e.retryDelayMs===27000);
 read('basic?timestamp=1234567890');
 assert.throws(()=>read('basic?timestamp=1234567890'),e=>e.retryDelayMs===27000);
 for(let i=0;i<8;i++)read('basic','identity');
 assert.throws(()=>read('basic','identity'));
 reset();c.warMode=()=> 'war';read('bars');
 reset();c.warMode=()=> 'preparing';c.verified.id=9;read('cooldowns');
 reset();c.verified.id=123;c.fsAttackAccountSnapshot=()=>({available:true,actorId:123,featureConsent:false,attackDeveloperOptIn:false});
 read('bars');
});

test('focused PDA War viewer leaves the manual, identity and active War reserves intact',async()=>{
 const vm=require('node:vm'),values=new Map(),now=Date.now();
 const storage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)};
 const key='staxx-torn-api-budget-v1',reset=n=>values.set(key,JSON.stringify(Array(n).fill(now-40000)));
 const count=()=>JSON.parse(values.get(key)).length;
 const c={Date:{now:()=>now},localStorage:storage,sessionStorage:storage,verified:{war:{}},
  hasPdaKey:true,PDA_KEY:'pda',warMode:()=> 'preparing',fsAttackReadFFState:()=>({key:'separate'}),
  fsTornPending:new Map(),fsTornResponseCache:new Map(),fsTornGuard:()=>{},fsFetchTornUrl:async()=>({profile:{id:123}})};
 vm.runInNewContext(section('const staxxTornSlots=','// END MODULAR CORE TORN REQUEST GOVERNOR')+
  section('function fsTornResponseTTL(','async function fsFetchTornUrl('),c);
 const url='https://api.torn.com/v2/user/basic?timestamp=1800000000';
 const check=(purpose='ff-war-viewer',token='separate',route=url)=>c.fsReadTornUrl(route,token,true,null,()=>true,purpose);
 const denied=e=>e.cooldownActive===false&&e.retryDelayMs===20000&&e.dispatched===false;
 for(const [mode,limit] of [['preparing',21],['stacking',21],['war',26]]){
  c.warMode=()=>mode;
  reset(limit-1);
  await assert.rejects(check('ff-preview'),denied);
  await assert.rejects(check('ff-war-viewer','other'),/scope changed/);
  await assert.rejects(check('ff-war-viewer','separate',url.replace('basic','bars')),/scope changed/);
  assert.equal(count(),limit-1);
  await check();assert.equal(count(),limit);
  await assert.rejects(check(),denied);
  if(mode!=='war')await check('ff-owner');
  for(let i=count();i<30;i++)c.staxxReserveTornNow(mode==='war'?'war-critical':'identity');
  assert.equal(count(),30);
  assert.throws(()=>c.staxxReserveTornNow('identity'));
 }
 reset(20);c.warMode=()=> 'normal';await assert.rejects(check(),denied);
 reset(16);c.warMode=()=> 'preparing';c.hasPdaKey=false;await assert.rejects(check(),denied);
});

test('Command strip counts the last minute of local Torn reservations without making requests',()=>{
 const now=Date.now(),hits=[now-60000,now-59999,now,now,now+1,null,'bad'];
 const c={localStorage:{getItem:k=>{assert.equal(k,'staxx-torn-api-budget-v1');return JSON.stringify(hits);}},
  warMode:()=> 'preparing',verified:{}};
 require('node:vm').runInNewContext(section('const staxxTornSlots=','// END MODULAR CORE TORN REQUEST GOVERNOR'),c);
 assert.deepEqual({...c.fsCommandBudget(now)},{used:3,limit:30});
 assert.equal(c.fsCommandBudget(now+60001).used,0);
 c.localStorage=null;c.sessionStorage={getItem:()=>JSON.stringify(hits)};
 assert.equal(c.fsCommandBudget(now).used,3);
});
