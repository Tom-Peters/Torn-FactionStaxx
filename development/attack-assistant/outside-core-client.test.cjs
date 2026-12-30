'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createCoreOutsideClient,projectCoreOutsideResponse}=require('./outside-core-client.cjs');
const {projectOutsideFeeds,discoverTargets}=require('./discovery.cjs');
const now=1700000000000,day=86400000,target=42;
const scope=()=>({actorId:12,epoch:'1',pageToken:'p',auth:'a'.repeat(64),revision:1,mode:'chain',warId:null,now,authorizationAt:now,foreground:true,enabled:true,location:'Torn',travelling:false});
const response=(mode='chain')=>({actorId:12,at:now,profiles:[{id:target,observedAt:now,level:25,lastActionAt:now-(mode==='chain'?28:2)*day,lastActionStatus:mode==='chain'?'Offline':'Online',modes:[mode]}],policy:[{id:target,relationship:'opponent',relationshipAt:now,excluded:false,difficulty:'standard',reservation:{blocked:false,at:now},policyAt:now,modes:[mode]}]});
const limits={discoveryMs:15000,statusMs:15000,relationshipMs:15000,reservationMs:15000,authorizationMs:60000,locationMs:15000,ffMs:86400000,ffSourceMs:2419200000,maxDemand:20};
test('valid Core evidence joins existing outside discovery and personal FF; unknown FF only demands verification',()=>{
 const s=scope(),v=projectCoreOutsideResponse(response(),s,[target]);assert.ok(v);
 const feeds=projectOutsideFeeds({scope:s,now,limits,...v});assert.equal(feeds.chain.rows.length,1);
 const input={now,actor:{id:12,authorized:true,authorizationAt:now,locationAt:now,location:'Torn',travelling:false},preferences:{enabled:true},limits,feeds,ffCache:{verified:true,actorId:12,keyOwnerId:12,rows:new Map()}};
 assert.deepEqual(discoverTargets(input).ffDemand,[target]);
 input.ffCache.rows.set(target,{ff:1,at:now});assert.equal(discoverTargets(input).targets.chain[0].ff.value,1);
});
test('reject cross-account, unsolicited, stale, invalid and duplicate evidence; no inferred policy',()=>{
 const s=scope();
 for(const mutate of [x=>x.actorId=13,x=>x.profiles[0].id=99,x=>x.profiles[0].observedAt=now-16000,x=>x.policy[0].reservation.owner=13,x=>x.profiles.push(x.profiles[0]),x=>x.policy[0].modes=['mug'],x=>x.policy[0].policyAt=now-day-1]){const r=response();mutate(r);assert.equal(projectCoreOutsideResponse(r,s,[target]),null);}
 const r=response();r.policy=[];const v=projectCoreOutsideResponse(r,s,[target]);assert.equal(projectOutsideFeeds({scope:s,now,limits,...v}).chain.rows.length,0);
});
test('explicit read, refresh and claim, unchanged timestamps and expiry-only lease',async()=>{
 const s=scope(),calls=[];
 const c=createCoreOutsideClient({readContext:()=>s,request:async(route,method,auth,body,live)=>{assert.equal(route,'attack-outside-targets');assert.equal(method,'POST');assert.equal(auth,s.auth);assert.equal(live(),true);calls.push(body.action);return body.action==='claim'?{actorId:12,target,expires:now+45000}:body.action==='release'?{actorId:12,target,released:true}:response();}});
 assert.equal(c.snapshot(),null);assert.deepEqual(calls,[]);
 assert.equal(await c.claim(target,'chain'),false);
 assert.equal(await c.read([target]),true);assert.equal(await c.refresh(target),true);
 assert.equal(await c.claim(target,'chain'),true);assert.equal(c.hasClaim(target,'chain'),true);
 assert.equal(c.release,undefined);
 assert.deepEqual(calls,['read','refresh','claim']);
 s.now+=16000;assert.equal(c.snapshot(),null);assert.equal(c.hasClaim(target,'chain'),false);
});
test('scope change during request drops response and claim; blocked or wrong mode cannot claim',async()=>{
 const s=scope();let reply=response();let change=false,requests=0,guardAfterChange=null;
 const c=createCoreOutsideClient({readContext:()=>s,request:async(_r,_m,_a,b,live)=>{requests++;if(change){s.pageToken='new';guardAfterChange=live();}return reply;}});
 assert.equal(await c.read([target]),true);assert.equal(await c.claim(target,'mug'),false);
 reply=response();reply.policy[0].reservation.blocked=true;assert.equal(await c.read([target]),true);assert.equal(await c.claim(target,'chain'),false);
 change=true;assert.equal(await c.read([target]),false);assert.equal(c.snapshot(),null);assert.equal(requests,3);assert.equal(guardAfterChange,false);
});
test('mug mode accepted only with matching active evidence, chain-save requires standard difficulty and active war scope',async()=>{
 const s=scope();s.mode='mug';let r=response('mug');const c=createCoreOutsideClient({readContext:()=>s,request:async(_r,_m,_a,b)=>b.action==='claim'?{actorId:12,target,expires:now+45000}:r});
 assert.equal(await c.read([target]),true);assert.equal(await c.claim(target,'mug'),true);
 s.mode='chain-save';assert.equal(await c.read([target]),false);s.warId=99;r=response();r.policy[0].difficulty='hard';assert.equal(await c.read([target]),true);assert.equal(await c.claim(target,'chain-save'),false);
 r.policy[0].difficulty='standard';assert.equal(await c.read([target]),true);assert.equal(await c.claim(target,'chain-save'),true);
});

