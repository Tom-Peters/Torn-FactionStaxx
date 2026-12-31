'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.resolve(__dirname,'../src/features/training/gym-summary.js'),'utf8');
function fixture(){
 const now=Date.now(),calls=[],classes=new Set();
 const store=()=>{const data=new Map();return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};};
 const localStorage=store(),sessionStorage=store();
 const barTrainCell={hidden:false,title:'',setAttribute(){}},barData={classList:{toggle:(k,v)=>v?classes.add(k):classes.delete(k)}};
 let release,signalStarted;
 const gymStarted=new Promise(resolve=>{signalStarted=resolve;});
 const env={Date,localStorage,sessionStorage,barTrainCell,barData,barValues:{trains:{textContent:'',style:{}}},
  identity:{id:123},connectionEpoch:1,verified:{permissions:['personal','status_bar'],war:{phase:'training'}},
  location:{pathname:'/gym.php'},statusBarAllowed:()=>true,warWorkspaceActive:()=>false,fsChristmasDisplayMode:()=>'',fsOtherActiveEvent:()=>false,
  fsWarEnergy:()=>100,paintStatusBar:()=>calls.push('paint'),
  fsReadPublicReference:async()=>{calls.push('catalog');return {body:{gyms:[{id:1,name:'Gym',energy_cost:10}]},observedAt:now};},
  fsReadTornUrl:()=>{throw Error('Unexpected provider request');},
  tornRead:()=>{calls.push('gym');return new Promise(resolve=>{release=resolve;signalStarted();});}
 };
 const api=vm.runInNewContext(source+'\n({mountReader:fsGymMountReader,shellReady:v=>{fsGymShellReady=v;},nativeStats:fsGymNativeStats,nativeReading:fsGymNativeReading,bind:fsBindGymSummaryPreference,enabled:fsGymSummaryEnabled,paint:fsPaintGymTrains,refresh:fsRefreshGymReading,read:fsGymReadingFor,summary:fsReadSharedGymSummary,subscribe:fsSubscribeSharedGymSummary,notify:fsNotifySharedGymSummary,predict:fsGymPredict,cost:fsGymCost,catalog:fsGymCatalogRows,recommend:fsGymRecommendation,refreshStats:fsRefreshGymStats,perks:fsGymPerkModel,forecast:fsGymNaturalForecast,requirements:fsGymSpecialistRequirements,refreshPerks:fsRefreshGymPerks,observe:fsGymObserveTraining,parseResult:fsGymParseResult,factor:fsGymFeedbackFactor,local:fsReadLocalGymSummary,allowed:fsGymLocalPlannerAllowed,nativeSummary:fsReadNativePlannerSummary})',env);
 return {api,env,now,calls,classes,barTrainCell,gymStarted,release:()=>release({gym:{id:1}})};
}
test('unbound and unavailable preferences preserve existing display; only explicit false suppresses it',()=>{
 const f=fixture();f.api.paint(f.now,'training');assert.equal(f.barTrainCell.hidden,false);
 let value=false;const dispose=f.api.bind(()=>value);
 f.api.paint(f.now,'training');assert.equal(f.barTrainCell.hidden,true);assert.equal(f.classes.has('fs-has-trains'),false);
 value=null;f.api.paint(f.now,'training');assert.equal(f.barTrainCell.hidden,false);
 dispose();f.api.paint(f.now,'war');assert.equal(f.barTrainCell.hidden,true);
});
test('disabled module skips its dedicated catalog and gym requests without clearing shared storage',async()=>{
 const f=fixture();f.env.localStorage.setItem('unrelated','retained');
 const dispose=f.api.bind(()=>false);
 await f.api.refresh(f.now);assert.deepEqual(f.calls,[]);
 assert.equal(f.env.localStorage.getItem('unrelated'),'retained');dispose();
});
test('in-flight gym result is ignored after preference changes, even when re-enabled before completion',async()=>{
 const f=fixture();let enabled=true;f.api.bind(()=>enabled);
 const pending=f.api.refresh(f.now);await f.gymStarted;assert.deepEqual(f.calls,['catalog','gym']);
 enabled=false;f.api.paint(f.now,'training');enabled=true;f.api.paint(f.now,'training');
 f.release();await pending;assert.equal(f.api.read(123,f.now),null);assert.deepEqual(f.calls,['catalog','gym']);
});
test('old binding disposal cannot clear a replacement, and preferences never grant personal permission',()=>{
 const f=fixture(),old=f.api.bind(()=>true),current=f.api.bind(()=>false);old();assert.equal(f.api.enabled(),false);
 current();assert.equal(f.api.enabled(),true);f.env.verified.permissions=[];f.api.paint(f.now,'training');assert.equal(f.barTrainCell.hidden,true);
});

