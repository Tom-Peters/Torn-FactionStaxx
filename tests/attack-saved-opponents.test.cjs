'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {createSavedOpponents}=require('../development/attack-assistant/outside-core-client.cjs');
function fixture(){
 const s={actorId:9,mode:'chain',epoch:'1',auth:'b'.repeat(64),pageToken:'page',revision:2,enabled:true,foreground:true,now:1700000000000};
 const calls=[],painted=[];
 let visible=true,hook=null;
 const item={id:13,level:25,observedAt:s.now-1800000,lastActionAt:s.now-30*86400000,owner:9876};
 const list=createSavedOpponents({readContext:()=>({...s,authorizationAt:s.now}),request:async(route,method,auth,body,live)=>{
  assert.equal(live(),true);calls.push(body);
  const raw={actorId:s.actorId,mode:s.mode,at:s.now,candidates:[item]};
  if(hook)await hook(raw);return raw;
 }});
 return {s,calls,painted,list,poll:()=>list.poll(s.actorId,s.mode,()=>visible,r=>painted.push(r)),hide(){visible=false;},hook(fn){hook=fn;}};
}
test('list never imports profile fields as proof, joins no requests and respects the minute budget',async()=>{
 const f=fixture();
 await Promise.all([f.poll(),f.poll()]);
 assert.deepEqual(f.calls,[{version:1,action:'list',mode:'chain'}]);
 assert.deepEqual(f.painted,[[{id:13,level:25,minutes:30,days:30}]]);
 assert.equal(f.list.contains(9,'chain',13),true);
 f.s.now+=4999;await f.poll();assert.equal(f.calls.length,1);
 f.s.now++;await f.poll();assert.equal(f.calls[1].action,'recheck');
 f.s.now+=59999;await f.poll();assert.equal(f.calls.length,2);
 f.hide();f.s.now+=60000;await f.poll();assert.equal(f.calls.length,2);
 f.s.mode='mug';assert.equal(f.list.contains(9,'mug',13),false);
});
test('a changed page, mode, access, phase or visibility cannot publish a delayed list',async()=>{
 for(const change of [{pageToken:'new'},{revision:3},{enabled:false},{mode:'mug'},{schedule:111},{foreground:false},{actorId:8},null]){
  const f=fixture();f.hook(()=>change?Object.assign(f.s,change):f.hide());await f.poll();
  assert.deepEqual(f.painted,[]);assert.equal(f.list.contains(9,'chain',13),false);
 }
});
test('stale, malformed, wrong-mode and wrong-account lists fail closed',async()=>{
 for(const bad of [{actorId:8},{mode:'mug'},{at:100},{candidates:[{id:13}]}]){
  const f=fixture();f.hook(raw=>Object.assign(raw,bad));await f.poll();assert.deepEqual(f.painted,[null]);assert.equal(f.list.contains(9,'chain',13),false);
 }
});

const {rankSavedOpponents}=require('../development/attack-assistant/outside-core-client.cjs');
const now=1798555200000;
function member(actorId,mode='mug'){
 const s={actorId,now,epoch:'e',mode,preferences:{outsideTargets:{preferWins:true},modes:{[mode]:{minFF:1,maxFF:3,allowHard:false}}}};
 const mine={actorId,keyOwnerId:actorId,epoch:'e',ownerVerified:true,verified:true,ownerGeneration:'a',cacheGeneration:'a',at:now,
  rows:new Map([31,32,33].map(id=>[id,{ff:id===31?(actorId===11?1:5):1.2,at:now,updatedAt:now-10000}]))};
 const rows=[31,32,33].map(id=>({id,days:2,level:25,minutes:5,ff:1,win:true,average:99999}));
 const record=(defender,amount)=>({id:String(amount),details:{id:8155},timestamp:now/1000-12,data:{defender,money_mugged:amount}});
 const mugs={actorId,at:now,records:[record(33,1000000),record(33,0),record(33,0),record(32,-20)]};
 const attacks={actorId,at:now,records:[{id:2,attacker:{id:actorId},defender:{id:32},ended:now/1000-100,result:'Attacked'}]};
 return {mine,s,rows,attacks,mugs};
}
test('identical saved target is FF 1 for one viewer and FF 5 outside the other viewer’s limits',()=>{
 const a=member(11),b=member(12);
 for(const [x,score] of [[a,1],[b,5]]){
  const r=rankSavedOpponents(x.rows,x.s,x.mine,null,null);
  const row=r.rows.find(t=>t.id===31);
  assert.equal(row.value,score);assert.equal(row.outside,score===5);
  assert.equal(row.win,false);assert.equal(row.average,null);
  assert.equal(r.rows[0].id,score===1?31:32);
 }
 assert.equal(rankSavedOpponents(b.rows,b.s,a.mine,a.attacks,a.mugs),null);
 for(const bad of [{keyOwnerId:11},{ownerVerified:false},{cacheGeneration:'b'},{at:now-70000},{epoch:'old'}])
  assert.equal(rankSavedOpponents(b.rows,b.s,{...b.mine,...bad}),null);
 const privateOnly=rankSavedOpponents(b.rows,b.s,b.mine,a.attacks,a.mugs);
 assert.ok(privateOnly.rows.every(r=>!r.win&&r.average===null));
});
test('past wins boost both modes, zero proceeds count, duplicate logs do not, recent losses supersede wins',()=>{
 for(const mode of ['chain','mug']){
  const {s,rows,mine,attacks,mugs}=member(11,mode);
  const ranked=rankSavedOpponents(rows,s,mine,attacks,mugs);
  assert.equal(ranked.rows[0].id,mode==='mug'?33:32);
  assert.equal(ranked.rows.find(r=>r.id===33).average,mode==='mug'?500000:null);
  assert.equal(ranked.rows.find(r=>r.id===32).win,true);
  attacks.records.push({...attacks.records[0],id:3,result:'Lost',ended:now/1000-30});
  assert.equal(rankSavedOpponents(rows,s,mine,attacks,mugs).rows.find(r=>r.id===32).win,false);
  mine.rows.get(31).updatedAt=null;
  assert.equal(rankSavedOpponents(rows,s,mine,null,null).rows.find(r=>r.id===31).value,null);
 }
});
test('a late personal lookup or a changed key cannot retain a ranked view',async()=>{
 const s={actorId:9,epoch:'e',mode:'mug',auth:'a'.repeat(64),pageToken:'p',revision:1,foreground:true,enabled:true,now,authorizationAt:now};
 let keyLive=true,withdraw=false;
 const list=createSavedOpponents({readContext:()=>({...s}),request:async()=>({at:now,actorId:9,mode:'mug',candidates:[{id:31,level:10,lastActionAt:now-100000,observedAt:now}]}),
  rankPersonal:async rows=>{if(withdraw)s.revision++;return {rows:rows.map(r=>({...r,value:1})),live:()=>keyLive};}});
 let value;
 const poll=()=>list.poll(9,'mug',()=>true,rows=>{value=rows?.[0]?.value;});
 await poll();assert.equal(await list.rank(9,'mug',()=>true,()=>{}),true);
 await poll();assert.equal(value,1);
 keyLive=false;await poll();assert.equal(value,undefined);
 s.revision++;keyLive=true;withdraw=true;await poll();
 assert.equal(await list.rank(9,'mug',()=>true,()=>{}),false);
 await poll();assert.equal(value,undefined);
});

