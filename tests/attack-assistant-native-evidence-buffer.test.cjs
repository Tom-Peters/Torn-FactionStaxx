'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createNativeEvidenceBuffer}=require('../development/attack-assistant/native-evidence-buffer.cjs');
function fixture(){
 const s={actorId:1,epoch:'1',pageToken:'p1',auth:'fixture',warId:5,foreground:true,now:2000000000000};
 const b=createNativeEvidenceBuffer({current:()=>s});
 const energy=(ticket,at,current)=>b.record('energy',ticket,{at,source:'native-energy',value:{current}});
 return {s,b,energy};
}
test('only captured original observation is admitted; snapshot is detached',()=>{
 const {s,b,energy}=fixture(),ticket=b.capture();const at=s.now;
 assert.deepEqual(Object.keys(ticket),[]);assert.equal(energy({},at,25),false);
 assert.equal(energy(ticket,at,25),true);s.now+=100;
 const value=b.snapshot();assert.equal(value.energy.at,at);assert.equal(value.energy.value.current,25);
 value.energy.value.current=999;assert.equal(b.snapshot().energy.value.current,25);
 assert.equal(JSON.stringify(b.snapshot()).includes('fixture'),false);
});
test('late and equal timestamp completions cannot replace newer evidence',()=>{
 const {s,b,energy}=fixture(),old=b.capture();s.now+=100;const newer=b.capture();
 assert.equal(energy(newer,s.now,50),true);
 assert.equal(energy(old,s.now-50,25),false);assert.equal(energy(old,s.now,75),false);
 assert.equal(b.snapshot().energy.value.current,50);
});
test('all authority and page changes retire captured responses and evidence',()=>{
 for(const [key,value] of [['actorId',2],['epoch','2'],['pageToken','p2'],['auth','other'],['warId',6],['foreground',false]]){
  const {s,b,energy}=fixture(),ticket=b.capture();assert.equal(energy(ticket,s.now,25),true);
  s[key]=value;assert.deepEqual(b.snapshot(),{});s[key]=key==='actorId'?1:key==='epoch'?'1':key==='pageToken'?'p1':key==='auth'?'fixture':key==='warId'?5:true;
  assert.equal(energy(ticket,s.now,50),false);assert.deepEqual(b.snapshot(),{});
 }
});
test('explicit transition and close invalidate pending tickets even with identical scope',()=>{
 const {s,b,energy}=fixture(),old=b.capture();b.transition();assert.equal(energy(old,s.now,25),false);
 const next=b.capture();assert.equal(energy(next,s.now,25),true);b.close();
 assert.equal(b.capture(),null);assert.equal(energy(next,s.now,50),false);assert.deepEqual(b.snapshot(),{});
});
test('chain and history retain original timestamps and no fabricated coverage',()=>{
 const {s,b}=fixture(),ticket=b.capture(),at=s.now;
 assert.equal(b.record('chain',ticket,{at,value:{count:50,cooldown:0,timeout:60}}),true);
 assert.equal(b.record('history',ticket,{at,body:{attacks:[{id:7,attacker_id:1,defender_id:2,ended:1999999999,result:'Lost'}]}}),true);
 s.now+=1000;const snapshot=b.snapshot();assert.equal(snapshot.chain.at,at);assert.equal(snapshot.chain.value.remaining,60);
 assert.equal(snapshot.history.complete,false);assert.equal(snapshot.history.records.length,1);
 assert.equal(b.record('unknown',ticket,{at}),false);
});