test('shared gym summary uses existing cache and energy with no additional provider calls',()=>{
 const f=fixture(),{api,env,now}=f;
 assert.equal(api.summary(now).availableTrains,null);
 env.sessionStorage.setItem('factionstaxx-active-gym-v1:123',JSON.stringify({owner:123,at:now,cost:10,name:'Gym'}));
 // The earlier empty read does not create a cache entry.
 let result=api.summary(now);
 assert.equal(result.gymName,'Gym');assert.equal(result.energyCost,10);assert.equal(result.availableTrains,10);
 assert.equal(Object.isFrozen(result),true);
 env.fsWarEnergy=()=>0;assert.equal(api.summary(now).availableTrains,0);
 env.fsWarEnergy=()=>null;assert.equal(api.summary(now).availableTrains,null);
 assert.equal(api.summary(now+600000).energyCost,null);
 assert.deepEqual(f.calls,[]);
});
test('shared gym summary respects permission, preference, phase and account isolation',()=>{
 const f=fixture(),{api,env,now}=f;
 env.sessionStorage.setItem('factionstaxx-active-gym-v1:123',JSON.stringify({owner:123,at:now,cost:10,name:'Gym'}));
 assert.equal(api.summary(now).availableTrains,10);
 env.identity={id:456};assert.equal(api.summary(now).energyCost,null);
 env.identity={id:123};env.verified.permissions=['status_bar'];assert.equal(api.summary(now),null);
 env.verified.permissions=['personal','status_bar'];env.verified.war.phase='war';assert.equal(api.summary(now),null);
 env.verified.war.phase='training';env.fsOtherActiveEvent=()=>true;assert.equal(api.summary(now),null);
 env.fsOtherActiveEvent=()=>false;const dispose=api.bind(()=>false);assert.equal(api.summary(now),null);dispose();
 env.statusBarAllowed=()=>false;assert.equal(api.summary(now),null);
 assert.deepEqual(f.calls,[]);assert.ok(env.sessionStorage.getItem('factionstaxx-active-gym-v1:123'));
});
test('shared gym notifications isolate failures and release subscriptions without clearing cache',()=>{
 const f=fixture(),{api,env,now}=f,events=[];
 env.sessionStorage.setItem('factionstaxx-active-gym-v1:123',JSON.stringify({owner:123,at:now,cost:10,name:'Gym'}));
 api.notify();const removeBad=api.subscribe(()=>{throw Error('fixture failure');});
 let removeOther;const removeFirst=api.subscribe(()=>{events.push(api.summary(now).availableTrains);removeOther();});
 removeOther=api.subscribe(()=>events.push('removed'));
 api.notify();assert.deepEqual(events,[10]);
 env.fsWarEnergy=()=>90;api.notify();assert.deepEqual(events,[10,9]);
 removeBad();removeFirst();removeFirst();api.notify();assert.deepEqual(events,[10,9]);
 assert.equal(api.summary(now).availableTrains,9);assert.deepEqual(f.calls,[]);
});

