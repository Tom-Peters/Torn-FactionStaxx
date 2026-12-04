'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const start=src.indexOf('function fsNativeSkullSignal('),end=src.indexOf('function fsNativeAssignmentMatch(',start);
assert.ok(start>0&&end>start,'skull marker and signal helpers are present');
const helper=src.slice(start,end);

test('member-safe projected Black Skull assignments always carry a purple marker signal',()=>{
 const code=new Function(helper+';return fsNativeSkullSignal')(),now=200000;
 const assigned=code({skullTarget:'assigned',reservation:true,actionStatus:'Offline'},'hospital',now);
 assert.equal(assigned.kind,'assigned');
 assert.equal(assigned.blocked,true);
 assert.equal(assigned.turtle,false);
 const manual=code({skullTarget:'manual',reservation:true},'away',now);
 assert.equal(manual.kind,'manual');
 const own=code({skullTarget:'assigned',reservation:false,assignmentRole:'primary'},'ready',now);
 assert.equal(own.kind,'assigned');
 assert.equal(own.blocked,false);
 const potential=code({heavy:'potential'},'ready',now);
 assert.equal(potential.kind,'potential');
 assert.equal(potential.blocked,null,'advisory heavy hitters must not be reserved');
 assert.equal(potential.turtle,false);
 assert.match(potential.label,/NOT RESERVED/);
 assert.equal(code(null,'ready',now),null);
});

test('badge is appended directly to the enemy row, persists on re-render and disappears with a cleared signal',()=>{
 let badge=null,insertions=0;
 const row={querySelector(sel){assert.equal(sel,'.fsnw-skull-mark');return badge;},append(element){badge=element;insertions++;}};
 const anchor={insertAdjacentElement(){assert.fail('must not attach to player name');}};
 const doc={createElement(tag){assert.equal(tag,'span');return {setAttribute(k,v){this[k]=v;},remove(){badge=null;}};}};
 const sync=new Function('document',helper+';return fsNativeSkullBadge')(doc);
 sync(row,anchor,{kind:'assigned',blocked:true});
 assert.equal(badge.className,'fsnw-skull-mark');
 assert.equal(badge.textContent,'\u2620');
 assert.match(badge.title,/do not hit/i);
 sync(row,anchor,{kind:'assigned',blocked:false});
 assert.equal(insertions,1);
 assert.match(badge.title,/your authorised target/i);
 sync(row,anchor,null);
 assert.equal(badge,null);
});

test('native enemy list renders WarStaxx-style badge for every server-confirmed target without exposing assignments',()=>{
 assert.ok(src.includes('fsNativeSkullBadge(row,a,skullSignal)'));
 assert.ok(src.includes("row.querySelector('.fsnw-skull-mark')?.remove()"));
 assert.ok(src.includes('.faction-war li.enemy .fsnw-skull-mark'));
 assert.ok(src.includes('background:#6332a0!important'));
 assert.ok(src.includes("v3('war-native-roster','GET',session.token)"));
 assert.doesNotThrow(()=>new Function(src));
 assert.doesNotMatch(src,/[^\x00-\x7f]/);
});