test('estimates require three distinct completed fights by this member and shrink small samples',()=>{
 const {s,rows,mine,attacks,mugs}=member(11);
 const fight=attacks.records[0],rank=()=>rankSavedOpponents(rows,s,mine,attacks,mugs).rows.find(r=>r.id===32);
 attacks.records.push(fight,{...fight,id:3,result:'Lost'},{...fight,id:4,result:'Assist'},
  {...fight,id:5,attacker:{id:12}},{...fight,id:6,ended:now/1000-91*86400});
 assert.equal(rank().chance,null);
 attacks.records.push({...fight,id:7});
 const r=rank();assert.deepEqual([r.wins,r.fightsSeen,r.chance],[2,3,60]);
 assert.equal(rankSavedOpponents(rows,s,mine,null,null).rows[0].chance,null);
});
test('repeat payout uses typical proceeds, includes zeros and resists a single windfall',()=>{
 const {s,rows,mine,mugs}=member(11);
 const record=(id,defender,money_mugged)=>({...mugs.records[0],id,data:{defender,money_mugged}});
 mugs.records=[record('a',31,9999999),record('b',31,0),record('c',31,0),
  record('d',33,80000),record('e',33,0),record('f',33,90000),record('f',33,90000)];
 const r=rankSavedOpponents(rows,s,mine,null,mugs).rows;
 assert.equal(r[0].id,33);assert.equal(r[0].repeat,true);
 assert.deepEqual([r[0].typical,r[0].paid,r[0].mugCount],[80000,2,3]);
 assert.equal(r.find(x=>x.id===31).repeat,false);
 assert.ok(rankSavedOpponents(rows,s,mine,null,{...mugs,actorId:12}).rows.every(x=>!x.repeat));
});
test('one tap selects the highest personal match, ignores skips and never claims or trusts shared scores',async()=>{
 const {s,mine,attacks}=member(12,'chain');
 Object.assign(s,{auth:'a'.repeat(64),pageToken:'p',revision:1,foreground:true,enabled:true,authorizationAt:now});
 const calls=[];
 const list=createSavedOpponents({readContext:()=>({...s}),request:async(_,method,auth,body)=>{
  calls.push(body);return {actorId:s.actorId,at:s.now,mode:s.mode,candidates:[31,32,33].map(id=>({id,level:10,observedAt:now,lastActionAt:now-30*86400000,value:1,win:true}))};
 },rankPersonal:async rows=>({...rankSavedOpponents(rows,s,mine,attacks,null),live:()=>true})});
 const pick=(skip=[])=>list.best(12,'chain',()=>true,()=>{},skip);
 assert.equal(await pick(),32);
 assert.equal(await pick([{actorId:12,targetId:32,mode:'chain',until:now+100}]),33);
 assert.equal(await pick([32,33].map(targetId=>({actorId:12,targetId,mode:'chain',until:now+100}))),0);
 assert.deepEqual(calls,[{version:1,action:'list',mode:'chain'}]);
 s.enabled=false;assert.equal(await pick(),null);
});
test('pagination checks pool metadata and replacement does not leave old selections available',async()=>{
 const s={actorId:9,epoch:'e',mode:'chain',auth:'a'.repeat(64),pageToken:'p',revision:1,foreground:true,enabled:true,now,authorizationAt:now};
 let bad=false,visible,stats;
 const list=createSavedOpponents({readContext:()=>({...s}),request:async(_,method,auth,body)=>{
  assert.equal(body.action,'list');const page=body.page??0;
  return {actorId:9,at:now,mode:s.mode,pool:{page,total:26,recent:bad?27:1,latest:now,oldest:now-3600000},
   candidates:Array.from({length:page?1:25},(_,i)=>({id:100+25*page+i,level:10,lastActionAt:now-7*86400000,observedAt:now-3600000}))};
 }});
 const show=page=>list.poll(9,'chain',()=>true,(rows,_,pool)=>{visible=rows;stats=pool;},page);
 await show();assert.equal(visible.length,25);assert.equal(stats.total,26);
 await show(1);assert.equal(visible[0].id,125);assert.equal(list.contains(9,'chain',100),false);
 assert.equal(list.total(9,'chain'),26);
 bad=true;await show(0);assert.equal(visible,null);assert.equal(stats,null);
});
test('expired first page keeps a single maintenance offer without carrying expired selection',async()=>{
 const f=fixture();await f.poll();f.s.now+=61000;
 assert.equal(f.list.contains(9,'chain',13),false);
 await f.poll();assert.deepEqual(f.calls[1],{version:1,action:'recheck',mode:'chain'});
});

