'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(require.resolve('../FactionStaxx.user.js'),'utf8');
const extract=name=>src.split('// BEGIN '+name)[1].split('// END '+name)[0];
const f=new Function(extract('SNOW GLOBE CATALOG')+extract('CHRISTMAS ROUTE BOOKMARKS')+extract('CHRISTMAS ORNAMENT OPTIMISER')+extract('CHRISTMAS SESSION ANALYTICS')+extract('CHRISTMAS PERSONAL GOALS')+extract('CHRISTMAS PERSONAL WINDOW')+extract('CHRISTMAS BACKUP')+'return {fsChristmasBackupParse,fsChristmasBackupKeys,fsChristmasRestorePlan,fsChristmasRestoreMissing}')();
const member=123,year=2026,now=Date.parse('2026-12-23T12:00:00Z'),keys=f.fsChristmasBackupKeys(member,year);
const payload=data=>JSON.stringify({format:'FactionStaxx Christmas backup',version:1,member,year,data});
const storage=(initial={})=>{const m=new Map(Object.entries(initial));return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}};
test('backup restricts account, season, categories and manual personal dates',()=>{
 const raw=payload({goals:{year,targets:{globes:17}},personal:{year,start:'2026-12-19T10:00',end:'2026-12-31T10:00',confirmed:true}});
 const clean=f.fsChristmasBackupParse(raw,member,year,now);
 assert.equal(clean.personal.confirmed,false);assert.equal(clean.personal.source,'manual');
 assert.equal(f.fsChristmasBackupParse(raw,124,year,now),null);
 assert.equal(f.fsChristmasBackupParse(raw,member,2027,now),null);
 assert.equal(f.fsChristmasBackupParse(payload({apiKey:'secret'}),member,year,now),null);
 assert.equal(f.fsChristmasBackupParse(payload({goals:{year,targets:{globes:18}}}),member,year,now),null);
});
test('restore leaves existing and conflicting categories unchanged',()=>{
 const data=f.fsChristmasBackupParse(payload({goals:{year,targets:{globes:17}},sessions:[],globes:[]}),member,year,now);
 const st=storage({[keys.goals]:'{"year":2026,"targets":{"globes":5}}',[keys.sessions]:'[]'});
 const plan=f.fsChristmasRestorePlan(data,keys,st);
 assert.deepEqual(plan.conflicts,['goals']);assert.deepEqual(plan.same,['sessions']);assert.equal(plan.missing.length,1);
 assert.deepEqual(f.fsChristmasRestoreMissing(plan,st),{ok:true,count:1});
 assert.equal(st.getItem(keys.goals),'{"year":2026,"targets":{"globes":5}}');
 assert.equal(st.getItem(keys.globes),'[]');
});
test('restore rolls back newly written sections on conflict without overwriting existing keys',()=>{
 const st=storage(),plan=f.fsChristmasRestorePlan({globes:[],sessions:[]},keys,st);
 st.setItem(keys.sessions,'existing');
 assert.deepEqual(f.fsChristmasRestoreMissing(plan,st),{ok:false,rollback:true});
 assert.equal(st.getItem(keys.globes),null);assert.equal(st.getItem(keys.sessions),'existing');
 assert.doesNotThrow(()=>new Function(src));
});
