'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
test('live strategy shows official scores, stale chain estimates and drafts only',()=>{
 const code=src.slice(src.indexOf('function renderLiveWarCommand('),src.indexOf('function renderWarComparison('));
 for(const t of ["drawStrategy()","Official score observed","Observed score momentum","age>120000","chain break not confirmed","Review suggested order","confirm.checked=false","Draft only","canViewWarCommand(verified)","r?.phase?.warId!==warId"])assert.ok(code.includes(t),t);
 assert.doesNotThrow(()=>new Function(src));assert.doesNotMatch(src,/[^\x00-\x7f]/);
});
