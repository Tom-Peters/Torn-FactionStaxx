'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {renderAttackRuntime}=require('../development/attack-assistant/render-runtime.cjs');
const direct=require('../development/attack-assistant/browser-entry.cjs');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const bundle=()=>renderAttackRuntime(read);
const factory=()=>vm.runInNewContext(bundle()+'\nfsCreateAttackAssistantFactories();',{});
test('deterministic static candidate bundle is ASCII and has no CommonJS loader',()=>{const s=bundle();assert.equal(s,bundle());assert.doesNotMatch(s,/[^\x00-\x7f]|\brequire\s*\(|\bmodule\.exports\b/);assert.doesNotThrow(()=>new vm.Script(s))});
test('browser factory creation does not need browser globals or transport',()=>{assert.deepEqual(Object.keys(factory()).sort(),Object.keys(direct).sort())});
test('invalid dependency fails generation',()=>{assert.throws(()=>renderAttackRuntime(p=>p.endsWith('/controller.cjs')?read(p).replace("'use strict';","'use strict';\nrequire('./missing.cjs');"):read(p)),/Unexpected attack dependency/)});
test('candidate construction and callbacks remain inert before activation',async()=>{for(const api of [direct,factory()]){const entry=api.createAttackBrowserCandidate({manager:{snapshot:()=>({contexts:[],foreground:true}),subscribe:()=>()=>{}},isAdmitted:()=>false,isHostAvailable:()=>{throw Error('unexpected host read')},runtime:{current:()=>null,snapshot:()=>null},document:{},readInput:()=>{throw Error('unexpected data read')},readStatusHost:()=>{throw Error('unexpected host read')}});assert.equal(entry.adapter.id,'feature.attack-assistant');assert.equal(entry.readPlan().mounts[0].permitted,false);assert.equal(await entry.onShellTick(),false);assert.equal(entry.onNativeRefresh(),false)}});
test('runtime projection parity for missing authority',()=>{assert.equal(direct.projectRuntimeInput({},{}),null);assert.equal(factory().projectRuntimeInput({},{}),null)});

test('native input uses only captured observations and clears on authority loss',()=>{
 for(const api of [direct,factory()]){
  let admitted=true;
  const s={actorId:1,epoch:'1',pageToken:'p1',auth:'fixture',warId:5,foreground:true,now:2000000000000};
  let reads=0;
  const input=api.createNativeEvidenceInput({runtime:{current:()=>s},isAdmitted:()=>admitted,readInput:()=>{reads++;return {sources:{energy:{value:{current:999}},chain:{invented:true},history:{invented:true},friendly:{marker:1}}}}});
  let result=input.read({...s});
  assert.equal(result.sources.energy,undefined);assert.equal(result.sources.chain,undefined);assert.equal(result.sources.history,undefined);assert.equal(result.sources.friendly,undefined);
  const ticket=input.capture();assert.equal(input.record('energy',ticket,{at:s.now,source:'native-energy',value:{current:125}}),true);
  const at=s.now;s.now+=100;result=input.read({...s});assert.equal(result.sources.energy.value.current,125);assert.equal(result.sources.energy.at,at);
  admitted=false;assert.equal(input.read({...s}),null);assert.equal(reads,2);
  admitted=true;assert.equal(input.record('energy',ticket,{at:s.now,source:'native-energy',value:{current:50}}),false);
  assert.equal(input.read({...s}).sources.energy,undefined);
  input.close();assert.equal(input.capture(),null);
 }
});
test('candidate evidence hooks remain dormant without admission',()=>{
 for(const api of [direct,factory()]){
  const entry=api.createAttackBrowserCandidate({manager:{snapshot:()=>({contexts:[],foreground:true}),subscribe:()=>()=>{}},isAdmitted:()=>false,isHostAvailable:()=>false,runtime:{current:()=>{throw Error('unexpected runtime read')},snapshot:()=>null},document:{},readInput:()=>{throw Error('unexpected read')},readStatusHost:()=>null});
  assert.equal(entry.captureNativeEvidence(),null);assert.equal(entry.recordNativeEvidence('energy',{},{}),false);entry.retireNativeEvidence();assert.equal(entry.captureNativeEvidence(),null);
 }
});

test('captured roster and friendly data only enter their matching faction projections',()=>{
 for(const api of [direct,factory()]){
  const s={actorId:1,epoch:'1',pageToken:'p1',auth:'fixture',warId:5,foreground:true,now:2000000000000};
  // Construct Map in the producer's own realm using its exposed data path.
  const input=api.createNativeEvidenceInput({runtime:{current:()=>s},isAdmitted:()=>true,readInput:()=>({sourceScope:{factionId:8},verified:{war:{opponentId:9}},sources:{friendly:{fake:true}},opponentEvidence:{roster:{fake:true},policy:{marker:1}}})});
  const r=input.read({...s});assert.equal(r.sources.friendly,undefined);assert.equal(r.opponentEvidence.roster,undefined);assert.equal(r.opponentEvidence.policy,undefined);
  input.close();
 }
});

test('candidate FF owner hooks stay closed without admission or exact key',()=>{
 for(const api of [direct,factory()]){
  const s={actorId:1,epoch:'1',pageToken:'p',auth:'session',warId:5,foreground:true,now:2000000000000};
  let admitted=false,key='owned';
  const entry=api.createAttackBrowserCandidate({manager:{snapshot:()=>({contexts:[],foreground:true}),subscribe:()=>()=>{}},isAdmitted:()=>admitted,isHostAvailable:()=>false,runtime:{current:()=>s,snapshot:()=>null},document:{},readInput:()=>null,readStatusHost:()=>null,readFFState:()=>({key,cacheScope:'slot-'+key,combatEpoch:1,consent:true,enabled:true})});
  assert.equal(entry.captureFFOwner(key),null);admitted=true;
  assert.equal(entry.captureFFOwner('wrong'),null);
  const ticket=entry.captureFFOwner(key);assert.ok(ticket);
  assert.equal(entry.confirmFFOwner(ticket,{playerId:1,at:s.now,source:'torn-basic'}),true);
  assert.equal(entry.confirmFFOwner(ticket,{playerId:1,at:s.now,source:'torn-basic'}),false);
  const late=entry.captureFFOwner(key);key='new';assert.equal(entry.confirmFFOwner(late,{playerId:1,at:s.now,source:'torn-basic'}),false);
  entry.retireNativeEvidence();assert.equal(entry.captureFFOwner(key),null);
 }
});

test('raw reservation input cannot bypass captured member-safe evidence',()=>{
 for(const api of [direct,factory()]){
  const s={actorId:1,epoch:'1',pageToken:'p1',auth:'fixture',warId:5,foreground:true,now:2000000000000};
  const input=api.createNativeEvidenceInput({runtime:{current:()=>s},isAdmitted:()=>true,readInput:()=>({sourceScope:{factionId:8},verified:{war:{opponentId:9}},opponentEvidence:{reservations:{fake:true}}})});
  assert.equal(input.read({...s}).opponentEvidence.reservations,undefined);
  const body={asOf:s.now,phase:{mode:'war',warId:5,opponentId:9},roster:{rosterFresh:true,planAvailable:true,rows:[{id:2,reservation:false,assignmentRole:'primary'}]}};
  assert.equal(input.record('reservations',input.capture(),{at:s.now,body,opponentId:9}),true);
  assert.equal(input.read({...s}).opponentEvidence.reservations.rows.get(2).blocked,false);
  input.close();
 }
});
