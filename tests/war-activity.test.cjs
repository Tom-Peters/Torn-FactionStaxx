'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
test('activity heatmaps are lazy, restricted, scoped to current war and distinguish sources',()=>{
 const code=src.slice(src.indexOf('function renderWarActivity('),src.indexOf('function periodButtons('));
 for(const text of ["v3('war-activity'+query,'GET',auth)","canViewWarReadiness(verified)","r?.phase?.warId!==warId","!parent.open","token!==serial","Weekday averages","Hourly averages","FFScouter scanner score","Captured attacks","Blank cells are unknown","warViewNodes.activity?.tick()"])assert.ok(code.includes(text),text);
 assert.doesNotThrow(()=>new Function(src));assert.doesNotMatch(src,/[^\x00-\x7f]/);
});
