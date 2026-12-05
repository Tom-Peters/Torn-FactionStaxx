'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const code=src.slice(src.indexOf('const fsNativeSortStates='),src.indexOf('function fsRestoreNativeOrder('));
const rows=new Map();
const env=new Function('fsCombatRows','fsNativePlace',code+';return {state:fsNativeSortState,observe:fsNativeSortObservation,roster:fsNativeSortRoster,hold:fsNativeSortHold};')(rows,p=>({country:p.country||'Unknown'}));
test('temporary hospital timer and status gaps do not change sort evidence',()=>{
 const samples=new Map(),now=100000;
 assert.equal(env.observe(samples,1,'hospital',{seconds:60},now).hospital.seconds,60);
 assert.equal(env.observe(samples,1,'hospital',{seconds:null},now+1000).hospital.seconds,59);
 assert.deepEqual(env.observe(samples,1,'unknown',null,now+2000),{status:'hospital',hospital:{seconds:58}});
 assert.equal(env.observe(samples,1,'ready',null,now+3000).status,'ready');
 assert.equal(env.observe(samples,1,'unknown',null,now+14000).status,'unknown');
 env.observe(samples,2,'hospital',{seconds:60},now);
 assert.equal(env.observe(samples,2,'hospital',{seconds:null},now+11000).hospital.seconds,null);
});
test('country gaps use bounded cached sorting evidence, not live eligibility',()=>{
 const list={},row={};rows.set(row,1);
 const state=env.state(list,'account:war'),p={country:'Torn',status:'hospital'};
 assert.equal(env.roster(state,[row],new Map([[1,p]]),100000).get(1),p);
 assert.equal(env.roster(state,[row],null,102000).get(1),p);
 assert.equal(env.roster(state,[row],null,111000).has(1),false);
 assert.notEqual(env.state(list,'account:newwar'),state);
});
test('expanded rows pause automatic sort, explicit changes and collapse resume it',()=>{
 const state=env.state({},'war');
 assert.equal(env.hold(state,'ready',false,false),false);
 assert.equal(env.hold(state,'ready',true,false),true);
 assert.equal(env.hold(state,'release',true,false),false);
 assert.equal(env.hold(state,'release',true,false),true);
 assert.equal(env.hold(state,'release',false,false),false);
 assert.equal(env.hold(state,'release',true,true),false);
 assert.equal(env.hold(state,'release',true,false),false);
});
test('war-wide history is unambiguously distinct from opponent stats',()=>{
 assert.ok(src.includes('War-wide personal history: '));
 assert.ok(src.includes('records across all opponents'));
 assert.ok(src.includes('Your fights against this player'));
 assert.match(src,/if\(holdSort\)continue/);
 assert.doesNotThrow(()=>new Function(src));
});
