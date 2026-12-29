'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=p=>fs.readFileSync(require('node:path').join(__dirname,'..',p),'utf8');
test('display cooldown is owner/proof/session bound, expires without pretending ready',()=>{
 const now=1000000,record={id:7,expires:now+86400000,proof:'proof',at:now-200000,readyAt:now+50000};
 const context={identity:{id:7},session:{expires:record.expires},identityKeyProof:'proof',readSession:()=>record};
 const source=read('src/features/personal/live-resources.js');
 const api=vm.runInNewContext(source.slice(0,source.indexOf('async function readLiveResources'))+'\n({read:fsReadHeaderDrug,sample:fsHeaderDrugSample})',context);
 assert.equal(api.read(now).readyAt,record.readyAt);
 assert.equal(api.read(now,8),null);assert.equal(api.read(now,7,record.expires+1),null);
 assert.equal(api.read(now+50001),null);context.identityKeyProof='different';assert.equal(api.read(now),null);
});
test('gym planner only estimates from positive recent owner-specific captured logs and known gym dots',()=>{
 const now=1000000,s=read('src/features/training/gym-summary.js'),ctx={ownItemCache:new Map([
 ['7:x',{at:now,activity:{timeline:[{kind:'gym',stat:'strength',at:now-1000,gain:500,energy:25},{kind:'gym',stat:'defense',at:now-1000,gain:500,energy:0}]}}],
 ['8:x',{at:now,activity:{timeline:[{kind:'gym',stat:'speed',at:now,gain:9000,energy:25}]}}]
 ])};
 const api=vm.runInNewContext(s.slice(0,s.indexOf('function fsAvailableGymTrains'))+'\n({dots:fsGymDots,rates:fsGymRecentRates})',ctx);
 assert.equal(api.dots({strength:7,defense:0,speed:null}).strength,7);
 assert.equal(api.dots({strength:7,defense:0,speed:null}).defense,0);
 assert.equal(api.dots({speed:null}).speed,undefined);
 assert.equal(api.rates(7,now).strength.rate,20);assert.equal(api.rates(7,now).speed,undefined);assert.equal(api.rates(7,now).defense,undefined);
});
test('default assistant usage requires an explicit consent choice and preserves existing saved opt-out',()=>{
 const {createAttackAccountConsent}=require('../development/attack-assistant/account-consent.cjs');
 const authority={identity:{id:7,member:true},verified:{id:7,permissions:['personal','status_bar','war']},session:{id:7,token:'a'.repeat(64),expires:100000},connectionConsent:true,connectionEpoch:1};
 const newAccount=createAttackAccountConsent({readAuthority:()=>authority,now:()=>1000,defaultUseOnConsent:true});
 assert.equal(newAccount.snapshot().featureConsent,false);assert.equal(newAccount.snapshot().attackDeveloperOptIn,false);
 newAccount.setChoice(newAccount.openSettings(),'featureConsent',true);
 assert.equal(newAccount.snapshot().featureConsent,true);assert.equal(newAccount.snapshot().attackDeveloperOptIn,true);
 newAccount.setChoice(newAccount.openSettings(),'attackDeveloperOptIn',false);
 newAccount.setChoice(newAccount.openSettings(),'featureConsent',false);newAccount.setChoice(newAccount.openSettings(),'featureConsent',true);
 assert.equal(newAccount.snapshot().attackDeveloperOptIn,false);
 const existing=createAttackAccountConsent({readAuthority:()=>authority,now:()=>1000,defaultUseOnConsent:true,readSaved:()=>({featureConsent:false,attackDeveloperOptIn:false})});
 existing.setChoice(existing.openSettings(),'featureConsent',true);assert.equal(existing.snapshot().attackDeveloperOptIn,false);
});

