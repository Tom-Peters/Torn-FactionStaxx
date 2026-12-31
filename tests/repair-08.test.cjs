'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=file=>fs.readFileSync(path.join(__dirname,'../src',file),'utf8');
const {chainSaveModel}=require('../development/attack-assistant/chain-save.cjs');
const {outsideTargetEligibility}=require('../development/attack-assistant/discovery.cjs');
const {mountWarPolicyPanel}=require('../development/attack-assistant/war-policy-panel.cjs');
const now=1700000000000;
test('08A live Save Chain denies threshold even when a local countdown qualifies',()=>{
 const data={now,coreOutside:true,preferences:{enabled:true,showTopBar:true,chainSave:{enabled:true}},
 actor:{id:1,authorized:true,authorizationAt:now},war:{id:5,active:true,order:'attack',at:now,opponentFactionId:2},
 leadership:{verified:true,mode:'below',maxSeconds:60,at:now,warId:5},limits:{authorizationMs:500,orderMs:500,chainMs:500}};
 for(const seconds of [59,60,61]){
  const model=chainSaveModel({...data,chain:{actorId:1,active:true,endsAt:now+seconds*1000,at:now}},()=>assert.fail('unexpected selection'));
  assert.equal(model.canOpen,false);assert.equal(model.state,'hold');assert.equal(model.thresholdBlocked,true);
  assert.equal(model.targetId,null);assert.match(model.reason,/cannot be verified/);
 }
});
test('08A member and leader see truthful policy, edits invalidate confirmation',()=>{
 class Element{
  constructor(tag){this.tag=tag;this.children=[];this.handlers={};}
  append(child){this.children.push(child);}
  setAttribute(){}
  addEventListener(name,fn){this.handlers[name]=fn;}
 }
 const state={status:'READY',record:{canEdit:false,revision:2,policy:{mode:'below',maxSeconds:60}},permitted:true,canEdit:false,warId:5};
 const view=mountWarPolicyPanel({document:{createElement:tag=>new Element(tag)},host:new Element('div'),session:{snapshot:()=>state}});
 const [,,,effective,,form]=view.root.children;
 assert.match(effective.textContent,/60 s.*unavailable/);assert.equal(form.hidden,true);
 state.record.canEdit=state.canEdit=true;view.refresh();
 const [field,,,confirm,save]=form.children;
 confirm.children[0].checked=true;confirm.children[0].handlers.change();
 field.children[0].value='always';field.children[0].handlers.change();
 assert.equal(save.disabled,true);assert.equal(confirm.children[0].checked,false);
 assert.equal(state.record.policy.mode,'below');
});
function historyFixture(){
 const location={href:'https://www.torn.com/factions.php?step=your#/war'},original=location.href,watchers=[];
 class Watcher{
  constructor(){watchers.push(this);}
  addEventListener(k,v){this[k]=v;}
  destroy(){this.dead=true;}
 }
 const c={panel:{hidden:false},window:{navigator:{userAgent:'Android'},CloseWatcher:Watcher},location,history:{state:{torn:true},pushState(s,_,v){this.state=s;location.href=v;},back(){location.href=original;}},
 fsUiSerial:0,fsUiMarker:null,fsUiURL:null,fsUiStack:[{key:'home',scroll:72},{key:'revoked'}],fsUiRoute:{key:'child'},identityBox:{hidden:true},overlay:true,
 fsUiCloseOverlay(){if(!c.overlay)return false;c.overlay=false;return true;},fsUiRouteAllowed:r=>r.key!=='revoked',fsUiGo:r=>{c.fsUiRoute=r;},open(){c.panel.hidden=true;c.fsUiExitHistory();}};
 vm.runInNewContext(read('core/navigation/history.js'),c);
 c.fsUiEnterHistory();
 return {c,original,watchers};
}
test('08A Android close, then popstate, then close consumes one level at a time',()=>{
 const {c,original,watchers}=historyFixture();
 assert.equal(c.history.state.torn,true);assert.ok(c.location.href.endsWith('#/war'));
 watchers[0].close();assert.equal(c.overlay,false);assert.equal(c.fsUiRoute.key,'child');
 c.location.href=original;c.fsUiPop({});assert.equal(c.fsUiRoute.scroll,72);
 watchers[1].close();assert.equal(c.panel.hidden,false);
 watchers[2].close();assert.equal(c.panel.hidden,true);assert.equal(c.location.href,original);assert.equal(c.fsUiMarker,null);
});
test('08A unrelated Torn navigation remains native and removes watcher',()=>{
 const {c,watchers}=historyFixture();c.location.href='https://www.torn.com/gym.php';
 c.fsUiPop({stopImmediatePropagation(){assert.fail('unrelated handler swallowed');}});
 assert.equal(watchers[0].dead,true);assert.ok(c.panel.hidden);assert.match(c.location.href,/gym.php$/);
});
test('08A / D1 resume preserves only an authorised same-session snapshot',()=>{
 const hooks=read('ui/shell/startup-event-hooks.js');
 for(const change of ['none','access','session','epoch','route','war']){
  const c={document:{hidden:false},accessSignature:()=>c.role,role:'officer',fsUiOwner:'officer|5',connectionEpoch:5,panel:{hidden:false},
   fsUiOverlay:{getAttribute:()=>'Action Centre'},fsUiWarContext:()=>c.war,war:'normal',actions:0,fsUiActions:()=>c.actions++,
   fsUiRoute:{key:'reports'},fsUiStack:[{key:'home'},{key:'revoked'}],session:{token:'fixture',expires:Date.now()+100000},
   identity:{id:5},verified:{id:5},fsUiSnapshot:()=>({key:'reports',scroll:230,filter:'active'}),fsUiValid:()=>true,
   fsUiSyncOwner(){c.fsUiOwner=c.role+'|'+c.connectionEpoch;},fsUiRouteAllowed:r=>r.key!=='revoked'&&change!=='route',
   renderFeatureAccess:r=>{c.result=r;c.fsUiRoute=r;}};
  vm.runInNewContext(hooks.slice(hooks.indexOf('let fsSuspendedView'),hooks.indexOf("window.addEventListener('blur'")),c);
  c.fsSuspendWorkspace();c.fsUiStack=[];c.fsUiRoute=null;c.fsUiOverlay=null;if(change==='war')c.war='changed';
  if(change==='access')c.role='member';if(change==='session')c.session={...c.session};if(change==='epoch')c.connectionEpoch++;
  c.fsResumeWorkspace();
  assert.equal(c.actions,change==='none'?1:0);
  if(change==='none'||change==='war'){assert.equal(c.result.scroll,230);assert.equal(c.result.filter,'active');assert.equal(c.fsUiStack.length,1);}
  else assert.equal(c.result,undefined);
 }
});
test('08B fresh factionless activity windows include the exact second and respect personal settings',()=>{
 const day=86400000;
 for(const [mode,key,days] of [['chain','chainInactiveDays',21],['mug','mugActiveDays',7],['chain','chainInactiveDays',28],['mug','mugActiveDays',3]]){
  for(const delta of [-1000,0,1000]){
   const target={id:51,factionKnown:true,factionId:null,factionAt:now,activityKnown:true,activityAt:now,lastActionAt:now-days*day-delta};
   const check=t=>outsideTargetEligibility({mode,now,target:t,limits:{relationshipMs:1000},preferences:days===21||days===7?{}:{outsideTargets:{[key]:days}}});
   assert.equal(check(target)===null,mode==='mug'?delta<=0:delta>=0);
   for(const bad of [{activityKnown:false},{factionId:2},{activityAt:now-1001},{lastActionAt:now+1}])assert.ok(check({...target,...bad}));
  }
 }
});
function gym(){
 const file=read('features/training/gym-summary.js');
 const c={identity:{id:2},identityKeyProof:'test',connectionEpoch:1,session:{expires:now+60000},energy:100,root:{innerText:''},cost:10,readSession:()=>null,writeSession:(_,data)=>c.saved=data,
 fsNativeGymToolbarAllowed:()=>true,document:{querySelector:()=>c.root},fsReadNativeEnergy:()=>({current:c.energy}),fsReadNativeGymHappy:()=>({current:1000}),
 fsGymReadingFor:()=>({cost:c.cost,id:1,dots:{strength:5}}),fsGymStatsFor:()=>({values:{strength:3000}}),fsGymPerksFor:()=>null,fsGymDots:x=>x,fsGymPredict:()=>100};
 vm.runInNewContext(file.slice(file.indexOf('const fsGymFeedbackSlot'),file.indexOf('let fsGymForecastMemo')),c);
 c.tick=(dt,energy,text)=>{c.energy=energy;c.root.innerText=text;c.fsGymObserveTraining(now+dt);};
 c.tick(0,100,'');return c;
}
test('08C independent identical training results count once each, redraws never double-count',()=>{
 const c=gym(),line='You completed 1 train. You gained 109 strength\n';
 for(let n=1;n<=3;n++){
  c.tick(n*100,100-10*n,line.repeat(n));c.tick(n*100+1,100-10*n,line.repeat(n));
  assert.equal(c.saved.samples.length,n);
  assert.ok(Math.abs(c.fsGymFeedbackFactor(c.saved.samples,'strength',1,'null',3000,1000)-(1+n*.03))<1e-10);
 }
});
test('08C delayed energy, changed cost, account switch, outlier and count mismatch',()=>{
 for(const d of [5000,5001]){
  const c=gym();c.tick(1,100,'You gained 109 strength');c.tick(1+d,90,'You gained 109 strength');
  assert.equal(!!c.saved,d===5000);
 }
 for(const d of [15000,15001]){
  const c=gym();c.tick(d,90,'You gained 109 strength');assert.equal(!!c.saved,d===15000);
 }
 for(const gain of [84,85,115,116]){const c=gym();c.tick(5,90,'You gained '+gain+' strength');assert.equal(c.saved.last.learned,gain>=85&&gain<=115);}
 for(const change of ['cost','owner','count']){
  const c=gym();if(change==='cost')c.cost=5;if(change==='owner')c.identity.id++;
  c.tick(5,90,'You completed 2 trains. You gained 109 strength');assert.equal(c.saved,undefined);
 }
});

