'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {projectNativeObservations}=require('../development/attack-assistant/native-observations.cjs');
function fixtures(project,check){
 const now=200000000,actorId=1,warId=5,epoch='1',pageToken='p1';
 const limits={authorizationMs:60000,energyMs:10000,locationMs:25000,chainMs:90000,ffMs:86400000,ffSourceMs:28*86400000,fightMs:5000,historyMs:300000,orderMs:90000,statusMs:25000,relationshipMs:25000,reservationMs:60000};
 function setup(){
  const meta={actorId,epoch,verified:true,at:now-1000},advice={receivedAt:meta.at,order:'attack'},decision={at:meta.at,advice,eligibleIds:[2],queueIds:[2]};
  const input={now,actorId,epoch,pageToken,identity:{id:1,member:true},verified:{id:1,war:{mode:'war',warId,opponentId:9,observed:now-2000}},session:{id:1,token:'fixture',expires:now+1000},scope:{actorId,epoch,pageToken,permitted:true,consent:true,at:now-1000},limits,sources:{
   energy:{...meta,source:'torn-bars',value:{current:125}},
   friendly:{...meta,warId,rows:new Map([[1,{status:'ready',observedAt:now-3000,country:'Torn'}]])},
   chain:{...meta,warId,value:{source:'api',count:55,cooldown:0,remaining:60}},
   ff:{...meta,keyOwnerId:1,ownerVerified:true,keyGenerationVerified:true,rows:new Map([[2,{ff:1.25,at:now-4000,total:123}]])},
   combat:{...meta,source:'explicit-native-combat-state',pageToken,state:'idle'},
   history:{...meta,source:'torn-personal-attacks-raw',complete:true,records:[{attackId:8,attackerId:1,defenderId:2,endedAt:now-10000,result:'Attacked'}]},
   advice:{...meta,warId,data:advice},
   decision:{...meta,warId,pageToken,value:decision,personalRows:new Map([[2,{status:'ready',match:{recommended:true},reservation:{blocked:false}}]])},
   enemies:{...meta,warId,rows:new Map([[2,{status:'ready',country:'Torn',factionId:9,excluded:false,difficulty:'standard',observedAt:now-4000,relationshipAt:now-5000}]])},
   reservations:{...meta,warId,rows:new Map([[2,{blocked:false,at:now-6000}]])}
  }};
  const read=()=>project(input,{place:r=>({country:r.country,phase:r.phase||'present'})});
  return {input,read,s:input.sources};
 }
 const cases=[
 ['verified snapshot maps original energy timestamp',()=>{const x=setup().read();return x.energy.at===now-1000&&x.energy.value===125}],
 ['roster retains original location observation',()=>setup().read().location.at===now-3000],
 ['source chain remaining not re-aged at render',()=>{const x=setup().read();return x.chain.at===now-1000&&x.chain.value.remaining===60}],
 ['FF whitelist removes total stats',()=>!Object.hasOwn(setup().read().ff.rows.get(2),'total')],
 ['owner proof mandatory',()=>{const x=setup();x.s.ff.ownerVerified=false;return !x.read().ff}],
 ['key generation proof mandatory',()=>{const x=setup();x.s.ff.keyGenerationVerified=false;return !x.read().ff}],
 ['24 hour FF boundary excluded',()=>{const x=setup();x.s.ff.rows.get(2).at=now-86400000;return x.read().ff.rows.size===0}],
 ['unknown combat does not become idle',()=>{const x=setup();delete x.s.combat;return !x.read().combat}],
 ['history cache is not native state',()=>{const x=setup();x.s.combat.source='personal-fight-cache';return !x.read().combat}],
 ['history requires actual ended time',()=>{const x=setup();delete x.s.history.records[0].endedAt;const r=x.read().attackEvidence;return !r.complete&&r.records.length===0}],
 ['legacy compact history excluded',()=>{const x=setup();x.s.history.source='legacy-personal-fights';return !x.read().attackEvidence}],
 ['no mixed account',()=>{const x=setup();x.input.session.id=2;return x.read()===null}],
 ['stale auth blocked',()=>{const x=setup();x.input.scope.at=1;return x.read()===null}],
 ['stale source energy excluded',()=>{const x=setup();x.s.energy.at=now-10000;return !x.read().energy}],
 ['render-only energy timestamp not trusted',()=>{const x=setup();x.s.energy.source='resource-cache-render';return !x.read().energy}],
 ['ready target keeps separate evidence ages',()=>{const o=setup().read().observations.get(2);return o.at===now-4000&&o.relationshipAt===now-5000&&o.reservationAt===now-6000}],
 ['unknown reservation never grants',()=>{const x=setup();x.s.reservations.rows.get(2).blocked=null;return x.read().observations.size===0}],
 ['wrong opponent faction rejected',()=>{const x=setup();x.s.enemies.rows.get(2).factionId=8;return x.read().observations.size===0}],
 ['different location rejected',()=>{const x=setup();x.s.enemies.rows.get(2).country='Japan';return x.read().observations.size===0}],
 ['wrong war excludes tactical rows',()=>{const x=setup();x.s.decision.warId=6;return x.read().observations.size===0}],
 ['stale decision excludes tactical rows',()=>{const x=setup();x.s.decision.at=now-3000;return x.read().observations.size===0}],
 ['stale phase does not infer peace',()=>{const x=setup();x.input.verified.war.observed=now-90000;return !Object.hasOwn(x.read(),'warActive')}],
 ['future roster timestamp not accepted',()=>{const x=setup();x.s.friendly.rows.get(1).observedAt=now+1;return !x.read().location}]
 ];for(const [n,f] of cases)check(n,f);
}
fixtures(projectNativeObservations,(n,f)=>{let result,err;try{result=f()}catch(e){err=e}test(n,()=>{if(err)throw err;assert.equal(result,true)})});
