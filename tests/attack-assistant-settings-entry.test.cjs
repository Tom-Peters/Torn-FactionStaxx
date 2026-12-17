'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createAttackSettingsSession}=require('../development/attack-assistant/settings-entry.cjs');
const {createAttackPreferencePolicy}=require('../development/attack-assistant/preferences.cjs');
async function fixtures(factory,policy,check){
 function setup(){
 const state={available:true,permitted:true,consent:true,actorId:1,epoch:'1',auth:'session'},calls=[];
 let scope=state,remote={actorId:1,version:1,revision:0,values:{}},hook=null;
 const session=factory({policy,readScope:()=>scope,request:async(route,method,auth,body)=>{calls.push({route,method,auth,body});if(hook)await hook(method);if(method==='PUT'){if(body.expectedRevision!==remote.revision)throw Object.assign(Error(),{status:409});remote={...remote,revision:remote.revision+1,values:{...remote.values,...body.patch}};}return remote;}});
 return {session,calls,set:x=>scope={...scope,...x},remote:x=>remote=x,hook:f=>hook=f};
 }
 const edit=(revision,edits)=>({actorId:1,expectedRevision:revision,edits});
 const cases=[
 ['no request on construction',()=>setup().calls.length===0],
 ['explicit load',async()=>{const x=setup();await x.session.load();return x.session.snapshot().record.revision===0}],
 ['typed save uses scoped route and no actor body',async()=>{const x=setup();await x.session.load();await x.session.save(edit(0,{skipMinutes:30}));const w=x.calls.at(-1);return w.route==='attack-preferences'&&w.method==='PUT'&&!Object.hasOwn(w.body,'actorId')&&x.session.snapshot().record.values.skipMinutes===30}],
 ['independent field merge',async()=>{const x=setup();await x.session.load();x.remote({actorId:1,version:1,revision:1,values:{enabled:true}});await x.session.save(edit(0,{skipMinutes:30}));return x.session.snapshot().record.values.enabled===true&&x.session.snapshot().record.revision===2}],
 ['same field conflict no write',async()=>{const x=setup();await x.session.load();x.remote({actorId:1,version:1,revision:1,values:{skipMinutes:45}});await x.session.save(edit(0,{skipMinutes:30}));return x.session.snapshot().status==='CONFLICT'&&!x.calls.some(c=>c.method==='PUT')}],
 ['invalid pair no write',async()=>{const x=setup();await x.session.load();await x.session.save(edit(0,{'chainSave.minFF':2}));return x.session.snapshot().status==='INVALID'&&!x.calls.some(c=>c.method==='PUT')}],
 ['stale revision no write',async()=>{const x=setup();await x.session.load();await x.session.save(edit(9,{enabled:true}));return x.calls.length===1}],
 ['wrong actor edit denied',async()=>{const x=setup();await x.session.load();await x.session.save({...edit(0,{enabled:true}),actorId:2});return x.calls.length===1}],
 ['permission required',async()=>{const x=setup();x.set({permitted:false});await x.session.load();return x.calls.length===0}],
 ['consent required',async()=>{const x=setup();x.set({consent:false});await x.session.load();return x.calls.length===0}],
 ['late load discarded',async()=>{const x=setup();x.hook(()=>x.set({epoch:'2'}));await x.session.load();return x.session.snapshot().record===null}],
 ['duplicate save blocked',async()=>{const x=setup();await x.session.load();let done;x.hook(()=>new Promise(r=>done=r));const first=x.session.save(edit(0,{enabled:true}));const second=await x.session.save(edit(0,{enabled:true}));x.hook(null);done();await first;return second.busy&&x.calls.filter(c=>c.method==='PUT').length===1}],
 ['409 reread without automatic write retry',async()=>{const x=setup();await x.session.load();x.hook(m=>{if(m==='PUT')x.remote({actorId:1,version:1,revision:1,values:{skipMinutes:45}})});await x.session.save(edit(0,{enabled:true}));return x.session.snapshot().status==='CONFLICT'&&x.calls.filter(c=>c.method==='PUT').length===1}],
 ['disposed session does not load',async()=>{const x=setup();x.session.dispose();await x.session.load();return x.calls.length===0}]
 ];for(const [n,f] of cases)await check(n,f);
}
test('typed settings session',async t=>{await fixtures(createAttackSettingsSession,createAttackPreferencePolicy(),async(n,f)=>{await t.test(n,async()=>assert.equal(await f(),true));});});