test('controller verification seam claims only after native approval and requires the lease immediately before navigation',async()=>{
 const {createCoreOutsideOpenBoundary}=require('./outside-core-client.cjs');
 const s=scope();let claims=0,navigations=0,held=false,approved=false;
 const c=createCoreOutsideOpenBoundary({readContext:()=>s,client:{async claim(){claims++;held=true;return true;},hasClaim:()=>held},verifyOpen:async a=>({...a,allowed:approved}),navigate:()=>{navigations++;return true;}});
 const action={actorId:12,targetId:target,source:'next',mode:'chain',warId:null,pageToken:'p'};
 assert.equal((await c.verifyOpen(action)).allowed,false);assert.equal(claims,0);assert.equal(c.navigate(action),false);
 approved=true;assert.equal((await c.verifyOpen(action)).allowed,true);assert.equal(claims,1);
 held=false;assert.equal(c.navigate(action),false);held=true;assert.equal(c.navigate(action),true);
 s.pageToken='new';assert.equal(c.navigate(action),false);assert.equal(navigations,1);
 const war={...action,mode:'war'};assert.equal((await c.verifyOpen(war)).allowed,true);assert.equal(c.navigate(war),true);assert.equal(claims,1);
});

test('explicit Find uses search as IDs only, then shared cache and one bounded Core refresh',async()=>{
 const {createCoreOutsideFinder}=require('./outside-core-client.cjs');
 const s=scope(),calls=[];
 const client={async read(ids){calls.push(['read',...ids]);return true;},async refresh(id){calls.push(['refresh',id]);return true;}};
 const finder=createCoreOutsideFinder({readContext:()=>s,client,offerSearch:async(path,live)=>{assert.equal(live(),true);calls.push(['search',path]);return {status:200,original:true,at:s.now,body:{search:[{id:target,faction_id:null,level:25},{id:77,faction_id:12,level:25},{id:43,faction_id:0,level:25}]}};}});
 assert.deepEqual(calls,[]);
 assert.equal(await finder.find(),true);assert.equal(calls[0][0],'search');assert.match(calls[0][1],/^\/v2\/user\/search\?/);assert.deepEqual(calls[1],['read',target,43]);
 assert.equal(await finder.find(),true);assert.deepEqual(calls[2],['refresh',target]);
 assert.equal(await finder.find(),false);s.now+=10001;assert.equal(await finder.find(),true);assert.deepEqual(calls[3],['refresh',43]);assert.equal(calls.length,4);
 finder.close();assert.equal(await finder.find(),false);
});
test('finder discards delayed search on page change; no Core request follows',async()=>{
 const {createCoreOutsideFinder}=require('./outside-core-client.cjs');const s=scope();let called=0,liveAfter=null;
 const finder=createCoreOutsideFinder({readContext:()=>s,client:{async read(){called++;return true;},async refresh(){called++;return true;}},offerSearch:async(_p,live)=>{s.pageToken='next';liveAfter=live();return {status:200,original:true,at:now,body:{search:[{id:target,faction_id:null,level:25}]}};}});
 assert.equal(await finder.find(),false);assert.equal(liveAfter,false);assert.equal(called,0);
});
test('real runtime request guard allows bounded route and retires pending dispatch on page change',async()=>{
 const {createAttackRuntimeServices}=require('./runtime-services.cjs'),{createAttackPreferencePolicy}=require('./preferences.cjs');
 let state={pilotEnabled:true,pilotPlayerId:12,identity:{id:12,member:true},verified:{id:12,permissions:['personal','status_bar','war']},session:{id:12,token:'a'.repeat(64),expires:now+60000},connectionConsent:true,featureConsent:true,connectionEpoch:1,consentEpoch:1,foreground:true,pageToken:'p',authorizationAt:now};
 let calls=0,change=false;
 const runtime=createAttackRuntimeServices({readState:()=>state,clock:()=>now,policy:createAttackPreferencePolicy(),request:async(route,method,auth,body,guard)=>{calls++;assert.equal(route,'attack-outside-targets');assert.equal(method,'POST');assert.equal(guard(),true);if(change){state={...state,pageToken:'other'};assert.equal(guard(),false);}return response();}});
 const raw=await runtime.request('attack-outside-targets','POST',state.session.token,{version:1,action:'read',ids:[target]});assert.equal(raw.actorId,12);
 await assert.rejects(runtime.request('attack-outside-targets','POST',state.session.token,{version:1,action:'policy',target}),{status:403});assert.equal(calls,1);
 change=true;await assert.rejects(runtime.request('attack-outside-targets','POST',state.session.token,{version:1,action:'refresh',ids:[target]}),{status:403});assert.equal(calls,2);
});
test('controller Find intent is explicit, does not navigate, and cannot be spoofed in another mode',async()=>{
 const {createAttackController}=require('./controller.cjs');const calls=[];let model;
 const snapshot={actor:{id:12},pageToken:'p',measurement:{},preferences:{},now,limits:{}};
 const controller=createAttackController({mount:()=>({render:m=>{model=m;},destroy(){}}),readSnapshot:()=>snapshot,buildPlan(){},topBarModel:()=>({mode:'chain',queueMode:'chain',targetId:null,canOpen:false}),chainSaveModel:()=>({visible:false}),presentation:()=>({visible:true,dropdown:{modes:[]}}),compactLayout:()=>({placement:'split'}),skipRecommendation(){},skipDurationMs(){},verifyOpen:async()=>{calls.push('verify');},navigate:()=>{calls.push('navigate');},saveSkips(){},saveMode(){},openSettings(){},canFindOutside:m=>m==='chain',findOutside:async a=>{calls.push(a.mode);return true;}});
 controller.attach({actorId:12,pageToken:'p'},{});assert.equal(model.findNext,true);assert.deepEqual(calls,[]);
 assert.equal(await controller.dispatch({actorId:12,kind:'find',source:'next',mode:'mug'}),false);
 assert.equal(await controller.dispatch({actorId:12,kind:'find',source:'next',mode:'chain'}),true);assert.deepEqual(calls,['chain']);controller.destroy();
});