test('roster evidence is detached, scoped and does not imply target policy',()=>{
 const {s,b}=fixture(),ticket=b.capture(),at=s.now,rows=new Map([[2,{status:'hospital',location:'Torn',until:at+60000,apiKey:'secret',observedAt:1}],[3,{status:'ready',locationProvisional:true}],[4,{status:'away',destination:'Japan'}]]);
 assert.equal(b.record('roster',ticket,{at,source:'core-war-roster',factionId:9,rows}),true);
 const r=b.snapshot().roster;assert.equal(r.factionId,9);assert.equal(r.rows.size,2);assert.equal(r.rows.get(2).until,at+60000);assert.equal(r.rows.get(2).observedAt,1);assert.equal(r.rows.get(2).placeObservedAt,1);assert.equal(r.rows.get(2).apiKey,undefined);assert.equal(r.rows.get(2).excluded,undefined);assert.equal(r.rows.get(2).reservation,undefined);assert.equal(r.rows.get(4).destination,'Japan');
 r.rows.get(2).status='ready';assert.equal(b.snapshot().roster.rows.get(2).status,'hospital');
 s.warId=6;assert.equal(b.snapshot().roster,undefined);
});

test('member-safe reservation snapshot preserves explicit decisions and expires claims',()=>{
 const {s,b}=fixture(),at=s.now;
 const rows=[{id:2,reservation:false,assignmentRole:'primary',claim:null},{id:3,reservation:true,assignmentRole:'backup',claim:null},{id:4,reservation:null},{id:5,reservation:false,claim:{mine:true,expires:at+1000}},{id:6,reservation:false,claim:{mine:false,expires:at+2000}},{id:7,reservation:false},{id:8,reservation:false,assignmentRole:'primary'},{id:8,reservation:true}];
 const body={asOf:at,phase:{mode:'war',warId:5,opponentId:9},roster:{rosterFresh:true,planAvailable:true,rows}};
 assert.equal(b.record('reservations',b.capture(),{at,body,opponentId:9}),true);
 const r=b.snapshot().reservations;
 assert.equal(r.ownerId,1);assert.equal(r.rows.size,4);
 assert.equal(r.rows.get(2).blocked,false);assert.equal(r.rows.get(3).blocked,true);assert.equal(r.rows.get(6).blocked,true);assert.equal(r.rows.has(4),false);assert.equal(r.rows.has(7),false);assert.equal(r.rows.has(8),false);
 s.now+=1000;assert.equal(b.snapshot().reservations.rows.has(5),false);
 s.now+=1000;assert.equal(b.snapshot().reservations.rows.has(6),false);
});
test('new unavailable plan removes previous permission; wrong war and old timestamp cannot refresh',()=>{
 const {s,b}=fixture(),at=s.now,body={asOf:at,phase:{mode:'war',warId:5,opponentId:9},roster:{rosterFresh:true,planAvailable:true,rows:[{id:2,reservation:false,assignmentRole:'primary'}]}};
 assert.equal(b.record('reservations',b.capture(),{at,body,opponentId:9}),true);
 s.now+=10;assert.equal(b.record('reservations',b.capture(),{at,body,opponentId:9}),false);
 assert.equal(b.record('reservations',b.capture(),{at:s.now,body:{...body,asOf:s.now,phase:{...body.phase,warId:7}},opponentId:9}),false);
 assert.equal(b.record('reservations',b.capture(),{at:s.now,body:{...body,asOf:s.now,roster:{...body.roster,planAvailable:false}},opponentId:9}),true);
 assert.equal(b.snapshot().reservations.rows.size,0);
});