test('Torn v2 nested gym ratings and unlocked availability are preserved',()=>{
 const f=fixture(),rows=f.api.catalog({gyms:[{id:12,name:'Frontline Fitness',energy_cost:25,modifiers:{strength:7.5,defense:0,speed:6,dexterity:0}}]});
 const gym=f.api.cost({gym:{id:12,name:'Frontline Fitness',unlocked_gyms:[{id:12,available:true},{id:13,available:false}]}},rows);
 assert.equal(gym.cost,25);assert.equal(gym.dots.strength,7.5);assert.equal(gym.dots.defense,0);assert.equal(gym.unlocked[1].available,false);
});
test('base estimates respect energy, happiness, eligibility and model bounds',()=>{
 const {api}=fixture(),gain=api.predict(5000000,3475,7.5,25,4);
 assert.ok(gain>0);assert.ok(api.predict(5000000,3475,6,25,4)<gain);assert.ok(api.predict(5000000,1000,7.5,25,4)<gain);
 assert.equal(api.predict(5000000,3475,0,25,4),null);assert.ok(api.predict(60000000,3475,7.5,25,4)>0);assert.equal(api.predict(5000000,3475,7.5,25,0),0);
 const rows=[{stat:'strength',current:100,dots:7,predictedGain:50},{stat:'speed',current:100,dots:6,predictedGain:30}];
 assert.equal(api.recommend(rows,null).stat,'strength');assert.equal(api.recommend(rows,{stat:'speed',target:200}).stat,'speed');
});
test('prediction summary uses verified personal stats, whole trains and known zero dots',()=>{
 const f=fixture();f.env.verified.stats={at:f.now,strength:5000000,defense:4000000,speed:3000000,dexterity:2000000};
 f.env.freshWarResources=()=>({happy:{current:3475,maximum:3475}});f.env.fsWarEnergy=()=>105;
 f.env.sessionStorage.setItem('factionstaxx-active-gym-v1:123',JSON.stringify({owner:123,at:f.now,cost:25,name:'Frontline Fitness',dots:{strength:7.5,defense:0,speed:6,dexterity:0}}));
 const data=f.api.summary(f.now);assert.equal(data.trainEnergy,100);assert.equal(data.unusedEnergy,5);assert.ok(data.stats[0].predictedGain>0);assert.equal(data.stats[1].predictedGain,null);assert.deepEqual(f.calls,[]);
});
test('battle stat requests are coalesced and bounded across repeated gym updates',async()=>{
 const f=fixture(),cache=new Map();
 Object.assign(f.env,{session:{expires:f.now+3600000},identityKeyProof:'verified-proof',
  readSession:k=>cache.get(k),writeSession:(k,v)=>cache.set(k,v),
  tornRead:async selection=>{f.calls.push(selection);return {battlestats:{strength:{value:100},defense:{value:200},speed:{value:300},dexterity:{value:400}}};}});
 await Promise.all([f.api.refreshStats(f.now),f.api.refreshStats(f.now)]);await f.api.refreshStats(f.now+60000);
 assert.equal(f.calls.filter(x=>x==='battlestats').length,1);
 assert.equal(f.api.summary(f.now+60000).stats[0].current,100);
 f.env.identity={id:456};assert.equal(f.api.summary(f.now+60000).stats[0].current,null);
 f.env.verified.permissions=[];await f.api.refreshStats(f.now+1000000);assert.equal(f.calls.filter(x=>x==='battlestats').length,1);
});

