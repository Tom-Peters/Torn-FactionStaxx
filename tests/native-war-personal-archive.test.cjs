'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const start=source.indexOf('const fsWarFightPrefix='),end=source.indexOf('function fsPersonalFightKey(',start);
assert.ok(start>0&&end>start,'local ranked-war archive helpers must exist');
const helpers=source.slice(start,end);
const parse=source.slice(source.indexOf('function fsPersonalAttackRows('),source.indexOf('function fsPersonalFightState('));
const storage=new Map();
const localStorage={getItem:k=>storage.has(k)?storage.get(k):null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)};
const now=Date.now(),startAt=now-1800000;
const identity={id:77},verified={war:{warId:100,opponentId:888,startAt}};
const env=new Function('identity','verified','fsLiveContext','fsCombatPref','validId','localStorage',helpers+parse+";return {scope:fsWarFightScope,load:fsWarFightLoad,save:fsWarFightSave,merge:fsWarFightMerge,inflate:fsWarFightInflate,previous:fsWarFightPrevious,resume:fsWarFightResume,parse:fsPersonalAttackRows,summary:fsPersonalFightSummary,limit:fsWarFightLimit};")(identity,verified,()=> 'context',()=>true,x=>Number.isSafeInteger(x)&&x>0,localStorage);

test('a ranked war uses an immutable player and war-specific storage scope',()=>{
 assert.equal(env.scope().warId,100);assert.equal(env.scope().owner,77);
 assert.match(env.scope().key,/77:100$/);
 verified.war.warId=101;
 assert.match(env.scope().key,/77:101$/);
 verified.war.warId=100;
});
test('initial snapshot discards prewar hits and persists compact records locally',()=>{
 const scope=env.scope(),parsed=new Map([[999,[{id:1,at:startAt-1,outgoing:true,result:'Lost',respect:0},{id:2,at:startAt+1000,outgoing:true,result:'Attacked',respect:5}]]]);
 const snapshot=env.merge(scope,null,parsed,2,Math.floor(startAt/1000),now);
 assert.deepEqual(snapshot.records.map(x=>x[0]),[2]);
 assert.equal(snapshot.marker,startAt+1000);
 assert.equal(env.save(scope,snapshot),true);
 assert.deepEqual(env.load(scope).records.map(x=>x[0]),[2]);
 assert.equal(env.summary(env.inflate(env.load(scope).records).get(999)).wins,1);
});
test('incremental overlap deduplicates by attack ID instead of counting every poll twice',()=>{
 const scope=env.scope(),prev=env.load(scope),parsed=new Map([[999,[{id:2,at:startAt+1000,outgoing:true,result:'Attacked',respect:5},{id:3,at:startAt+2000,outgoing:true,result:'Lost',respect:0}]]]);
 const snapshot=env.merge(scope,prev,parsed,2,Math.floor(startAt/1000),now);
 assert.equal(snapshot.records.length,2);
 assert.equal(snapshot.marker,startAt+2000);
 assert.equal(env.save(scope,snapshot),true);
 const h=env.summary(env.inflate(env.load(scope).records).get(999));
 assert.equal(h.wins,1);assert.equal(h.losses,1);
});
test('another war never reads or overwrites the previous war, and previous-war section shows its history',()=>{
 const first=env.scope();
 verified.war={warId:101,opponentId:888,startAt:now-60000};
 const next=env.scope();
 assert.equal(env.load(next),null);
 assert.equal(env.resume(next,'epoch-101').count,0);
 const current=env.merge(next,null,new Map([[999,[{id:4,at:now-20000,outgoing:true,result:'Attacked',respect:2}]]]),1,Math.floor(next.start/1000),now);
 env.save(next,current);
 assert.equal(env.resume(next,'epoch-101').count,1);
 const previous=env.previous(77,999,101);
 assert.equal(previous.length,1);assert.equal(previous[0].warId,100);
 assert.equal(previous[0].wins,1);assert.equal(previous[0].losses,1);
 assert.deepEqual(env.previous(77,12345,101),[]);
 assert.deepEqual(env.previous(78,999,101),[]);
 verified.war={warId:100,opponentId:888,startAt};
 assert.equal(env.resume(first,'epoch-100').count,2);
});
test('storage is bounded and explicitly marks truncated histories',()=>{
 const scope=env.scope(),parsed=new Map([[999,Array.from({length:env.limit+3},(_,i)=>({id:10000+i,at:startAt+1000+i,outgoing:true,result:'Attacked',respect:1}))]]);
 const merged=env.merge(scope,null,parsed,env.limit+3,Math.floor(startAt/1000),now);
 assert.equal(merged.records.length,env.limit);
 assert.equal(merged.partial,true);
});
test('current-war details stay separate, previous wars stay collapsed and compact rows remain unchanged',()=>{
 assert.match(source,/Current ranked war #/);
 assert.match(source,/fsnw-previous-wars/);
 assert.match(source,/make\('details',null,details,'fsnw-previous-wars'\)/);
 assert.match(source,/fsWarFightPrevious\(Number\(identity.id\),id,Number\(verified.war.warId\)\)/);
 assert.match(source,/&from='\+from/);
 assert.match(source,/li.fsnw-enhanced:not\(\.fsnw-expanded\)\{height:56px/);
 assert.doesNotMatch(source,/[^\x00-\x7f]/);
 assert.doesNotThrow(()=>new Function(source));
});
