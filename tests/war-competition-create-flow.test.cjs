'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const definitions=src.slice(src.indexOf('function fsWarCompetitionMetric('),src.indexOf('function renderCompetitions('));
const allowed=new Function(definitions+';return fsWarCompetitionMutationAllowed')();
const manager=src.slice(src.indexOf('function renderCompetitions('),src.indexOf('function featureRoute('));
const freshId='d'.repeat(32),existingId='a'.repeat(32),existing=new Set([existingId]);

test('war competition creation permits new ranked-war ids rather than only existing ids',()=>{
 for(const metric of ['ranked_war','ranked_war_respect','ranked_war_energy']){
  assert.equal(allowed({type:'create',id:freshId,metric},existing),true,metric+' should be allowed');
 }
 assert.equal(allowed({type:'create',id:existingId,metric:'ranked_war'},existing),true,'a retry is allowed; server checks idempotence');
});
test('war competition creation rejects ordinary challenges and unrelated mutations',()=>{
 for(const metric of ['gym_energy','christmas',null,undefined]){
  assert.equal(allowed({type:'create',id:freshId,metric},existing),false,String(metric));
 }
 assert.equal(allowed({type:'cancel',id:freshId},existing),false,'a new id cannot cancel another competition');
 assert.equal(allowed({type:'mark_paid',id:freshId},existing),false,'payment must belong to an existing war competition');
 assert.equal(allowed({type:'resolve_delivery',id:existingId},existing),true);
 assert.equal(allowed({type:'mark_paid',id:existingId},existing),true);
 assert.equal(allowed(null,existing),false);
});
test('confirm submits to server and shows errors beside the create button',()=>{
 assert.match(manager,/if\(warOnly&&!fsWarCompetitionMutationAllowed\(body,competitionIds\)\)/);
 assert.match(manager,/host\.querySelector\('\[data-competition-create-status\]'\)\|\|actionNotice/);
 assert.match(manager,/const r=await v3\('competitions','PUT',auth,body\)/);
 assert.match(manager,/Creating competition on the faction server/);
 assert.match(manager,/Competition created\. Refreshing the active leaderboard/);
 assert.match(manager,/report\(e\.message\|\|'Could not save competition',true\)/);
 assert.match(manager,/createSaveStatus\.dataset\.competitionCreateStatus='1'/);
 assert.match(manager,/if\(confirm\(timing\+/);
 assert.match(manager,/\)\)void save\(payload,create\)/);
 assert.doesNotThrow(()=>new Function(src));
});