test('reservation claims fail closed across malformed rows, conflicting duplicates and authority changes',()=>{
 const {s,b}=fixture(),at=s.now;
 const rows=[
  {id:2,reservation:false,assignmentRole:'primary',claim:{mine:'true',expires:at+1000}},
  {id:3,reservation:false,assignmentRole:'primary',claim:{mine:true,expires:at}},
  {id:4,reservation:false,assignmentRole:'primary'},
  {id:4,reservation:null},
  {id:5,reservation:true,assignmentRole:'primary',claim:{mine:true,expires:at+1000}},
  {id:6,reservation:false,assignmentRole:'backup',claim:{mine:true,expires:at+1000}},
  {id:7,reservation:false,assignmentRole:'primary'}
 ];
 const body={asOf:at,phase:{mode:'war',warId:5,opponentId:9},roster:{rosterFresh:true,planAvailable:true,rows}};
 const ticket=b.capture();
 assert.equal(b.record('reservations',ticket,{at,body,opponentId:9}),true);
 const evidence=b.snapshot().reservations;
 for(const id of [2,3,4])assert.equal(evidence.rows.has(id),false);
 assert.equal(evidence.rows.get(5).blocked,true);
 assert.equal(evidence.rows.get(6).blocked,true);
 assert.equal(evidence.rows.get(7).blocked,false);
 evidence.rows.get(7).blocked=true;
 assert.equal(b.snapshot().reservations.rows.get(7).blocked,false);
 s.actorId=10;
 assert.deepEqual(b.snapshot(),{});
 s.actorId=1;
 assert.equal(b.record('reservations',ticket,{at,body,opponentId:9}),false);
 assert.deepEqual(b.snapshot(),{});
});
test('reservation evidence is replaced by fresh incomplete coverage without carrying old permissions',()=>{
 const {s,b}=fixture(),at=s.now;
 const body={asOf:at,phase:{mode:'war',warId:5,opponentId:9},roster:{rosterFresh:true,planAvailable:true,rows:[{id:2,reservation:false,assignmentRole:'primary'},{id:3,reservation:true}]}};
 assert.equal(b.record('reservations',b.capture(),{at,body,opponentId:9}),true);
 const old=b.capture();s.now+=10;
 const fresh={...body,asOf:s.now,roster:{...body.roster,rows:[{id:3,reservation:true}]}};
 assert.equal(b.record('reservations',b.capture(),{at:s.now,body:fresh,opponentId:9}),true);
 assert.equal(b.snapshot().reservations.rows.has(2),false);
 assert.equal(b.snapshot().reservations.rows.get(3).blocked,true);
 assert.equal(b.record('reservations',old,{at,body,opponentId:9}),false);
 assert.equal(b.snapshot().reservations.rows.has(2),false);
});

test('empty fresh roster replaces previous ready targets and old responses cannot restore them',()=>{
 const {s,b}=fixture(),at=s.now;
 const input={at,source:'core-war-roster',factionId:9,rows:new Map([[2,{status:'ready',location:'Torn'}]])};
 assert.equal(b.record('roster',b.capture(),input),true);
 assert.equal(b.snapshot().roster.rows.get(2).observedAt,at);
 const old=b.capture();s.now++;
 assert.equal(b.record('roster',b.capture(),{...input,at:s.now,rows:new Map()}),true);
 assert.equal(b.snapshot().roster.rows.size,0);
 assert.equal(b.record('roster',old,input),false);
 assert.equal(b.snapshot().roster.rows.size,0);
});
test('roster row ages survive refresh and malformed timestamps never become fresh',()=>{
 const {s,b}=fixture(),at=s.now;
 const rows=new Map([[2,{status:'ready',observedAt:at-60000,placeObservedAt:at-90000}],[3,{status:'ready',observedAt:at+1}],[4,{status:'ready',placeObservedAt:null}],[5,{status:'ready',observedAt:0}],[6,{status:'ready'}]]);
 assert.equal(b.record('roster',b.capture(),{at,source:'core-war-roster',factionId:9,rows}),true);
 const out=b.snapshot().roster.rows;
 assert.deepEqual([...out.keys()],[2,6]);
 assert.equal(out.get(2).observedAt,at-60000);
 assert.equal(out.get(2).placeObservedAt,at-90000);
 assert.equal(out.get(6).observedAt,at);
});