function oneSaved(raw){
 const at=raw.candidates[0].observedAt;
 raw.pool={page:0,total:1,recent:0,oldest:at,latest:at};
}
test('header counts use only a visible, authorised list and never offer maintenance while closed',async()=>{
 const f=fixture(),s=f.s;
 f.hook(oneSaved);
 const warm=()=>f.list.warm(9,'chain',()=>true);
 await f.list.warm(9,'chain',()=>false);
 await f.list.warm(8,'chain',()=>true);
 await f.list.warm(9,'mug',()=>true);
 s.foreground=false;await warm();assert.equal(f.calls.length,0);
 s.foreground=true;await Promise.all([warm(),warm()]);
 assert.equal(f.list.total(9,'chain'),1);
 assert.equal(f.list.total(8,'chain'),null);
 assert.equal(f.list.total(9,'mug'),null);
 s.now+=59999;await warm();assert.equal(f.calls.length,1);
 s.now++;assert.equal(f.list.total(9,'chain'),null);await warm();
 assert.deepEqual(f.calls.map(x=>x.action),['list','list']);
 s.now+=12000;await f.poll();assert.equal(f.calls.length,2);
 assert.equal(f.painted[0][0].id,13);
 s.now+=5000;await f.poll();assert.equal(f.calls[2].action,'recheck');
});
test('Find and the header share one pending list and distinguish a confirmed zero from no data',async()=>{
 const f=fixture();
 let finish;
 f.hook(async raw=>{
  await new Promise(resolve=>{finish=resolve;});
  raw.candidates=[];raw.pool={page:0,total:0,recent:0,oldest:null,latest:null};
 });
 const warm=f.list.warm(9,'chain',()=>true);
 const selection=f.list.best(9,'chain',()=>true,()=>{});
 assert.equal(f.list.total(9,'chain'),null);
 finish();await warm;
 assert.equal(await selection,0);
 assert.equal(f.list.total(9,'chain'),0);
 assert.deepEqual(f.calls,[{version:1,action:'list',mode:'chain'}]);
});
test('invalid totals, old contexts and late replies cannot supply the header count',async()=>{
 for(const change of [{actorId:12},{mode:'mug'},{phase:'war'},{revision:3},{enabled:false},{foreground:false},{epoch:'2'}]){
  const f=fixture();
  f.hook(raw=>{oneSaved(raw);Object.assign(f.s,change);});
  await f.list.warm(9,'chain',()=>true);
  assert.equal(f.list.total(f.s.actorId,f.s.mode),null);
 }
 for(const bad of [null,{total:2},{recent:3},{total:-1},{latest:1}]){
  const f=fixture();
  f.hook(raw=>{oneSaved(raw);if(bad)Object.assign(raw.pool,bad);else delete raw.pool;});
  await f.list.warm(9,'chain',()=>true);
  assert.equal(f.list.total(9,'chain'),null);
 }
});

