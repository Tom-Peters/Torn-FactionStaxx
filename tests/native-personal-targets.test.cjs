'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const p=new Function(src.slice(src.indexOf('function fsPersonalAttackRows('),src.indexOf('function fsPersonalFightState('))+src.slice(src.indexOf('function fsPersonalAllocationRole('),src.indexOf('function fsPersonalHistoryText('))+';return {parse:fsPersonalAttackRows,summary:fsPersonalFightSummary,target:fsNativePersonalTarget,select:fsNativePlanSelection,chain:fsNativeChainAdvice}')();
const now=1700000000000;
test('personal records distinguish outgoing wins and losses from incoming and unrelated fights',()=>{
 const attack=(id,attacker_id,defender_id,result,respect_gain)=>({id,attacker_id,defender_id,result,respect_gain,ended:1699999999-id});
 const a=attack(1,10,20,'Hospitalized',3);
 const rows=p.parse({attacks:[a,a,attack(2,10,20,'Mugged',5),attack(3,20,10,'Attacked'),attack(4,10,21,'Lost'),attack(5,10,21,'Lost'),attack(6,99,20,'Lost')]},10);
 assert.equal(rows.size,2);
 const h=p.summary(rows.get(20));
 assert.equal(h.wins,2);assert.equal(h.losses,0);assert.equal(h.incoming,1);assert.equal(h.average,4);
 assert.equal(p.summary(rows.get(21)).lossStreak,2);
 assert.throws(()=>p.parse({},10));
});
test('recommendations require fresh worker evidence, ready native status and attack order',()=>{
 const a={enemyAt:now-1000,targets:[{id:20,classification:'proven',losses:0}],upcoming:[{id:22,classification:'estimated',losses:0}]};
 assert.equal(p.target(20,'ready',null,a,now,'attack').recommended,true);
 assert.equal(p.target(20,'ready',null,a,now,'hold').recommended,false);
 assert.equal(p.target(20,'hospital',null,a,now,'attack').recommended,false);
 assert.equal(p.target(20,'ready',{losses:2,lossStreak:2},a,now,'attack').tone,'avoid');
 assert.equal(p.target(20,'ready',{losses:1},a,now,'attack').recommended,false);
 assert.equal(p.target(22,'hospital',null,a,now,'attack').tone,'upcoming');
 assert.equal(p.target(20,'ready',null,{...a,enemyAt:now-121000},now,'attack').recommended,false);
 assert.equal(p.target(20,'ready',{wins:3},null,now,'attack').tone,'history');
});

test('personal coordinated allocation labels primary and backups, not every favourable target',()=>{
 const a={enemyAt:now,targets:[{id:20,classification:'proven'},{id:21,classification:'possible'},{id:22,classification:'estimated'}],upcoming:[],allocation:{source:'coordinated',asOf:now,primary:{id:20},backups:[{id:21}]}};
 assert.equal(p.target(20,'ready',null,a,now,'attack').role,'Primary');
 assert.equal(p.target(21,'ready',null,a,now,'attack').role,'Backup');
 assert.equal(p.target(22,'ready',null,a,now,'attack').recommended,false);
 assert.equal(p.target(20,'hospital',null,a,now,'attack').recommended,false);
 assert.equal(p.target(20,'ready',{losses:1},a,now,'attack').recommended,false);
 assert.equal(p.target(20,'ready',null,a,now,'hold').recommended,false);
 assert.equal(p.target(20,'ready',null,{...a,allocation:{...a.allocation,asOf:now-61000}},now,'attack').role,undefined);
 assert.equal(p.target(20,'ready',null,{...a,allocation:{...a.allocation,asOf:now-61000}},now,'attack').recommended,false);
});
test('native personal summary respects live claim and hospital status',()=>{
 for(const marker of ['fsnw-personal-plan','Primary: ','Next release: ','claimed / reserved','Personal only','coordinated allocation unavailable','personalRows.set(id','reservation?.blocked!==true'])assert.ok(src.includes(marker),marker);
});

test('native backup promotion excludes hospitalised or claimed targets and holds when none remain',()=>{
 const plan={primary:{id:20},backups:[{id:21},{id:22}]},ready={status:'ready',match:{recommended:true},reservation:{blocked:false}};
 const rows=new Map([[20,{...ready,status:'hospital'}],[21,ready],[22,{...ready,reservation:{blocked:true}}]]);
 const r=p.select(plan,rows);assert.equal(r.primary.id,21);assert.equal(r.promoted,true);assert.deepEqual(r.backups,[]);assert.equal(r.blocked,true);
 rows.delete(21);assert.equal(p.select(plan,rows).primary,null);
 rows.set(20,ready);assert.equal(p.select(plan,rows).primary.id,20);assert.equal(p.select(plan,rows).promoted,false);
});
test('a recent personal win after the advice scan requires a status recheck',()=>{
 const a={enemyAt:now-1000,targets:[{id:20,classification:'proven'}],upcoming:[]};
 const r=p.target(20,'ready',{last:{win:true,at:now-500}},a,now,'attack');assert.equal(r.recommended,false);assert.match(r.label,/recheck/);
});

test('native chain advice honours effective order and only uses active observed timers',()=>{
 const c={count:49,cooldown:0,remaining:25,source:'native'};
 assert.match(p.chain(c,'attack',{id:20}),/Chain critical/);
 assert.match(p.chain(c,'hold',null),/Follow current order/);
 assert.match(p.chain({...c,remaining:180},'attack',{id:20}),/Milestone 50/);
 assert.equal(p.chain({...c,remaining:0},'attack',{id:20}),'');
 assert.equal(p.chain({...c,cooldown:1},'attack',{id:20}),'');
 assert.equal(p.chain({...c,count:30,remaining:180},'attack',{id:20}),'');
});

test('older roster advice requires independent live confirmation and expires at six minutes',()=>{
 const a={enemyAt:now-240000,targets:[{id:20,classification:'proven'}],upcoming:[],allocation:{source:'coordinated',asOf:now,primary:{id:20},backups:[]}};
 assert.equal(p.target(20,'ready',null,a,now,'attack').recommended,false);
 assert.equal(p.target(20,'ready',null,a,now,'attack',true).recommended,true);
 assert.equal(p.target(20,'ready',null,{...a,enemyAt:now-360001},now,'attack',true).recommended,false);
 assert.equal(p.target(20,'hospital',null,a,now,'attack',true).recommended,false);
 assert.equal(p.target(20,'ready',{losses:1},a,now,'attack',true).recommended,false);
});