test('08A timing qualification rejects missing samples, placeholders and a slow 19th sample',()=>{
 const {summarise}=require('../development/repair-performance-browser-check.cjs');
 const rows=Array.from({length:20},(_,i)=>i<18?{bar:5,navigation:6}:{bar:500,navigation:200});
 assert.throws(()=>summarise(rows.slice(1)));
 assert.equal(summarise(rows).bar.pass,true);assert.equal(summarise(rows).navigation.pass,true);
 for(const i of [18,19])rows[i]={bar:501,navigation:201};
 assert.equal(summarise(rows).bar.pass,false);assert.equal(summarise(rows).navigation.pass,false);
 rows[1].bar=0;assert.throws(()=>summarise(rows));
});
test('08B / 08C confirmed renewal restores only current account and permitted navigation, invalidates reads once',async()=>{
 for(const mode of ['rotate','reuse','read','revoked','war','switched']){
  const noop=()=>{},token='a'.repeat(64),member={id:1,groups:['member'],permissions:['personal','leaderboard'],competitionsEnabled:true};
  const views=[],evictions=[],requests=[];
  const c={identity:{id:1,member:true},verified:member,session:{id:1,token},connecting:false,connectionEpoch:3,
   fsUiRoute:{key:'competitions',tab:'overview'},fsUiStack:[{key:'@home'},{key:'restricted'}],
   fsUiRouteAllowed:r=>r.key!=='restricted'&&c.verified.permissions.includes('personal'),
   fsUiValid:()=>true,fsUiSnapshot:()=>({...c.fsUiRoute,id:'practice'}),panel:{scrollTop:93},
   fsUiSyncOwner(){c.fsUiStack=[];c.fsUiRoute=null;},
   accessSignature:v=>JSON.stringify([v.id,v.permissions]),warMode:w=>w?.phase,
   sessionCache:'test',readSession:()=>mode==='read'?{id:1,token,expires:Date.now()+900000}:null,fsTornCooldownUntil:()=>0,gymWithdrawalPending:()=>false,identityNote:{},current:{},note:{},status:{},metrics:{},PDA_KEY:'fixture',
   identityKeyProof:null,SESSION_POLICY:1,fsCacheStorage:{init:noop},
   clearPageCache:value=>evictions.push(value),renderFeatureAccess:r=>views.push(r),
   consentFor:()=>true,gymConsentFor:()=>true,
   v3:async(route,method,key,data)=>{
    requests.push([route,method,data?.gymLogConsent]);
    if(mode==='read')return member;
    if(mode==='switched')c.identity.id=2;
    return {...member,token:mode==='reuse'?token:'b'.repeat(64),expires:Date.now()+800000,
     permissions:mode==='revoked'?[]:member.permissions,war:mode==='war'?{phase:'war'}:null};
   },invalidateConnection:()=>assert.fail('unexpected invalidation')};
  for(const name of 'fsModulePilotTransportTransition drawIdentity fsTornGuard resourceConsentFor stackingEnergyConsentFor stackingDrugConsentFor activityConsentFor writeSession setReliabilityWarning fsRestoreNavSnapshot updateBriefingNotice fsWarDisplayState fsQueueLiveTacticalRefresh fsPollNativeMember clearProfile syncProfile clearOrders refreshRecommendation hideBar refreshDevelopmentAlerts'.split(' '))c[name]=noop;
  vm.runInNewContext(read('core/connection/session.js'),c);
  await c.connect(mode!=='read');
  if(mode==='read'){
   assert.deepEqual(requests,[['me',undefined,undefined]]);
   assert.equal(views.length,0);
   assert.equal(evictions.length,0);
   assert.equal(c.fsUiRoute.key,'competitions');
   assert.deepEqual(c.fsUiStack,[{key:'@home'}]);
   continue;
  }
  assert.deepEqual(requests,[['session','PUT',true]]);
  assert.equal(views.length,mode==='switched'?0:1);
  assert.equal(evictions.length,views.length);
  if(mode==='rotate'||mode==='reuse'){
   assert.equal(views[0].id,'practice');assert.equal(views[0].scroll,93);
   assert.deepEqual(c.fsUiStack,[{key:'@home'}]);
  }else if(mode!=='switched')assert.equal(views[0],null);
 }
});