test('V2 prediction matches old TrainingStaxx 0.42.5 synthetic reference values',()=>{
 const {api}=fixture();
 for(const [name,current,happy,dots,cost,n,m,drain,expected] of [
 ['strength',5000000,3475,7.5,25,4,1.04,.5,23396],
 ['speed',3000000,3475,7.5,25,4,1.04,.5,14109],
 ['defense',60000000,3475,7.5,25,4,1.1,.4,246093],
 ['dexterity',50000000,99999,8,50,2,1.32,.3,382304]
 ])assert.equal(api.predict(current,happy,dots,cost,n,name,m,drain),expected);
 const perks=api.perks({perks:{faction:['10% Gym gains','5% Strength gym gains'],job:['50% reduced happiness loss in gym'],education:['2% gym gains']}});
 assert.ok(Math.abs(perks.multipliers.strength-1.1781)<1e-9);assert.ok(Math.abs(perks.multipliers.speed-1.122)<1e-9);assert.equal(perks.drain,.25);
 assert.equal(api.catalog({gyms:[{id:12,name:'Frontline Fitness',energy_cost:25,modifiers:{strength:75,speed:75,defense:0,dexterity:0}}]})[0].strength,7.5);
});
test('natural forecasts and specialist ratios remain estimates from explicit inputs',()=>{
 const {api,now}=fixture(),regen={interval:600,increment:5,ticktime:600};
 const day=api.forecast(5000000,'strength',7.5,25,110,150,3475,3475,regen,null,now,24),week=api.forecast(5000000,'strength',7.5,25,110,150,3475,3475,regen,null,now,168);
 assert.ok(day.gain>0&&week.gain>day.gain);assert.ok(day.energy<=110+720);assert.equal(api.forecast(5000000,'strength',7.5,25,110,150,3475,3475,null,null,now,24),null);
 assert.equal(api.requirements({strength:100,defense:100,speed:100,dexterity:100})[0].gap,50);
});
test('fresh complete catalogue repairs cached partial active gym without a network request',()=>{
 const f=fixture();
 f.env.localStorage.setItem('factionstaxx-gym-catalog-v2',JSON.stringify({at:f.now,rows:[{id:12,name:'Frontline Fitness',energy_cost:25,strength:7.5,speed:7.5,defense:0,dexterity:0}]}));
 f.env.sessionStorage.setItem('factionstaxx-active-gym-v1:123',JSON.stringify({owner:123,id:12,at:f.now,cost:25,name:'Frontline Fitness',dots:{}}));
 assert.equal(f.api.summary(f.now).stats[0].dots,7.5);assert.equal(f.api.summary(f.now).stats[1].dots,0);assert.deepEqual(f.calls,[]);
});
test('stats and perks warm off gym once per verified cache lifetime; depletion triggers only bounded stats read',async()=>{
 const f=fixture(),cache=new Map();let energy=100;
 Object.assign(f.env,{session:{expires:f.now+3600000},identityKeyProof:'verified-proof',fsWarEnergy:()=>energy,
  readSession:k=>cache.get(k),writeSession:(k,v)=>cache.set(k,v),
  tornRead:async selection=>{f.calls.push(selection);return selection==='perks'?{perks:{faction:['4% gym gains']}}:{battlestats:{strength:{value:100},defense:{value:200},speed:{value:300},dexterity:{value:400}}};}});
 f.env.location.pathname='/index.php';
 await Promise.all([f.api.refreshStats(f.now),f.api.refreshPerks(f.now),f.api.refreshPerks(f.now)]);
 f.env.location.pathname='/gym.php';await f.api.refreshStats(f.now+1000);
 assert.equal(f.api.summary(f.now+1000).perksVerified,true);assert.equal(f.calls.filter(x=>x==='perks').length,1);
 energy=75;await f.api.refreshStats(f.now+10000);assert.equal(f.calls.filter(x=>x==='battlestats').length,1);
 await f.api.refreshStats(f.now+31000);assert.equal(f.calls.filter(x=>x==='battlestats').length,2);
 f.env.identityKeyProof='different';assert.equal(f.api.summary(f.now+31000).perksVerified,false);
});
test('current gym is requested while shared catalogue is still pending',async()=>{
 const f=fixture();let releaseCatalog;
 f.env.fsReadPublicReference=()=>new Promise(resolve=>{releaseCatalog=resolve;});
 const pending=f.api.refresh(f.now);await f.gymStarted;assert.deepEqual(f.calls,['gym']);f.release();
 releaseCatalog({body:{gyms:[{id:1,name:'Gym',energy_cost:10,modifiers:{strength:5,speed:5,defense:5,dexterity:5}}]},observedAt:f.now});
 await pending;assert.equal(f.api.read(123,Date.now()).dots.strength,5);
});

