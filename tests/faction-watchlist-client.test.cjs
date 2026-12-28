'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../src/features/administration/leadership-workspace.js'),'utf8');
const permissions=['war','stats_all','activity_all','reports','review','targets','orders'];
const actor={id:42,groups:['inner_circle'],permissions};
const record={version:1,faction:57819,revision:0,limit:10,retentionDays:30,entries:[]};
const clone=x=>JSON.parse(JSON.stringify(x));
class Node{
 constructor(tag,text='',parent=null){this.tag=tag;this.textContent=text??'';this.children=[];this.parent=parent;this.style={};this.attrs={};this.open=false;if(parent)parent.children.push(this);}
 get isConnected(){return this.parent?this.parent.isConnected&&this.parent.children.includes(this):this.tag==='root'}
 replaceChildren(){this.children=[]}
 setAttribute(k,v){this.attrs[k]=v}
 all(){return [this,...this.children.flatMap(c=>c.all())]}
}
function fixture({member=actor,handle}={}){
 const root=new Node('root'),calls=[];
 const c=vm.createContext({verified:clone(member),identity:{id:member.id},session:{token:'session',expires:Date.now()+100000},connectionEpoch:1,
  accessSignature:a=>JSON.stringify(a),make:(t,s,p)=>new Node(t,s,p),button:(s,p,fn)=>Object.assign(new Node('button',s,p),{onclick:fn}),link:(s,url,p)=>Object.assign(new Node('a',s,p),{url}),featureCard:(p,l,v)=>new Node('metric',l+': '+v,p),fsDetailPanel:(p,label)=>{const d=new Node('details',null,p);new Node('summary',label,d);return d},fsDecorateDisclosure:()=>{},fsStatusNotice:(p,s)=>new Node('status',s,p),fsPaintStatusNotice:(n,s)=>{n.textContent=s},confirm:()=>true,
  v3Request:async(route,method,auth,body,beforeSend)=>{assert.equal(auth,'session');assert.equal(beforeSend(),true);calls.push({route,method,body});return handle?handle(route,method,body):route==='faction-watchlist'?{record:clone(record)}:{version:1,faction:record.faction,revision:record.revision,entries:[],asOf:Date.now()}}
 });
 vm.runInContext(source,c);c.renderFactionWatchlist(root,'session',()=>true);
 return {c,root,calls,click:label=>{const b=root.all().find(n=>n.tag==='button'&&n.textContent===label);assert.ok(b,label);b.onclick()},texts:()=>root.all().map(n=>n.textContent).join(' '),field:(label,value)=>{let node=root.all().find(n=>n.tag==='label'&&n.textContent===label);assert.ok(node,label);node.children[0].value=value}};
}
const tick=()=>new Promise(r=>setImmediate(r));
test('strict roles and effective permissions; no request or data on admission denial',()=>{
 const f=fixture({member:{...actor,groups:['member']}});assert.equal(f.calls.length,0);assert.match(f.texts(),/access unavailable/i);
 assert.equal(f.c.fsWatchlistAllowed({...actor,groups:['leadership']}),true);
 assert.equal(f.c.fsWatchlistAllowed({...actor,permissions:permissions.slice(1)}),false);
});
test('explicit load only; backend disabled and denied do not show private editor',async()=>{
 for(const status of [401,403,404]){
  const f=fixture({handle:()=>{throw Object.assign(Error('secret'),{status})}});
  assert.equal(f.calls.length,0);f.click('Load / refresh watchlist');await tick();assert.equal(f.calls.length,1);assert.doesNotMatch(f.texts(),/Add faction|secret/);
 }
});
test('revisioned command validation and no supplied actor/faction scope',()=>{
 const f=fixture();const command=f.c.fsWatchlistCommand(record,'add',{factionId:'123',tags:'War, future',note:'private'});
 assert.deepEqual(clone(command),{version:1,expectedRevision:0,action:'add',factionId:123,tags:['War','future'],note:'private'});
 for(const input of [{factionId:57819},{factionId:12,tags:'x,X'},{factionId:12,note:'x\ny'},{factionId:12,tags:'<b>'}])assert.throws(()=>f.c.fsWatchlistCommand(record,'add',input));
 assert.throws(()=>f.c.fsWatchlistCommand(record,'configure',{limit:'21',retentionDays:'30'}));
 assert.equal(f.c.fsWatchlistValue(null),'Unknown');assert.equal(f.c.fsWatchlistValue(0),'0');
});
test('conflict refreshes without replay; scope and revision are guarded',async()=>{
 let count=0;
 const f=fixture({handle:(route,method)=>{
  if(method==='PUT')throw Object.assign(Error('conflict'),{status:409});
  if(route==='faction-watchlist')return {record:{...record,revision:count++}};
  return {version:1,faction:record.faction,revision:count-1,entries:[],asOf:Date.now()};
 }});
 f.click('Load / refresh watchlist');await tick();f.field('Faction ID','123');f.click('Add faction');await tick();
 assert.equal(f.calls.filter(x=>x.method==='PUT').length,1);assert.equal(f.calls.at(-1).route,'faction-watchlist-intelligence');assert.match(f.texts(),/Change not saved/);
 assert.equal(f.calls.find(x=>x.method==='PUT').body.expectedRevision,0);
});
test('late response after identity or permission change cannot render private data',async()=>{
 let resolve;
 const f=fixture({handle:()=>new Promise(r=>{resolve=r})});f.click('Load / refresh watchlist');
 f.c.verified={...actor,groups:['member']};
 resolve({record:{...record,entries:[{factionId:123,tags:['private'],note:'secret'}]}});await tick();
 assert.equal(f.calls.length,1);assert.doesNotMatch(f.texts(),/secret|Add faction/);
});
test('mismatching evidence revision prevents mutation and private display',async()=>{
 const f=fixture({handle:route=>route==='faction-watchlist'?{record}:{version:1,faction:record.faction,revision:2,entries:[]}});
 f.click('Load / refresh watchlist');await tick();assert.match(f.texts(),/Reload before editing/);assert.doesNotMatch(f.texts(),/Add faction/);
});
test('official-only opponent remains read-only and unknown values are not zero',async()=>{
 const f=fixture({handle:route=>route==='faction-watchlist'?{record}:{version:1,faction:record.faction,revision:0,entries:[{factionId:77,sources:['ranked-war-current'],collection:'shared-war-collector',roster:null}],asOf:Date.now()}});
 f.click('Load / refresh watchlist');await tick();assert.match(f.texts(),/Faction #77.*Current ranked war/);assert.match(f.texts(),/Roster evidence unknown/);assert.doesNotMatch(f.texts(),/Remove manual entry/);
});

const initial={...record,revision:7,entries:[{factionId:123,tags:['war'],note:'initial note'}]};
const snapshot=(list,route)=>route==='faction-watchlist'?{record:clone(list)}:{
 version:1,faction:list.faction,revision:list.revision,asOf:Date.now(),
 entries:list.entries.map(({factionId})=>({factionId,sources:['manual']}))
};
const refresh=async f=>{f.click('Load / refresh watchlist');await tick()};
const edit=async(f,note)=>{f.field('Private note',note);f.click('Save changes');await tick()};
const writes=f=>f.calls.filter(x=>x.method==='PUT');
const notice=f=>f.root.all().find(n=>n.tag==='status').textContent;

test('two editors see the changed fields and revision before a deliberate retry, with no replay after acknowledgement loss',async()=>{
 let list=clone(initial);
 const accepted=[];
 const handle=(route,method,command)=>{
  if(method==='GET')return snapshot(list,route);
  if(command.expectedRevision!==list.revision)throw Object.assign(Error('conflict'),{status:409});
  list.entries[0].note=command.note;accepted.push(++list.revision);
  if(accepted.length===2)throw Error('acknowledgement lost');
  return {status:'saved',record:clone(list)};
 };
 const a=fixture({handle}),b=fixture({member:{...actor,id:43,groups:['leadership']},handle});
 await Promise.all([refresh(a),refresh(b)]);
 const stale=b.root.all().find(n=>n.textContent==='Save changes');
 await edit(a,'first note');
 await edit(b,'second note');
 assert.match(notice(b),/Change not saved.*7.*8.*#123.*note/i);
 assert.doesNotMatch(notice(b),/initial note|first note|second note/);
 assert.match(b.texts(),/first note/);
 stale.onclick();await tick();
 assert.equal(writes(b).length,1);
 assert.deepEqual(accepted,[8]);
 await edit(b,'reviewed note');
 assert.deepEqual(writes(b).map(x=>x.body.expectedRevision),[7,8]);
 assert.deepEqual(accepted,[8,9]);
 assert.match(notice(b),/Save not confirmed.*matches/i);
 assert.match(b.texts(),/revision 9.*reviewed note/);
 assert.doesNotMatch(b.texts(),/Watchlist saved/);
});
test('an acknowledged revision cannot be rolled back or replaced with another faction on refresh',async()=>{
 let list=clone(initial);
 const f=fixture({handle:(route,method)=>method==='PUT'?{status:'saved',record:{...initial,revision:8}}:snapshot(list,route)});
 await refresh(f);await edit(f,'changed');
 assert.match(notice(f),/saved.*Reload before editing/i);
 assert.doesNotMatch(f.texts(),/Save changes|initial note/);
 list={...initial,faction:999,revision:9};
 await refresh(f);
 assert.doesNotMatch(f.texts(),/initial note|Save changes/);
 list={...initial,revision:9};await refresh(f);
 assert.match(f.texts(),/revision 9.*Save changes/);
 assert.equal(writes(f).length,1);
});
test('offline recovery retains the uncertain outcome through a failed read without resending or exposing a draft',async()=>{
 let offline=false;
 const f=fixture({handle:(route,method)=>{
  if(method==='PUT')offline=true;
  if(offline)throw Error('untrusted transport text');
  return snapshot(initial,route);
 }});
 await refresh(f);await edit(f,'draft note');
 assert.match(notice(f),/Save not confirmed.*Reload/i);
 assert.doesNotMatch(f.texts(),/untrusted|draft note|initial note|Save changes/);
 offline=false;await refresh(f);
 assert.match(notice(f),/Save not confirmed/);
 assert.match(f.texts(),/initial note.*Save changes/);
 assert.equal(writes(f).length,1);
});
test('losing access during an audit removes existing private controls, notes and pending rows',async()=>{
 let resolve;
 const f=fixture({handle:route=>route.startsWith('faction-watchlist-audit')?new Promise(r=>{resolve=r}):snapshot(initial,route)});
 await refresh(f);f.click('Load change audit');
 f.c.verified={...actor,groups:['member']};
 resolve({entries:[{faction:initial.faction,actorId:42,action:'edit',revision:7}],nextBeforeRevision:null});await tick();
 assert.doesNotMatch(f.texts(),/initial note|Save changes|Player #42/);
 assert.match(notice(f),/access unavailable/i);
});
test('conflict summaries cover other entries and settings without echoing tags or notes',()=>{
 const f=fixture();
 const added={factionId:456,note:'hidden text',tags:['confidential']};
 const latest={...initial,revision:8,entries:[added],limit:12,retentionDays:21};
 const review=(action,input)=>f.c.fsWatchlistReview(initial,latest,f.c.fsWatchlistCommand(initial,action,input),true);
 const text=review('configure',{limit:12,retentionDays:21});
 assert.match(text,/Manual limit changed.*Retention changed.*#123 removed.*1 more change.*No retry needed/);
 assert.doesNotMatch(text,/hidden text|confidential/);
 assert.match(review('remove',{factionId:123}),/No retry needed/);
 assert.match(review('add',{...added,tags:'confidential'}),/No retry needed/);
 assert.match(review('add',{...added,tags:'different'}),/Review the current list/);
});
test('manual removal retains dated shared war evidence and removes the private editor for that opponent',async()=>{
 let list=initial;
 const f=fixture({handle:(route,method,body)=>{
  if(method==='PUT'){
   assert.equal(body.action,'remove');assert.equal(body.expectedRevision,7);
   list={...record,revision:8};return {status:'saved',record:list};
  }
  if(route==='faction-watchlist')return snapshot(list,route);
  return {...snapshot(list,route),entries:[{factionId:123,sources:list.entries.length?['manual','ranked-war-current']:['ranked-war-current'],collection:'shared-war-collector',roster:{state:'Stale',observedAt:Date.UTC(2026,11,23,12,34)}}]};
 }});
 await refresh(f);f.click('Remove manual entry');await tick();
 assert.match(f.texts(),/Faction #123.*Current ranked war.*Shared war collector.*Stale.*2026-12-23 12:34 TCT/);
 assert.doesNotMatch(f.texts(),/Remove manual entry|Save changes|initial note/);
 assert.deepEqual(f.calls.map(c=>c.method),['GET','GET','PUT','GET','GET']);
});