test('verified Settings selects the destination once, local setup opens Account and exit clears private controls',()=>{
 const tabs=[],cleared=[];
 let syncs=0;
 const ctx={identityBox:{hidden:true},settingsButton:{setAttribute(){}},fsStatusBarSetting:{},fsStatusBarNotice:{},
  barEnabled:()=>true,fsSettingsSelect:tab=>{tabs.push(tab);ctx.fsSyncModulePilotSettings();},
  fsSyncModulePilotSettings:()=>syncs++,fsCPRRequest:0,fsDiscordRequest:0,document:{},keyInput:{value:'fixture'},
  fsCPRPanel:{hidden:true,replaceChildren:()=>cleared.push('cpr')},fsDiscordPanel:{hidden:true,replaceChildren:()=>cleared.push('discord')},
  fsSettingsGroup:tab=>tab};
 const lifecycle=read('features/settings/panel-lifecycle.js');
 vm.runInNewContext(lifecycle.slice(lifecycle.indexOf('function showAccountSettings('))+'\n'+read('features/settings/open-tab.js'),ctx);
 ctx.fsUiShowSettingsTab(undefined);
 ctx.fsUiShowSettingsTab('appearance');
 ctx.showAccountSettings(false);
 assert.deepEqual(tabs,['index','appearance']);assert.equal(syncs,3);
 assert.equal(ctx.keyInput.value,'');assert.deepEqual(cleared,['cpr','discord']);
 assert.equal(ctx.fsCPRRequest,1);assert.equal(ctx.fsDiscordRequest,1);
 ctx.showAccountSettings(true);
 assert.deepEqual(tabs,['index','appearance','account']);assert.equal(syncs,4);
});
test('warm member p95 checks each direction independently, accepts equality and rejects missing samples',()=>{
 const {compare}=require('../development/repair-verified-browser-check.cjs');
 for(const [key,limit] of Object.entries({resume:500,settings:200,home:200})){
  const samples=Array.from({length:20},(_,i)=>({[key]:i===0?limit+1:limit}));
  const baseline=samples.map(()=>({[key]:20}));
  assert.equal(compare([baseline,samples],key).pass,true);
  samples[19][key]++;
  const result=compare([baseline,samples],key);
  assert.equal(result.pass,false);assert.equal(result.reviewSlowdown,true);assert.equal(result.after.overLimit,2);
  assert.throws(()=>compare([baseline.slice(1),samples],key));
  samples[10][key]=NaN;
  assert.throws(()=>compare([baseline,samples],key));
 }
});