function reservationBody(at,blocked){
 return {asOf:at,phase:{mode:'war',warId:5,opponentId:9},roster:{rosterFresh:true,planAvailable:true,rows:[{id:2,reservation:blocked,assignmentRole:'primary'}]}};
}
test('delayed older dispatch cannot reopen a newly reserved target even with a later envelope',()=>{
 const {s,b}=fixture(),old=b.capture();s.now++;const next=b.capture();
 const record=(ticket,blocked)=>b.record('reservations',ticket,{at:s.now,body:reservationBody(s.now,blocked),opponentId:9});
 assert.equal(record(next,true),true);s.now++;
 assert.equal(record(old,false),false);
 assert.equal(b.snapshot().reservations.rows.get(2).blocked,true);
});
test('conflicting equal-time reservation evidence withdraws eligibility until a newer observation',()=>{
 const {s,b}=fixture();
 const record=(blocked)=>b.record('reservations',b.capture(),{at:s.now,body:reservationBody(s.now,blocked),opponentId:9});
 assert.equal(record(false),true);
 assert.equal(record(false),false);
 assert.equal(record(true),true);
 assert.equal(b.snapshot().reservations.rows.size,0);
 assert.equal(record(false),true);
 assert.equal(b.snapshot().reservations.rows.size,0);
 s.now++;
 assert.equal(record(false),true);
 assert.equal(b.snapshot().reservations.rows.get(2).blocked,false);
});
test('dispatch ordering is independent per evidence kind and is reset on authority transition',()=>{
 const {s,b,energy}=fixture(),first=b.capture(),second=b.capture();
 assert.equal(b.record('reservations',second,{at:s.now,body:reservationBody(s.now,true),opponentId:9}),true);
 assert.equal(energy(first,s.now,25),true);
 b.transition();
 assert.equal(energy(first,s.now,50),false);
 assert.equal(energy(b.capture(),s.now,75),true);
 assert.equal(b.snapshot().energy.value.current,75);
});

test('advice and local decision are coupled to exact current references, never redraw timestamps or raw credentials',()=>{
 const {s,b}=fixture(),at=s.now,reference={receivedAt:at+200};
 const body={phase:{warId:5,opponentId:9},order:'attack',enemyAt:at-1000,targets:[{id:2,secret:'private'}],upcoming:[],allocation:{source:'personal',asOf:at-1000,primary:{id:2},backups:[]}};
 assert.equal(b.record('advice',b.capture(),{at,body,opponentId:9,reference}),true);
 s.now+=200;const decision={at:s.now,advice:reference,eligibleIds:[2,3],queueIds:[2]};
 const rows=new Map([[2,{status:'ready',match:{recommended:true},reservation:{blocked:false}}],[3,{status:'ready',match:{recommended:true},reservation:{blocked:null}}]]);
 assert.equal(b.record('decision',b.capture(),{at:s.now,value:decision,personalRows:rows}),true);
 const snapshot=b.snapshot(reference,decision);
 assert.equal(snapshot.advice.at,at);assert.equal(snapshot.advice.data.receivedAt,at);assert.equal(snapshot.decision.value.advice,snapshot.advice.data);
 assert.deepEqual([...snapshot.decision.personalRows.keys()],[2]);assert.equal(JSON.stringify(snapshot).includes('private'),false);
 snapshot.advice.data.targets[0].id=999;assert.equal(b.snapshot(reference,decision).advice.data.targets[0].id,2);
 assert.equal(b.snapshot({...reference},decision).advice,undefined);assert.equal(b.snapshot(reference,{...decision}).decision,undefined);
 s.now+=10;assert.equal(b.record('decision',b.capture(),{at:s.now,value:{...decision,at:s.now,advice:{...reference}},personalRows:rows}),false);
 const old=b.capture();s.pageToken='p2';assert.equal(b.record('advice',old,{at:s.now,body,opponentId:9,reference}),false);assert.equal(b.snapshot(reference,decision).advice,undefined);
});
test('new advice replaces old decision; malformed and foreign data cannot claim authority',()=>{
 const {s,b}=fixture(),at=s.now,body={phase:{warId:5,opponentId:9},order:'hold',targets:[],upcoming:[]},ref={};
 const capture=()=>b.capture();
 for(const bad of [{...body,phase:{warId:6,opponentId:9}},{...body,phase:{warId:5,opponentId:8}},{...body,phase:{warId:5,opponentId:9,mode:'peace'}},{...body,order:'fake'},{...body,targets:[{id:2},{id:2}]}])assert.equal(b.record('advice',capture(),{at,body:bad,opponentId:9,reference:ref}),false);
 assert.equal(b.record('advice',capture(),{at,body,opponentId:9,reference:ref}),true);
 const decision={at,advice:ref,eligibleIds:[],queueIds:[]};
 assert.equal(b.record('decision',capture(),{at,value:decision,personalRows:new Map()}),true);
 s.now++;const next={};
 assert.equal(b.record('advice',capture(),{at:s.now,body,opponentId:9,reference:next}),true);
 assert.equal(b.snapshot(ref,decision).advice,undefined);assert.equal(b.snapshot(next,decision).decision,undefined);
});
test('runtime read excludes raw advice and decisions and binds captured evidence to the active opponent',()=>{
 const {createNativeEvidenceInput}=require('../development/attack-assistant/native-evidence-buffer.cjs');
 const {s}=fixture(),at=s.now;let reference=null,decision=null,opponentId=9;
 const input=createNativeEvidenceInput({runtime:{current:()=>s},isAdmitted:()=>true,readInput:()=>({adviceReference:reference,decisionReference:decision,sourceScope:{factionId:8},verified:{war:{opponentId}},sources:{advice:{fake:true},decision:{fake:true}}})});
 assert.equal(input.read(s).sources.advice,undefined);assert.equal(input.read(s).sources.decision,undefined);
 reference={};const body={phase:{warId:5,opponentId:9},order:'hold',targets:[],upcoming:[]};
 assert.equal(input.record('advice',input.capture(),{at,body,opponentId:9,reference}),true);
 decision={at,advice:reference,eligibleIds:[],queueIds:[]};
 assert.equal(input.record('decision',input.capture(),{at,value:decision,personalRows:new Map()}),true);
 const result=input.read(s);assert.equal(result.sources.advice.data.order,'hold');assert.equal(result.sources.decision.value.advice,result.sources.advice.data);
 assert.equal(result.adviceReference,undefined);assert.equal(result.decisionReference,undefined);
 opponentId=10;assert.equal(input.read(s).sources.advice,undefined);assert.equal(input.read(s).sources.decision,undefined);
 opponentId=9;reference=null;assert.equal(input.read(s).sources.advice,undefined);assert.equal(input.read(s).sources.decision,undefined);
});