function cooldownFixture(cooldown,bars=()=>({bars:{energy:{current:110,maximum:150}}})){
 const calls=[],saved=[];
 const ctx={now:1000000,Date:{now:()=>ctx.now},connectionEpoch:1,identity:{id:7},verified:{id:7,permissions:['personal']},
  session:{id:7,expires:2000000},identityKeyProof:'test',consentFor:()=>true,writeSession:(_,v)=>saved.push(v),
  document:{hidden:false},barHost:{hidden:false},barResuming:false,connecting:false,recognizing:false,
  statusBarAllowed:()=>true,barEnabled:()=>true,fsTornCooldownUntil:()=>0,staxxTornUntil:()=>0,warMode:()=>'preparing',
  PDA_KEY:'fixture',paintStatusBar:()=>calls.push('paint'),
  tornRead:async name=>{calls.push(name);return name==='bars'?bars():cooldown()},
  fsReadTornUrl:async(url,key,fresh,observation,live)=>{
   calls.push(url.split('/').pop());assert.equal(live(),true);
   return {cooldowns:{drug:2640}};
  }};
 const api=vm.runInNewContext(read('src/features/personal/live-resources.js')+
  '\n({read:readLiveResources,recover:fsRecoverHeaderDrug,current:fsCurrentDrug,cache:()=>resourceCache})',ctx);
 return {ctx,calls,saved,...api};
}
test('partial response recovers once in foreground without refreshing the energy timestamp',async()=>{
 const f=cooldownFixture(()=>({cooldowns:{medical:12}})),{ctx,calls}=f;
 await Promise.all([f.read(7),f.read(7)]);
 const initial=f.cache().at;
 ctx.now+=4999;await f.recover(ctx.now);
 ctx.now++;ctx.document.hidden=true;await f.recover(ctx.now);
 ctx.document.hidden=false;ctx.staxxTornUntil=()=>ctx.now+1000;await f.recover(ctx.now);
 assert.deepEqual(calls,['bars','cooldowns']);
 ctx.staxxTornUntil=()=>0;
 await Promise.all([f.recover(ctx.now),f.recover(ctx.now)]);
 await f.recover(ctx.now+10000);
 assert.deepEqual(calls,['bars','cooldowns','cooldowns','paint']);
 assert.equal(f.cache().at,initial);assert.equal(f.cache().medicalCooldown,12);
 assert.equal(f.current(ctx.now).readyAt,ctx.now+2640000);
 assert.equal(f.cache().drugReadyAt,f.saved[0].readyAt);
});
test('limits, revoked access, changed account and expired recovery windows block the extra request',async()=>{
 for(const error of [{retryable:false},{cooldownActive:true},{status:429},{apiCode:5},{retryDelayMs:30000}]){
  const f=cooldownFixture(()=>{throw error});
  await f.read(7);await f.recover(f.ctx.now+=6000);
  assert.deepEqual(f.calls,['bars','cooldowns']);
  if(error.retryDelayMs){await f.recover(f.ctx.now+=24000);assert.equal(f.calls.at(-1),'paint')}
 }
 for(const change of [{connectionEpoch:2},{identity:{id:9}},{consentFor:()=>false},{verified:{id:7,permissions:[]}},{now:1060000}]){
  const f=cooldownFixture(()=>({cooldowns:{drug:-1}}));
  await f.read(7);Object.assign(f.ctx,change);
  await f.recover(f.ctx.now+=5000);
  assert.deepEqual(f.calls,['bars','cooldowns']);
 }
});
test('a valid zero is available immediately even while bars are still pending',async()=>{
 let finish;
 const f=cooldownFixture(()=>({cooldowns:{drug:0}}),()=>new Promise(resolve=>{finish=resolve}));
 const task=f.read(7);await new Promise(resolve=>setImmediate(resolve));
 assert.equal(f.current(f.ctx.now).readyAt,f.ctx.now);
 f.ctx.now+=6000;finish({});await task;await f.recover(f.ctx.now);
 assert.deepEqual(f.calls,['bars','cooldowns']);
 assert.equal(f.cache().drugReadyAt,1000000);
});