test('only the gym warning survives a same-access read, never old grants, data or withdrawn consent',()=>{
 const previous={id:1,permissions:['personal','leaderboard'],groups:['member'],competitionsEnabled:true,
  stats:{total:111},gymStandingsPending:true};
 const next={id:1,permissions:['leaderboard','personal'],groups:['member'],competitionsEnabled:true};
 const c={gymConsentFor:()=>true};
 vm.runInNewContext(read('core/data/feature-cache.js')+'\n'+read('core/connection/session.js'),c);
 const result=c.fsAccessAfterRead(previous,next);
 assert.deepEqual({...result},{...next,gymStandingsPending:true});
 assert.equal(Object.hasOwn(next,'gymStandingsPending'),false);
 for(const changes of [{id:2},{permissions:['personal']},{groups:['leadership']},{competitionsEnabled:false},{gymStandingsPending:false}]){
  const changed={...next,...changes};
  assert.equal(c.fsAccessAfterRead(previous,changed),changed);
 }
 c.gymConsentFor=()=>false;
 assert.equal(c.fsAccessAfterRead(previous,next),next);
});

test('a rank poll that started before sync cannot restore old competition positions',async()=>{
 const noop=()=>{};
 let resolve;
 const c={barHost:{hidden:false},document:{hidden:false},statusBarAllowed:()=>true,barPolling:false,
  fsRefreshGymReading:noop,fsRefreshGymStats:noop,fsRefreshGymPerks:noop,paintStatusBar:noop,
  verified:{permissions:[]},warWorkspaceActive:()=>false,allowedFeature:()=>true,
  barCompetitionAt:0,barCompetition:null,identity:{id:1},session:{token:'fixture'},connectionEpoch:7,
  v3:()=>new Promise(done=>{resolve=done})};
 vm.runInNewContext(read('ui/shell/status-paint-poll.js'),c);
 c.paintStatusBar=noop;
 const stale=c.pollStatusBar();assert.ok(c.barCompetitionAt>0);
 c.barCompetitionAt=0;resolve({position:{rank:5}});await stale;
 assert.equal(c.barCompetition,null);assert.equal(c.barCompetitionAt,0);
 const later=c.pollStatusBar();resolve({position:{rank:2}});await later;
 assert.equal(c.barCompetition.position.rank,2);
});

