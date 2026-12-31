'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createAttackRuntimeServices}=require('../development/attack-assistant/runtime-services.cjs');
async function fixtures(factory,check){
 const now=200000000,auth='a'.repeat(64);
 function setup(){
  let s={pilotEnabled:true,pilotPlayerId:1,identity:{id:1,member:true},verified:{id:1,permissions:['personal','status_bar','war'],war:{mode:'war',warId:5,observed:now}},session:{id:1,token:auth,expires:now+600000},connectionConsent:true,featureConsent:true,connectionEpoch:1,consentEpoch:1,foreground:true,pageToken:'p1'},time=now,calls=[],hook=null;
  const service=factory({readState:()=>s,clock:()=>time,policy:{record(r,a){if(r.actorId!==a)throw Error();return r}},request:async(route,method,token,body)=>{calls.push({route,method,token,body});if(hook)await hook(route);return route==='attack-preferences'?{actorId:1,version:1,revision:1,values:{enabled:true}}:route==='attack-war-policy'?{warId:5,revision:1,canEdit:false,policy:{mode:'below',maxSeconds:60}}:route==='attack-discovery'?{actorId:1,warId:5,at:now,value:{state:'available',source:'personal-faction-archive',actionable:false,coverage:'partial',candidates:[]}}:{warId:5,scope:'mine',intentAttribution:'unavailable',at:now,rows:[{player:1}]};}});
  return {service,calls,set:v=>s={...s,...v},war:v=>s={...s,verified:{...s.verified,war:v}},advance:ms=>time+=ms,hook:f=>hook=f};
 }
 const cases=[
 ['provisional preferences expire without a refresh and never survive a denied or failed read',async()=>{
  const raw={actorId:1,version:1,revision:1,values:{enabled:true}};
  const a=setup();
  if(!a.service.acceptPreferences(raw,now,true)||!a.service.snapshot().preferenceRecord)return false;
  a.advance(30001);
  if(a.service.snapshot().preferenceRecord||a.service.acceptPreferences(raw,now,true))return false;
  for(const status of [403,503]){
   const x=setup();x.service.acceptPreferences(raw,now,true);
   x.hook(()=>{throw Object.assign(Error(),{status})});
   if(await x.service.load('preferences')||x.service.snapshot().preferenceRecord)return false;
  }
  return true;
 }],
 ['diagnostics initially distinguish not loaded without a request',()=>{const x=setup();return x.service.snapshot().diagnostics.sources.preferences.status==='not-loaded'&&x.calls.length===0}],
 ['diagnostics preserve original record age then mark stale',async()=>{const x=setup();await x.service.load('policy');x.advance(5000);const a=x.service.snapshot().diagnostics.sources.policy;x.advance(85001);const b=x.service.snapshot().diagnostics.sources.policy;return a.status==='ready'&&a.ageMs===5000&&b.status==='stale'&&b.ageMs===90001}],
 ['diagnostics distinguish load failures and hide raw error',async()=>{const x=setup();for(const [status,expected] of [[403,'access-required'],[503,'unavailable'],[500,'failed']]){x.hook(()=>{throw Object.assign(Error('secret token'),{status})});await x.service.load('preferences');const d=x.service.snapshot().diagnostics;if(d.sources.preferences.status!==expected||JSON.stringify(d).includes('secret'))return false;}return true}],
 ['diagnostics show pending without duplicate request',async()=>{const x=setup();let done;x.hook(()=>new Promise(r=>done=r));const p=x.service.load('preferences');const a=x.service.snapshot().diagnostics.sources.preferences;const again=await x.service.load('preferences');done();await p;return a.status==='loading'&&!again&&x.calls.length===1&&x.service.snapshot().diagnostics.sources.preferences.status==='ready'}],
 ['diagnostic failure scoped to old war',async()=>{const x=setup();x.hook(()=>{throw Error('offline')});await x.service.load('policy');x.war({mode:'war',warId:6,observed:now});return x.service.snapshot().diagnostics.sources.policy.status==='not-loaded'}],
 ['diagnostics cleared on account epoch change',async()=>{const x=setup();await x.service.load('preferences');x.set({connectionEpoch:2});return x.service.snapshot().diagnostics.sources.preferences.status==='not-loaded'}],
 ['temporary provider failure retains fresh preferences without renewing age',async()=>{const x=setup();await x.service.load('preferences');x.advance(10000);x.hook(()=>{throw Object.assign(Error('unavailable'),{status:503})});if(await x.service.load('preferences'))return false;const a=x.service.snapshot();if(!a.preferenceRecord||a.diagnostics.sources.preferences.retained!==true||a.diagnostics.sources.preferences.ageMs!==10000)return false;x.advance(290001);const b=x.service.snapshot();return b.preferenceRecord===null&&b.diagnostics.sources.preferences.retained===false}],
 ['recovery replaces retained preferences and clears failure',async()=>{const x=setup();await x.service.load('preferences');x.hook(()=>{throw Object.assign(Error('rate limited'),{status:429})});await x.service.load('preferences');x.advance(1000);x.hook(null);return await x.service.load('preferences')&&x.service.snapshot().diagnostics.sources.preferences.status==='ready'&&x.service.snapshot().diagnostics.sources.preferences.ageMs===0}],
 ['authorization failure discards cached preferences',async()=>{const x=setup();await x.service.load('preferences');x.hook(()=>{throw Object.assign(Error('denied'),{status:403})});await x.service.load('preferences');return x.service.snapshot().preferenceRecord===null}],
 ['temporary outage never retains war policy',async()=>{const x=setup();await x.service.load('policy');x.hook(()=>{throw Object.assign(Error('offline'),{status:503})});await x.service.load('policy');return x.service.snapshot().leadership===null}],
 ['old war request cannot reappear after observed war changes away and back',async()=>{const x=setup();let done;x.hook(()=>new Promise(r=>done=r));const pending=x.service.load('policy');x.war({mode:'war',warId:6,observed:now});if(x.service.snapshot().diagnostics.sources.policy.status!=='not-loaded')return false;x.war({mode:'war',warId:5,observed:now});x.service.snapshot();done();return !await pending&&x.service.snapshot().leadership===null&&x.service.snapshot().diagnostics.sources.policy.status==='not-loaded'}],
 ['old war pending load cannot prevent new war load',async()=>{const x=setup();let done;x.hook(()=>new Promise(r=>done=r));const pending=x.service.load('policy');x.war({mode:'war',warId:6,observed:now});x.hook(null);await x.service.load('policy');done();await pending;return x.calls.length===2&&x.service.snapshot().leadership===null}],
 ['construction inert',()=>setup().calls.length===0],
 ['verified pilot only',()=>{const x=setup();x.set({pilotEnabled:false});return x.service.current()===null}],
 ['connection consent required',()=>{const x=setup();x.set({connectionConsent:false});return x.service.current()===null}],
 ['feature consent required',()=>{const x=setup();x.set({featureConsent:false});return x.service.current()===null}],
 ['unexpired exact member session required',()=>{const x=setup();x.set({session:{id:2,token:auth,expires:now+1000}});return x.service.current()===null}],
 ['explicit preferences load',async()=>{const x=setup();return await x.service.load('preferences')&&x.service.snapshot().preferenceRecord.values.enabled===true}],
 ['no other route allowed',async()=>{const x=setup();try{await x.service.request('session','PUT',auth,{});return false}catch(e){return e.status===403&&x.calls.length===0}}],
 ['no unauthorized all report',async()=>{const x=setup();try{await x.service.request('attack-contribution?scope=all','GET',auth,null);return false}catch(e){return e.status===403&&x.calls.length===0}}],
 ['war policy observation preserved',async()=>{const x=setup();await x.service.load('policy');x.advance(5000);return x.service.snapshot().leadership.at===now}],
 ['seed envelope scoped to current war',async()=>{const x=setup();await x.service.load('seeds');return x.service.snapshot().historicalSeeds.warId===5}],
 ['war change clears war caches',async()=>{const x=setup();await x.service.load('policy');await x.service.load('seeds');x.war({mode:'war',warId:6,observed:now});return !x.service.snapshot().leadership&&!x.service.snapshot().historicalSeeds}],
 ['old response discarded on connection change',async()=>{const x=setup();x.hook(()=>x.set({connectionEpoch:2}));return !await x.service.load('preferences')&&!x.service.snapshot().preferenceRecord}],
 ['background no new read',async()=>{const x=setup();x.set({foreground:false});return !await x.service.load('preferences')&&x.calls.length===0}],
 ['stale policy hidden',async()=>{const x=setup();await x.service.load('policy');x.advance(90001);return x.service.snapshot().leadership===null}],
 ['personal contribution projected',async()=>{const x=setup();return await x.service.load('contribution')&&x.service.snapshot().contribution.rows[0].player===1}],
 ['invalidated cache remains empty',async()=>{const x=setup();await x.service.load('preferences');x.service.invalidate();return x.service.snapshot().preferenceRecord===null}],
 ['disposed denies scope',()=>{const x=setup();x.service.dispose();return x.service.current()===null}]
 ];for(const [n,f] of cases)await check(n,f);
}
test('attack runtime services',async t=>{await fixtures(createAttackRuntimeServices,async(n,f)=>{await t.test(n,async()=>assert.equal(await f(),true));});});
test('runtime request guard rechecks authority at original dispatch and rejects late responses',async()=>{
 let allowed=true,dispatchGuard,resolve;
 const token='a'.repeat(64),now=200000000;
 const state={pilotEnabled:true,pilotPlayerId:1,identity:{id:1,member:true},verified:{id:1,permissions:['personal','status_bar','war']},session:{id:1,token,expires:now+600000},connectionConsent:true,featureConsent:true,connectionEpoch:1,consentEpoch:1,foreground:true,pageToken:'p1'};
 const service=createAttackRuntimeServices({readState:()=>({...state,featureConsent:allowed}),clock:()=>now,policy:{record:r=>r},request:(_r,_m,_a,_b,guard)=>{dispatchGuard=guard;return new Promise(r=>resolve=r);}});
 const pending=service.request('attack-preferences','GET',token,null);assert.equal(dispatchGuard(),true);
 allowed=false;assert.equal(dispatchGuard(),false);resolve({});await assert.rejects(pending,e=>e.status===403);
});
