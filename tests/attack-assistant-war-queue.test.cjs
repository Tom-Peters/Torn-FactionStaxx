'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createWarQueue}=require('../development/attack-assistant/war-queue.cjs');
function fixture(claimed){
 const now=Date.now(),s={actorId:1,warId:21,opponentId:91,warAt:now,now,auth:'test',epoch:'1',revision:1,pageToken:'index',
  preferences:{modes:{war:{minFF:1,maxFF:3,allowRecentLoss:false,allowHard:false}}}};
 const rows=[2,3,4,5,6,7].map(id=>({id,name:'Test '+id,hits:id===2?3:0,online:id===2||id===4||id===6,
  wins:id===5?1:0,losses:id===6?1:0,until:id===7?now+9000:0}));
 const f={enabled:true,consent:true,cacheScope:'viewer',cooldownUntil:0,rows:new Map(rows.map((r,i)=>[r.id,{ff:[1.5,1.2,2.1,2.1,1.1,1.2][i],at:now,updatedAt:now-50}]))};
 const db=new Map(),calls=[],screen={ordinary:true},io={read:k=>db.get(k),write:(k,v)=>db.set(k,structuredClone(v)),ticket:()=>'a'.repeat(32)};
 const make=()=>createWarQueue({current:()=>s,io,readFF:()=>f,prepare:()=>true,verify:async()=>now,offer:async()=>{},refresh:()=>{},page:()=>screen,
  openPage:t=>{calls.push('page '+t);return true;},request:async(route,method,auth,b,live)=>{
   assert(live());calls.push(b.action);
   if(b.action==='war-pick')return new Promise(()=>{});
   return {at:s.now,observed:s.now,actorId:1,version:1,warId:21,opponentId:91,rows,claimed,order:'hold'};
  }});
 const q=make();return {q,make,s,f,screen,calls,rows,io,read:()=>q.view(1)};
}
test('War defaults online, accepts prior wins over 2 and excludes losses and unknown FF',async()=>{
 const {q,read,f,s}=fixture();await q.tick();
 assert.equal(read().config.strategy,'Balanced');assert.equal(read().warning,'HOLD');
 assert.deepEqual(read().ready.map(t=>t.id).sort(),[2,3,5]);
 assert.equal(read().target.id,2);assert.equal(read().target.finish,'Hospitalise');
 q.update('activity');assert.equal(read().target.online,false);
 q.update('strategy');assert.equal(read().target.id,3);assert.equal(read().target.finish,'Mug');
 s.maxFF=2;assert.deepEqual(read().ready.map(t=>t.id),[3,2]);
 f.rows.delete(3);assert.equal(read().target.id,2);f.cacheScope='changed';assert.equal(read().target,undefined);
});
test('early link never replaces ready target, clock expiry never implies release',async()=>{
 const {q,read,s}=fixture();await q.tick();
 assert.equal(read().early.id,7);assert.equal(read().target.id,2);
 q.update('lead');assert.equal(read().early,null);s.now+=5000;assert.equal(read().early.id,7);
 s.now+=4000;assert.equal(read().early,null);assert.equal(q.open(1,7,[],21,true),false);
});
test('manual War selection survives a new page and cannot become the next war default',async()=>{
 const {q,make,s}=fixture();assert.equal(q.mode(),'war');
 for(const m of ['chain','mug']){q.update('mode',m);assert.equal(make().mode(),m);}
 s.warId=22;assert.equal(q.mode(),'war');s.warId=null;assert.equal(q.mode(),null);
});
test('exact manual page first, no promise wait, no duplicate, release once on completion',async()=>{
 const {q,calls,screen,read}=fixture();await q.tick();
 assert.equal(q.open(1,3,[],21),false);assert.equal(q.open(1,2,[],20),false);
 assert.equal(q.open(1,2,[],21),true);assert.deepEqual(calls,['war-board','page 2','war-pick']);
 assert.equal(q.open(1,2,[],21),false);
 Object.assign(screen,{ordinary:false,target:2,state:'active'});assert.equal(read().safe,false);
 screen.state='finished';await q.tick();await q.tick();
 assert.equal(calls.filter(c=>c==='war-finish').length,1);assert.notEqual(read().target.id,2);
});
test('foreign actor, revocation, stale board and stale phase cannot authorise navigation',async()=>{
 const {q,s,f}=fixture();await q.tick();
 assert.equal(q.view(9),null);f.consent=false;assert.equal(q.open(1,2,[],21),false);
 f.consent=true;s.now+=61000;assert.equal(q.open(1,2,[],21),false);
 s.now+=600000;assert.equal(q.view(1),null);
});
test('hide only current pick across reload until restore or new war',async()=>{
 const {q,make,s,read}=fixture();await q.tick();
 assert.equal(q.update('hide',{target:3,war:21}),false);
 assert.equal(q.update('hide',{target:2,war:20}),false);
 assert.equal(q.update('hide',{target:2,war:21}),true);
 assert.equal(read().hidden,1);assert.notEqual(read().target.id,2);
 const reload=make();await reload.tick();assert.equal(reload.view(1).hidden,1);
 assert.notEqual(reload.view(1).target.id,2);
 s.warId=22;assert.equal(make().view(1).hidden,0);
 s.warId=21;assert.equal(q.update('restore',{war:21}),true);assert.equal(read().target.id,2);
});
test('repeat hitters take priority within the selected activity and assignment group',()=>{
 const {rankWar}=require('../development/attack-assistant/war-queue.cjs');
 const {s,f}=fixture();
 const targets=[2,3].map(id=>({id,online:true,hits:id===2?2:0,wins:0,losses:0,assigned:false,allocated:false}));
 const first=()=>rankWar(targets,f.rows,s,{strategy:'Easy',activity:'Online first'},new Set()).ready[0].id;
 assert.equal(first(),2);targets[0].online=false;assert.equal(first(),3);
 targets[0].assigned=true;assert.equal(first(),2);
});
test('possible retaliation stays separate, filters FF and losses and expires on tap',async()=>{
 const {s,rows,q,read,calls}=fixture();
 s.preferences.modes.retaliation={minFF:1,maxFF:1.4};
 for(const row of rows)row.retaliationUntil=s.now+5000;
 await q.tick();assert.equal(read().retal.id,3);assert.equal(read().target.id,2);
 assert.equal(q.view(1,[{actorId:1,mode:'retaliation',targetId:3,until:s.now+6000}]).retal,null);
 s.now+=5000;assert.equal(read().retal,null);
 assert.equal(q.open(1,3,[],21,false,true),false);assert.deepEqual(calls,['war-board']);
});
test('a manual retal tap opens its exact page before reservation even at zero energy',async()=>{
 const {s,rows,q,calls,screen,read}=fixture();s.preferences.modes.retaliation={minFF:1,maxFF:2};
 rows[1].retaliationUntil=s.now+30000;
 await q.tick();assert.equal(q.open(1,2,[],21,false,true),false);
 assert.equal(q.open(1,3,[],21,false,true),true);
 assert.deepEqual(calls,['war-board','page 3','war-pick']);
 Object.assign(screen,{state:'active',target:3,ordinary:false});
 assert.equal(read().current,'Hospitalise');assert.equal(read().retal,null);
});
test('foreground retal only buzzes for a newly eligible window after opt-in, once across refresh and reload',async()=>{
 const {q,make,s,io,rows,screen}=fixture(),pulses=[];
 s.foreground=true;s.preferences.enabled=s.preferences.showTopBar=true;
 s.preferences.modes.retaliation={minFF:1,maxFF:2};
 io.vibrate=p=>pulses.push(p);
 const tick=async(queue=q)=>{s.now+=15000;s.authorizationAt=s.now;await queue.tick();};
 const hit=()=>{rows[1].retaliationUntil=s.now+290000;};
 hit();await tick();
 hit();await tick();assert.deepEqual(pulses,[]);
 s.preferences.vibrateRetaliation=true;await tick();assert.deepEqual(pulses,[]);
 hit();await tick();assert.deepEqual(pulses,[[120,70,120]]);
 await tick();const retry=make();await tick(retry);await tick(retry);assert.equal(pulses.length,1);
 hit();Object.assign(screen,{ordinary:false,state:'active'});await tick(retry);
 assert.equal(pulses.length,1);screen.ordinary=true;screen.state='finished';
 s.foreground=false;hit();await tick(retry);assert.equal(pulses.length,1);
 s.foreground=true;io.write=()=>{throw Error('blocked');};hit();await tick(retry);assert.equal(pulses.length,1);
});
test('Balanced uses the personal pick after eligibility and hard priorities, retaining score fallback',()=>{
 const {rankWar}=require('../development/attack-assistant/war-queue.cjs');
 const {s,f}=fixture();
 const rows=[2,3,6].map(id=>({id,assigned:false,allocated:false,online:true,hits:0,wins:0,losses:0,firstChoice:id===3}));
 const first=(strategy='Balanced')=>rankWar(rows,f.rows,s,{strategy,activity:'Online first'},new Set()).ready[0].id;
 assert.equal(first(),3);assert.equal(first('Easy'),6);assert.equal(first('Respect'),2);
 rows[0].assigned=true;assert.equal(first(),2);rows[0].assigned=false;
 rows[1].online=false;assert.equal(first(),2);rows[1].online=true;
 rows[2].hits=2;assert.equal(first(),6);rows[2].hits=0;
 f.rows.delete(3);assert.equal(first(),2);
});
test('only a confirmed live reservation on an idle page offers a manual switch',async()=>{
 const claimed=[],{q,s,f,screen,read,calls}=fixture(claimed);
 Object.assign(screen,{ordinary:false,target:9,state:'idle'});
 await q.tick();assert.equal(read().contested,undefined);
 const item={id:9,until:s.now+18000};claimed.push(item);
 assert.equal(read().contested,9);assert.equal(read().target.id,2);
 assert.deepEqual(calls,['war-board']);
 item.id=8;assert.equal(read().contested,undefined);item.id=9;
 for(const state of ['unknown','active','finished']){
  screen.state=state;assert.equal(read().contested,undefined);
 }
 screen.state='idle';item.until=s.now+40000;assert.equal(read().contested,undefined);
 item.until=s.now+1000;s.now+=1000;assert.equal(read().contested,undefined);
 item.until=s.now+1000;f.rows.delete(2);
 assert.equal(q.open(1,2,[],21),false);assert.equal(read().target.id,5);
 assert.equal(q.open(1,5,[],21),true);assert.deepEqual(calls,['war-board','page 5','war-pick']);
});
test('no automatic switch or early alternative with no ready opponent',async()=>{
 const claimed=[],{q,s,f,screen,read,calls}=fixture(claimed);
 Object.assign(screen,{ordinary:false,target:9,state:'idle'});
 claimed.push({id:9,until:s.now+15000});
 for(const id of [2,3,5])f.rows.delete(id);
 await q.tick();assert.equal(read().contested,9);assert.equal(read().target,null);
 assert.equal(q.open(1,7,[],21),false);assert.deepEqual(calls,['war-board']);
});
test('automatic offline overflow respects preferences, assignments, repeat hitters, FF and skips',async()=>{
 const {q,s,rows,make,read,f}=fixture();
 const online=rows[0],backup=rows[1];
 online.hits=0;online.firstChoice=true;backup.firstChoice=backup.overflow=true;
 await q.tick();
 assert.equal(read().target.id,3);assert.equal(read().target.fallback,true);
 q.update('overflow');assert.equal(read().target.id,2);
 assert.equal(make().view(1).config.overflow,'Off');
 q.update('overflow');online.hits=2;assert.equal(read().target.id,2);
 online.hits=0;online.assigned=true;assert.equal(read().target.id,2);
 online.assigned=false;online.allocated=true;assert.equal(read().target.id,2);
 online.allocated=false;
 assert.equal(q.view(1,[{actorId:1,mode:'war',targetId:3,until:s.now+10000}]).target.id,2);
 q.update('strategy');assert.equal(read().target.id,2);
 q.update('strategy');q.update('strategy');assert.equal(read().target.id,3);
 f.rows.delete(3);assert.equal(read().target.id,2);
});
test('hospital list is time bounded, filtered and never infers release from the countdown',async()=>{
 const {q,rows,s,read}=fixture();
 rows[1].until=s.now+30000;rows[3].until=s.now+31000;
 await q.tick();assert.deepEqual(read().releases.map(t=>t.seconds),[9,30]);
 s.now+=1000;assert.deepEqual(read().releases.map(t=>t.seconds),[8,29,30]);
 s.now+=8000;assert.deepEqual(read().releases.map(t=>t.id),[3,5]);
 assert.ok(!read().ready.some(t=>t.id===7));
});
test('reservation timers expire independently, rejecting duplicate, conflicting or overlong entries',async()=>{
 const claimed=[],{q,read,s,screen}=fixture(claimed);
 for(const [id,seconds] of [[9,26],[9,16],[2,25],[10,8],[11,31]])claimed.push({id,until:s.now+seconds*1000});
 Object.assign(screen,{ordinary:false,state:'idle',target:9});
 await q.tick();assert.deepEqual(read().reservations,[{id:10,seconds:8},{id:9,seconds:26}]);
 s.now+=8100;assert.equal(read().claimSeconds,18);assert.equal(read().reservations.length,1);
 s.now+=18000;assert.equal(read().contested,undefined);assert.deepEqual(read().reservations,[]);
});
test('hospital alert requires a fresh eligible discharge after opt-in, never an expired timer or a refresh',async()=>{
 const {q,s,rows,io,screen,make}=fixture(),pulses=[];
 io.vibrate=p=>pulses.push(p);s.foreground=true;
 const tick=async()=>{s.authorizationAt=s.now;await q.tick();s.now+=15000;};
 assert.equal(q.view(1).config.hospital,'Off');q.update('hospital');await tick();
 assert.equal(make().view(1).config.hospital,'On');
 assert.deepEqual(pulses,[]);rows[5].until=0;await tick();await tick();
 assert.deepEqual(pulses,[[85]]);
 rows[5].until=s.now+8000;await tick();await tick();assert.equal(pulses.length,1);
 rows[5].until=s.now+8000;await tick();rows[5].until=0;rows[5].losses=1;await tick();
 assert.equal(pulses.length,1);
 rows[5].losses=0;rows[5].until=s.now+8000;await tick();
 Object.assign(screen,{ordinary:false,state:'active',target:2});rows[5].until=0;await tick();
 assert.equal(pulses.length,1);assert.ok(q.view(1).prepared);assert.equal(q.open(1,q.view(1).prepared.id,[],21),false);
 screen.state='finished';await tick();assert.equal(pulses.length,1);
});
test('no hospital vibration on lost focus or storage failure',async()=>{
 for(const scenario of ['storage','focus','disabled']){
  const {q,s,io,rows}=fixture();s.foreground=true;s.authorizationAt=s.now;
  let pulses=0;io.vibrate=()=>pulses++;
  if(scenario!=='disabled')q.update('hospital');
  await q.tick();rows[5].until=0;s.now+=15000;
  if(scenario==='storage')io.write=()=>{throw Error('denied');};
  if(scenario==='focus')s.foreground=false;
  await q.tick();assert.equal(pulses,0);
 }
});