test('08B expiry clears an open private view without cancelling a pending renewal',()=>{
 const hooks=read('ui/shell/startup-event-hooks.js');
 for(const mode of ['valid','expired','renewing','unauthorised','setup']){
  const calls=[];
  const c={verified:mode==='setup'?null:{id:42},session:mode==='unauthorised'?null:{expires:mode==='valid'?101:100},
   Date:{now:()=>100},identityBox:{hidden:false},featureHost:{hidden:false},connecting:mode==='renewing'||mode==='unauthorised',
   showAccountSettings:v=>calls.push(['settings',v]),clearFeatureAccess:()=>calls.push('clear'),
   invalidateConnection:()=>calls.push('invalidate'),drawIdentity:()=>calls.push('draw')};
  vm.runInNewContext(hooks.slice(0,hooks.indexOf('setInterval(')),c);
  c.fsCheckWorkspaceExpiry();
  assert.deepEqual(calls,mode==='valid'||mode==='setup'?[]:mode==='expired'?[['settings',false],'invalidate','draw']:[['settings',false],'clear'],mode);
 }
});

test('08A native display hydration hides legacy rows until settled and respects intervening clears and writes',async()=>{
 const slot='factionstaxx-dashboard-cache-v1';
 for(const action of ['hydrate','clear','replace','fallback']){
  let release;
  const native={getMany:()=>new Promise(resolve=>{release=resolve;}),setMany:async()=>{}};
  const legacy={getItem:k=>k===slot?JSON.stringify({at:1}):null,removeItem(){}};
  const c={setTimeout,clearTimeout};
  vm.runInNewContext(read('core/data/cache-storage.js'),c);
  const cache=c.fsCreateCacheStorage(native,null,legacy),pending=cache.init();
  assert.equal(cache.get(slot),null);
  if(action==='clear')cache.set(slot,null);
  if(action==='replace')cache.set(slot,{at:3});
  release(action==='fallback'?{}:{[slot]:{at:2}});
  await pending;
  assert.equal(cache.get(slot)?.at??null,{hydrate:2,clear:null,replace:3,fallback:1}[action]);
  await cache.flush();
 }
});