test('native result compares the frozen prediction and gradually learns only after corroborated energy use',()=>{
 const f=fixture(),cache=new Map();let energy=120,happy=3475,result='You gained 123 strength';
 Object.assign(f.env,{session:{expires:f.now+3600000},identityKeyProof:'proof',readSession:k=>cache.get(k),writeSession:(k,v)=>cache.set(k,v),
  fsNativeGymToolbarAllowed:()=>true,fsReadNativeEnergy:()=>({current:energy}),fsReadNativeGymHappy:()=>({current:happy,maximum:3475}),
  document:{querySelector:()=>({innerText:result})},fsWarEnergy:()=>energy});
 f.env.verified.stats={at:f.now,strength:5000000,defense:4000000,speed:3000000,dexterity:2000000};
 f.env.sessionStorage.setItem('factionstaxx-active-gym-v1:123',JSON.stringify({owner:123,id:12,at:f.now,cost:25,name:'Gym',dots:{strength:7.5,defense:0,speed:7.5,dexterity:0}}));
 f.api.observe(f.now);assert.equal(f.api.summary(f.now).feedback,null); // old result ignored
 const prior=f.api.predict(5000000,3475,7.5,25,1,'strength',1,.5,true);
 energy=95;happy=3463;f.api.observe(f.now+1000);assert.equal(f.api.summary(f.now+1000).feedback,null); // depletion alone insufficient
 result='You completed 1 train. You gained '+(prior*1.04).toFixed(2)+' strength';
 f.api.observe(f.now+2000);const data=f.api.summary(f.now+2000);
 assert.equal(data.feedback.energy,25);assert.ok(Math.abs(data.feedback.predicted-prior)<.01);assert.equal(data.feedback.learned,true);
 assert.ok(data.stats[0].learnedFactor>1.01&&data.stats[0].learnedFactor<1.02);assert.equal(data.stats[2].learnedFactor,1);
 f.api.observe(f.now+3000);assert.equal(cache.get('factionstaxx-gym-feedback-v1').samples.length,1);
 f.env.identity={id:456};assert.equal(f.api.summary(f.now+3000).feedback,null);
});
test('bounded calibration does not mix different gym, perk, happy or stat contexts',()=>{
 const {api}=fixture();const x={gym:12,stat:'strength',base:'null',current:5000000,happy:3475,ratio:1.04};
 assert.equal(api.factor([x,x,x],'strength',12,'null',5000000,3475),1.04);
 assert.equal(api.factor([x],'speed',12,'null',5000000,3475),1);
 assert.equal(api.factor([x],'strength',13,'null',5000000,3475),1);
 assert.equal(api.factor([x],'strength',12,'verified',5000000,3475),1);
 assert.equal(api.factor([x],'strength',12,'null',5000000,99999),1);
 assert.equal(api.parseResult('Torn result: +6,100.89 strength'),null);
});
test('failed perk read is retried on bounded backoff rather than thirty minutes',async()=>{
 const f=fixture(),cache=new Map();let attempts=0;
 Object.assign(f.env,{session:{expires:f.now+3600000},identityKeyProof:'proof',readSession:k=>cache.get(k),writeSession:(k,v)=>cache.set(k,v),
  tornRead:async()=>{attempts++;if(attempts===1)throw Error('temporary');return {perks:{faction:['4% gym gains']}};}});
 await f.api.refreshPerks(f.now);await f.api.refreshPerks(f.now+1000);assert.equal(attempts,1);
 await f.api.refreshPerks(f.now+120001);assert.equal(attempts,2);
});