test('Only a crowded, filtered offline slot moves the online reserve ahead of a shared first choice',async()=>{
 const {q,rows,read,s}=fixture();
 const [primary,spare,online]=rows;
 primary.hits=0;primary.firstChoice=true;
 online.reserveChoice=true;online.firstChoice=false;s.maxFF=2.5;s.preferences.modes.war.allowHard=true;
 spare.firstChoice=spare.overflow=true;
 await q.tick();
 const skips=[{actorId:1,mode:'war',targetId:3,until:s.now+10000}];
 assert.equal(read().target.id,3);
 const pick=()=>q.view(1,skips).target.id;
 assert.equal(pick(),4);
 assert.equal(primary.firstChoice,true);
 primary.assigned=true;assert.equal(pick(),2);primary.assigned=false;
 primary.hits=2;assert.equal(pick(),2);primary.hits=0;
 spare.overflow=false;assert.equal(pick(),2);spare.overflow=true;
 q.update('overflow');assert.equal(pick(),2);
});

test('Personal forecasts use decided fights, cover zero respect and avoid double-counting losses or overlapping sources',()=>{
 const {estimateWar}=require('../development/attack-assistant/war-queue.cjs');
 const t={id:9,wins:2,losses:1,respect:1.75},full={attempts:4,measured:4};
 const tips={matchup:()=>({wins:15,losses:0})};
 assert.deepEqual(estimateWar(t,full,tips),{chance:60,wins:2,losses:1,past:false,respect:1.75});
 assert.equal(estimateWar({...t,respect:0},full).respect,0);
 assert.equal(estimateWar({...t,losses:0},full).chance,null);
 assert.equal(estimateWar({...t,losses:0},full,tips).past,true);
 assert.equal(estimateWar({...t,losses:0},full,tips).respect,null);
 for(const summary of [null,{attempts:3,measured:2},{attempts:1,measured:1}])assert.equal(estimateWar(t,summary).respect,null);
 for(const respect of [-2,null,Infinity,NaN,'1.23'])assert.equal(estimateWar({...t,respect},full).respect,null);
});
test('Spread is a per-member preference and respects orders, personal filters, assignments, and designated threats',async()=>{
 const {q,rows,read,make,f}=fixture();
 const [threat,spare,primary,,reserve]=rows;
 threat.firstChoice=false;primary.firstChoice=true;reserve.reserveChoice=true;reserve.firstChoice=false;
 f.rows.get(4).ff=1.6;reserve.losses=0;spare.overflow=true;spare.firstChoice=true;
 await q.tick();
 assert.equal(read().target.id,3);
 assert.equal(read().ready.some(t=>t.id===2),true);
 q.update('spread');assert.equal(read().target.id,2);assert.equal(make().view(1).config.spread,'Off');
 q.update('spread');primary.assigned=true;assert.equal(read().target.id,4);
 primary.assigned=false;reserve.hits=2;assert.equal(read().target.id,6);
 reserve.hits=0;spare.overflow=false;
 const {rankWar}=require('../development/attack-assistant/war-queue.cjs');
 const {s}=fixture();
 const pick=order=>rankWar(rows,f.rows,{...s,order},read().config,new Set()).ready[0].id;
 assert.equal(pick('suppression'),2);assert.equal(pick('attack'),4);
 f.rows.delete(4);assert.equal(pick('attack'),6);
});
test('Changed suggestions report a reason briefly and cannot open from an old tap',async()=>{
 const {q,read,s,f,calls,rows}=fixture();
 await q.tick();assert.equal(read().target.id,2);
 f.rows.get(2).ff=2.2;
 assert.equal(read().risk,'#2 · Outside FF range');
 assert.equal(q.open(1,2,[],21),false);
 s.now+=8000;assert.equal(read().risk,undefined);
 f.rows.get(2).ff=1.5;assert.equal(read().target.id,2);
 rows[0].until=s.now+16000;
 assert.equal(read().risk,'#2 · In hospital');
 rows[0].until=0;assert.equal(read().risk,undefined);
 assert.equal(q.update('hide',{target:2,war:21}),true);assert.equal(read().risk,undefined);
 assert.deepEqual(calls,['war-board']);
});
test('Idle destination explains hospital, stale data and missed availability separately from reservations',async()=>{
 const claimed=[],{q,screen,s,read,rows,calls}=fixture(claimed);
 await q.tick();assert.equal(q.open(1,2,[],21),true);
 Object.assign(screen,{ordinary:false,state:'idle',target:2});
 assert.equal(read().risk,undefined);
 rows[0].until=s.now+30000;assert.equal(read().risk,'#2 · In hospital');
 rows.shift();assert.equal(read().risk,'#2 · No longer listed');
 claimed.push({id:2,until:s.now+12000});assert.equal(read().contested,2);assert.equal(read().risk,undefined);
 s.now+=61000;assert.match(read().risk,/unavailable/);
 for(const state of ['unknown','active','finished']){screen.state=state;assert.equal(read().risk,undefined);}
 assert.deepEqual(calls,['war-board','page 2','war-pick']);
});
test('cycling locally does not open a page, create leases, send alerts or change live settings',async()=>{
 const {s,io,q,read,rows,calls,screen}=fixture();
 Object.assign(s,{preview:true,kickoff:s.now+600000});
 let reads=0;
 io.preview=async(a,live)=>{
  assert(live());reads++;
  return {version:1,actorId:1,warId:21,opponentId:91,at:s.now,observed:s.now,rows,total:rows.length};
 };
 await q.tick();await q.tick();
 assert.equal(reads,1);
 const v=read();
 assert.equal(v.preview,true);assert.equal(v.safe,false);assert.equal(v.target.id,2);
 assert.equal(v.early,undefined);assert.equal(v.retal,undefined);
 for(const args of [[],[true],[false,true]])assert.equal(q.open(1,2,[],21,...args),false);
 assert.equal(q.update('cycle',{target:3,war:21}),false);
 assert.equal(q.update('cycle',{target:2,war:21}),true);
 assert.equal(read().target.id,v.ready[1].id);
 assert(q.update('strategy'));assert.equal(read().config.strategy,'Easy');
 assert.equal(q.update('hide',{target:read().target.id,war:21}),false);
 screen.state='finished';await q.tick();assert.deepEqual(calls,[]);
 s.kickoff=s.now;assert.equal(read(),null);
 delete s.preview;delete s.kickoff;
 assert.equal(read().target,undefined);assert.equal(read().config.strategy,'Balanced');
 assert.equal(q.open(1,2,[],21),false);
 await q.tick();assert.deepEqual(calls,['war-board']);assert.equal(read().target.id,2);
});
test('late preview cannot cross a change of opponent or become live evidence',async()=>{
 for(const change of [{opponentId:92},{preview:false},{warAt:Date.now()-400000},{kickoff:1}]){
  const {s,io,q,read,rows,calls}=fixture();
  Object.assign(s,{preview:true,kickoff:s.now+600000});
  let finish;
  io.preview=()=>new Promise(resolve=>{finish=resolve;});
  const pending=q.tick();
  Object.assign(s,change);
  finish({version:1,actorId:1,warId:21,opponentId:91,at:s.now,observed:s.now,rows});
  await pending;
  assert(!read()?.target);assert(!q.open(1,2,[],21));assert.deepEqual(calls,[]);
 }
});