test('manual page queue filters, advances, refills and rematches the remaining IDs after navigation',async()=>{
 for(const mode of ['chain','mug']){
  const {s,mine}=member(11,mode),day=86400000;
  Object.assign(s,{auth:'x'.repeat(64),pageToken:'first',revision:1,foreground:true,enabled:true,authorizationAt:now});
  Object.assign(s.preferences.modes[mode],{queueSize:3});
  Object.assign(s.preferences.outsideTargets,{minLevel:20,blacklist:'44'});
  let trail={actor:11,mode,revision:1,at:now,order:[789,42,41,44],recent:[]},active=40,live=true,allow=false;
  const links=[],skips=[{actorId:11,mode,targetId:45,until:now+30000}];
  const candidates=Array.from({length:12},(_,i)=>{
   const id=40+i;
   mine.rows.set(id,{ff:id===41?5:1.2,at:now,updatedAt:now-5000});
   const matches=id!==43;
   return {id,level:id===42?1:50,lastActionAt:now-((mode==='chain')===matches?30:1)*day,observedAt:now};
  });
  const create=async()=>{
   const list=createSavedOpponents({readContext:()=>({...s}),currentTarget:()=>active,
    readTrail:()=>structuredClone(trail),writeTrail:v=>{trail=structuredClone(v);},
    request:async(_,method,auth,body)=>{
     assert.equal(body.action,'list');
     return {actorId:11,mode,at:now,pool:{page:0,total:12,recent:12,latest:now,oldest:now},candidates};
    },
    rankPersonal:async rows=>({...rankSavedOpponents(rows,s,mine),live:()=>live}),
    openPage:t=>{if(allow)links.push(t);return allow;}});
   await list.best(11,mode,()=>true,()=>{});
   return list;
  };
  let list=await create();
  const ids=()=>list.queue(11,mode,skips).map(r=>r.id);
  const open=t=>list.openQueued(11,mode,t,skips);
  assert.deepEqual(ids(),[46,47,48]);
  assert.equal(open(46),false);
  allow=true;
  assert.equal(open(47),false);
  assert.equal(open(46),true);
  assert.equal(open(47),false);
  assert.deepEqual(ids(),[47,48,49]);
  assert.deepEqual(links,[46]);
  assert.deepEqual(trail.order,[47,48]);
  s.pageToken='second';active=46;list=await create();
  assert.deepEqual(ids(),[47,48,40]);
  live=false;assert.deepEqual(ids(),[]);
  assert.equal(open(47),false);
  live=true;s.now+=60000;
  assert.deepEqual(ids(),[]);
  assert.deepEqual(links,[46]);
 }
});
test('wide queues use one request, enforce FF and change strategy without another request',async()=>{
 for(const mode of ['chain','mug']){
  const {s,mine}=member(11,mode),prefs=require('../development/attack-assistant/preferences.cjs').createAttackPreferencePolicy();
  assert.equal(prefs.runtime({}).modes[mode].queueSize,20);
  s.preferences=prefs.runtime({['modes.'+mode+'.queueSize']:50});
  Object.assign(s,{auth:'x'.repeat(64),pageToken:'first',revision:1,foreground:true,enabled:true,authorizationAt:now});
  const candidates=Array.from({length:50},(_,i)=>{
   const id=100+i;
   mine.rows.set(id,{ff:i===49?5:1.8-i/100,at:now,updatedAt:now-100});
   return {id,level:30,lastActionAt:now-(mode==='chain'?25:2)*86400000,observedAt:now};
  });
  let count=0;
  const list=createSavedOpponents({readContext:()=>s,request:async(_,method,auth,body)=>{
   assert.equal(body.action,'queue');count++;
   return {actorId:11,mode,at:now,pool:{page:0,total:75,recent:66,latest:now,oldest:now},candidates};
  },rankPersonal:async rows=>({...rankSavedOpponents(rows,s,mine,null,{actorId:11,at:now,records:[
    {id:'a',details:{id:8155},timestamp:now/1000-12,data:{defender:100,money_mugged:10}}
   ]}),live:()=>true})});
  await list.best(11,mode,()=>true,()=>{});
  const queue=()=>list.queue(11,mode);
  assert.equal(queue().length,49);assert.equal(queue()[0].id,148);
  list.priority(11,mode,true);if(mode==='chain')list.priority(11,mode,true);
  assert.equal(queue()[0].id,100);assert.equal(count,1);
  s.now+=60001;assert.deepEqual(queue(),[]);
 }
});
test('per-25E estimates require personal samples and include zero-dollar mugs',()=>{
 const {s,rows,mine,mugs,attacks}=member(11);
 mugs.records=[10000,0,20000].map((money_mugged,i)=>({...mugs.records[0],id:'m'+i,data:{defender:32,money_mugged}}));
 const get=()=>rankSavedOpponents(rows,s,mine,attacks,mugs).rows.find(x=>x.id===32);
 assert.equal(get().per25,null);
 attacks.records=['Mugged','Lost','Mugged'].map((result,i)=>({...attacks.records[0],id:i+1,result}));
 assert.equal(get().per25,6000);mugs.actorId=12;assert.equal(get().per25,null);
});
test('favourites cannot add unverified targets and urgent chain ignores saved ordering for one choice',async()=>{
 const {s,mine}=member(11,'chain');
 Object.assign(s,{auth:'x'.repeat(64),pageToken:'p',revision:1,foreground:true,enabled:true,authorizationAt:now});
 s.preferences.modes.chain.queueSize=5;
 const storage=new Map(),opened=[];
 const list=createSavedOpponents({readContext:()=>s,sortIO:{read:k=>storage.get(k),write:(k,v)=>storage.set(k,v)},
  request:async()=>({actorId:11,at:now,mode:'chain',pool:{page:0,total:3,recent:3,oldest:now,latest:now},
   candidates:[31,32,33].map(id=>({id,level:90,observedAt:now,lastActionAt:now-30*86400000}))}),
  rankPersonal:async rows=>({...rankSavedOpponents(rows,s,mine),live:()=>true}),openPage:id=>{opened.push(id);return true;}});
 await list.best(11,'chain',()=>true,()=>{});
 assert.equal(list.star(11,'chain',999,false),false);
 assert.ok(list.star(11,'chain',32,false));assert.equal(list.stars(12,'chain'),null);
 for(let i=0;i<3;i++)list.priority(11,'chain',true);
 const first=urgent=>list.queue(11,'chain',[],null,null,urgent)[0].id;
 assert.equal(first(false),32);assert.equal(first(true),31);assert.equal(first(false),32);
 assert.equal(list.openQueued(11,'chain',32,[],null,true),false);
 assert.equal(list.openQueued(11,'chain',31,[],null,true),true);
 assert.deepEqual(opened,[31]);assert.equal(first(false),32);
 s.preferences.outsideTargets.blacklist='32';assert.equal(first(false),33);
 assert.ok(list.star(11,'chain',32,true));assert.deepEqual(list.stars(11,'chain'),[]);
});
test('member timer choice is scoped and clearing a batch only rotates at its next normal read',async()=>{
 for(const mode of ['chain','mug']){
  const {s,mine}=member(11,mode),reads=[],store=new Map();
  Object.assign(s,{auth:'z'.repeat(64),pageToken:'first',revision:1,foreground:true,enabled:true});
  s.preferences.modes[mode].queueSize=20;
  const make=()=>createSavedOpponents({readContext:()=>({...s,authorizationAt:s.now}),
   sortIO:{read:k=>store.get(k),write:(k,v)=>store.set(k,v)},
   request:async(_,method,auth,b)=>{
    reads.push(b.page??0);
    const candidates=Array.from({length:b.page?1:25},(_,i)=>({id:b.page?31:100+i,level:40,
      observedAt:s.now,lastActionAt:s.now-(mode==='chain'?28:1)*86400000}));
    return {actorId:11,at:s.now,mode,candidates,pool:{page:b.page??0,total:26,recent:26,oldest:s.now,latest:s.now}};
   },rankPersonal:async rows=>({...rankSavedOpponents(rows,s,{...mine,at:s.now}),live:()=>true})});
  const list=make(),visible=()=>true;
  if(mode==='chain'){
   assert.equal(list.timer(11),60);assert.equal(list.timer(11,true),90);
   assert.equal(make().timer(11),90);assert.equal(list.timer(22,true),null);
  }
  await list.warm(11,mode,visible);await list.best(11,mode,visible,()=>{});
  assert.deepEqual(list.queue(11,mode),[]);assert.equal(list.report(11,mode).missing,25);
  s.now+=59999;await list.warm(11,mode,visible);assert.deepEqual(reads,[0]);
  s.now++;await list.warm(11,mode,visible);assert.deepEqual(reads,[0,1]);
  await list.best(11,mode,visible,()=>{});assert.equal(list.queue(11,mode)[0].id,31);
  assert.equal(list.report(11,mode).eligible,1);assert.equal(list.report(22,mode),null);
 }
});
test('Mug uses personal returns, keeps activity limits local and never promotes a single jackpot over repeat payers',async()=>{
 const {s,mine,attacks,mugs}=member(11);
 Object.assign(s,{auth:'x'.repeat(64),pageToken:'p',revision:1,foreground:true,enabled:true,authorizationAt:now});
 s.preferences.modes.mug.queueSize=10;
 const storage=new Map(),candidates=[31,32,33].map((id,i)=>({id,level:50,observedAt:now,lastActionAt:now-[5,60,100][i]*3600000}));
 let seq=0;
 const mug=(defender,money_mugged)=>({...mugs.records[0],id:'m'+(++seq),data:{defender,money_mugged}});
 mugs.records=[mug(31,9999999),...[10000,10000,10000].map(v=>mug(32,v)),...[12000,12000,0].map(v=>mug(33,v))];
 attacks.records=[32,33].flatMap(id=>[1,2,3].map(()=>({...attacks.records[0],id:++seq,defender:{id}})));
 const make=()=>createSavedOpponents({readContext:()=>s,sortIO:{read:k=>storage.get(k),write:(k,v)=>storage.set(k,v)},
  request:async()=>({actorId:11,mode:'mug',at:now,pool:{page:0,total:3,recent:3,latest:now,oldest:now},candidates}),
  rankPersonal:async rows=>({...rankSavedOpponents(rows,s,mine,attacks,mugs),live:()=>true})});
 const q=make(),ids=()=>q.queue(11,'mug').map(t=>t.id);
 await q.best(11,'mug',()=>true,()=>{});
 assert.equal(ids()[0],31);assert.equal(q.priority(11,'mug',true),'Payout');
 assert.deepEqual(ids(),[32,33,31]);assert.equal(q.queue(11,'mug')[0].per25,8000);
 assert.equal(q.activeHours(11,true),72);assert.deepEqual(ids(),[32,31]);
 assert.equal(q.activeHours(11,true),24);assert.deepEqual(ids(),[31]);
 assert.equal(q.queue(11,'mug')[0].activity,'5h');
 assert.equal(make().activeHours(11),24);assert.equal(q.activeHours(12),null);
 s.preferences.outsideTargets.mugActiveDays=1;assert.equal(q.activeHours(11,true),6);
 assert.equal(q.activeHours(11,true),24);
});