test('cached reduced gym data publishes before a slow shared catalogue finishes',async()=>{
 const f=fixture();let releaseCatalog;
 f.env.localStorage.setItem('factionstaxx-gym-catalog-v2',JSON.stringify({at:f.now,rows:[{id:1,name:'Gym',energy_cost:10}]}));
 f.env.fsReadPublicReference=()=>new Promise(resolve=>{releaseCatalog=resolve;});
 const pending=f.api.refresh(f.now);await f.gymStarted;f.release();await new Promise(setImmediate);
 assert.equal(f.api.summary(Date.now()).availableTrains,10);
 assert.equal(f.api.summary(Date.now()).stats[0].dots,null);
 releaseCatalog({body:{gyms:[{id:1,name:'Gym',energy_cost:10,modifiers:{strength:5,speed:5,defense:5,dexterity:5}}]},observedAt:f.now});
 await pending;assert.equal(f.api.summary(Date.now()).stats[0].dots,5);
});
test('reduced shared catalogue publishes before slow direct enrichment',async()=>{
 const f=fixture();let releaseDirect,started;
 const directStarted=new Promise(resolve=>{started=resolve;});
 f.env.fsReadTornUrl=()=>new Promise(resolve=>{releaseDirect=resolve;started();});
 const pending=f.api.refresh(f.now);await f.gymStarted;f.release();await directStarted;await Promise.resolve();
 assert.equal(f.api.summary(Date.now()).availableTrains,10);
 releaseDirect({gyms:[{id:1,name:'Gym',energy_cost:10,modifiers:{strength:7,speed:5,defense:5,dexterity:5}}]});
 await pending;assert.equal(f.api.summary(Date.now()).stats[0].dots,7);
});
test('an explicit visible active gym label resolves a cached catalogue without requests or evidence writes',()=>{
 const f=fixture();const node=(label,visible=true)=>({textContent:label,getAttribute:()=>null,getClientRects:()=>visible?[{}]:[],closest:()=>null});
 let nodes=[node('Gym'),node('Active gym: Gym',false)];
 f.env.document={querySelector:()=>({querySelectorAll:()=>nodes})};
 f.env.localStorage.setItem('factionstaxx-gym-catalog-v2',JSON.stringify({at:f.now,rows:[{id:1,name:'Gym',energy_cost:10,strength:5},{id:2,name:'Other Gym',energy_cost:25}]}));
 assert.equal(f.api.summary(f.now).availableTrains,null);
 nodes=[node('Active gym: Gym')];assert.equal(f.api.summary(f.now).availableTrains,10);
 nodes=[node('Current gym: Other Gym')];assert.equal(f.api.summary(f.now).availableTrains,4);
 nodes=[node('Current gym: Other Gym'),node('Active gym: Gym')];assert.equal(f.api.summary(f.now).availableTrains,null);
 assert.equal(f.env.sessionStorage.getItem('factionstaxx-active-gym-v1:123'),null);assert.deepEqual(f.calls,[]);
});
test('status gym polls are independent of unrelated in-flight status calls',async()=>{
 const source=fs.readFileSync(path.resolve(__dirname,'../src/ui/shell/status-paint-poll.js'),'utf8'),calls=[];
 const env={Date,barPolling:true,warWorkspaceActive:()=>false,barHost:{hidden:false},document:{hidden:false},statusBarAllowed:()=>true,
  fsRefreshGymReading:()=>calls.push('gym'),fsRefreshGymStats:()=>calls.push('stats'),fsRefreshGymPerks:()=>calls.push('perks')};
 const poll=vm.runInNewContext(source+'\npollStatusBar',env);await poll();assert.deepEqual(calls,['gym','stats','perks']);
 env.document.hidden=true;await poll();assert.equal(calls.length,3);
});
test('a changed active gym invalidates an old cached count before slow catalogue completes',async()=>{
 const f=fixture();let releaseCatalog;
 f.env.sessionStorage.setItem('factionstaxx-active-gym-v1:123',JSON.stringify({owner:123,id:2,at:f.now,cost:25,name:'Old Gym'}));
 f.env.localStorage.setItem('factionstaxx-gym-catalog-v2',JSON.stringify({at:f.now,rows:[{id:2,name:'Old Gym',energy_cost:25}]}));
 f.env.fsReadPublicReference=()=>new Promise(resolve=>{releaseCatalog=resolve;});
 const pending=f.api.refresh(f.now);await f.gymStarted;f.release();await new Promise(setImmediate);
 assert.equal(f.api.summary(Date.now()).availableTrains,null);
 releaseCatalog({body:{gyms:[{id:1,name:'Gym',energy_cost:10,modifiers:{strength:5,speed:5,defense:5,dexterity:5}}]},observedAt:f.now});
 await pending;assert.equal(f.api.summary(Date.now()).availableTrains,10);
});
test('PDA active gym name beside native energy text works on cold catalogue without provider calls',()=>{
 const f=fixture(),root={querySelectorAll:()=>nodes};
 const visible=()=>[{}],group={innerText:'Frontline Fitness\nYou have 30 / 150 energy',parentElement:root};
 const name={textContent:'Frontline Fitness',parentElement:group,getAttribute:()=>null,getClientRects:visible,closest:()=>null};
 let nodes=[name];f.env.document={querySelector:()=>root};f.env.fsWarEnergy=()=>null;
 const d=f.api.summary(f.now);assert.equal(d.gymName,'Frontline Fitness');assert.equal(d.energyCost,25);assert.equal(d.availableTrains,1);
 assert.equal(d.stats[0].dots,7.5);assert.equal(d.stats[1].dots,0);assert.equal(d.gymReference,true);
 assert.equal(f.env.sessionStorage.getItem('factionstaxx-active-gym-v1:123'),null);assert.deepEqual(f.calls,[]);
 group.innerText='Frontline Fitness\nMembership available';assert.equal(f.api.summary(f.now).availableTrains,null);
 group.innerText='Frontline Fitness\nYou have 30 / 150 energy';name.getClientRects=()=>[];assert.equal(f.api.summary(f.now).availableTrains,null);
});
test('fresh API gym cost takes priority over published reference and plain names alone cannot qualify',()=>{
 const f=fixture(),root={querySelectorAll:()=>nodes},group={innerText:'Frontline Fitness\nYou have 60 energy',parentElement:null};
 const name={textContent:'Frontline Fitness',parentElement:group,getAttribute:()=>null,getClientRects:()=>[{}],closest:()=>null};
 let nodes=[name];f.env.document={querySelector:()=>root};f.env.fsWarEnergy=()=>60;
 f.env.localStorage.setItem('factionstaxx-gym-catalog-v2',JSON.stringify({at:f.now,rows:[{id:12,name:'Frontline Fitness',energy_cost:30,strength:8,speed:8,defense:0,dexterity:0}]}));
 const d=f.api.summary(f.now);assert.equal(d.energyCost,30);assert.equal(d.availableTrains,2);assert.equal(d.gymReference,false);assert.equal(d.stats[0].dots,8);
 group.innerText='Frontline Fitness';assert.equal(f.api.summary(f.now).availableTrains,null);
});

