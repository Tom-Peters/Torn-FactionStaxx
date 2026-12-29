'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {createResourceScope}=require('../development/module-resource-scope.cjs');
const {createActivationExecutor}=require('../development/module-activation-executor.cjs');
const {createContextActivationCoordinator}=require('../development/context-activation-coordinator.cjs');
const {renderAttackRuntime}=require('../development/attack-assistant/render-runtime.cjs');
const {renderAttackOwner}=require('../development/attack-assistant/render-owner.cjs');
const {renderAttackTransport}=require('../development/attack-assistant/render-transport.cjs');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
function fixture(){
 let now=200000000,elapsed=1000,requests=0,mounts=0,next=0;
 const auth='a'.repeat(64),permissions=['personal','status_bar','war'],grant={version:1,enabled:true,audience:'developer',playerId:123,modules:['feature.attack-assistant']};
 const events=new Map(),target={addEventListener:(name,fn)=>events.set(name,fn),removeEventListener:name=>events.delete(name)},timers=new Map();
 const ctx={URL,identity:{id:123,member:true},verified:{id:123,permissions,attackAssistantPilot:grant,war:{mode:'war',warId:5,opponentId:8,observed:now}},session:{id:123,token:auth,expires:now+120000},connectionEpoch:1,connecting:false,consentFor:()=>true,window:target,document:{...target,hidden:false,visibilityState:'visible',hasFocus:()=>true,querySelectorAll:()=>[],createElement(){mounts++;throw Error('Header mount forbidden');}},localStorage:{},location:{href:'https://www.torn.com/factions.php'},faction:57819,Date:{now:()=>now},performance:{now:()=>elapsed},setTimeout:(fn,ms)=>{const n=++next;timers.set(n,{fn,ms});return n;},clearTimeout:n=>timers.delete(n),fsCreateSharedModuleFactories:()=>({createResourceScope,createActivationExecutor,createContextActivationCoordinator}),v3Request:()=>{requests++;throw Error('Unexpected new request');},fsNativePlace:()=>({country:'Torn',phase:'present'}),fsWarBaseDecision:()=>null,fsFFBusy:false,fsFFNext:0,fsFFReadCooldown:()=>0,getComputedStyle:()=>({display:'block',visibility:'visible',opacity:'1'}),barResuming:false,statusBarAllowed:()=>false,barEnabled:()=>false,fsCombatAllowed:()=>true,fsCombatPref:()=>true,fsFFKey:()=> 'ff-key',fsFFRequestScope:()=> 'ff-cache',fsCombatEpoch:1,fsFFDeviceScope:'ff-cache'};
 const src=[renderAttackRuntime(read),renderAttackOwner(read),renderAttackTransport(read)].join('\n');
 const api=vm.runInNewContext(src+'\n({owner:fsAttackRuntimeOwner,transport:fsAttackTransportOwner,open:fsAttackOpenAccountSettings,choose:fsAttackSetAccountChoice,dispatch:fsAttackTransportDispatch,tick:fsAttackRuntimeShellTick,capture:fsAttackCaptureNativeEvidence,record:fsAttackRecordNativeEvidence,ffCapture:fsAttackCaptureFFOwner,ffConfirm:fsAttackConfirmFFOwner,rows:(entries)=>new Map(entries),transition:fsAttackTransportTransition})',ctx);
 const admit=async()=>{api.choose(api.open(),'featureConsent',true);api.choose(api.open(),'attackDeveloperOptIn',true);await api.dispatch('me','GET',auth,async()=>({ok:true,data:{id:123,permissions,attackAssistantPilot:grant}}));assert.equal(api.transport().approvedPlayer(),123);};
 return {ctx,api,admit,advance:ms=>{now+=ms;elapsed+=ms;},now:()=>now,events,requests:()=>requests,mounts:()=>mounts};
}
test('installed runtime owner is inert until grant; admitted native handoff stays headless and uses original observation',async()=>{
 const f=fixture();assert.equal(f.api.owner(),null);assert.equal(await f.api.tick(),false);assert.equal(f.api.capture(),null);
 await f.admit();assert.equal(await f.api.tick(),false);const owner=f.api.owner();assert.ok(owner);
 const first=f.api.capture();assert.ok(first);assert.equal(f.api.record('energy',first,{at:f.now(),source:'native-energy',value:{current:120}}),true);
 f.advance(1000);const output=owner.readNativeProjection();assert.equal(output.energy.value,120);assert.equal(output.energy.at,f.now()-1000);assert.equal(output.scope.at,200000000);
 assert.equal(owner.acceptPreferences({actorId:123,version:1,revision:1,values:{enabled:true}},f.now()),true);
 assert.equal(owner.diagnosticSnapshot().sources.preferences.status,'ready');
 assert.equal(owner.acceptPreferences({actorId:123,version:1,revision:0,values:{}},f.now()),false);
 assert.equal(owner.acceptPreferences({actorId:123,version:1,revision:1,values:{enabled:false}},f.now()),false);
 assert.equal(owner.acceptPreferences({actorId:456,version:1,revision:2,values:{}},f.now()),false);
 assert.equal(await f.api.tick(),false);assert.equal(f.requests(),0);assert.equal(f.mounts(),0);
 f.api.transition();assert.equal(f.api.owner(),null);assert.equal(owner.readNativeProjection(),null);assert.equal(owner.diagnosticSnapshot(),null);
 await f.api.transport().whenSettled();
});
test('navigation generation change rejects captured stale evidence, even if URL returns',async()=>{
 const f=fixture();await f.admit();await f.api.tick();
 const old=f.api.capture();f.ctx.location.href='https://www.torn.com/gym.php';f.events.get('hashchange')();
 f.ctx.location.href='https://www.torn.com/factions.php';f.events.get('hashchange')();
 assert.equal(f.api.record('energy',old,{at:f.now(),source:'native-energy',value:{current:120}}),false);
 const next=f.api.capture();assert.ok(next);assert.equal(f.api.record('energy',next,{at:f.now(),source:'native-energy',value:{current:100}}),true);
 assert.equal(f.api.owner().readNativeProjection().energy.value,100);
 f.api.transition();await f.api.transport().whenSettled();
});

