'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const a=src.indexOf('function fsNativeSkullSignal('),b=src.indexOf('function fsNativeAssignmentMatch(',a);
const signal=new Function(src.slice(a,b)+'return fsNativeSkullSignal')();
const now=200000,base={skullTarget:'assigned',reservation:true,actionStatus:'Online',observedAt:now-10000};

test('assigned or manually flagged Black Skull enemies show do-not-hit guidance to members',()=>{
 assert.equal(signal({...base,actionStatus:'Offline'},'ready',now).label,'BLACK SKULL RESERVED - DO NOT HIT');
 assert.equal(signal({...base,skullTarget:'manual',actionStatus:'Idle'},'ready',now).label,'BLACK SKULL MANUAL - DO NOT HIT');
 assert.equal(signal({skullTarget:'claimed',reservation:true,actionStatus:'Idle',observedAt:now},'ready',now).blocked,true);
 assert.equal(signal({skullTarget:null,actionStatus:'Online',observedAt:now},'ready',now),null);
});
test('turtle warning requires confirmed ready and fresh online status',()=>{
 const yes=signal(base,'ready',now);
 assert.equal(yes.turtle,true);
 assert.equal(yes.label,'BLACK SKULL ONLINE - TURTLE');
 assert.equal(signal(base,'hospital',now).turtle,false);
 assert.equal(signal({...base,actionStatus:'Idle'},'ready',now).turtle,false);
 assert.equal(signal({...base,observedAt:now-90001},'ready',now).turtle,false);
 assert.equal(signal({...base,observedAt:now+1000},'ready',now).turtle,false);
});
test('Black Skull primary can identify own target without a turtle warning',()=>{
 const mine=signal({...base,reservation:false,assignmentRole:'primary'},'ready',now);
 assert.equal(mine.blocked,false);
 assert.equal(mine.turtle,false);
 assert.equal(mine.label,'BLACK SKULL - YOUR TARGET');
});
test('native war roster supplies member-safe warnings and preserves existing battle rows',()=>{
 assert.ok(src.includes("v3('war-native-roster','GET',session.token)"));
 assert.ok(src.includes("const skullSignal=enemy?fsNativeSkullSignal(intel,status,now):null"));
 assert.ok(src.includes("'BLACK SKULL ONLINE - TURTLE | '"));
 assert.ok(src.includes("if(skullOnline)alert.textContent="));
 assert.ok(src.includes("skullSignal?null:reservation.label"));
 assert.ok(src.includes("skullSignal?.blocked?'NO HIT'"));
 assert.doesNotThrow(()=>new Function(src));
 assert.doesNotMatch(src,/[^\\x00-\\x7f]/);
});