function autoResponse(){
 const r=response();Object.assign(r.profiles[0],{protectionAt:now,protectionBasis:'torn-profile-age-civilian'});
 Object.assign(r.policy[0],{difficulty:'personal-ff',basis:'torn-profile-protection'});return r;
}
test('automatic protection evidence never fabricates a shared difficulty or bypasses dated personal FF',()=>{
 const s=scope(),r=autoResponse(),v=projectCoreOutsideResponse(r,s,[target]);assert.ok(v);
 const feeds=projectOutsideFeeds({scope:s,now,limits,...v});assert.equal(feeds.chain.rows[0].difficulty,'personal-ff');
 const input={now,actor:{id:12,authorized:true,authorizationAt:now,locationAt:now,location:'Torn',travelling:false},preferences:{enabled:true},limits,feeds,ffCache:{verified:true,actorId:12,keyOwnerId:12,rows:new Map()}};
 assert.deepEqual(discoverTargets(input).ffDemand,[target]);
 input.ffCache.rows.set(target,{ff:1,at:now});assert.deepEqual(discoverTargets(input).ffDemand,[target]);
 input.ffCache.rows.set(target,{ff:1,at:now,updatedAt:now-day});assert.equal(discoverTargets(input).targets.chain[0].difficulty,'standard');
 input.ffCache.rows.set(target,{ff:2.01,at:now,updatedAt:now-day});assert.equal(discoverTargets(input).targets.chain[0].difficulty,'hard');
 input.ffCache.rows.set(target,{ff:1,at:now,updatedAt:now-29*day});assert.deepEqual(discoverTargets(input).targets.chain,[]);
 for(const alter of [x=>delete x.profiles[0].protectionAt,x=>x.profiles[0].protectionAt=now-1,x=>delete x.policy[0].basis,x=>x.policy[0].policyAt=now-1]){const x=autoResponse();alter(x);assert.equal(projectCoreOutsideResponse(x,s,[target]),null);}
});
test('automatic claim requires owner-specific FF, current and within mode policy; shared request excludes private score',async()=>{
 const s=scope();s.preferences={modes:{chain:{minFF:1,maxFF:3,allowHard:false}},chainSave:{minFF:1,maxFF:1}};
 const requests=[], evidence={verified:true,actorId:12,keyOwnerId:12,rows:new Map()};
 const c=createCoreOutsideClient({readContext:()=>s,readPersonalFF:()=>evidence,request:async(_r,_m,_a,b)=>{requests.push(b);return b.action==='claim'?{actorId:12,target,expires:now+45000}:autoResponse();}});
 await c.read([target]);assert.equal(await c.claim(target,'chain'),false);
 evidence.rows.set(target,{ff:2.5,at:now,updatedAt:now-day});assert.equal(await c.claim(target,'chain'),false);
 evidence.rows.set(target,{ff:1,at:now,updatedAt:now-day});evidence.keyOwnerId=13;assert.equal(await c.claim(target,'chain'),false);
 evidence.keyOwnerId=12;assert.equal(await c.claim(target,'chain'),true);assert.deepEqual(requests.at(-1),{version:1,action:'claim',target,mode:'chain'});
 evidence.rows.set(target,{ff:1,at:now});assert.equal(c.hasClaim(target,'chain'),false);
 s.mode='chain-save';s.warId=99;await c.read([target]);evidence.rows.set(target,{ff:1.5,at:now,updatedAt:now-day});assert.equal(await c.claim(target,'chain-save'),false);
});
test('an accepted reservation crossing profile expiry can only use new evidence for that exact target',async()=>{
 for(const result of ['ok','stale','blocked','different page','conflict']){
  const s=scope();let claims=0,rechecks=0;
  const c=createCoreOutsideClient({readContext:()=>s,request:async(_r,_m,_a,b)=>{
   if(b.action==='claim'){
    claims++;s.now+=3000;
    if(result==='conflict')throw Object.assign(Error(),{status:409});
    return {actorId:12,target,expires:s.now+45000};
   }
   const r=response();
   if(rechecks&&result!=='stale'){
    r.at=r.profiles[0].observedAt=r.policy[0].relationshipAt=r.policy[0].reservation.at=s.now;
    r.policy[0].reservation.blocked=result==='blocked';
   }
   return r;
  }});
  await c.read([target]);s.now+=13000;
  const ok=await c.claim(target,'chain',()=>{},async()=>{
   rechecks++;
   if(result==='different page')s.pageToken='next';
   await c.read([target]);
  });
  assert.equal(claims,1);assert.equal(rechecks,result==='conflict'?0:1);
  assert.equal(ok,result==='ok');assert.equal(c.hasClaim(target,'chain'),result==='ok');
 }
});

