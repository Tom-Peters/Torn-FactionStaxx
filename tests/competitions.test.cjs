'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const code=src.slice(src.indexOf('function competitionMoney('),src.indexOf('function renderCompetitions('));
const {competitionCreateBody,competitionDuration}=new Function(code+';return {competitionCreateBody,competitionDuration}')();
test('competition creation uses UTC and validates supported durations and prizes',()=>{
 const now=Date.parse('2026-11-30T12:00:00Z');
 const input={id:'a'.repeat(32),title:' Weekly ',date:'2026-12-01',time:'10:30',duration:'7',customDays:'7',mode:'handicap',prizes:'50000000\n30000000\n20000000'};
 assert.deepEqual(competitionCreateBody(input,now),{type:'create',id:input.id,title:'Weekly',metric:'gym_energy',mode:'handicap',startAt:Date.parse('2026-12-01T10:30:00Z'),durationMs:7*86400000,prizes:[50000000,30000000,20000000]});
 for(const patch of [{date:'2026-12-32'},{duration:'custom',customDays:'91'},{prizes:'-1'},{prizes:'1.5'},{mode:'bad'}])assert.throws(()=>competitionCreateBody({...input,...patch},now));
 assert.equal(competitionDuration(86400000+7200000),'1d 2h');
});
test('competition UI is server gated, permission checked and never uses cached standings',()=>{
 const a=src.slice(src.indexOf('function allowedFeature(k)'),src.indexOf('function openCircleMember('));
 const allowed=(verified,session)=>new Function('verified','session','innerCircleMember',a+";return allowedFeature('competitions')")(verified,session,()=>false);
 const session={token:'test',expires:Date.now()+60000};
 assert.equal(allowed({competitionsEnabled:true,permissions:['personal','leaderboard']},session),true);
 assert.equal(allowed({permissions:['personal','leaderboard']},session),false);
 assert.equal(allowed({competitionsEnabled:true,permissions:['personal']},session),false);
 assert.match(src,/const canManage=data\.manage===true/);
 assert.match(src,/type:'mark_paid'/);
 assert.match(src,/competitions:'competitions'/);
 const cache=src.match(/function cacheableFeature\(k\)\{[^\n]+/)[0];
 assert.doesNotMatch(cache,/'competitions'/);
 assert.doesNotThrow(()=>new Function(src));
});

test('competition review is manager-only and uses revision-checked audited actions',()=>{
 assert.match(src,/if\(canManage\)\{\s*const unranked=/);
 assert.match(src,/current.reviewAvailable&&current.cutoffRosterVerified/);
 assert.match(src,/expectedRevision:current.revision,reason:why/);
 assert.match(src,/Cancel competition without prizes/);
});

test('competition privacy disclosure distinguishes withdrawal, erasure and unpaid prizes',()=>{
 assert.match(src,/You cannot re-enter that competition/);
 assert.match(src,/Unpaid prizes remain recorded until paid/);
 assert.match(src,/unknown or copied messages may remain/);
});

test('withdrawal reaches the authenticated endpoint and Discord recovery confirms operator intent',()=>{
 assert.match(src,/type:'withdraw_gym'/);
 assert.match(src,/type:'resolve_delivery'/);
 assert.match(src,/expectedUpdatedAt:issue.updatedAt/);
 assert.match(src,/confirmed this message was not posted/);
});
