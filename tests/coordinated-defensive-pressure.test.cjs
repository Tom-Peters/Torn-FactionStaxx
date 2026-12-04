'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const a=src.indexOf('function effectiveWarOrder('),b=src.indexOf(' const adviceLabel=',a);
const code=src.slice(a,b),now=1000000,data={order:'attack',reason:'attack',enemyAt:now,defence:{activeDuty:false}};
const api=(d=data,state='Okay',local={})=>new Function('document','location','identity','adviceContext','fsLiveValue','fsCombatPlayerId','fsLocalWarDecision',code+'return {repeated:fsLocalRepeatedThreat,shared:fsSharedWarDecision}')({querySelectorAll:()=>[{getAttribute:()=> '7',querySelector:()=>({textContent:state})}]},{pathname:'/factions.php',hash:'#/war'},{id:7},()=> 'session',()=>null,()=>null,{advice:d,at:now,eligible:false,repeated:true,...local});
const decision=(d=data,state='Okay',energy=24,local={})=>api(d,state,local).shared(d,energy,now).order;
test('coordinated pressure counts successful incoming hits across current war opponents only',()=>{
 const hit=at=>({at,outgoing:false,win:true});
 const cache={at:now,rows:new Map([[1,[hit(now-1000)]],[2,[hit(now-2000)]],[3,[hit(now-500)]],[4,[{...hit(now-100),outgoing:true},{...hit(now-100),win:false},hit(now+1)]]])};
 assert.equal(api().repeated(cache,new Set([1,2]),now),true);
 assert.equal(api().repeated(cache,new Set([1,4]),now),false);
 assert.equal(api().repeated(cache,new Set([1,2]),now+300000),false);
 assert.equal(api().repeated({...cache,at:now-300001},new Set([1,2]),now),false);
});
test('low energy under verified repeated pressure permits defensive advice, not for overrides or specialist duty',()=>{
 assert.equal(decision(),'turtle');
 assert.equal(decision({...data,override:{order:'attack'}}),'hold');
 assert.equal(decision({...data,defence:{activeDuty:true}}),'hold');
 assert.equal(decision({...data,defence:{}}),'hold');
 for(const state of ['Hospital','Traveling','Jail','unknown'])assert.equal(decision(data,state),'hold');
 assert.equal(decision({...data,order:'hold'}),'hold');
 assert.equal(decision(data,'Okay',NaN),'hold');
});
test('defensive pressure expires and eligible attack advice returns as energy recovers',()=>{
 assert.equal(decision(data,'Okay',24,{repeated:false}),'hold');
 assert.equal(decision(data,'Okay',24,{at:now-3001}),'hold');
 assert.equal(decision({...data,enemyAt:now-360001}),'hold');
 assert.equal(decision(data,'Okay',25,{eligible:true}),'attack');
 assert.equal(decision(data,'Okay',25,{eligible:false,repeated:false}),'hold');
 assert.doesNotThrow(()=>new Function(src));
});
