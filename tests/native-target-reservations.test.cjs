'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const p=new Function(src.slice(src.indexOf('function fsNativeReservation('),src.indexOf('function fsPulseEnemy('))+';return {reservation:fsNativeReservation,match:fsNativeAssignmentMatch}')();
test('personal assignments and live reservations override recommendations without revealing other hitter IDs',()=>{
 const now=1000,rec={label:'Proven target',recommended:true,tone:'good'};
 const a=p.reservation({assignmentRole:'primary',reservation:false,claim:{mine:true,expires:5000}},1,true,now);
 const b=p.reservation({assignmentRole:'backup',reservation:true,claim:{mine:false,expires:5000}},2,true,now);
 assert.equal(a.label,'Your primary');assert.equal(a.blocked,false);
 assert.equal(b.label,'Backup - claimed');assert.equal(b.blocked,true);
 assert.equal(p.match(rec,b).recommended,false);
 assert.equal(p.match(rec,a).recommended,true);
 assert.equal(p.reservation({heavy:'assigned'},3,false,now).blocked,null);
 assert.equal(p.reservation(null,3,false,now).blocked,null);
 assert.equal(p.reservation({reservation:false,claim:{mine:false,expires:500}},3,false,now).blocked,false);
});

test('Black Skull protection blocks personal recommendations even when reservation fields are incomplete',()=>{
 const q=new Function(src.slice(src.indexOf('function fsNativeReservation('),src.indexOf('function fsPulseEnemy('))+'return {reservation:fsNativeReservation,signal:fsNativeSkullSignal,protect:fsNativeProtectedReservation,match:fsNativeAssignmentMatch}')();
 const now=200000,rec={label:'Proven target',recommended:true,tone:'good'};
 for(const intel of [{heavy:'assigned'},{skullTarget:'manual'},{skullTarget:'claimed',reservation:false,claim:{mine:true,expires:now-1}},{skullTarget:'assigned',reservation:false,assignmentRole:'primary',claim:{mine:false,expires:now+1000}}]){
  const r=q.protect(q.reservation(intel,1,false,now),q.signal(intel,'ready',now));
  assert.equal(r.blocked,true);assert.equal(q.match(rec,r).recommended,false);
 }
 for(const intel of [{skullTarget:'potential'},{skullTarget:'assigned',reservation:false,assignmentRole:'primary'},{skullTarget:'claimed',reservation:false,claim:{mine:true,expires:now+1000}}]){
  const r=q.protect(q.reservation(intel,1,false,now),q.signal(intel,'ready',now));
  assert.notEqual(r.blocked,true);assert.equal(q.match(rec,r).recommended,true);
 }
 assert.match(src,/reservation=enemy\?fsNativeProtectedReservation\(fsNativeReservation\(intel,[^\n]+skullSignal\):null,match=enemy\?/);
});
