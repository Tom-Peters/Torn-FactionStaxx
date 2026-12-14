'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(require.resolve('../FactionStaxx.user.js'),'utf8');
const extract=name=>src.split('// BEGIN '+name)[1].split('// END '+name)[0];
const names=['SNOW GLOBE CATALOG','CHRISTMAS ROUTE BOOKMARKS','CHRISTMAS ORNAMENT OPTIMISER','CHRISTMAS SESSION ANALYTICS','CHRISTMAS PERSONAL GOALS','CHRISTMAS PERSONAL WINDOW','CHRISTMAS REWARD CLASSIFICATION','CHRISTMAS REWARD EVIDENCE LEDGER','CHRISTMAS RADAR FILTERS','CHRISTMAS GAME PREFERENCES','CHRISTMAS BACKUP'];
const {fsChristmasBackupParse:parse,fsChristmasBackupKeys:keysFor,fsChristmasRestorePlan:plan,fsChristmasRestoreMissing:restore}=new Function(names.map(extract).join('\n')+'\nreturn {fsChristmasBackupParse,fsChristmasBackupKeys,fsChristmasRestorePlan,fsChristmasRestoreMissing};')();
const member=123,year=2026,now=Date.UTC(2026,11,23),event={year,confirmed:true,startMs:Date.UTC(2026,11,19),endMs:Date.UTC(2027,0,2)},keys=keysFor(member,year);
const payload=(data,version=2)=>JSON.stringify({format:'FactionStaxx Christmas backup',version,member,year,data});
const storage=(initial={})=>{const m=new Map(Object.entries(initial));return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}};
const row={id:'a',timestamp:event.startMs/1000,details:{id:1,title:'Gift',category:'Christmas town'},data:{secret:'not saved'}};
const ann={kind:'present',items:[{id:1,quantity:2}],coupons:0,bucks:null,source:'verified'};
const read=data=>parse(payload(data),member,year,now,event);
test('v2 canonicalizes local evidence and prefs without copying raw payload or verification claims',()=>{
 const clean=read({annotations:{a:ann},evidence:[row],games:{word:true},radar:{groups:{gifts:false},priority:'none',notice:false}});
 assert.equal(clean.evidence[0].data,undefined);assert.equal(clean.annotations.a.source,'manual');
 assert.equal(clean.games.word,true);assert.equal(clean.games.hang,false);assert.equal(clean.radar.groups.gifts,false);
 assert.equal(read({games:{word:'true'}}),null);assert.equal(read({radar:{groups:{gifts:'false'},priority:'none',notice:false}}),null);
 assert.equal(read({apiKey:'secret'}),null);
});
test('ledger backup rejects duplicates, wrong season, unconfirmed dates, orphaned annotations and v1 new fields',()=>{
 assert.equal(read({annotations:{a:ann}}),null);
 assert.equal(read({evidence:[row],annotations:{b:ann}}),null);
 assert.equal(read({evidence:[row,row]}),null);
 assert.equal(read({evidence:[{...row,timestamp:event.startMs/1000-1}]}),null);
 assert.equal(parse(payload({evidence:[row]}),member,year,now,null),null);
 assert.equal(parse(payload({evidence:[row]},1),member,year,now,event),null);
 assert.deepEqual(parse(payload({sessions:[]},1),member,year,now),{sessions:[]});
 assert.equal(parse(payload({evidence:[row]}),member+1,year,now,event),null);
});
test('ledger restores as a pair and conflicting or orphaned existing data blocks both fields',()=>{
 const data=read({evidence:[row],annotations:{a:ann},games:{word:true}});
 const st=storage();assert.equal(restore(plan(data,keys,st),st).ok,true);
 assert.ok(st.getItem(keys.evidence));assert.ok(st.getItem(keys.annotations));
 for(const initial of [{[keys.evidence]:'[]'},{[keys.annotations]:'{}'}]){
  const dst=storage(initial),p=plan(data,keys,dst);
  assert.ok(p.conflicts.includes('evidence'));assert.ok(p.conflicts.includes('annotations'));
  assert.equal(restore(p,dst).ok,true);
  for(const k of [keys.evidence,keys.annotations])assert.equal(dst.getItem(k),initial[k]??null);
  assert.ok(dst.getItem(keys.games));
 }
});
test('restore missing annotations against matching ledger only and recheck both keys before write',()=>{
 const data=read({evidence:[row],annotations:{a:ann}}),initial={[keys.evidence]:JSON.stringify(data.evidence)};
 const st=storage(initial),p=plan(data,keys,st);
 assert.deepEqual(p.same,['evidence']);assert.equal(restore(p,st).ok,true);assert.ok(st.getItem(keys.annotations));
 const race=storage(initial),pending=plan(data,keys,race);race.setItem(keys.evidence,'[]');
 assert.deepEqual(restore(pending,race),{ok:false,rollback:true});assert.equal(race.getItem(keys.annotations),null);
});
test('backup UI keeps explicit limit, account guard and saved opt-in warning',()=>{
 assert.ok(src.includes('fsChristmasBackupLimit=2000000'));assert.ok(src.includes('version:2,member,year,data:clean'));
 assert.ok(src.includes('no partial backup generated'));assert.ok(src.includes('including any saved helper preferences'));
});