test('saved selection takes one cache-first Core trip, keeps spacing and never retries a refusal',async()=>{
 const {createCoreOutsideFinder}=require('./outside-core-client.cjs');
 for(const mode of ['chain','mug']){
  const s={...scope(),mode},calls=[],notices=[];
  const client=createCoreOutsideClient({readContext:()=>s,request:async(_route,_method,_auth,body)=>{
   calls.push(body);
   if(calls.length===3)throw Object.assign(Error('denied'),{status:403});
   return {actorId:s.actorId,at:s.now,profiles:[],policy:[]};
  }});
  const f=createCoreOutsideFinder({readContext:()=>s,client,offerSearch:()=>assert.fail('no search')});
  const find=()=>f.find(null,msg=>notices.push(msg),target);
  assert.equal(await find(),true);
  s.now+=100;assert.equal(await find(),false);
  s.now+=10000;assert.equal(await find(),false);
  assert.deepEqual(calls.map(b=>[b.action,b.ids]),[['refresh',[target]],['read',[target]],['refresh',[target]]]);
  assert.deepEqual(notices,['Wait','Core 403']);
  assert.equal(client.snapshot(),null);
 }
});

test('a conflict immediately retires a saved Chain or Mug selection and cannot repeat the claim',async()=>{
 for(const mode of ['chain','mug']){
  const s={...scope(),mode};
  let claims=0;
  const client=createCoreOutsideClient({readContext:()=>s,request:async(_r,_m,_auth,body)=>{
   if(body.action==='refresh')return response(mode);
   claims++;throw Object.assign(Error('Conflict'),{status:409});
  }});
  assert.equal(await client.refresh(target),true);
  const statuses=[];
  assert.equal(await client.claim(target,mode,status=>statuses.push(status)),false);
  assert.deepEqual(statuses,[409]);
  assert.equal(client.snapshot(),null);
  assert.equal(await client.claim(target,mode),false);
  assert.equal(claims,1);
 }
});