test('War retries separate FF ownership at the budget deadline across a board refresh',async()=>{
 const {s,f,io,rows}=fixture();
 let tries=0,boards=0,offers=0;
 const q=createWarQueue({current:()=>s,io,page:()=>({ordinary:true}),readFF:()=>f,prepare:()=>true,
  verify:async(live,notice,warViewer)=>{
   assert(live());assert.equal(warViewer,true);
   if(++tries===1){notice('API budget',s.now+17000);return false;}
   return s.now;
  },request:async()=>{boards++;return {version:1,actorId:1,warId:21,opponentId:91,at:s.now,observed:s.now,rows};},
  refresh:()=>{},offer:async()=>{offers++;}});
 await q.tick();assert.equal(q.view(1).reason,'Retry in 17s');
 s.now+=15000;await q.tick();assert.equal(boards,2);assert.equal(q.view(1).reason,'Retry in 2s');
 s.now+=1999;await q.tick();assert.equal(tries,1);assert.equal(offers,0);assert(!q.view(1).target);
 s.now++;await q.tick();assert.equal(tries,2);assert.equal(offers,1);assert.equal(q.view(1).target.id,2);
});

test('preview roster cooldown stays distinct from local budget and resets on opponent change',async()=>{
 const {s,io,q,read,rows,calls}=fixture();
 Object.assign(s,{preview:true,kickoff:s.now+180000});
 let reads=0;
 io.preview=async()=>{
  if(++reads===1)throw Object.assign(Error('Torn limit'),{cooldownActive:true,retryDelayMs:90000});
  return {version:1,actorId:1,warId:21,opponentId:s.opponentId,at:s.now,observed:s.now,rows};
 };
 await q.tick();assert.equal(read().reason,'Torn limit 90s');
 s.now+=31000;await q.tick();assert.equal(read().reason,'Torn limit 59s');assert.equal(reads,1);
 s.opponentId=92;assert.equal(read().reason,'Checking roster');
 assert(!read().target);assert.deepEqual(calls,[]);
});
for(const preview of [false,true])test('Last verified rows during a roster wait stay inert and expire · '+(preview?'preparation':'live'),async()=>{
 const {s,f,io,rows,screen}=fixture();
 if(preview)Object.assign(s,{preview:true,kickoff:s.now+3600000});
 let limited=false;
 const board=async()=>{
  if(limited)throw Object.assign(Error('retry'),{status:429,retryDelayMs:300000});
  return {at:s.now,observed:s.now,actorId:1,version:1,warId:21,opponentId:91,rows};
 };
 const q=createWarQueue({current:()=>s,io:{...io,preview:board},readFF:()=>f,prepare:()=>true,verify:async()=>s.now,
  offer:async()=>{},refresh:()=>{},page:()=>screen,openPage:()=>assert.fail('unexpected navigation'),request:board});
 await q.tick();const first=q.view(1).ready[0];assert.ok(first);
 limited=true;s.now+=60000;await q.tick();
 const v=q.view(1);
 assert.equal(v.age,60);assert.equal(v.previous[0].id,first.id);assert.equal(v.previous[0].ff,first.ff);
 assert.equal(v.safe,false);assert.deepEqual(v.ready,[]);assert.equal(v.target,undefined);
 assert.equal(v.early,undefined);assert.equal(v.retal,undefined);assert.equal(q.open(1,first.id,[],21),false);
 assert.equal(q.visitMatched(1,first.id,[],21,91,s.kickoff,0),false);
 s.now+=120001;assert.equal(q.view(1).previous,undefined);
});
test('Viewer waits retain display only for the same account, FF owner, match and permission scope',async()=>{
 for(const change of ['consent','cacheScope','combatEpoch','actorId','opponentId','pageToken','auth','consentEpoch','revision']){
  const {s,f,io,rows,screen}=fixture();io.memory={};
  let limited=false;
  const create=()=>createWarQueue({current:()=>s,io,readFF:()=>f,prepare:()=>true,verify:async(live,notice)=>{
   if(!limited)return s.now;
   notice('API budget',s.now+5000);return null;
  },offer:async()=>{},refresh:()=>{},page:()=>screen,request:async()=>({
   at:s.now,observed:s.now,actorId:s.actorId,version:1,warId:21,opponentId:s.opponentId,rows
  })});
  let q=create();await q.tick();const first=q.view(1).target;
  limited=true;s.now+=10000;s.epoch='renewed';q=create();await q.tick();
  const v=q.view(1);assert.equal(v.previous[0].id,first.id);assert.match(v.reason,/Retry in 5s/);
  if(change in f||change==='combatEpoch')f[change]=change==='consent'?false:'different';
  else s[change]=99;
  assert.equal(q.view(s.actorId)?.previous,undefined,change);
 }
});

