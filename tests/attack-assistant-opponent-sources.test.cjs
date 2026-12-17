'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {projectOpponentSources}=require('../development/attack-assistant/opponent-sources.cjs');
const {projectNativeObservations}=require('../development/attack-assistant/native-observations.cjs');
function fixture(){
 const now=200000000,scope={actorId:1,epoch:'e1',warId:5,opponentId:9,ffGeneration:'g1'},meta={actorId:1,epoch:'e1',warId:5,verified:true,at:now-1000},limits={statusMs:25000,relationshipMs:25000,reservationMs:60000,authorizationMs:60000,ffMs:86400000,ffSourceMs:28*86400000,locationMs:25000,orderMs:90000};
 const input={scope,now,limits,
 roster:{...meta,source:'core-war-roster',factionId:9,rows:new Map([[2,{status:'ready',location:'Torn',observedAt:now-2000,placeObservedAt:now-3000}]])},
 policy:{...meta,source:'verified-war-target-policy',opponentId:9,rows:new Map([[2,{factionId:9,excluded:false,difficulty:'standard',relationshipAt:now-4000}]])},
 reservations:{...meta,source:'verified-personal-reservations',ownerId:1,opponentId:9,rows:new Map([[2,{blocked:false,at:now-5000}]])},
 ff:{...meta,keyOwnerId:1,ownerVerified:true,ownerGeneration:'g1',cacheGeneration:'g1',rows:new Map([[2,{ff:1.2,at:now-6000,updatedAt:now-7000,total:12345}]])}};
 return {input,now,meta,limits,read:()=>projectOpponentSources(input)};
}
test('source projection preserves independent timestamps and limits FF fields',()=>{const f=fixture(),o=f.read(),r=o.enemies.rows.get(2);assert.equal(r.observedAt,f.now-2000);assert.equal(r.placeObservedAt,f.now-3000);assert.equal(r.relationshipAt,f.now-4000);assert.equal(o.reservations.rows.get(2).at,f.now-5000);assert.deepEqual(o.ff.rows.get(2),{ff:1.2,at:f.now-6000,updatedAt:f.now-7000})});
test('wrong faction, war, or source cannot supply roster evidence',()=>{for(const [k,v] of [['factionId',8],['warId',6],['source','display-cache']]){const f=fixture();f.input.roster[k]=v;assert.equal(f.read().enemies,undefined)}});
test('stale or provisional location excludes row',()=>{for(const patch of [{placeObservedAt:1},{placeObservedAt:200000001},{locationProvisional:true},{placeCached:true}]){const f=fixture();Object.assign(f.input.roster.rows.get(2),patch);assert.equal(f.read().enemies.rows.size,0)}});
test('unknown or mismatched relationship cannot become eligible',()=>{for(const patch of [{excluded:null},{difficulty:'unknown'},{factionId:8},{relationshipAt:1}]){const f=fixture();Object.assign(f.input.policy.rows.get(2),patch);assert.equal(f.read().enemies.rows.size,0)}});
test('unknown reservation or stale row never becomes unblocked',()=>{const f=fixture();f.input.reservations.rows.get(2).blocked=null;assert.equal(f.read().reservations.rows.size,0);f.input.reservations.rows.get(2).blocked=false;f.input.reservations.rows.get(2).at=1;assert.equal(f.read().reservations.rows.size,0)});
test('reservation owner is mandatory',()=>{const f=fixture();f.input.reservations.ownerId=3;assert.equal(f.read().reservations,undefined)});
test('registration alone or old key generation cannot prove FF owner',()=>{for(const patch of [{ownerVerified:false},{keyOwnerId:3},{ownerGeneration:'g0'},{cacheGeneration:'g0'}]){const f=fixture();Object.assign(f.input.ff,patch);assert.equal(f.read().ff,undefined)}});
test('fresh cache check does not renew old estimate',()=>{const f=fixture();Object.assign(f.input.ff.rows.get(2),{at:f.now-86400000,checkedAt:f.now});assert.equal(f.read().ff.rows.size,0)});
test('actual native projection consumes admitted opponent sources',()=>{const f=fixture(),{now,meta,limits}=f,source=f.read(),advice={receivedAt:meta.at,order:'attack'},decision={at:meta.at,advice,eligibleIds:[2],queueIds:[2]};const input={now,actorId:1,epoch:'e1',pageToken:'p1',identity:{id:1,member:true},verified:{id:1,war:{mode:'war',warId:5,opponentId:9,observed:meta.at}},session:{id:1,token:'fixture',expires:now+1000},scope:{actorId:1,epoch:'e1',pageToken:'p1',permitted:true,consent:true,at:meta.at},limits,sources:{...source,friendly:{...meta,rows:new Map([[1,{status:'ready',location:'Torn',observedAt:now-2000}]])},advice:{...meta,data:advice},decision:{...meta,pageToken:'p1',value:decision,personalRows:new Map([[2,{status:'ready',match:{recommended:true},reservation:{blocked:false}}]])}}};const p=projectNativeObservations(input,{place:r=>({country:r.location,phase:'present'})});assert.equal(p.observations.size,1);assert.equal(p.observations.get(2).at,now-3000);assert.equal(p.observations.get(2).reservationAt,now-5000);assert.equal(p.ff.rows.get(2).ff,1.2);input.sources.reservations.rows.clear();assert.equal(projectNativeObservations(input,{place:r=>({country:r.location,phase:'present'})}).observations.size,0)});

test('reservation evidence must match the verified opposing faction',()=>{
 for(const opponentId of [undefined,null,8,'9']){
  const f=fixture();f.input.reservations.opponentId=opponentId;
  assert.equal(f.read().reservations,undefined);
  assert.equal(f.read().diagnostics.includes('RESERVATION_EVIDENCE_UNAVAILABLE'),true);
 }
});