test('local cold planner uses visible own data with no identity or private cache and fails closed after denial',()=>{
 const {api,env,now,calls}=fixture();
 const node=(text,visible=true)=>({innerText:text,textContent:text,tagName:'DIV',childElementCount:0,getClientRects:()=>visible?[{}]:[],closest:()=>null,getAttribute:()=>null});
 const gym=node('Frontline Fitness'),summary=node('Frontline Fitness You have 40/150 energy');
 gym.parentElement=summary;
 const root={querySelectorAll:()=>[gym,node('Strength 5,594,591'),node('Speed 3,034,535'),node('Defense 2,001,797'),node('Dexterity 1,007,916'),node('Strength 999',false)]};
 summary.parentElement=root;
 Object.assign(env,{document:{hidden:false,querySelector:()=>root},identity:null,verified:null,
  barHost:{hidden:true},barEnabled:()=>true,barResuming:false,fsReadNativeEnergy:()=>({current:40}),fsReadNativeGymHappy:()=>({current:3459,maximum:3475})});
 // Local path must not read either storage, contact providers, or publish evidence.
 env.localStorage={getItem(){throw Error('Private storage read');}};
 env.sessionStorage=env.localStorage;
 assert.equal(api.allowed(),true);
 const result=api.nativeSummary(now);
 assert.equal(result.localOnly,true);
 assert.equal(result.gymName,'Frontline Fitness');assert.equal(result.availableTrains,1);
 assert.equal(result.trainEnergy,25);assert.equal(result.unusedEnergy,15);
 assert.equal(result.stats.find(r=>r.stat==='strength').current,5594591);
 assert.ok(result.stats.find(r=>r.stat==='strength').predictedGain>0);
 assert.equal(result.stats.find(r=>r.stat==='defense').predictedGain,null);
 assert.equal(result.perksVerified,false);assert.deepEqual(calls,[]);
 env.identity={id:123,member:false};assert.equal(api.allowed(),false);assert.equal(api.nativeSummary(),null);
 env.identity=null;env.verified={permissions:[]};assert.equal(api.allowed(),false);assert.equal(api.nativeSummary(),null);
 env.verified=null;const dispose=api.bind(()=>false);assert.equal(api.allowed(),false);dispose();
 env.document.hidden=true;assert.equal(api.allowed(),false);env.document.hidden=false;
 env.location.pathname='/index.php';assert.equal(api.allowed(),false);
});

