'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const part=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i+1);assert.ok(i>=0&&j>i);return src.slice(i,j);};
const now=1000000;
const api=new Function('fsNativePlace','fsNativeStatus','fsCombatPlayerId',part('function fsRecheckTravelRoutes(','function fsSharedWarDecision(')+'return {check:fsRecheckTravelRoutes,conflict:fsTravelNativeConflict,eligible:fsEligibleTravelRoutes}')(
 p=>p.place,s=>s==='Okay'?'ready':s==='Hospital'?'hospital':s==='Traveling'?'away':'unknown',()=>null);
const route=(name,present=0,targets=[])=>({name,present,targets,incoming:0,other:0,observedAt:now,minutes:[40,30,20,10],bookMinutes:[31,22,15,8]});
const travel={complete:true,unknownLocations:0,defensive:[route('Canada'),route('Japan')],offensive:[route('Mexico',1,[{id:2}])]};
const player=(country,phase='present',rawState='Abroad')=>({place:{country,phase},rawState});
test('newer roster can revoke a defensive route for enemies present or inbound',()=>{
 for(const phase of ['present','flight']){
  const r=api.check(travel,now,now,new Map([[1,player('Canada',phase)],[2,player('Mexico')]]));
  assert.deepEqual(r.defensive.map(x=>x.name),['Japan']);assert.equal(r.offensive.length,1);
 }
});
test('offensive route is revoked when target departs, is hospitalised, or other enemies arrive',()=>{
 for(const roster of [new Map([[2,player('Torn')]]),new Map([[2,player('Mexico','present','Hospital')]]),new Map([[2,player('Mexico')],[3,player('Mexico','flight')]])]){
  assert.equal(api.check(travel,now,now,roster).offensive.length,0);
 }
});
test('stale, incomplete and unresolved intelligence cannot certify destinations',()=>{
 assert.equal(api.check(travel,now-120001,now,null).defensive.length,0);
 assert.equal(api.check({...travel,complete:false},now,now,null).defensive.length,0);
 assert.equal(api.check({...travel,unknownLocations:1},now,now,null).offensive.length,0);
 assert.equal(api.check(travel,now,now,new Map([[1,player('Unknown','unknown')]])).defensive.length,0);
 assert.equal(api.check(travel,now,now,null).defensive.length,2);
});
test('selected flight method and book must meet strictly greater than 30 minutes each way',()=>{
 const p=api.check(travel,now,now,null);
 assert.equal(api.eligible(p,{method:0,book:false}).defensive.length,2);
 assert.equal(api.eligible(p,{method:1,book:false}).defensive.length,0);
 assert.equal(api.eligible(p,{method:0,book:true}).defensive.length,2);
 assert.equal(api.eligible(p,null).defensive.length,0);
});
test('visible status conflict revokes route until newer location evidence arrives',()=>{
 const row=(id,text)=>({getAttribute:()=>String(id),querySelector:()=>({textContent:text})});
 const roster=new Map([[1,{status:'ready'}]]);
 assert.equal(api.conflict([row(1,'Okay')],roster),false);
 assert.equal(api.conflict([row(1,'Traveling')],roster),true);
 assert.equal(api.conflict([row(2,'Okay')],roster),true);
 assert.match(src,/travelSignature/);
 assert.doesNotThrow(()=>new Function(src));
});