function manualFinder(mode,readCache){
 const {createCoreOutsideFinder}=require('../development/attack-assistant/outside-core-client.cjs');
 const ctx={actorId:42,mode,now:100000,revision:1,pageToken:'current'},calls=[];
 const abort=new AbortController();
 const finder=createCoreOutsideFinder({
  readContext:()=>ctx,
  offerSearch:async()=>{
   calls.push('search');
   return {status:200,original:true,at:ctx.now,body:{search:[42,11,12,13].map(id=>({id,level:40,faction_id:id===11?99:null}))}};
  },
  client:{
   async read(ids){calls.push(ids);return readCache(ctx,abort);},
   snapshot:()=>({profiles:{rows:{[mode]:[]}}}),
   async refresh(id){calls.push(id);return true;}
  }
 });
 return {ctx,calls,find:()=>finder.find(abort.signal)};
}
test('manual empty-cache lookup spends one candidate at most and respects both cooldowns',async()=>{
 for(const mode of ['chain','mug']){
  const {ctx,calls,find}=manualFinder(mode,s=>{s.now+=12000;return true;});
  assert.equal(await find(),true);
  assert.deepEqual(calls,['search',[12,13],12]);
  ctx.now+=9999;
  assert.equal(await find(),false);
  ctx.now++;
  assert.equal(await find(),true);
  assert.equal(await find(),false);
  assert.deepEqual(calls,['search',[12,13],12,13]);
 }
});
test('no same-tap refresh after a failed read, revoked lookup, switch or Chain Save',async()=>{
 for(const read of [()=>false,()=>{throw Error('offline');},(s,c)=>{c.abort();return true;},
  ...['mode','actorId','pageToken','revision'].map(k=>s=>{s[k]=null;return true;})]){
  const {calls,find}=manualFinder('chain',read);
  assert.equal(await find(),false);
  assert.deepEqual(calls,['search',[12,13]]);
 }
 const save=manualFinder('chain-save',()=>true);
 assert.equal(await save.find(),true);
 assert.deepEqual(save.calls,['search',[12,13]]);
});
test('manual search reports a local budget wait without spending the one-minute search window',async()=>{
 const {createCoreOutsideFinder}=require('../development/attack-assistant/outside-core-client.cjs');
 const s={actorId:1,mode:'mug',now:100000},notices=[];
 let attempts=0,reads=0;
 const finder=createCoreOutsideFinder({
  readContext:()=>s,
  offerSearch:async()=>++attempts===1?{status:429,reason:'API budget',retryAfterMs:4000}:
   {status:200,at:s.now,original:true,body:{search:[{id:2,level:20,faction_id:null}]}},
  client:{read:async()=>{reads++;throw Object.assign(Error('private server detail'),{status:403});},refresh:async()=>assert.fail('denied')}
 });
 const find=()=>finder.find(null,(...args)=>notices.push(args));
 assert.equal(await find(),false);
 assert.deepEqual(notices,[['API budget',104000]]);
 s.now=104001;
 assert.equal(await find(),false);
 assert.deepEqual(notices[1],['Core 403']);
 assert.equal(reads,1);
});
test('Gym collapse works without storage and stores only the device display choice when available',()=>{
 const src=read('src/features/training/gym-summary.js');
 const code=src.slice(src.indexOf('const fsGymCollapseKey='),src.indexOf('function fsSyncNativeGymToolbar'))+'\nfsInstallGymToggle(()=>true)';
 for(const blocked of [true,false]){
  const values=new Map();
  const localStorage={getItem(k){if(blocked)throw Error('blocked');return values.get(k);},setItem(k,v){if(blocked)throw Error('blocked');values.set(k,v);}};
  function mount(){
   const button={setAttribute(k,v){this[k]=v;},addEventListener(k,f){this[k]=f;}};
   const panel={dataset:{},querySelector:s=>s.includes('heading')?{after(){}}:null};
   vm.runInNewContext(code,{localStorage,document:{createElement:()=>button},statusBarAnchor:()=>({querySelector:()=>panel})});
   return button;
  }
  const first=mount();assert.equal(first['aria-expanded'],'true');
  first.click();assert.equal(first['aria-expanded'],'false');
  assert.deepEqual([...values],blocked?[]:[['factionstaxx-gym-collapsed-v1','1']]);
  assert.equal(mount()['aria-expanded'],String(blocked));
  first.click();assert.equal(mount()['aria-expanded'],'true');
 }
});
test('Core denials reach the manual finder as a status only, never an empty cache',async()=>{
 const {createCoreOutsideClient,createCoreOutsideFinder}=require('../development/attack-assistant/outside-core-client.cjs');
 const ctx={actorId:1,epoch:'1',pageToken:'test',auth:'a'.repeat(64),revision:1,mode:'chain',now:200000,authorizationAt:199900,foreground:true,enabled:true,location:'Torn',travelling:false};
 const readContext=()=>ctx,notices=[],calls=[];
 const client=createCoreOutsideClient({readContext,request:async(route,method,auth,body)=>{
  calls.push(body.action);throw Object.assign(Error('sensitive detail'),{status:403});
 }});
 const finder=createCoreOutsideFinder({readContext,client,offerSearch:async()=>({status:200,at:ctx.now,original:true,body:{search:[{id:2,level:20,faction_id:null}]}})});
 assert.equal(await finder.find(null,s=>notices.push(s)),false);
 assert.deepEqual(notices,['Core 403']);
 assert.deepEqual(calls,['read']);
 assert.equal(client.snapshot(),null);
});
test('a manual retry defers only the optional cooldown recovery without extending its expiry',async()=>{
 for(const delay of [14000,60000]){
  const f=cooldownFixture(()=>({cooldowns:{medical:10}})),start=f.ctx.now;
  f.ctx.fsManualRetryPending=now=>now<start+delay;
  await f.read(7);
  await f.recover(f.ctx.now=start+5000);
  await f.recover(f.ctx.now=start+delay-1);
  assert.deepEqual(f.calls,['bars','cooldowns']);
  await f.recover(f.ctx.now=start+delay);
  await f.recover(f.ctx.now+=1000);
  assert.deepEqual(f.calls,delay<60000?['bars','cooldowns','cooldowns','paint']:['bars','cooldowns']);
 }
});
