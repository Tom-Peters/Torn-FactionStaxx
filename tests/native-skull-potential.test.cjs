'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const start=src.indexOf('function fsNativeSkullSignal('),end=src.indexOf('function fsNativeAssignmentMatch(',start);
assert.ok(start>=0&&end>start);
const helper=src.slice(start,end);

test('Member can distinguish potential Black Skull from confirmed protected targets',()=>{
 const signal=new Function(helper+'return fsNativeSkullSignal')();
 const possible=signal({skullTarget:'potential'},'ready',Date.now());
 assert.equal(possible.kind,'potential');
 assert.equal(possible.blocked,null);
 assert.equal(possible.turtle,false);
 assert.match(possible.label,/NOT RESERVED/);
 const protectedSkull=signal({skullTarget:'assigned',reservation:true},'ready',Date.now());
 assert.equal(protectedSkull.kind,'assigned');
 assert.equal(protectedSkull.blocked,true);
 assert.equal(signal({skullTarget:null},'ready',Date.now()),null);
});

test('a candidate gets a purple question-mark skull by the name, not a DO NOT HIT warning',()=>{
 let badge=null;
 const row={querySelector(){return badge;},append(child){badge=child;}};
 const anchor={insertAdjacentElement(){assert.fail('must not attach to player name');}};
 const document={createElement(){return {setAttribute(k,v){this[k]=v},remove(){badge=null;}}}};
 const mark=new Function('document',helper+'return fsNativeSkullBadge')(document);
 mark(row,anchor,{kind:'potential',blocked:null});
 assert.equal(badge.textContent,'\u2620?');
 assert.equal(badge['data-fsnw-kind'],'potential');
 assert.match(badge.title,/not assigned or reserved/);
 mark(row,anchor,{kind:'assigned',blocked:true});
 assert.equal(badge.textContent,'\u2620');
 assert.match(badge.title,/do not hit/i);
 mark(row,anchor,null);
 assert.equal(badge,null);
});

test('native enemy list and member-safe roster render potential targets',()=>{
 assert.match(src,/Boolean\(intel\?\.skullTarget\)/);
 assert.match(src,/v3\('war-native-roster','GET',session.token\)/);
 assert.match(src,/fsNativeSkullBadge\(row,a,skullSignal\)/);
 assert.doesNotThrow(()=>new Function(src));
 assert.doesNotMatch(src,/[^\x00-\x7f]/);
});
