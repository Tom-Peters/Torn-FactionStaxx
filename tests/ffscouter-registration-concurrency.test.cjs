'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync(require('node:path').join(__dirname,'../FactionStaxx.user.js'),'utf8');
function fixture(fn){
 const start=src.indexOf(' let fsFFRegistrationPending=null;'),end=src.indexOf(' async function fsFFRequest(route){',start);
 assert.ok(start>=0&&end>start);
 const ctx={identity:{id:1},fsCombatEpoch:1,fsFFRequest:fn};
 return {read:vm.runInNewContext(src.slice(start,end)+';fsFFRegistrationRead',ctx),ctx};
}
test('registration requests coalesce only within identical account, epoch and route',async()=>{
 let calls=0;const f=fixture(async()=>{calls++;return {registered:true};});
 const [a,b]=await Promise.all([f.read('check-key?key=fixture'),f.read('check-key?key=fixture')]);
 assert.equal(calls,1);a.registered=false;assert.equal(b.registered,true);
 const c=f.read('check-key?key=fixture');f.ctx.fsCombatEpoch++;const d=f.read('check-key?key=fixture');await Promise.all([c,d]);assert.equal(calls,3);
 await Promise.all([f.read('check-key?key=a'),f.read('check-key?key=b')]);assert.equal(calls,5);
});
test('failure clears pending registration request',async()=>{
 let calls=0;const f=fixture(async()=>{if(++calls===1)throw Error('fixture');return {registered:true};});
 await assert.rejects(f.read('check-key?key=fixture'),/fixture/);await f.read('check-key?key=fixture');assert.equal(calls,2);
});