const {createPersonalResults}=require('../development/attack-assistant/outside-core-client.cjs');
const {rankWar}=require('../development/attack-assistant/war-queue.cjs');
const {createAttackPreferencePolicy}=require('../development/attack-assistant/preferences.cjs');
const balanced={activity:'Online first',strategy:'Balanced'};
for(const mode of ['war','chain','mug'])test(mode+' respects an inclusive high FF range and restores the easy filter below 2',()=>{
 const {mine,s}=member(11,mode);
 const rows=[1.99,2,2.01,2.25,2.50,2.51,3].map((ff,i)=>({id:31+i,ff,level:50,days:28,online:true,wins:0,losses:0,hits:0}));
 mine.rows=new Map(rows.map(r=>[r.id,{ff:r.ff,at:now,updatedAt:now-1000}]));
 const pick=(min,maxFF)=>{
  const k='modes.'+mode+'.';
  s.preferences=createAttackPreferencePolicy().runtime({[k+'minFF']:min,[k+'allowHard']:false,...(maxFF?{[k+'maxFF']:maxFF}:{})});
  const values=mode==='war'?rankWar(rows,mine.rows,{...s,maxFF},balanced,new Set()).ready.map(r=>r.ff):
   rankSavedOpponents(rows,s,mine).rows.filter(r=>!r.outside).map(r=>r.value);
  return values.sort((a,b)=>a-b);
 };
 assert.deepEqual(pick(2,2.5),[2,2.01,2.25,2.5]);
 assert.deepEqual(pick(2,2),[2]);
 assert.deepEqual(pick(2),[2,2.01,2.25,2.5,2.51,3]);
 assert.deepEqual(pick(2.25,2.5),[2.25,2.5]);
 assert.deepEqual(pick(1,2.5),[1.99,2]);
});
const fight=(id,target,result,age=1000)=>({id,attacker_id:11,defender_id:target,ended:now-age,result});
function personal(){
 const storage=new Map(),io={read:(k,tab=false)=>storage.get(tab+k),write:(k,v,tab=false)=>storage.set(tab+k,v)};
 const {s,mine}=member(11);
 Object.assign(s,{auth:'x'.repeat(64),pageToken:'p',revision:1,foreground:true,enabled:true,authorizationAt:now});
 const make=readPersonalLog=>createPersonalResults({io,current:()=>({...s}),readPersonalLog});
 const data=(...records)=>({at:now,actorId:11,records});
 return {s,mine,make,data,storage};
}
test('Last 10 deduplicates, rejects foreign, conflicting and future fights and limits manual reads',async()=>{
 const {make,data,s,storage}=personal();let reads=0;
 const rows=Array.from({length:14},(_,i)=>fight(i+1,31+i,'Attacked',1000*i));
 const r=make(async()=>{reads++;return data(...rows.reverse(),fight(14,44,'Attacked',13000),fight(15,72,'Lost',-1),
  {...fight(16,75,'Lost'),attacker_id:12},fight(17,76,'Lost'),fight(17,76,'Mugged'),fight(18,11,'Mugged'));});
 assert.equal(reads,0);assert.equal(await r.read(12,()=>true),null);
 const view=await r.read(11,()=>true);
 assert.deepEqual(view.rows.map(x=>x.target),[31,32,33,34,35,36,37,38,39,40]);
 assert.equal(r.policy(11,now).cooling(76),false);
 await r.read(11,()=>true);assert.equal(reads,1);
 assert.equal(JSON.stringify([...storage]).includes(s.auth),false);
 const late=make(async()=>{s.actorId=12;return data(fight(88,42,'Mugged'));});
 s.now+=61000;assert.equal(await late.read(11,()=>true),null);
 assert.equal(late.policy(12,s.now).cooling(42),false);
});
test('Mug cooldown and loss priority expire exactly on time and survive navigation without sharing accounts',()=>{
 const {make,data,storage}=personal(),r=make(),day=86400000;
 assert.equal(r.accept(data(fight(1,31,'Lost',0),{...fight(2,32,'Mugged'),ended:now/1000},fight(3,33,'Stalemate'))),true);
 storage.delete('truefs-aa-results-v1-11');
 const next=make();
 assert.equal(next.policy(11,now+day-1).cooling(32),true);
 assert.equal(next.policy(11,now+day).cooling(32),false);
 assert.equal(next.policy(11,now+7*day-1).lost(31),true);
 assert.equal(next.policy(11,now+7*day).lost(31),false);
 assert.equal(next.policy(11,now).lost(33),false);
 assert.equal(next.policy(12,now).lost(31),false);
 assert.equal(next.policy(12,now).cooling(32),false);
 assert.equal(next.accept(data(fight(4,31,'Attacked',0))),true);
 assert.equal(next.policy(11,now).lost(31),false);
});
test('Mug suppresses confirmed mugs and demotes a prior defeat even with a pinned queue',async()=>{
 const {make,data,s,mine}=personal(),results=make();
 Object.assign(s.preferences.modes.mug,{queueSize:10,allowRecentLoss:true});
 const candidates=[31,32,33].map(id=>({id,level:40,observedAt:now,lastActionAt:now-100000}));
 const q=createSavedOpponents({readContext:()=>s,results,
  request:async()=>({actorId:11,mode:'mug',at:now,pool:{page:0,total:3,recent:3,latest:now,oldest:now},candidates}),
  rankPersonal:async rows=>({...rankSavedOpponents(rows,s,mine),live:()=>true})});
 await q.best(11,'mug',()=>true,()=>{});
 const ids=()=>q.queue(11,'mug',[],undefined,31).map(t=>t.id);
 assert.deepEqual(ids(),[31,32,33]);
 results.accept(data(fight(1,31,'Lost'),fight(2,32,'Mugged')));
 assert.deepEqual(ids(),[33,31]);assert.equal(q.contains(11,'mug',32),false);
 assert.equal(q.report(11,'mug').cooling,1);
 s.preferences.modes.mug.allowRecentLoss=false;
 assert.deepEqual(ids(),[33]);
 results.cycle(11,'hours');results.cycle(11,'hours');
 // The previously displayed first choice stays first when #32 returns.
 assert.deepEqual(ids(),[33,32]);
});
test('War retains assignments, handles previous losses and ignores the Mug cooldown',()=>{
 const {s,make,mine,data}=personal(),r=make();
 r.accept(data(fight(1,31,'Lost'),fight(2,32,'Mugged')));
 s.tips=r.policy(11,now);
 const rows=[31,32].map(id=>({id,wins:0,losses:0,hits:0,online:id===31,assigned:false}));
 const ids=allowRecentLoss=>{
  s.preferences.modes.war={minFF:1,maxFF:2,allowRecentLoss};
  return rankWar(rows,mine.rows,s,balanced,new Set()).ready.map(t=>t.id);
 };
 assert.deepEqual(ids(true),[32,31]);assert.deepEqual(ids(false),[32]);
 rows[0].assigned=true;assert.deepEqual(ids(true),[31,32]);
});

