'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const split=new Function(src.slice(src.indexOf('function fsPanEvidenceSplit('),src.indexOf('function fsPanAuditMember('))+'return fsPanEvidenceSplit')();
test('unavailable evidence is separate from pending and never deducted from outgoing',()=>{
 assert.deepEqual(split({unresolved:64},{unavailable:60,unresolved:62}),{unavailable:60,awaiting:4});
 assert.deepEqual(split({unresolved:64},{unresolved:64}),{unavailable:null,awaiting:64});
 assert.deepEqual(split({unresolved:64},{unavailable:65,unresolved:64}),{unavailable:null,awaiting:64});
 assert.deepEqual(split({unresolved:null},null),{unavailable:null,awaiting:null});
});
test('four categories are available in frying pan mode',()=>{
 assert.ok(src.includes("['valid','VALID'],['panunavailable','N/A'],['panpending','PENDING']"));
 assert.ok(src.includes("setChip('panunavailable'"));
});
