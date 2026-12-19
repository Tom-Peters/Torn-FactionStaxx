'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {projectRuntimeInput}=require('../development/attack-assistant/runtime-input.cjs');
const {adaptExistingFS}=require('../development/attack-assistant/fs-adapter.cjs');
const {discoverTargets}=require('../development/attack-assistant/discovery.cjs');
function fixture(){
 const now=200000000,actorId=1,epoch='e1',pageToken='p1',warId=5,meta={actorId,epoch,verified:true,at:now-1000},w={...meta,warId},limits={authorizationMs:60000,orderMs:90000,locationMs:25000,statusMs:25000,relationshipMs:25000,reservationMs:60000,fightMs:5000,ffMs:86400000,ffSourceMs:28*86400000,discoveryMs:25000,energyMs:10000},advice={receivedAt:meta.at,order:'attack'},decision={at:meta.at,advice,eligibleIds:[2],queueIds:[2]};
 const input={now,actorId,epoch,pageToken,identity:{id:1,member:true},verified:{id:1,permissions:['personal','war'],war:{mode:'war',warId,opponentId:9,observed:meta.at}},session:{id:1,token:'fixture',expires:now+1000},scope:{actorId,epoch,pageToken,permitted:true,consent:true,at:meta.at},sourceScope:{actorId,epoch,pageToken,factionId:8,ffGeneration:'g1'},limits,
 sources:{energy:{...meta,source:'native-energy',value:{current:125}},friendly:{...w,rows:new Map([[1,{status:'ready',location:'Torn',observedAt:now-2000}]])},advice:{...w,data:advice},decision:{...w,pageToken,value:decision,personalRows:new Map([[2,{status:'ready',match:{recommended:true},reservation:{blocked:false}}]])}},
 opponentEvidence:{roster:{...w,source:'core-war-roster',factionId:9,rows:new Map([[2,{status:'ready',location:'Torn',observedAt:now-2000}]])},policy:{...w,source:'verified-war-target-policy',opponentId:9,rows:new Map([[2,{factionId:9,excluded:false,difficulty:'standard',relationshipAt:now-3000}]])},reservations:{...w,source:'verified-personal-reservations',ownerId:1,opponentId:9,rows:new Map([[2,{blocked:false,at:now-4000}]])},ff:{...meta,keyOwnerId:1,ownerVerified:true,ownerGeneration:'g1',cacheGeneration:'g1',rows:new Map([[2,{ff:1,at:now-5000}]])}},
 combatEvidence:{combat:{...meta,pageToken,source:'explicit-native-combat-state',state:'idle'},retaliation:{...meta,factionId:8,source:'verified-faction-retaliation',rows:[{targetId:2,opportunityId:99,eligible:true,at:now-2000,until:now+10000}]},targets:{...meta,source:'verified-retaliation-targets',rows:new Map([[2,{relationship:'opponent',relationshipAt:now-3000,excluded:false,location:'Torn',status:'ready',statusAt:now-2000,reservation:{blocked:false,at:now-4000},difficulty:'standard'}]])}}};
 const helpers={place:r=>({country:r.location,phase:'present'}),baseDecision:()=>({order:'attack'}),personalQueue:()=>({fresh:true,primary:[{id:2}]})};
 function read(){return projectRuntimeInput(input,helpers)}
 function adapt(){const o=read();return adaptExistingFS({...o,now,session:{authenticated:true,expires:input.session.expires}},helpers)}
 function discover(){const raw=adapt();return discoverTargets({...raw,now,limits,preferences:{enabled:true}})}
 return {input,read,adapt,discover,now};
}
test('composed runtime projects war and retaliation through actual FS adapter and discovery',()=>{const f=fixture();assert.equal(f.read().combat.state,'idle');assert.equal(f.adapt().feeds.war.rows[0].id,2);assert.equal(f.discover().targets.war[0].id,2);assert.equal(f.discover().targets.retaliation[0].opportunityId,99)});
test('no raw FF bypass if owner verification is missing',()=>{const f=fixture();f.input.sources.ff=f.read().ff;f.input.opponentEvidence.ff.ownerVerified=false;assert.equal(f.read().ff,undefined);assert.equal(f.discover().targets.war.length,0);assert.equal(f.discover().targets.retaliation.length,0)});
test('raw combat bypass is rejected',()=>{const f=fixture();f.input.sources.combat=f.input.combatEvidence.combat;delete f.input.combatEvidence.combat;assert.equal(f.read().combat,undefined)});
test('source scope mismatch fails closed',()=>{const f=fixture();f.input.sourceScope.pageToken='other';assert.equal(f.read(),null)});
test('unknown war identifiers do not become a confirmed peace state',()=>{const f=fixture();delete f.input.verified.war.warId;assert.equal(f.read().warActive,undefined);assert.equal(f.adapt().war,null)});
test('peace retains verified FF independently of war roster',()=>{const f=fixture();f.input.verified.war={mode:'peace',observed:f.now-1000};assert.equal(f.read().ff.rows.get(2).ff,1);assert.equal(f.adapt().war.active,false)});
test('withdrawn authorization prevents composed output',()=>{const f=fixture();f.input.scope.consent=false;assert.equal(f.read(),null)});
test('expired retaliation removed without destroying valid war feed',()=>{const f=fixture();f.input.combatEvidence.retaliation.rows[0].until=f.now;assert.equal(f.adapt().feeds.retaliation.rows.length,0);assert.equal(f.adapt().feeds.war.rows.length,1)});

