'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const part=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i+1);assert.ok(i>=0&&j>i);return src.slice(i,j);};
const make=(local=null)=>new Function('fsOwnWarAvailability','fsWarBaseDecision','fsLocalWarDecision','fsLocalDefensiveHold',part('function fsSharedWarDecision(',' const adviceLabel=')+part('function fsPersonalQueue(','function renderPersonalWarAdvice(')+'return fsSharedWarDecision')(()=> 'ready',(data,energy)=>energy<25?{order:'hold',reason:'Low energy'}:{order:data.order,reason:data.reason},local,()=>({order:'hold'}));
const now=1000000,first={id:1,name:'First'},assigned={id:2,name:'Assigned'},data={order:'attack',enemyAt:now,targets:[first,assigned],allocation:{source:'coordinated',asOf:now,primary:{id:2},backups:[{id:1}]}};
test('shared advice uses assigned primary rather than first observed match without a native roster',()=>{
 assert.equal(make()(data,25,now).next.id,2);
 assert.equal(make()({...data,allocation:null},25,now).next.id,1);
 assert.match(src,/const first=advice\.next,next=intel\?\.upcoming\?\.\[0\]/);
});
test('expired or empty allocation cannot display ATTACK without live confirmation',()=>{
 const stale={...data,allocation:{...data.allocation,asOf:now-60001}};
 assert.equal(make()(stale,25,now).order,'hold');
 assert.match(make()(stale,25,now).reason,/expired/);
 assert.equal(make()({...data,allocation:{...data.allocation,primary:{id:3},backups:[]}},25,now).order,'hold');
 assert.equal(make()({...data,allocation:null,targets:[]},25,now).order,'hold');
 assert.equal(make()({...data,enemyAt:now-120001},25,now).order,'unknown');
});
test('live confirmed backup and existing energy and eligibility gates take precedence',()=>{
 assert.equal(make({advice:data,at:now,eligible:true,next:first})(data,25,now).next.id,1);
 assert.equal(make({advice:data,at:now,eligible:false})(data,25,now).order,'hold');
 assert.equal(make()(data,24,now).order,'hold');
 assert.doesNotThrow(()=>new Function(src));
});