async function matchedQueue(){
 const ctx=fixture(),{s,q,io,rows}=ctx;
 Object.assign(s,{preview:true,kickoff:s.now+3600000});
 io.preview=async()=>({version:1,actorId:1,warId:21,opponentId:91,at:s.now,observed:s.now,rows,total:rows.length});
 await q.tick();
 const kickoff=s.kickoff;
 return {...ctx,visit:(target,slot=0)=>q.visitMatched(1,target,[],21,91,kickoff,slot)};
}
test('Manual matched opening works with one eligible player and zero energy without a claim or a saved trail',async()=>{
 const {s,q,rows,calls,read,visit,io}=await matchedQueue();
 s.energy=0;rows.splice(1);
 assert.equal(read().ready.length,1);assert.equal(read().canVisit,true);
 assert.equal(visit(2),true);assert.equal(visit(2),false);
 assert.equal(io.read('fs-aa-war-trail-1'),undefined);
 await q.tick();assert.deepEqual(calls,['page 2']);
});
test('Matched links open only the displayed slot and never substitute a different target',async()=>{
 const {q,read,calls,visit,s}=await matchedQueue();
 const [first,second]=read().ready;
 assert.equal(visit(second.id),false);assert.equal(visit(first.id,3),false);
 assert.equal(visit(7,1),false);
 assert.equal(q.visitMatched(1,first.id,[],21,92,s.kickoff,0),false);
 assert.equal(q.visitMatched(2,first.id,[],21,91,s.kickoff,0),false);
 assert.equal(q.visitMatched(1,first.id,[],99,91,s.kickoff,0),false);
 assert.equal(visit(second.id,1),true);s.now+=1600;
 assert.equal(q.update('cycle',{target:first.id,war:21}),true);
 assert.equal(visit(first.id),false);assert.equal(visit(second.id),true);
 assert.deepEqual(calls,['page '+second.id,'page '+second.id]);
});
test('Matched links recheck freshness, FF access, fight safety and fixture before navigation',async()=>{
 for(const change of [
  ({s})=>s.now+=91000,({s})=>s.kickoff=s.now,({s})=>s.kickoff++,({s})=>s.opponentId++,
  ({s})=>s.preview=false,({s})=>s.auth='changed',({s})=>s.pageToken='changed',
  ({f})=>f.consent=false,({f})=>f.cacheScope='changed',({f})=>f.rows.delete(2),
  ({screen})=>Object.assign(screen,{ordinary:false,state:'active'}),
  ({screen})=>Object.assign(screen,{ordinary:false,state:'unknown'}),
  ({rows,s})=>rows[0].until=s.now+60000
 ]){
  const ctx=await matchedQueue();assert.equal(ctx.read().target.id,2);
  change(ctx);assert.equal(ctx.visit(2),false,String(change));assert.deepEqual(ctx.calls,[]);
 }
});

