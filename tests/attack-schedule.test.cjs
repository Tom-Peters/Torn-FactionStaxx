'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {projectNativeObservations}=require('../development/attack-assistant/native-observations.cjs');
const {adaptExistingFS}=require('../development/attack-assistant/fs-adapter.cjs');
const {topBarModel}=require('../development/attack-assistant/top-bar.cjs');
const now=1800000000000,actorId=23,epoch='1',pageToken='a';
const limits={orderMs:90000,scheduleMs:360000,authorizationMs:60000,locationMs:15000};
const schedule={phase:'preparation',mode:'preparing',warId:7,opponentId:33,startAt:now+600000,observed:now-299000};
function sample(war,agreed=true){
 const scope={actorId,epoch,pageToken,permitted:true,consent:true,at:now};
 const session={id:actorId,token:'test',expires:now+20000,authenticated:true};
 const verified={id:actorId,permissions:['personal','war','status_bar'],war,outsideSchedule:agreed,phaseHint:war.mode};
 const ownLocation={actorId,epoch,verified:true,at:now,source:'torn-own-basic',state:'ready'};
 const obs=projectNativeObservations({actorId,epoch,pageToken,now,scope,session,limits,verified,identity:{member:true,id:actorId},sources:{ownLocation}}, {});
 return adaptExistingFS({...obs,now},{});
}
test('Chain and Mug work across a full preparation refresh interval without redating observations',()=>{
 for(const mode of ['preparing','stacking'])for(const age of [1,89999,90000,120000,299999,300000,359999]){
  const s=sample({...schedule,mode,observed:now-age});
  assert.equal(s.war.at,now-age);
  assert.equal(s.actor.location,'Torn');
  for(const preferredMode of ['chain','mug']){
   const view=topBarModel({...s,now,limits,preferences:{preferredMode,enabled:true,showTopBar:true}},m=>({mode:m.mode,queue:[]}));
   assert.equal(view.mode,preferredMode);
   assert.equal(view.canOpen,false);
  }
 }
});
test('missing, expired, future-dated, unagreed or started schedules cannot extend availability',()=>{
 for(const patch of [{observed:null},{observed:now+1},{observed:now-360000},{warId:null},{opponentId:null},{startAt:now},{startAt:now-1},{phase:'unknown'},{mode:'war'}]){
  const s=sample({...schedule,...patch});
  assert.equal(s.war,null);
  assert.equal(s.actor.location,undefined);
 }
 assert.equal(sample(schedule,false).war,null);
});
test('active orders, peace and other modes keep their short expiry',()=>{
 assert.equal(sample({...schedule,phase:'war',mode:'war'},false).war,null);
 assert.equal(sample({phase:'training',mode:'peace',observed:now-120000},false).war,null);
 for(const preferredMode of ['war','retaliation','manual','overseas']){
  const s=sample(schedule);
  const view=topBarModel({...s,now,limits,preferences:{preferredMode,enabled:true,showTopBar:true}},()=>assert.fail());
  assert.equal(view.mode,null);
 }
});