test('08A resource transport scopes native priority to exact PDA reads and rechecks fallback budget',async()=>{
 const root='https://api.torn.com/v2/user/';
 for(const mode of ['desktop','otherKey','query','other','noBridge','native','blocked','cooldown','fallback']){
  const calls=[];
  const c={hasPdaKey:mode!=='desktop',PDA_KEY:'fixture',AbortController,setTimeout,clearTimeout,
   fetch:async()=>{calls.push('web');return {ok:true,json:async()=>({})};},
   workerHttp:async()=>{calls.push('native');if(mode!=='native')throw Error('bridge');return {ok:true,data:{}};},
   fsTornGuard(){calls.push('guard');if(mode==='cooldown')throw Error('limit');},
   staxxReserveTorn:async priority=>{assert.equal(priority,true);calls.push('reserve');if(mode==='blocked')throw Error('limit');},
   tornApiError:()=>null};
  if(mode!=='noBridge')c.PDA_httpGet=()=>{};
  vm.runInNewContext(read('core/api/torn-transport.js'),c);
  const request=c.fsFetchTornUrl(root+(mode==='query'?'bars?x=1':mode==='other'?'gym':'bars'),mode==='otherKey'?'second':'fixture',true);
  if(mode==='blocked'||mode==='cooldown')await assert.rejects(request,/limit/);
  else await request;
  assert.deepEqual(calls,({native:['native'],blocked:['native','guard','reserve'],cooldown:['native','guard'],fallback:['native','guard','reserve','web']})[mode]||['web'],mode);
 }
});

