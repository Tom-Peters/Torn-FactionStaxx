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
