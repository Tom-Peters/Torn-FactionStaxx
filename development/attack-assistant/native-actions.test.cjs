'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createNativeAttackActions}=require('./native-actions.cjs');
const now=1700000000000,day=86400000,target=42,actor=12;
const limits={authorizationMs:60000,locationMs:15000,energyMs:10000,fightMs:5000,orderMs:90000,chainMs:15000,discoveryMs:90000,statusMs:15000,relationshipMs:15000,reservationMs:60000,ffMs:86400000,ffSourceMs:2419200000};
function fixture(confirmNavigation=()=>false){
 let s={actorId:actor,epoch:'1',pageToken:'p',auth:'a'.repeat(64),now,authorizationAt:now,foreground:true,warId:null,warGeneration:0};
 let pref={actorId:actor,version:1,revision:1,values:{enabled:true,preferredMode:'chain'}},admitted=true,host=true,beforeSend=null,modeResult=null,beforeRead=null,navs=[],settings=0,requests=[];
 const native={actorId:actor,epoch:'1',pageToken:'p',identity:{id:actor,member:true},verified:{id:actor,permissions:['personal','status_bar','war'],war:{mode:'peace',observed:now}},session:{id:actor,token:s.auth,expires:now+60000},scope:{actorId:actor,permitted:true,consent:true,pageToken:'p',at:now,warAt:now},limits,warActive:false,energy:{actorId:actor,verified:true,value:50,at:now},location:{actorId:actor,verified:true,name:'Torn',travelling:false,availability:'ready',at:now},combat:{actorId:actor,verified:true,state:'idle',at:now},ff:{actorId:actor,keyOwnerId:actor,ownerVerified:true,ownerAt:now,rows:new Map([[target,{ff:1,at:now}]])},outsideFeeds:{chain:{actorId:actor,verified:true,at:now,rows:[{id:target,level:25,levelKnown:true,levelAt:now,factionKnown:true,factionId:null,factionAt:now,activityKnown:true,activityAt:now,lastActionAt:now-28*day,lastActionStatus:'Offline',status:'ready',statusAt:now,location:'Torn',relationship:'opponent',relationshipAt:now,excluded:false,difficulty:'standard',reservation:{blocked:false,at:now}}]}}};
 const runtime={current:()=>s,snapshot:()=>({actorId:actor,epoch:s.epoch,pageToken:s.pageToken,preferenceRecord:pref}),async request(route,method,auth,body,guard){requests.push({route,method,auth,body});if(beforeSend)beforeSend(guard);if(!guard())throw Error('Guard rejected');return modeResult??{...pref,revision:pref.revision+1,values:{...pref.values,preferredMode:body.patch.preferredMode}};},acceptPreferences(r){pref=r;return true;}};
 const actions=createNativeAttackActions({runtime,isAdmitted:()=>admitted,isHostAvailable:()=>host,readNative:()=>{beforeRead?.();return native;},helpers:{},confirmNavigation,openAttackPage:path=>{navs.push(path);return true;},openCombatSettings:()=>{settings++;return true;}});
 const action={actorId:actor,pageToken:'p',targetId:target,mode:'chain',source:'next',warId:null};
 return {actions,action,native,navs,requests,settings:()=>settings,pref:()=>pref,state:()=>s,change(v){s={...s,...v};},admit(v){admitted=v;},host(v){host=v;},before(fn){beforeSend=fn;},beforeRead(fn){beforeRead=fn;},result(v){modeResult=v;}};
}
test('native explicit verification issues one-shot canonical navigation, never an attack action',async()=>{
 const f=fixture();assert.equal(f.actions.navigate(f.action),false);
 assert.equal((await f.actions.verifyOpen(f.action)).allowed,true);assert.deepEqual(f.navs,[]);
 assert.equal(f.actions.navigate(f.action),true);assert.deepEqual(f.navs,['/loader.php?sid=attack&user2ID=42']);
 assert.equal(f.actions.navigate(f.action),false);
 assert.equal((await f.actions.verifyOpen({...f.action,targetId:actor})).allowed,false);
 assert.equal((await f.actions.verifyOpen({...f.action,targetId:'42'})).allowed,false);
});
test('native unavailable evidence, recent fight and hostile scope fail closed',async()=>{
 for(const mutate of [f=>delete f.native.combat,f=>f.native.combat.state='active',f=>f.native.location.availability='hospital',f=>f.native.location.travelling=true,f=>f.native.ff.rows.clear(),f=>f.native.outsideFeeds.chain.rows[0].reservation.blocked=true,f=>f.native.outsideFeeds.chain.rows[0].statusAt=now-16000,f=>f.host(false),f=>f.admit(false)]){
  const f=fixture();mutate(f);assert.equal((await f.actions.verifyOpen(f.action)).allowed,false);assert.equal(f.actions.navigate(f.action),false);
 }
});
test('verified proof is revoked on changed target, page, aborted signal, elapsed time and evidence changes',async()=>{
 for(const mutate of [f=>f.change({pageToken:'other'}),f=>f.change({now:now+6000}),f=>f.native.combat.state='active',f=>f.native.outsideFeeds.chain.rows[0].excluded=true,f=>f.admit(false)]){
  const f=fixture();assert.equal((await f.actions.verifyOpen(f.action)).allowed,true);mutate(f);assert.equal(f.actions.navigate(f.action),false);assert.deepEqual(f.navs,[]);
 }
 const f=fixture(),abort=new AbortController();assert.equal((await f.actions.verifyOpen({...f.action,signal:abort.signal})).allowed,true);abort.abort();assert.equal(f.actions.navigate(f.action),false);
 const g=fixture();await g.actions.verifyOpen(g.action);assert.equal(g.actions.navigate({...g.action,targetId:43}),false);assert.equal(g.actions.navigate(g.action),false);
});
test('mode changes use current revision, exact response, no optimistic UI or retry',async()=>{
 const f=fixture();assert.equal(await f.actions.saveMode({actorId:actor,mode:'mug'}),true);assert.equal(f.pref().values.preferredMode,'mug');assert.deepEqual(f.requests[0].body,{version:1,expectedRevision:1,patch:{preferredMode:'mug'}});
 assert.equal(await f.actions.saveMode({actorId:actor,mode:'mug'}),true);assert.equal(f.requests.length,1);
 f.result({...f.pref(),revision:4,values:{enabled:true,preferredMode:'war'}});assert.equal(await f.actions.saveMode({actorId:actor,mode:'war'}),false);assert.equal(f.pref().values.preferredMode,'mug');
 const g=fixture();g.before(()=>g.change({pageToken:'next'}));assert.equal(await g.actions.saveMode({actorId:actor,mode:'mug'}),false);assert.equal(g.pref().values.preferredMode,'chain');
});
test('skips are scoped, bounded and expire; settings use guarded native route only',()=>{
 const f=fixture();assert.deepEqual(f.actions.readSkips(),[]);assert.equal(f.actions.saveSkips({actorId:actor,skips:[{actorId:actor,targetId:target,mode:'chain',until:now+2000}]}),true);assert.equal(f.actions.readSkips().length,1);
 assert.equal(f.actions.saveSkips({actorId:actor,skips:[{actorId:99,targetId:target,mode:'chain',until:now+2000}]}),false);
 f.change({now:now+3000});assert.deepEqual(f.actions.readSkips(),[]);
 assert.equal(f.actions.openSettings({actorId:actor}),true);assert.equal(f.settings(),1);f.admit(false);assert.equal(f.actions.openSettings({actorId:actor}),false);assert.deepEqual(f.actions.readSkips(),[]);
});