test('Post-fight refresh uses the viewer, coalesces finishes, records no inferred result and drops late responses',async()=>{
 const {make,s,data}=personal();
 let calls=0,release;
 const r=make(async()=>{calls++;if(calls===2)await new Promise(done=>{release=done;});return data(fight(calls,30+calls,'Mugged'));});
 await r.tick();assert.equal(calls,0);
 r.finished({...s,actorId:12},31);await r.tick();assert.equal(calls,0);
 r.finished({...s},31);await r.tick();assert.equal(calls,0);
 assert.equal(r.policy(11,now).remaining(31),0);
 s.now+=1500;await Promise.all([r.tick(),r.tick()]);assert.equal(calls,1);
 assert.equal(r.policy(11,now).remaining(31),86400000-1000);
 assert.equal(r.policy(11,now+86400000).remaining(31),0);
 r.finished({...s},32);s.now+=2000;await r.tick();assert.equal(calls,1);
 s.now+=14000;const waiting=r.tick();assert.equal(calls,2);s.pageToken='changed';release();await waiting;
 assert.equal(r.policy(11,s.now).cooling(32),false);
 r.finished({...s},32);s.foreground=false;s.now+=16000;await r.tick();assert.equal(calls,2);
});
test('Bounded extra pages deduplicate candidates, ignore wrong accounts and preserve initial expiry',async()=>{
 for(const scenario of ['match','foreign','stale','duplicate','failure','switched']){
  const {s,mine}=member(11,'chain'),pages=[];
  Object.assign(s,{auth:'x'.repeat(64),pageToken:'p',revision:1,foreground:true,enabled:true,authorizationAt:now});
  Object.assign(s.preferences.modes.chain,{queueSize:20,minFF:2,allowHard:true});
  const q=createSavedOpponents({readContext:()=>({...s,authorizationAt:s.now}),request:async(_,method,auth,b)=>{
   const page=b.page??0;pages.push(page);
   if(page===1){
    if(scenario==='failure')throw Error('busy');
    if(scenario==='switched')s.pageToken='new';
   }
   const at=page&&scenario==='stale'?now-50000:now;
   const candidates=Array.from({length:25},(_,i)=>({id:100+25*(scenario==='duplicate'?0:page)+i,
    observedAt:at,level:21,lastActionAt:now-30*86400000}));
   return {actorId:page&&scenario==='foreign'?12:11,mode:'chain',at,candidates,
    pool:{page,total:200,recent:200,oldest:at,latest:at}};
  },rankPersonal:async(rows,start,live,notice,quick,pool,extend)=>{
   const expanded=await extend(live,()=>false);
   if(!live())return null;
   for(const r of expanded)mine.rows.set(r.id,{ff:r.id===150?2.25:1.5,at:now,updatedAt:now});
   return {...rankSavedOpponents(expanded,start,mine),live:()=>true};
  }});
  await q.best(11,'chain',()=>true,()=>{});
  const ids=()=>q.queue(11,'chain').map(t=>t.id);
  assert.deepEqual(ids(),scenario==='match'?[150]:[]);
  assert.deepEqual(pages,['match','duplicate'].includes(scenario)?[0,1,2]:[0,1]);
  if(scenario!=='switched')assert.equal(q.report(11,'chain').reviewed,scenario==='match'?75:25);
  s.now+=60000;assert.deepEqual(ids(),[]);
 }
});
test('Local allowance defers one post-fight read, with no loop or permission to navigate',async()=>{
 const {s,make}=personal();let calls=0;
 const service=make(async(kind,actor,live,automatic)=>{
  assert.equal(kind,'attacks');assert.equal(actor,11);assert.equal(automatic,true);assert.equal(live(),true);
  calls++;return {retryDelayMs:3000};
 });
 service.finished({...s},31);s.now+=1500;await service.tick();assert.equal(calls,1);
 s.now+=3000;await service.tick();assert.equal(calls,1);
 s.now+=250;await service.tick();assert.equal(calls,2);
 s.now+=20000;await service.tick();assert.equal(calls,2);
});
test('A pending result resumes once for a verified viewer after a page change and expires without an API read',async()=>{
 const {s,data}=personal();
 let attempts=0,stored;
 const io={pendingResult:async(action,scope,item)=>{
  if(action==='save')stored={at:item.at,target:item.target};
  if(action==='resume'){const v=stored;stored=null;return v;}
 }};
 const make=()=>createPersonalResults({io,current:()=>({...s}),readPersonalLog:async()=>{attempts++;return data(fight(7,32,'Mugged'));}});
 make().finished({...s},32);s.pageToken='next';s.now+=2000;
 const r=make();await r.tick();await r.tick();assert.equal(attempts,1);assert.equal(r.policy(11,s.now).cooling(32),true);
 await make().tick();assert.equal(attempts,1);
 r.finished({...s},33);s.now+=75000;await make().tick();assert.equal(attempts,1);
});
test('A fast next page can only resume its own verified completion once',async()=>{
 const fs=require('node:fs'),vm=require('node:vm');
 const source=fs.readFileSync(require.resolve('../development/attack-assistant/render-owner.cjs'),'utf8');
 const data=new Map(),ctx={PDA_KEY:'fixture',identity:{id:11},verified:{id:11},session:{token:'test'},faction:33,
  sessionStorage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)},
  window:{crypto:require('node:crypto').webcrypto},TextEncoder};
 vm.runInNewContext(source.slice(source.indexOf('async function fsAttackPendingResult'),source.indexOf('// The signed first page')),ctx);
 const s={actorId:11,warId:12,auth:'test',now},v={at:now-1000,target:32};
 const send=ctx.fsAttackPendingResult;
 await send('save',s,v);
 assert.equal(data.size,1);assert.equal([...data.values()][0].includes('fixture'),false);
 assert.equal(await send('resume',{...s,warId:13}),null);
 assert.equal(await send('resume',{...s,actorId:13}),null);
 assert.equal(await send('resume',{...s,now:now+75000}),null);
 assert.equal((await send('resume',s)).target,32);
 assert.equal(await send('resume',s),null);
 await send('save',s,v);
 const k=[...data.keys()][0];data.set(k,JSON.stringify({...JSON.parse(data.get(k)),target:34}));
 assert.equal(await send('resume',s),null);
});
test('Personal matchup counts reject duplicate, incoming, ambiguous and expired results',()=>{
 const {make,data}=personal(),r=make();
 r.accept(data(fight(1,31,'Lost'),fight(2,31,'Attacked'),fight(3,31,'Mugged'),fight(3,31,'Mugged'),
  fight(4,31,'Stalemate'),fight(5,31,'Lost'),fight(5,31,'Mugged'),{...fight(6,31,'Lost'),attacker_id:31,defender_id:11}));
 assert.deepEqual(r.policy(11,now).matchup(31),{wins:2,losses:1});
 assert.equal(r.policy(11,now+90*86400000).matchup(31),null);
 assert.equal(r.policy(12,now).matchup(31),null);
});
test('A local FF update invalidates an old Chain or Mug tap and the warning clears on recovery',async()=>{
 for(const mode of ['chain','mug']){
  const {s,mine}=member(11,mode);
  Object.assign(s,{auth:'test',pageToken:'p',revision:1,foreground:true,enabled:true,authorizationAt:now});
  s.preferences.modes[mode].queueSize=10;
  let opened=false;
  const candidates=[31,32].map(id=>({id,level:40,observedAt:now,lastActionAt:now-(mode==='chain'?28:1)*86400000}));
  const q=createSavedOpponents({readContext:()=>s,openPage:()=>{opened=true;return true;},
   request:async()=>({actorId:11,mode,at:now,pool:{page:0,total:2,recent:2,oldest:now,latest:now},candidates}),
   rankPersonal:async rows=>({...rankSavedOpponents(rows,s,mine),live:()=>true,latestFF:()=>mine.rows})});
  await q.best(11,mode,()=>true,()=>{});assert.equal(q.queue(11,mode)[0].id,31);
  mine.rows.get(31).ff=2.2;assert.equal(q.openQueued(11,mode,31),false);assert.equal(opened,false);
  assert.equal(q.report(11,mode).risk,'#31 · Outside FF range');assert.equal(q.queue(11,mode)[0].id,32);
  mine.rows.get(31).ff=1.2;q.queue(11,mode);assert.equal(q.report(11,mode).risk,undefined);
 }
});
test('Respect per attack needs three complete personal measurements and stays in memory',()=>{
 const {make,data,s,storage}=personal(),r=make();
 const rows=[1,2,3].map(i=>({...fight(i,31,'Attacked'),respect_gain:i}));
 r.accept(data(...rows));assert.equal(r.policy(11,s.now).respect(31),2);
 assert.doesNotMatch(JSON.stringify([...storage]),/respect/i);
 r.accept(data(...rows,fight(4,31,'Lost')));assert.equal(r.policy(11,s.now).respect(31),null);
});
test('A late official result after a matched fight gets one bounded retry and preserves previous outcomes',async()=>{
 const {make,s,data}=personal();let reads=0;
 Object.assign(s,{preview:true,warId:21});
 const r=make(async()=>({...data(...(++reads===1?[]:[fight(8,31,'Lost',0)])),at:s.now}));
 r.accept(data(fight(7,31,'Attacked',30000)));
 r.finished({...s,warId:null},31);s.now+=1100;await r.tick();
 assert.deepEqual(r.policy(11,s.now).matchup(31),{wins:1,losses:0});
 s.now+=14000;await r.tick();assert.equal(reads,1);
 s.now+=1000;await r.tick();assert.equal(reads,2);
 assert.deepEqual(r.policy(11,s.now).matchup(31),{wins:1,losses:1});
 s.now+=20000;await r.tick();assert.equal(reads,2);
});
test('FF fallback needs five recent outcomes across three comparable players and excludes the selected opponent',()=>{
 const {make,data,s}=personal(),r=make();
 const ids=[31,31,32,32,33,40,41];
 r.accept(data(...ids.map((target,i)=>fight(200+i,target,i===0?'Lost':'Attacked'))));
 const rows=new Map(ids.map(id=>[id,{ff:id===41?2.3:1.6,at:now,updatedAt:now}]));
 const estimate=()=>r.policy(11,s.now).similar(40,1.5,rows);
 assert.deepEqual(estimate(),{wins:4,losses:1,players:3,chance:71});
 rows.get(33).at=now-86400001;assert.equal(estimate(),null);
 rows.get(33).at=now;rows.get(33).updatedAt=now-29*86400000;assert.equal(estimate(),null);
 rows.get(33).updatedAt=now;rows.get(33).ff=1.76;assert.equal(estimate(),null);
 rows.get(33).ff=1.75;assert.equal(estimate().chance,71);
 assert.equal(r.policy(12,now).similar(40,1.5,rows),null);
});

