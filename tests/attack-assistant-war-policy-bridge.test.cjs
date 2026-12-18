'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createWarPolicyBridge}=require('../development/attack-assistant/war-policy-bridge.cjs');
const {createAttackRuntimeServices}=require('../development/attack-assistant/runtime-services.cjs');
function fixture(group='inner_circle'){
 const now=200000000,auth='a'.repeat(64);
 let clock=now,visible=true,view=null,hook=null,calls=[],destroyed=0;
 const permissions=['personal','status_bar','war','orders','stats_all','activity_all','reports','review'];
 let s={pilotEnabled:true,pilotPlayerId:1,factionId:9,identity:{id:1,member:true},verified:{id:1,groups:[group],permissions,war:{mode:'war',warId:5,opponentId:10,observed:now}},session:{id:1,token:auth,expires:now+600000},connectionConsent:true,featureConsent:true,attackDeveloperOptIn:true,connectionEpoch:1,consentEpoch:1,foreground:true,pageToken:'p1'};
 let remote={warId:5,revision:1,policy:{mode:'never'},canEdit:true};
 const runtime=createAttackRuntimeServices({readState:()=>s,clock:()=>clock,policy:{record:x=>x},request:async(route,method,token,body,guard)=>{calls.push({route,method,body,guard});if(hook)await hook(guard,method);if(!guard())throw Object.assign(Error('Denied'),{status:403});if(method==='PUT')remote={...remote,revision:remote.revision+1,policy:body.policy};return remote;}});
 const bridge=createWarPolicyBridge({runtime,readAuthority:()=>s,readVisible:()=>visible,mount:({session})=>{view=session;return {refresh(){},destroy(){destroyed++;}}}});
 return {bridge,calls,session:()=>view,show:v=>{visible=v;bridge.refresh();},set:v=>s={...s,...v},war:id=>s={...s,verified:{...s.verified,war:{...s.verified.war,warId:id}}},advance:ms=>clock+=ms,hook:f=>hook=f,destroyed:()=>destroyed};
}
test('Client policy bridge uses real runtime scheduler, no passive read',async()=>{
 const x=fixture();assert.equal(x.bridge.refresh(),true);assert.equal(x.calls.length,0);
 await x.session().load();assert.equal(x.calls.length,1);assert.equal(x.calls[0].route,'attack-war-policy');assert.equal(x.bridge.projection().mode,'never');
 await x.session().save({warId:5,expectedRevision:1,policy:{mode:'below',maxSeconds:30}});
 assert.equal(x.calls.length,3);assert.equal(x.calls[2].method,'PUT');assert.equal(x.bridge.projection().maxSeconds,30);
 x.show(false);assert.equal(x.destroyed(),1);assert.equal(x.bridge.projection().maxSeconds,30);
 x.advance(90001);assert.equal(x.bridge.projection(),null);
});
test('member read is permitted but write cannot reach the scheduler',async()=>{
 const x=fixture('member');x.bridge.refresh();await x.session().load();assert.equal(x.session().snapshot().canEdit,false);await x.session().save({warId:5,expectedRevision:1,policy:{mode:'always'}});assert.equal(x.calls.length,1);
});
test('closing Settings during a queued request revokes final dispatch even if reopened',async()=>{
 const x=fixture();x.bridge.refresh();let finish,allowed;
 x.hook(async guard=>{await new Promise(r=>finish=r);allowed=guard();});
 const pending=x.session().load();x.show(false);x.show(true);finish();await pending;
 assert.equal(allowed,false);assert.equal(x.bridge.projection(),null);
});
test('war or account change invalidates pending and cached projections',async()=>{
 const x=fixture();x.bridge.refresh();await x.session().load();x.war(6);assert.equal(x.bridge.projection(),null);x.war(5);assert.equal(x.bridge.projection(),null);
 x.show(true);await x.session().load();x.set({connectionEpoch:2});assert.equal(x.bridge.projection(),null);
});
test('no policy view without developer opt-in, active war or foreground',()=>{
 const x=fixture();x.set({attackDeveloperOptIn:false});assert.equal(x.bridge.refresh(),false);x.set({attackDeveloperOptIn:true,foreground:false});assert.equal(x.bridge.refresh(),false);assert.equal(x.calls.length,0);
});

test('observed foreground loss retires policy even when scope is restored',async()=>{
 const x=fixture();x.bridge.refresh();await x.session().load();assert.ok(x.bridge.projection());x.set({foreground:false});assert.equal(x.bridge.projection(),null);x.set({foreground:true});assert.equal(x.bridge.projection(),null);
});

test('backend disabled or unavailable clears policy rather than using stale authorisation',async()=>{
 const x=fixture();x.bridge.refresh();await x.session().load();assert.ok(x.bridge.projection());x.hook(()=>{throw Object.assign(Error('Not found'),{status:404});});await x.session().load();assert.equal(x.session().snapshot().status,'UNAVAILABLE');assert.equal(x.bridge.projection(),null);
});
test('role change after queued save prevents dispatch',async()=>{
 const x=fixture();x.bridge.refresh();await x.session().load();let release,allowed;
 x.hook(async(guard,method)=>{if(method==='PUT'){await new Promise(r=>release=r);allowed=guard();}});
 const pending=x.session().save({warId:5,expectedRevision:1,policy:{mode:'always'}});
 while(!release)await Promise.resolve();x.set({verified:{id:1,groups:['member'],permissions:['personal','status_bar','war','orders','stats_all','activity_all','reports','review'],war:{mode:'war',warId:5,opponentId:10,observed:200000000}}});release();await pending;assert.equal(allowed,false);assert.equal(x.bridge.projection(),null);
});