test('headless owner projects captured chain, friendly roster, history, reservation and exact FF proof without inferring opponent policy',async()=>{
 const f=fixture();await f.admit();await f.api.tick();const at=f.now(),record=(kind,value)=>f.api.record(kind,f.api.capture(),{at,...value});
 assert.equal(record('chain',{value:{count:10,cooldown:0,timeout:120}}),true);
 assert.equal(record('friendly',{source:'official-war-roster',factionId:57819,rows:f.api.rows([[123,{status:'ready',location:'Torn'}]])}),true);
 assert.equal(record('history',{body:{attacks:[{id:9,attacker:{id:123},defender:{id:456},timestamp_ended:199999,result:'Hospitalized'}]}}),true);
 assert.equal(record('reservations',{opponentId:8,body:{asOf:at,phase:{mode:'war',warId:5,opponentId:8},roster:{rosterFresh:true,planAvailable:true,rows:[{id:456,reservation:false,assignmentRole:'primary'}]}}}),true);
 f.ctx.fsFFCache=f.api.rows([[456,{ff:1,at:at-500}]]);
 assert.equal(f.api.owner().readNativeProjection().ff,undefined);
 const ticket=f.api.ffCapture('ff-key');assert.ok(ticket);
 assert.equal(f.api.ffConfirm(ticket,{profile:{id:123}},at),true);
 const out=f.api.owner().readNativeProjection();assert.equal(out.chain.value.count,10);assert.equal(out.location.name,'Torn');assert.equal(out.attackEvidence.records.length,1);assert.equal(out.ff.rows.get(456).ff,1);
 assert.equal(out.diagnostics.includes('RESERVATION_EVIDENCE_UNAVAILABLE'),false);assert.equal(out.diagnostics.includes('OPPONENT_EVIDENCE_UNAVAILABLE'),true);assert.equal(out.localDecision,undefined);
 f.api.transition();await f.api.transport().whenSettled();
});

