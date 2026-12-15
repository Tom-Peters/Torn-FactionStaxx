'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createPilotSettings}=require('./module-pilot-settings.cjs');
const {PILOT_ID}=require('./module-preference-pilot-scope.cjs');
function fixture(){
 const token='a'.repeat(64),calls=[];
 let state={pilotEnabled:true,pilotPlayerId:123,identity:{id:123,member:true},verified:{id:123,permissions:['personal','status_bar']},session:{id:123,token,expires:2000},connectionConsent:true,preferenceConsent:true,connectionEpoch:1,consentEpoch:1};
 let record={userId:'123',version:1,revision:0,values:{future:true}};
 const pilot=createPilotSettings({readState:()=>state,now:()=>1000,request:async(route,method,auth,body)=>{
  calls.push({route,method,body});
  if(method==='PUT'){
   assert.equal(body.expectedRevision,record.revision);
   record={...record,revision:record.revision+1,values:{...record.values,...body.patch}};
  }
  return structuredClone(record);
 }});
 return {pilot,calls,change:patch=>{state={...state,...patch};},record:()=>record};
}
test('pilot composition does not fetch or change presentation before explicit load',async()=>{
 const f=fixture();
 assert.equal(f.pilot.presentationPreference(),null);assert.equal(f.calls.length,0);
 const loaded=await f.pilot.controller.load();
 assert.equal(loaded.status,'READY');assert.equal(loaded.groups[0].rows.length,1);assert.equal(f.pilot.presentationPreference(),true);
 assert.equal(f.calls.length,1);
});
test('explicit pilot change patches only its setting and retains unknown fields',async()=>{
 const f=fixture();await f.pilot.controller.load();
 const saved=await f.pilot.controller.change(PILOT_ID,false);
 assert.equal(saved.status,'SAVED');assert.equal(f.pilot.presentationPreference(),false);
 assert.deepEqual(f.calls.filter(c=>c.method==='PUT').map(c=>Object.entries(c.body.patch)),[[[PILOT_ID,false]]]);
 assert.equal(f.record().values.future,true);
});
test('consent withdrawal and connection changes clear presentation override without writing defaults',async()=>{
 const f=fixture();await f.pilot.controller.load();await f.pilot.controller.change(PILOT_ID,false);
 const count=f.calls.length;f.change({preferenceConsent:false,consentEpoch:2});
 assert.equal(f.pilot.presentationPreference(),null);assert.equal(f.pilot.controller.snapshot().groups.length,0);
 await f.pilot.controller.change(PILOT_ID,true);assert.equal(f.calls.length,count);
 f.change({preferenceConsent:true,consentEpoch:3});
 assert.equal(f.pilot.presentationPreference(),null);await f.pilot.controller.load();assert.equal(f.pilot.presentationPreference(),false);
 f.change({connectionEpoch:2});assert.equal(f.pilot.presentationPreference(),null);
});
