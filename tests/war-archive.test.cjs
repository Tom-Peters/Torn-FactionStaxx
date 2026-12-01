'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
test('historical review is lazy and permission gated; final score is distinct from last observed',()=>{
 const code=src.slice(src.indexOf('function renderCompletedWarArchive('),src.indexOf('function renderWarIntel('));
 for(const t of ["v3('war-archive','GET',auth)","v3('war-archive?war='+war","canViewWarReadiness(verified)","box.open","token!==serial","Last observed score (not final)","Result not verified","Historical member performance"])assert.ok(code.includes(t),t);
 assert.doesNotThrow(()=>new Function(src));assert.doesNotMatch(src,/[^\x00-\x7f]/);
});