test('08B recommendation reads and cached advice follow personal and objective grants independently',async()=>{
 const calls=[],member=permissions=>({id:1,permissions,war:{phase:'training',warId:null},stats:{strength:1,speed:2,dexterity:3,defense:4}});
 const c={identity:{id:1,member:true},session:{id:1,token:'fixture',expires:Date.now()+60000},connectionEpoch:1,current:{},note:{},
  accessSignature:d=>JSON.stringify(d?.permissions),paintStatusBar(){},barObjectives:null,barObjectiveAt:0,barObjectiveObservedAt:0,
  readLiveResources:async()=>{calls.push('energy');return {energy:{current:87}};},
  v3:async()=>{calls.push('objectives');return {fields:[{key:'gym',met:true}]};}};
 vm.runInNewContext(read('features/personal/recommendation.js'),c);
 const run=permissions=>c.refreshRecommendation(c.verified=member(permissions),1);
 await run(['personal']);
 assert.match(c.note.textContent,/87 E/);
 await run([]);
 assert.doesNotMatch(c.note.textContent,/87 E|Lowest recorded stat/);
 await run(['objectives']);
 assert.equal(c.current.textContent,'Training target reached');
 await run([]);
 assert.notEqual(c.current.textContent,'Training target reached');
 assert.deepEqual(calls,['energy','objectives']);
 await run(['personal']);
 c.verified=member([]);
 c.fsPruneRecommendation();
 assert.doesNotMatch(c.note.textContent,/87 E|Lowest recorded stat/);
 let finish;
 c.readLiveResources=()=>new Promise(resolve=>{finish=resolve;});
 const pending=run(['personal']);
 c.verified=member([]);
 c.fsPruneRecommendation();
 finish({energy:{current:99}});
 await pending;
 assert.doesNotMatch(c.note.textContent,/99 E|Lowest recorded stat/);
});

test('08B the use switch defaults on with consent, and an explicit off survives verified return',()=>{
 const {createAttackAccountConsent}=require('../development/attack-assistant/account-consent.cjs');
 const s={identity:{id:123,member:true},session:{id:123,token:'a'.repeat(64),expires:Date.now()+600000},
  verified:{id:123,permissions:['personal','status_bar','war']},connectionConsent:true,connectionEpoch:2};
 let saved=null;
 const c=createAttackAccountConsent({readAuthority:()=>s,defaultUseOnConsent:true,readSaved:()=>saved,saveChoices:(_s,_scope,choice)=>{saved=choice;}});
 assert.equal(c.snapshot().attackDeveloperOptIn,false);
 assert.equal(c.snapshot().featureConsent,false);
 assert.equal(saved,null);
 assert.ok(c.setChoice(c.openSettings(),'featureConsent',true));
 assert.equal(c.snapshot().attackDeveloperOptIn,true);
 assert.ok(c.setChoice(c.openSettings(),'attackDeveloperOptIn',false));
 const stale=c.openSettings();c.transition();c.restore();
 assert.equal(c.setChoice(stale,'attackDeveloperOptIn',true),false);
 assert.equal(c.snapshot().featureConsent,true);
 assert.ok(c.setChoice(c.openSettings(),'featureConsent',true));
 assert.equal(c.snapshot().attackDeveloperOptIn,false);
});
test('08B verified member defaults are distinct from a missing record or an explicit off',()=>{
 const p=require('../development/attack-assistant/preferences.cjs').createAttackPreferencePolicy({memberDefaults:true});
 const first={actorId:1,version:1,revision:0,values:{}};
 assert.equal(p.record(first,1).values.enabled,true);
 assert.equal(Object.hasOwn(first.values,'enabled'),false);
 assert.equal(p.prepare(first,first,{enabled:false},1).write.patch.enabled,false);
 assert.equal(p.record({...first,revision:1,values:{enabled:false}},1).values.enabled,false);
 for(const invalid of [null,{...first,actorId:2},{...first,values:{enabled:1}}])assert.throws(()=>p.record(invalid,1));
});

test('War defers Gym polling while preserving the shared drug refresh',async()=>{
 const calls=[];
 const c={barHost:{hidden:false},document:{hidden:false},statusBarAllowed:()=>true,barPolling:true,
  fsRefreshGymReading:()=>calls.push('reading'),fsRefreshGymStats:()=>calls.push('stats'),
  fsRefreshGymPerks:()=>calls.push('perks'),fsRecoverHeaderDrug:()=>calls.push('drug'),warWorkspaceActive:()=>true};
 vm.runInNewContext(read('ui/shell/status-paint-poll.js'),c);
 await c.pollStatusBar();assert.deepEqual(calls,['drug']);
 c.warWorkspaceActive=()=>false;await c.pollStatusBar();
 assert.deepEqual(calls,['drug','reading','stats','perks','drug']);
});