test('native gym lookup measures only matching names and refuses hidden or ambiguous evidence',()=>{
 const f=fixture();let measures=0;
 const node=(textContent,visible=true)=>({textContent,getAttribute:()=>null,closest:()=>null,getClientRects(){measures++;return visible?[{}]:[];}});
 const nodes=Array.from({length:400},(_,i)=>node('Train '+i));
 nodes.push(node('Current gym: Frontline Fitness',false),node('Active gym: George’s'));
 const doc={querySelector:()=>({querySelectorAll:()=>nodes})};
 const read=catalog=>f.api.nativeReading(doc,catalog,f.now);
 assert.equal(read(null).name,"George's");assert.equal(measures,2);
 const rows=[{id:1,name:"George's",energy_cost:20},{id:2,name:'George’s',energy_cost:25}];
 assert.equal(read({at:f.now,rows}),null);
 assert.equal(read({at:f.now,rows:rows.slice(0,1)}).cost,20);
 assert.equal(read({at:f.now-86400000,rows}).cost,10);
 nodes.push(node('Active gym: Frontline Fitness'));
 assert.equal(read(null),null);assert.deepEqual(f.calls,[]);
});

test('cold mount consumes one local reading, then uses fresh data and current access',()=>{
 const {env,api}=fixture(),root={querySelectorAll:()=>[]},summary={localOnly:true,gymName:'First'};
 const start=()=>api.mountReader({root,summary});
 let current=root,reads=0;
 Object.assign(env,{document:{hidden:false,querySelector:()=>current},verified:null,identity:null,
  barEnabled:()=>true,barHost:{hidden:true},fsReadNativeGymHappy:()=>null,fsReadNativeEnergy:()=>{reads++;return null;}});
 api.shellReady(false);
 const once=start();
 assert.equal(once(),summary);assert.equal(reads,0);
 assert.equal(once().gymName,null);assert.equal(reads,1);
 const changed=start();current={querySelectorAll:()=>[]};assert.equal(changed().gymName,null);current=root;
 const hidden=start();env.document.hidden=true;assert.equal(hidden(),null);
 env.document.hidden=false;assert.equal(hidden().gymName,null);
 const routed=start();env.location.pathname='/item.php';assert.equal(routed(),null);env.location.pathname='/gym.php';
 const disabled=start(),release=api.bind(()=>false);assert.equal(disabled(),null);release();
 const ready=start();api.shellReady(true);assert.equal(ready().gymName,null);
 env.identity={id:1,member:false};assert.equal(start()(),null);
});
test('native stat lookup skips irrelevant layout and still rejects hidden and conflicting values',()=>{
 const {api}=fixture();let calls=0;
 const node=(textContent,innerText=textContent,visible=true)=>({textContent,innerText,closest:()=>null,getClientRects(){calls++;return visible?[1]:[];}});
 const nodes=Array.from({length:400},()=>node('Training history'));
 nodes.push(node('Strength 100999','Strength 100'),node('Strength 500',undefined,false),node('Speed 3'),node('Speed 4'));
 const stats=api.nativeStats({querySelector:()=>({querySelectorAll:()=>nodes})});
 assert.deepEqual({...stats},{strength:100});assert.equal(calls,4);
});