test('installed admitted runtime joins explicit Core policy only with independent fresh roster, decision and reservations; combat stays unknown',async()=>{
 const f=fixture();await f.admit();await f.api.tick();const at=f.now(),enemyAt=at-1000,ref={receivedAt:at};
 f.ctx.currentWarAdvice=()=>ref;
 const record=(kind,value)=>f.api.record(kind,f.api.capture(),{at,...value});
 const advice={asOf:at,phase:{mode:'war',warId:5,opponentId:8},order:'attack',enemyAt,targets:[{id:456}],upcoming:[],attackTargetPolicy:{version:1,source:'verified-war-target-policy',actorId:123,warId:5,opponentId:8,at:enemyAt,rows:[{id:456,factionId:8,excluded:false,difficulty:'standard',relationshipAt:enemyAt,basis:'estimated-weaker'}]}};
 assert.equal(record('advice',{body:advice,opponentId:8,reference:ref}),true);
 const decision={at,advice:ref,eligibleIds:[456],queueIds:[456]};f.ctx.fsLocalWarDecision=decision;
 assert.equal(record('decision',{value:decision,personalRows:f.api.rows([[456,{status:'ready',match:{recommended:true},reservation:{blocked:false}}]])}),true);
 assert.equal(record('friendly',{source:'official-war-roster',factionId:57819,rows:f.api.rows([[123,{status:'ready',location:'Torn'}]])}),true);
 assert.equal(record('roster',{source:'official-war-roster',factionId:8,rows:f.api.rows([[456,{status:'ready',location:'Torn'}]])}),true);
 assert.equal(f.api.owner().readNativeProjection().observations.has(456),false);
 assert.equal(record('reservations',{opponentId:8,body:{asOf:at,phase:{mode:'war',warId:5,opponentId:8},roster:{rosterFresh:true,planAvailable:true,rows:[{id:456,reservation:false,assignmentRole:'primary'}]}}}),true);
 const out=f.api.owner().readNativeProjection();assert.equal(out.observations.get(456).difficulty,'standard');assert.equal(out.observations.get(456).relationshipAt,enemyAt);assert.equal(out.combat,undefined);
 assert.equal(f.requests(),0);assert.equal(f.mounts(),0);
 f.advance(16000);assert.equal(f.api.owner().readNativeProjection().observations.has(456),false);
 f.api.transition();await f.api.transport().whenSettled();
});

test('admitted combat fixture preserves source age, diagnostics, and remains headless',async()=>{
 const f=fixture();await f.admit();await f.api.tick();const owner=f.api.owner(),pageToken=owner.readNativeProjection().pageToken;
 assert.equal(owner.diagnosticSnapshot().native.combat,'unknown');
 // A real native page observation supersedes injected/old evidence.
 const doc=f.ctx.document,control={innerText:'MUG',isConnected:true,disabled:false,getAttribute:()=>null,closest:()=>null,getClientRects:()=>[{}],getBoundingClientRect:()=>({left:0,right:100,top:0,bottom:30,width:100,height:30}),contains:()=>false};
 const root={isConnected:true,contains:n=>n===control,querySelectorAll:selector=>selector.startsWith('button')?[control]:[]};control.parentElement=root;
 doc.querySelectorAll=()=>[root];doc.documentElement={clientWidth:800,clientHeight:600};doc.elementFromPoint=()=>control;
 f.ctx.location.href='https://www.torn.com/loader.php?sid=attack&user2ID=456';f.events.get('hashchange')();
 f.advance(1);assert.equal(owner.readNativeProjection().combat.state,'active');assert.equal(owner.readNativeProjection().combat.at,f.now());
 assert.equal(owner.diagnosticSnapshot().native.combat,'active');
 f.advance(5000);doc.hasFocus=()=>false;assert.equal(owner.readNativeProjection().combat,undefined);
 assert.equal(owner.diagnosticSnapshot().native.combat,'unknown');
 assert.equal(f.requests(),0);assert.equal(f.mounts(),0);
 f.api.transition();await f.api.transport().whenSettled();
});

test('outbound action matches the War List attack link and rejects alternate or ambiguous addresses',()=>{
 const {ctx}=fixture(),opened=[];
 ctx.location={origin:'https://www.torn.com',assign:url=>opened.push(url)};
 const link=read('src/features/combat/native-render.js').match(/attack\.href='([^']+)'\+id/);
 assert.ok(link);
 const canonical='/'+link[1]+'456';
 assert.equal(ctx.fsAttackOpenNativePage(canonical),true);
 for(const address of [canonical.replace('loader.php','page.php'),canonical+'&user2ID=7',canonical+'#extra',canonical.replace('456','0'),'https://other.example'+canonical])
  assert.equal(ctx.fsAttackOpenNativePage(address),false);
 ctx.location.origin='https://other.example';
 assert.equal(ctx.fsAttackOpenNativePage(canonical),false);
 assert.deepEqual(opened,[canonical]);
});