test('captured exact v1 server policy preserves original roster time and cannot borrow raw policy',()=>{
 const {createNativeEvidenceInput}=require('../development/attack-assistant/native-evidence-buffer.cjs');
 const {s}=fixture(),at=s.now,enemyAt=at-1000,reference={};
 const input=createNativeEvidenceInput({runtime:{current:()=>s},isAdmitted:()=>true,readInput:()=>({adviceReference:reference,sourceScope:{factionId:8},verified:{war:{opponentId:9}},opponentEvidence:{policy:{fake:true}}})});
 const policy={version:1,source:'verified-war-target-policy',actorId:1,warId:5,opponentId:9,at:enemyAt,rows:[{id:2,factionId:9,excluded:false,difficulty:'standard',relationshipAt:enemyAt,basis:'estimated-weaker'},{id:3,factionId:9,excluded:false,difficulty:'hard',relationshipAt:enemyAt,basis:'observed-win-close'}]};
 const body={asOf:at,phase:{mode:'war',warId:5,opponentId:9},order:'attack',enemyAt,targets:[{id:2},{id:3}],upcoming:[],attackTargetPolicy:policy};
 assert.equal(input.read(s).opponentEvidence.policy,undefined);
 assert.equal(input.record('advice',input.capture(),{at,body,opponentId:9,reference}),true);
 const p=input.read(s).opponentEvidence.policy;
 assert.equal(p.at,enemyAt);assert.equal(p.rows.get(2).difficulty,'standard');assert.equal(p.rows.get(3).difficulty,'hard');
 p.rows.get(2).difficulty='hard';assert.equal(input.read(s).opponentEvidence.policy.rows.get(2).difficulty,'standard');
 s.now+=10;assert.equal(input.record('advice',input.capture(),{at:s.now,body:{...body,attackTargetPolicy:undefined},opponentId:9,reference}),true);assert.equal(input.read(s).opponentEvidence.policy,undefined);
});
test('policy malformed duplicate, foreign actor/faction, stale, unknown or legacy classification remains unavailable',()=>{
 const {s,b}=fixture(),at=s.now,enemyAt=at-1000,reference={};
 const row={id:2,factionId:9,excluded:false,difficulty:'standard',relationshipAt:enemyAt,basis:'estimated-weaker'};
 const policy={version:1,source:'verified-war-target-policy',actorId:1,warId:5,opponentId:9,at:enemyAt,rows:[row]};
 for(const broken of [{...policy,actorId:8},{...policy,warId:6},{...policy,opponentId:8},{...policy,at:enemyAt-1},{...policy,rows:[row,row]},{...policy,rows:[{...row,factionId:8}]},{...policy,rows:[{...row,excluded:null}]},{...policy,rows:[{...row,basis:'priority'}]},{...policy,rows:[{...row,difficulty:'unknown'}]},{...policy,rows:[{...row,id:3}]}]){
  s.now++;const body={asOf:s.now,phase:{mode:'war',warId:5,opponentId:9},order:'attack',enemyAt,targets:[{id:2,classification:'proven'}],upcoming:[],attackTargetPolicy:broken};
  assert.equal(b.record('advice',b.capture(),{at:s.now,body,opponentId:9,reference}),true);assert.equal(b.snapshot(reference).advice.targetPolicy,null);
 }
 s.now=at+20000;const stale={asOf:s.now,phase:{mode:'war',warId:5,opponentId:9},order:'attack',enemyAt,targets:[{id:2}],upcoming:[],attackTargetPolicy:policy};
 assert.equal(b.record('advice',b.capture(),{at:s.now,body:stale,opponentId:9,reference}),true);assert.equal(b.snapshot(reference).advice.targetPolicy,null);
});

