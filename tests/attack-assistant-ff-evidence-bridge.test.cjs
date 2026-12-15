'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createFFEvidenceBridge}=require('../development/attack-assistant/ff-evidence-bridge.cjs');
const {projectOpponentSources}=require('../development/attack-assistant/opponent-sources.cjs');
function fixture(){
 const s={actorId:1,epoch:'e1',auth:'session-secret',key:'key-secret',cacheScope:'device-slot',combatEpoch:2,foreground:true,consent:true,enabled:true,now:2000000000000};
 const b=createFFEvidenceBridge({current:()=>s}),rows=new Map([[2,{ff:1,at:s.now-1000,updatedAt:s.now-2000,total:123,checkedAt:s.now}],[3,{ff:1.5,at:s.now-1000}]]);
 const prove=()=>b.confirmOwner(b.capture(),{playerId:s.actorId,at:s.now,source:'torn-basic'});
 return {s,b,rows,prove};
}
test('registration alone cannot prove ownership',()=>{const {s,b,rows}=fixture();assert.equal(b.snapshot(rows),null);assert.equal(b.confirmOwner(b.capture(),{playerId:1,at:s.now,source:'ff-registration'}),false);assert.equal(b.snapshot(rows),null)});
test('fresh Torn identity enables scoped estimates without exposing secrets',()=>{const {b,rows,prove}=fixture();assert.equal(prove(),true);const out=b.snapshot(rows);assert.equal(out.keyOwnerId,1);assert.equal(out.ownerGeneration,out.cacheGeneration);assert.deepEqual(out.rows.get(2),{ff:1,at:rows.get(2).at,updatedAt:rows.get(2).updatedAt});assert.equal(JSON.stringify(out).includes('secret'),false);out.rows.get(2).ff=3;assert.equal(b.snapshot(rows).rows.get(2).ff,1)});
test('key, cache, consent and account transitions invalidate proof and pending tickets',()=>{for(const [k,v] of [['key','other'],['cacheScope','other-slot'],['actorId',4],['epoch','e2'],['auth','other'],['combatEpoch',3],['foreground',false],['consent',false],['enabled',false]]){const {s,b,rows,prove}=fixture();assert.equal(prove(),true);const t=b.capture();s[k]=v;assert.equal(b.snapshot(rows),null);assert.equal(b.confirmOwner(t,{playerId:s.actorId,at:s.now,source:'torn-basic'}),false)}});
test('wrong owner, stale proof, and replayed ticket fail closed',()=>{const {s,b,rows,prove}=fixture();const t=b.capture();assert.equal(b.confirmOwner(t,{playerId:7,at:s.now,source:'torn-basic'}),false);assert.equal(b.confirmOwner(t,{playerId:1,at:s.now,source:'torn-basic'}),false);assert.equal(prove(),true);s.now+=300000;assert.equal(b.snapshot(rows),null)});
test('existing opponent projection uses original estimate ages and owner generation',()=>{const {s,b,rows,prove}=fixture();assert.equal(prove(),true);rows.set(4,{ff:1,at:s.now-86400000,checkedAt:s.now});rows.set(5,{ff:1,at:s.now+1});const ff=b.snapshot(rows),scope={actorId:1,epoch:'e1',warId:5,opponentId:9,ffGeneration:ff.ownerGeneration},limits={authorizationMs:300000,ffMs:86400000,ffSourceMs:28*86400000};const out=projectOpponentSources({scope,now:s.now,limits,ff});assert.equal(out.ff.rows.get(2).ff,1);assert.equal(out.ff.rows.get(2).at,rows.get(2).at);assert.equal(out.ff.rows.has(4),false);assert.equal(out.ff.rows.has(5),false);scope.ffGeneration='wrong';assert.equal(projectOpponentSources({scope,now:s.now,limits,ff}).ff,undefined)});
test('explicit transition and close revoke all proof',()=>{const {b,rows,prove}=fixture();assert.equal(prove(),true);b.transition();assert.equal(b.snapshot(rows),null);assert.equal(prove(),true);b.close();assert.equal(b.capture(),null);assert.equal(b.snapshot(rows),null)});

test('delayed older success cannot restore ownership after a newer rejection',()=>{
 const {s,b,rows}=fixture(),old=b.capture();s.now++;const newer=b.capture();
 assert.equal(b.confirmOwner(newer,{playerId:7,at:s.now,source:'torn-basic'}),false);
 assert.equal(b.confirmOwner(old,{playerId:1,at:s.now,source:'torn-basic'}),false);
 assert.equal(b.snapshot(rows),null);
});
test('delayed older rejection cannot erase newer proof or extend its timestamp',()=>{
 const {s,b,rows}=fixture(),old=b.capture(),alsoOld=b.capture();s.now++;const newer=b.capture(),at=s.now;
 assert.equal(b.confirmOwner(newer,{playerId:1,at,source:'torn-basic'}),true);s.now++;
 assert.equal(b.confirmOwner(old,{playerId:7,at:s.now,source:'torn-basic'}),false);
 assert.equal(b.confirmOwner(alsoOld,{playerId:1,at:s.now,source:'torn-basic'}),false);
 assert.equal(b.snapshot(rows).at,at);
});
test('same millisecond dispatches retain order and transition retires outstanding tickets',()=>{
 const {s,b,rows}=fixture(),old=b.capture(),newer=b.capture();
 assert.equal(b.confirmOwner(newer,{playerId:7,at:s.now,source:'torn-basic'}),false);
 assert.equal(b.confirmOwner(old,{playerId:1,at:s.now,source:'torn-basic'}),false);
 const pending=b.capture();b.transition();const fresh=b.capture();
 assert.equal(b.confirmOwner(fresh,{playerId:1,at:s.now,source:'torn-basic'}),true);
 assert.equal(b.confirmOwner(pending,{playerId:7,at:s.now,source:'torn-basic'}),false);
 assert.equal(b.snapshot(rows).at,s.now);
});