const {attackDiagnosticRows,mountAttackSettingsEntry}=require('../development/attack-assistant/settings-entry.cjs');
function diagnosticFixture(){
 const scope={actorId:1,epoch:'1',permitted:true,consent:true,available:true,settingsVisible:true,category:'combat'};
 const diagnostics={actorId:1,epoch:'1',sources:{preferences:{status:'unavailable',retained:true,ageMs:61000},policy:{status:'stale',ageMs:92000},seeds:{status:'not-applicable',ageMs:null},contribution:{status:'ready',ageMs:2000}}};
 const sync={actorId:1,epoch:'1',shareReceipts:true,pendingReceipts:3};
 return {scope,diagnostics,sync};
}
test('diagnostic rows distinguish retained preferences, stale policy and pending receipts',()=>{
 const {scope,diagnostics,sync}=diagnosticFixture();
 assert.deepEqual(attackDiagnosticRows(scope,diagnostics,sync).map(r=>r.value),['Provider unavailable - using last verified preferences (1m old)','Refresh required (1m old)','Not applicable','Ready (2s old)','Enabled','3','Unknown','Unknown','Unknown']);
});
test('diagnostic account and epoch mismatch hides both data and receipt counts',()=>{
 const {scope,diagnostics,sync}=diagnosticFixture();
 for(const change of [{actorId:2},{epoch:'2'},{permitted:false},{consent:false}]){
  assert.ok(attackDiagnosticRows({...scope,...change},diagnostics,sync).every(r=>r.value==='Unknown'));
 }
});
test('unrecognised provider statuses and malformed counts do not leak text',()=>{
 const {scope,diagnostics,sync}=diagnosticFixture();
 diagnostics.sources.preferences={status:'secret-token',ageMs:-1,retained:true};
 sync.pendingReceipts=-1;
 const rows=attackDiagnosticRows(scope,diagnostics,sync);
 assert.equal(rows[0].value,'Unknown');assert.equal(rows[5].value,'Unknown');
 assert.equal(JSON.stringify(rows).includes('secret-token'),false);
 sync.shareReceipts=false;sync.pendingReceipts=3;
 assert.equal(attackDiagnosticRows(scope,diagnostics,sync)[5].value,'Unknown');
});
test('settings diagnostics render from existing subscriptions and retire on permission loss',()=>{
 class Node{
  constructor(tag){this.tag=tag;this.children=[];this.dataset={};this.textContent='';}
  append(...children){for(const child of children){this.children.push(child);child.parent=this;}}
  setAttribute(){} addEventListener(){}
  remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this);}
 }
 const {scope,diagnostics,sync}=diagnosticFixture(),root=new Node('root');let state=scope,refresh,loads=0,disposed=0;
 const entry=mountAttackSettingsEntry({document:{createElement:t=>new Node(t)},settingsRoot:root,readContext:()=>state,subscribe:f=>{refresh=f;return ()=>{}},createSession:()=>({snapshot:()=>({permitted:true,record:null,status:'IDLE'}),load(){loads++;},dispose(){disposed++;}}),mountForm:()=>({render(){},destroy(){}}),policy:{},openCombatSettings(){},readDiagnostics:()=>diagnostics,readSyncStatus:()=>sync});
 const all=n=>[n,...n.children.flatMap(all)],values=()=>all(root).filter(n=>n.tag==='dd').map(n=>n.textContent);
 assert.equal(values()[5],'3');assert.equal(loads,0);
 sync.pendingReceipts=1;refresh();assert.equal(values()[5],'1');assert.equal(loads,0);
 state={...scope,permitted:false};refresh();assert.equal(root.children.length,0);assert.equal(disposed,1);
 entry.dispose();
});

const {createAttackDiagnosticReaders}=require('../development/attack-assistant/settings-entry.cjs');
function readerFixture(){
 const {scope,diagnostics}=diagnosticFixture();
 let current={...scope,auth:'fixture-auth',deviceScope:'tab-a'},choice={permitted:true,shareReceipts:true,sharingRevision:1,sharingEnabledAt:1000},count=3,reads=0,hook=()=>{};
 const readers=createAttackDiagnosticReaders({readScope:()=>current,owner:{diagnosticSnapshot:()=>diagnostics},consent:{snapshot:()=>({...choice})},journal:{count(actor,device){assert.equal(actor,1);assert.equal(device,'tab-a');reads++;hook();return count;}}});
 return {readers,diagnostics,reads:()=>reads,set:x=>current={...current,...x},choice:x=>choice={...choice,...x},count:x=>count=x,hook:f=>hook=f};
}
test('diagnostic binding consumes existing scoped snapshots only',()=>{
 const x=readerFixture();assert.deepEqual(x.readers.readDiagnostics(),x.diagnostics);
 assert.deepEqual(x.readers.readSyncStatus(),{actorId:1,epoch:'1',shareReceipts:true,pendingReceipts:3});
 assert.equal(x.reads(),1);x.count(0);assert.equal(x.readers.readSyncStatus().pendingReceipts,0);
});
test('receipt sharing off does not read the private journal',()=>{
 const x=readerFixture();x.choice({shareReceipts:false});
 assert.deepEqual(x.readers.readSyncStatus(),{actorId:1,epoch:'1',shareReceipts:false,pendingReceipts:null});
 assert.equal(x.reads(),0);
});
test('account epoch change denies old runtime diagnostics',()=>{
 const x=readerFixture();x.set({epoch:'2'});assert.equal(x.readers.readDiagnostics(),null);
 x.set({permitted:false});assert.equal(x.readers.readSyncStatus(),null);assert.equal(x.reads(),0);
});
test('authority or consent changes during journal read hide count',()=>{
 for(const update of [x=>x.set({auth:'other'}),x=>x.set({actorId:2}),x=>x.choice({sharingRevision:2}),x=>x.choice({shareReceipts:false})]){
  const x=readerFixture();x.hook(()=>update(x));assert.equal(x.readers.readSyncStatus(),null);
 }
});
test('missing or invalid receipt count remains unknown',()=>{
 const x=readerFixture();for(const n of [null,-1,101,NaN]){x.count(n);assert.equal(x.readers.readSyncStatus().pendingReceipts,null);}
 x.choice({sharingRevision:0});assert.equal(x.readers.readSyncStatus(),null);
});