test('A prepared War opponent survives a reorder across finish but is never automatic',async()=>{
 const {q,screen,read,rows,calls}=fixture();await q.tick();
 Object.assign(screen,{target:7,ordinary:false,state:'active'});
 assert.equal(read().prepared.id,2);
 rows[0].online=false;rows[1].online=true;
 assert.equal(read().prepared.id,2);assert(!q.open(1,2,[],21));
 assert.deepEqual(calls,['war-board']);
 screen.state='finished';assert.equal(read().target.id,2);
 assert.deepEqual(calls,['war-board']);
 rows.shift();assert.equal(read().target.id,3);assert(!q.open(1,2,[],21));
 assert.deepEqual(calls,['war-board']);
});
test('Skip and hospital status cause a new backup during combat and no early reservation',async()=>{
 const {q,s,screen,read,rows,calls}=fixture();await q.tick();
 Object.assign(screen,{target:7,ordinary:false,state:'active'});
 const first=read().prepared.id;
 const skips=[{mode:'war',actorId:1,targetId:first,until:s.now+900000}];
 const second=q.view(1,skips).prepared.id;
 assert.notEqual(second,first);
 rows.find(r=>r.id===second).until=s.now+5000;
 const third=q.view(1,skips).prepared.id;
 assert(![first,second,7].includes(third));
 screen.state='finished';assert.equal(q.view(1,skips).target.id,third);
 assert.deepEqual(calls,['war-board']);
});
test('Matched queue beyond the first three includes estimates and rechecks the exact displayed position',async()=>{
 const {rows,f,q,s,read,visit,calls}=await matchedQueue();
 for(let id=8;id<=30;id++){
  rows.push({id,online:false,name:'Member '+id,hits:0,wins:4,losses:0,until:0});
  f.rows.set(id,{ff:1.1,at:s.now,updatedAt:s.now});
 }
 const all=read().ready,slot=all.findIndex((t,i)=>i>3&&t.id>=8);
 const row=all[slot];assert.equal(row.estimate.chance,83);
 assert.equal(visit(row.id,slot-1),false);assert.equal(visit(row.id,250),false);
 assert.equal(visit(row.id,slot),true);assert.deepEqual(calls,['page '+row.id]);
 Object.assign(s,{now:s.now+2000});
 assert(!q.visitMatched(1,row.id,[{mode:'war',actorId:1,targetId:row.id,until:s.now+5000}],21,91,s.kickoff,slot));
});
test('Balanced prioritises measured chances with a switch to restore activity order',async()=>{
 const {q,read,rows}=await matchedQueue();
 rows[1].wins=4;
 assert.equal(read().target.id,3);
 assert.equal(read().target.estimate.chance,83);
 q.update('wins');assert.equal(read().target.id,2);
 q.update('wins');assert.equal(read().target.id,3);
 rows[1].wins=2;assert.equal(read().target.id,2);
});
test('Matched release vibration waits for a fresh eligible roster change',async()=>{
 const {q,rows,s,io}=await matchedQueue(),events=[];
 io.vibrate=v=>events.push(v);
 s.foreground=true;q.update('hospital');
 const tick=async()=>{s.now+=60000;s.authorizationAt=s.now;await q.tick();};
 rows[5].until=s.now+90000;
 await tick();assert.deepEqual(events,[]);
 rows[5].until=0;
 await tick();await tick();assert.deepEqual(events,[[85]]);
});
test('War energy priority uses measured respect per attempt without multiplying by win chance twice',async()=>{
 const {rows,read,q,s,f}=await matchedQueue();
 s.tips=null;
 const {rankWar}=require('../development/attack-assistant/war-queue.cjs');
 Object.assign(rows[0],{wins:9,respect:1.25});
 Object.assign(rows[1],{wins:3,respect:1.5});
 f.rows.get(3).total=1800000;
 const rank=()=>rankWar(rows,f.rows,{...s,summary:{attempts:12,measured:12}},read().config,new Set()).ready;
 assert.equal(rank()[0].id,3);
 assert.equal(rank()[0].perEnergy,0.06);
 assert.equal(rank()[0].total,1800000);
 rows[0].assigned=true;assert.equal(rank()[0].id,2);rows[0].assigned=false;
 assert(q.update('efficiency'));assert.equal(rank()[0].id,2);
});
test('Direct sample beats similar FF and missing estimates never become measured respect',()=>{
 const {rows,f,s}=fixture(),{rankWar}=require('../development/attack-assistant/war-queue.cjs');
 const tips={previous:()=>false,lost:()=>false,similar:()=>({chance:57,wins:3,losses:2,players:3})};
 const pick=()=>rankWar(rows,f.rows,{...s,tips},{strategy:'Balanced'},new Set()).ready.find(t=>t.id===2);
 assert.equal(pick().beaten,false);assert.equal(pick().estimate.viaFF,true);assert.equal(pick().estimate.chance,57);
 assert.equal(pick().perEnergy,null);
 rows[0].wins=3;assert.equal(pick().beaten,true);assert.equal(pick().estimate.chance,80);assert(!pick().estimate.viaFF);
});
