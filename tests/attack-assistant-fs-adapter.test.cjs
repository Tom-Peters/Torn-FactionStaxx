'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {adaptExistingFS}=require('../development/attack-assistant/fs-adapter.cjs');
function fixtures(adapt,check){
 const now=100000,limits=Object.fromEntries(['authorization','energy','location','chain','ff','ffSource','fight','order','status','relationship','reservation'].map(k=>[k+'Ms',1000]));
 const data={receivedAt:now,order:'attack',enemyAt:now,targets:[{id:20},{id:21}],allocation:{primary:{id:21}}};
 const base={now,limits,identity:{id:'1',member:true},verified:{id:'1',permissions:['personal','war'],war:{warId:5,opponentId:10}},session:{authenticated:true,expires:now+1000},scope:{actorId:1,permitted:true,consent:true,at:now,warAt:now,pageToken:'p'},warActive:true,warAdvice:{actorId:1,warId:5,verified:true,data},localDecision:{advice:data,at:now,eligibleIds:[20,21],queueIds:[21,20]},personalRows:new Map([20,21].map(id=>[id,{status:'ready',match:{recommended:true},reservation:{blocked:false}}])),observations:new Map([20,21].map(id=>[id,{verified:true,actorId:1,warId:5,factionId:10,at:now,relationshipAt:now,reservationAt:now,location:'Torn',excluded:false,difficulty:'standard'}])),energy:{actorId:1,verified:true,value:25,at:now},location:{actorId:1,verified:true,name:'Torn',travelling:false,availability:'ready',at:now},chain:{actorId:1,verified:true,at:now,value:{count:49,cooldown:0,remaining:30,source:'api'}},ff:{actorId:1,keyOwnerId:1,ownerVerified:true,ownerAt:now,rows:new Map([[20,{ff:1,at:now}],[21,{ff:2,at:now}]])},combat:{actorId:1,verified:true,state:'idle',at:now}};
 const helpers={baseDecision:(d,e,a)=>({order:e>=25&&a==='ready'?d.order:'hold'}),personalQueue:(d,n,l)=>({fresh:true,primary:l?l.queueIds.map(id=>({id})):d.targets})};
 const a=x=>adapt(x,helpers);
 const cases=[
 ['existing coordinated order preserved',()=>a(base).feeds.war.rows.map(x=>x.id).join()==='21,20'],
 ['scope confirmed',()=>a(base).scope.actorId===1],
 ['consent required',()=>a({...base,scope:{...base.scope,consent:false}}).state==='unavailable'],
 ['session expires',()=>a({...base,session:{...base.session,expires:now}}).state==='unavailable'],
 ['member required',()=>a({...base,identity:{...base.identity,member:false}}).state==='unavailable'],
 ['identity mismatch denied',()=>a({...base,verified:{...base.verified,id:2}}).state==='unavailable'],
 ['personal permission required',()=>a({...base,verified:{...base.verified,permissions:['war']}}).state==='unavailable'],
 ['energy observed',()=>a(base).actor.energy===25],
 ['stale energy not known',()=>!a({...base,energy:{...base.energy,at:now-1001}}).actor.energyKnown],
 ['low energy holds',()=>a({...base,energy:{...base.energy,value:24}}).war.order==='hold'],
 ['chain expiry capture not reset',()=>a(base).chain.endsAt===now+29000],
 ['chain cooldown excluded',()=>a({...base,chain:{...base.chain,value:{...base.chain.value,cooldown:1}}}).chain===null],
 ['unknown count excluded',()=>a({...base,chain:{...base.chain,value:{...base.chain.value,count:null}}}).chain===null],
 ['FF owner proof required',()=>a({...base,ff:{...base.ff,ownerVerified:false}}).ffCache===null],
 ['wrong FF owner denied',()=>a({...base,ff:{...base.ff,keyOwnerId:2}}).ffCache===null],
 ['stale FF removed',()=>a({...base,ff:{...base.ff,rows:new Map([[20,{ff:1,at:now-1001}]])}}).ffCache.rows.size===0],
 ['no war phase no guess',()=>a({...base,warActive:null}).war===null],
 ['confirmed no war',()=>a({...base,warActive:false}).war.active===false],
 ['stale advice unknown',()=>a({...base,warAdvice:{...base.warAdvice,data:{...data,receivedAt:now-1001}}}).war.order==='unknown'],
 ['explicit hold blocks',()=>a({...base,warAdvice:{...base.warAdvice,data:{...data,order:'hold'}}}).war.order==='hold'],
 ['stale local queue no feed',()=>!a({...base,localDecision:{...base.localDecision,at:now-3001}}).feeds.war],
 ['foreign advice pointer denied',()=>!a({...base,localDecision:{...base.localDecision,advice:{...data}}}).feeds.war],
 ['reservation unknown excluded',()=>a({...base,personalRows:new Map([[21,{status:'ready',match:{recommended:true},reservation:{blocked:null}}]])}).feeds.war.rows.length===0],
 ['missing observations no fabricated rows',()=>a({...base,observations:new Map()}).feeds.war.rows.length===0],
 ['wrong faction observation excluded',()=>a({...base,observations:new Map([[21,{...base.observations.get(21),factionId:99}]])}).feeds.war.rows.length===0],
 ['empty live queue does not create hold order',()=>a({...base,localDecision:{...base.localDecision,queueIds:[],eligibleIds:[]}}).war.order==='attack'],
 ['no fake non-war feed',()=>!Object.hasOwn(a(base).feeds,'chain')],
 ['no token forwarded',()=>!Object.hasOwn(a({...base,session:{...base.session,token:'secret'}}),'session')],
 ['unknown combat does not guess',()=>a({...base,combat:null}).combat===null]
 ];for(const [n,f] of cases)check(n,f);
}
fixtures(adaptExistingFS,(name,fn)=>test(name,()=>assert.equal(fn(),true)));