test('trusted native renderer does not emit scripted click intents',()=>{
 const {mountAttackBar}=require('./top-bar-renderer.cjs');
 class N{constructor(){this.children=[];this.events={};this.dataset={};this.hidden=false;}append(...n){this.children.push(...n);}setAttribute(){}replaceChildren(...n){this.children=n;}addEventListener(k,fn){this.events[k]=fn;}removeEventListener(){}contains(n){return this.children.includes(n)||this.children.some(x=>x.contains(n));}focus(){}remove(){}}
 const doc=new N();doc.createElement=()=>new N();doc.createElementNS=()=>new N();const host=new N(),calls=[];
 const bar=mountAttackBar({document:doc,host,onAction:a=>calls.push(a),commandStrip:true,trustedActions:true});
 bar.render({actorId:actor,view:{targetId:target,queueMode:'chain',canOpen:true,state:'ready'},presentation:{visible:true,canOpen:true,count:1,ff:1},chainSave:{visible:false},layout:{placement:'split'}});
 const next=bar.root.children[0].children[0];next.events.click({isTrusted:false});assert.deepEqual(calls,[]);
 next.events.click({isTrusted:true});assert.equal(calls.length,1);assert.equal(calls[0].targetId,target);bar.destroy();
});

test('fresh native sample obtained during verification is evaluated at the later clock without renewing other evidence',async()=>{
 const f=fixture();f.beforeRead(()=>{f.change({now:f.state().now+1});f.native.combat.at=f.state().now;});
 assert.equal((await f.actions.verifyOpen(f.action)).allowed,true);assert.equal(f.actions.navigate(f.action),true);
});