test('Urgent Chain uses Fastest inside FF bands and restores the saved priority',async()=>{
 const {s,mine}=member(11,'chain');
 Object.assign(s,{auth:'x'.repeat(64),pageToken:'p',revision:1,foreground:true,enabled:true,authorizationAt:now});
 s.preferences.modes.chain.queueSize=5;
 mine.rows.get(31).total=500000;
 mine.rows.get(32).total=200000;
 Object.assign(mine.rows.get(33),{ff:1.25,total:50000});
 const store=new Map(),calls=[];
 const list=createSavedOpponents({readContext:()=>s,sortIO:{read:k=>store.get(k),write:(k,v)=>store.set(k,v)},
  request:async()=>{calls.push('queue');return {actorId:11,at:now,mode:'chain',pool:{page:0,total:3,recent:3,oldest:now,latest:now},
   candidates:[31,32,33].map(id=>({id,level:90,observedAt:now,lastActionAt:now-30*86400000}))};},
  rankPersonal:async rows=>({...rankSavedOpponents(rows,s,mine),latestFF:()=>mine.rows,live:()=>true})});
 await list.best(11,'chain',()=>true,()=>{});
 for(let i=0;i<4;i++)list.priority(11,'chain',true);
 assert.equal(store.get('fs-aa-order-11-chain'),'Fastest');
 const ids=urgent=>list.queue(11,'chain',[],null,null,urgent).map(r=>r.id);
 assert.deepEqual(ids(false),[32,31,33]);
 assert.equal(list.priority(11,'chain',true),'Easy wins');
 assert.deepEqual(ids(false),[31,32,33]);
 assert.deepEqual(ids(true),[32,31,33]);
 assert.equal(list.priority(11,'chain'),'Easy wins');
 assert.deepEqual(ids(false),[31,32,33]);
 s.preferences.outsideTargets.blacklist='32';assert.deepEqual(ids(false),[31,33]);
 mine.rows.get(31).updatedAt=now-29*86400000;assert.deepEqual(ids(false),[33]);
 assert.deepEqual(calls,['queue']);
});

test('three direct wins mark an easy matchup on the same device until a setback, expiry or FF increase',()=>{
 const {make,data,storage}=personal(),r=make(),day=86400000;
 const a=fight(301,31,'Attacked',3000),b=fight(302,31,'Mugged',2000),c=fight(303,31,'Hospitalized',1000);
 r.accept(data(a,b,b));
 assert.equal(r.policy(11,now).regular(31,1.2),false);
 r.accept(data(c,b,a));
 storage.delete('truefs-aa-results-v1-11');
 const restored=make();
 assert.equal(restored.policy(11,now).regular(31,1.5),true);
 assert.equal(restored.policy(11,now).regular(31,1.51),false);
 assert.equal(restored.policy(11,now).regular(31,null),false);
 assert.equal(restored.policy(12,now).regular(31,1.4),false);
 assert.equal(restored.policy(11,now+30*day).regular(31,1.4),false);
 restored.accept(data(fight(304,31,'Stalemate',10)),true);
 assert.equal(restored.policy(11,now).regular(31,1.2),false);
 assert.doesNotMatch(JSON.stringify(storage.get('falsefs-aa-results-v1-11-recent')),/fight|Mugged|303|Hospitalized/i);
});
