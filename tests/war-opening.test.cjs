'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
test('opening strategy is lazy, advisory, current-war scoped and leadership restricted',()=>{
 const code=src.slice(src.indexOf('function renderOpeningStrategy('),src.indexOf('function periodButtons('));
 for(const t of ["v3('war-opening','GET',auth)","canViewWarReadiness(verified)","r?.phase?.warId!==warId","token!==serial","!parent.open","No orders or assignments are published","warViewNodes.opening?.tick()","Historical opening-hour activity"])assert.ok(code.includes(t),t);
 assert.doesNotThrow(()=>new Function(src));assert.doesNotMatch(src,/[^\x00-\x7f]/);
});
