'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const start=src.indexOf('function fsObserveTargetReleases('),end=src.indexOf('async function pollWarAdvice(',start);
const api=new Function(src.slice(start,end)+'return {observe:fsObserveTargetReleases,loss:fsObserveAllocationLoss,interval:fsWarAdviceInterval}')();
const now=1000000,data={enemyAt:now,allocation:{source:'coordinated',asOf:now,primary:{id:1},backups:[{id:2}]}};
const ready={status:'ready',match:{recommended:true},reservation:{blocked:false}},hospital={status:'hospital'},claimed={status:'ready',reservation:{blocked:true}};
function setup(){
 const cache={key:'',due:0,seen:new Set()},rows=new Map([[1,hospital],[2,ready]]);
 return {cache,rows,run(d=data,n=now,order='attack',key='war'){api.observe(cache,key,d,rows,n);api.loss(cache,key,d,rows,n,order);return api.interval(cache,key,n);}};
}
test('all known allocated targets blocked triggers one early refresh, not while backup remains',()=>{
 const x=setup();assert.equal(x.run(),60000);x.rows.set(2,claimed);assert.equal(x.run(),30000);
 x.cache.due=0;assert.equal(x.run({...data},now+1000),60000);
 x.rows.set(2,ready);assert.equal(x.run(),60000);x.rows.set(2,claimed);assert.equal(x.run(),30000);
});
test('unknown rows, stale plan and non-attack orders do not accelerate requests',()=>{
 const x=setup();x.rows.delete(2);assert.equal(x.run(),60000);x.rows.set(2,{status:'unknown'});assert.equal(x.run(),60000);
 x.rows.set(2,claimed);assert.equal(x.run(data,now,'hold'),60000);
 assert.equal(x.run({...data,allocation:{...data.allocation,asOf:now-60001}}),60000);
 assert.equal(x.run({...data,enemyAt:now-120001}),60000);
 assert.equal(x.run(),30000);assert.equal(api.interval(x.cache,'war',now+120001),60000);
 assert.equal(x.run(data,now,'hold','next-war'),60000);
 assert.equal(x.run(data,now,'attack','next-war'),30000);
});
test('same assignment set does not repeat on worker reorder and existing poll guard is preserved',()=>{
 const x=setup();x.rows.set(2,claimed);assert.equal(x.run(),30000);x.cache.due=0;
 assert.equal(x.run({...data,allocation:{...data.allocation,primary:{id:2},backups:[{id:1}]}}),60000);
 assert.match(src,/fsObserveAllocationLoss\(fsReleaseRefresh,adviceKey,advice,personalRows,now,order\)/);
 assert.match(src,/warAdvicePending===key\|\|!force&&now-warAdviceAt<fsWarAdviceInterval/);
 assert.doesNotThrow(()=>new Function(src));
});