test('next war target is withdrawn on reservation change without needing a new roster',()=>{
 const f=fixture(),ids=()=> (f.discover().targets.war||[]).map(r=>r.id);
 assert.deepEqual(ids(),[2]);
 const reservations=f.input.opponentEvidence.reservations;
 reservations.rows.get(2).blocked=true;
 assert.deepEqual(ids(),[]);
 reservations.rows.get(2).blocked=false;
 assert.deepEqual(ids(),[2]);
 reservations.rows.clear();
 assert.deepEqual(ids(),[]);
 reservations.rows.set(2,{blocked:false,at:f.now-4000});
 reservations.opponentId=8;
 assert.deepEqual(ids(),[]);
 reservations.opponentId=9;
 assert.deepEqual(ids(),[2]);
 f.input.opponentEvidence.roster.rows.get(2).status='hospital';
 assert.deepEqual(ids(),[]);
});

test('native handoff retains only current-account, valid unexpired skips',()=>{
 const f=fixture(),{createNativeHandoff}=require('../development/attack-assistant/native-handoff.cjs');
 const {input,now}=f, valid={actorId:1,mode:'war',targetId:2,until:now+10000};
 input.skips=[{...valid,extra:'discard'}, {...valid,actorId:9}, {...valid,mode:'unknown'}, {...valid,targetId:1}, {...valid,targetId:2.5}, {...valid,until:now}, {...valid,until:Infinity}, {...valid,until:'later'},null];
 const state={actorId:1,epoch:'e1',pageToken:'p1',auth:'fixture',foreground:true,now};
 const h=createNativeHandoff({runtime:{current:()=>state},signals:{publish(){},pulse(){}},readInput:()=>input,helpers:{place:r=>({country:r.location,phase:'present'})},project:projectRuntimeInput});
 assert.deepEqual(h.readObservations().skips,[valid]);
 input.verified.war={mode:'peace',observed:now-1000};
 assert.deepEqual(h.readObservations().skips,[valid]);
 state.now=valid.until;input.session.expires=state.now+1000;
 assert.deepEqual(h.readObservations().skips,[]);
 input.skips='bad';assert.deepEqual(h.readObservations().skips,[]);
});

test('outside target projection requires scoped profile and policy, then uses existing personal FF cache',()=>{
 const f=fixture(), at=f.now-2000,meta={actorId:1,epoch:'e1',pageToken:'p1',verified:true,at};
 const row={id:3,factionKnown:true,factionId:null,factionAt:at,activityKnown:true,activityAt:at,lastActionAt:at-1000,lastActionStatus:'Online',levelKnown:true,level:30,levelAt:at,status:'ready',statusAt:at,location:'Torn'};
 const profiles={...meta,source:'torn-outside-profiles',rows:{mug:[row]}};
 const policy={...meta,source:'verified-outside-target-policy',rows:new Map([[3,{relationship:'opponent',relationshipAt:at,excluded:false,difficulty:'standard',reservation:{blocked:false,at}}]])};
 f.input.opponentEvidence.ff.rows.set(3,{ff:1,at});
 f.input.outsideEvidence={profiles,policy};
 assert.equal(f.discover().targets.mug[0].id,3);
 f.input.outsideEvidence.policy={...policy,pageToken:'other'};assert.equal(f.discover().targets.mug,undefined);
 f.input.outsideEvidence={profiles:{...profiles,rows:{mug:[row,row]}},policy};assert.deepEqual(f.discover().targets.mug,[]);
});