test('ordinary Chain page requires an explicit open action without a dialog and never mints idle evidence',async()=>{
 let confirmations=0;const f=fixture(()=>{confirmations++;return true;});
 delete f.native.combat;f.native.navigationOnly=true;
 assert.equal((await f.actions.verifyOpen(f.action)).allowed,false);assert.equal(confirmations,0);
 const a={...f.action,navigationOnly:true};
 const proof=await f.actions.verifyOpen(a);assert.equal(proof.allowed,true);assert.equal(proof.navigationOnly,true);
 assert.equal(confirmations,0);assert.deepEqual(f.navs,[]);
 assert.equal(f.actions.navigate(a),true);assert.equal(confirmations,0);
 assert.equal(f.actions.navigate(a),false);
});
test('zero energy allows a manual Chain page link without weakening the other modes',async()=>{
 const f=fixture();
 f.native.energy.value=0;
 const proof=await f.actions.verifyOpen(f.action);
 assert.equal(proof.allowed,true);assert.deepEqual(f.navs,[]);
 assert.equal(f.actions.navigate(f.action),true);
 const other=fixture();other.native.energy.value=0;
 other.native.retaliation={...other.native.outsideFeeds.chain,source:'verified-faction-retaliation'};
 other.native.retaliation.rows[0].retaliationUntil=now+30000;
 const a={...other.action,mode:'retaliation'};
 assert.equal((await other.actions.verifyOpen(a)).allowed,false);
 other.native.energy.value=25;
 assert.equal((await other.actions.verifyOpen(a)).allowed,true);
});
test('scope, target or active fight changes during reservation block direct opening',async()=>{
 for(const change of [f=>f.change({pageToken:'other'}),f=>f.native.navigationOnly=false,f=>f.native.combat={actorId:actor,state:'active',verified:true,at:now,targetId:target},f=>f.native.outsideFeeds.chain.rows[0].reservation.blocked=true]){
  const f=fixture();delete f.native.combat;f.native.navigationOnly=true;
  const a={...f.action,navigationOnly:true};assert.equal((await f.actions.verifyOpen(a,async()=>{change(f);return true;})).allowed,false);assert.equal(f.actions.navigate(a),false);
 }
 const g=fixture(()=>true);delete g.native.combat;g.native.navigationOnly=true;
 const a={...g.action,navigationOnly:true};assert.equal((await g.actions.verifyOpen(a)).allowed,true);
 assert.equal(g.actions.navigate(g.action),false);assert.deepEqual(g.navs,[]);
});

test('automatic outside target final verification recalculates dated personal FF and protection',async()=>{
 const f=fixture();const row=f.native.outsideFeeds.chain.rows[0];Object.assign(row,{difficulty:'personal-ff',protectionBasis:'torn-profile-age-civilian',protectionAt:now});
 assert.equal((await f.actions.verifyOpen(f.action)).allowed,false);
 f.native.ff.rows.set(target,{ff:1,at:now,updatedAt:now-day});
 assert.equal((await f.actions.verifyOpen(f.action)).allowed,true);
 f.native.ff.rows.set(target,{ff:2.1,at:now,updatedAt:now-day});
 assert.equal(f.actions.navigate(f.action),false);
 f.native.ff.rows.set(target,{ff:1,at:now,updatedAt:now-day});row.protectionAt=now-1;
 assert.equal((await f.actions.verifyOpen(f.action)).allowed,false);
});

test('terminal combat permits a different verified opponent only, including final reread',async()=>{
 const f=fixture();f.native.combat={...f.native.combat,state:'finished',targetId:43};assert.equal((await f.actions.verifyOpen(f.action)).allowed,true);
 f.native.combat.targetId=target;assert.equal(f.actions.navigate(f.action),false);assert.equal((await f.actions.verifyOpen(f.action)).allowed,false);
 f.native.combat.targetId=null;assert.equal((await f.actions.verifyOpen(f.action)).allowed,false);
 f.native.combat.targetId=43;assert.equal((await f.actions.verifyOpen(f.action)).allowed,true);assert.equal(f.actions.navigate(f.action),true);
});

test('agreed fixture permits a manual outside recheck between samples, never beyond kickoff',async()=>{
 const f=fixture(),n=f.native;
 n.limits={...limits,scheduleMs:360000};
 n.scope.warAt=now-299000;
 n.verified.outsideSchedule=true;
 n.verified.war={phase:'preparation',mode:'preparing',warId:7,opponentId:42,startAt:now+1000,observed:n.scope.warAt};
 assert.equal((await f.actions.verifyOpen(f.action)).allowed,true);
 f.change({now:now+1000});
 assert.equal(f.actions.navigate(f.action),false);
 assert.deepEqual(f.navs,[]);
 f.change({now});
 for(const change of [{opponentId:null},{phase:'war'},{startAt:now},{mode:'unknown'}]){
  const prior=n.verified.war;n.verified.war={...prior,...change};
  assert.equal((await f.actions.verifyOpen(f.action)).allowed,false);
  n.verified.war=prior;
 }
 n.verified.outsideSchedule=false;
 assert.equal((await f.actions.verifyOpen(f.action)).allowed,false);
});