test('combat evidence is withdrawn on uncertainty, conflicting time or scope change',()=>{
 const {s,b}=fixture(),base={source:'explicit-native-combat-state',actorId:1,pageToken:'p1'};
 const record=(state,ticket=b.capture())=>b.record('combat',ticket,{...base,at:s.now,state,marker:'native-'+state+'-confirmed',...(state==='active'?{targetId:2}:{})});
 assert.equal(record('idle'),true);assert.equal(b.snapshot().combat.state,'idle');
 assert.equal(record('active'),true);assert.equal(b.snapshot().combat.verified,false);
 record('idle');assert.equal(b.snapshot().combat.verified,false);
 s.now++;const old=b.capture();assert.equal(record('active'),true);assert.equal(b.snapshot().combat.state,'active');
 s.now++;assert.equal(record('unknown'),true);assert.equal(b.snapshot().combat.verified,false);
 assert.equal(record('active',old),false);
 s.pageToken='p2';assert.deepEqual(b.snapshot(),{});
});
test('raw combat is not a bypass for captured evidence',()=>{
 const {createNativeEvidenceInput}=require('../development/attack-assistant/native-evidence-buffer.cjs');
 const {s}=fixture(),raw={actorId:1,epoch:'1',pageToken:'p1',combatEvidence:{combat:{actorId:1,epoch:'1',verified:true,state:'idle',at:s.now,pageToken:'p1',source:'explicit-native-combat-state'}}};
 const input=createNativeEvidenceInput({runtime:{current:()=>s},isAdmitted:()=>true,readInput:()=>raw});
 assert.equal(input.read(s).combatEvidence.combat,undefined);
 assert.equal(input.record('combat',input.capture(),{at:s.now,source:'explicit-native-combat-state',actorId:1,pageToken:'p1',state:'idle',marker:'native-idle-confirmed'}),true);
 assert.equal(input.read(s).combatEvidence.combat.state,'idle');
 s.now++;assert.equal(input.record('combat',input.capture(),{at:s.now,source:'explicit-native-combat-state',actorId:1,pageToken:'p1',state:'unknown'}),true);
 assert.equal(input.read(s).combatEvidence.combat,undefined);
});
