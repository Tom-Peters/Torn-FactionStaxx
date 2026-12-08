'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
test('activity heatmaps are lazy, restricted, scoped to current war and distinguish sources',()=>{
 const code=src.slice(src.indexOf('function renderWarActivity('),src.indexOf('function periodButtons('));
 for(const text of ["v3('war-activity'+query,'GET',auth)","canViewWarReadiness(verified)","r?.phase?.warId!==warId","!parent.open","token!==serial","Weekday averages","Hourly averages","FFScouter scanner score","Captured attacks","- = unknown | 0 = observed","warViewNodes.activity?.tick()"])assert.ok(code.includes(text),text);
 assert.doesNotThrow(()=>new Function(src));assert.doesNotMatch(src,/[^\x00-\x7f]/);
});

test('mobile activity heatmaps show all hourly averages and preserve inline evidence',()=>{
 const w=src.slice(src.indexOf('function renderWarActivity('),src.indexOf('function renderSkullPlanning('));
 if (/const blocks=\[0\]/.test(w)) {
  assert.match(w,/aria-label','All 24 hourly activity values, TCT'/);
  assert.match(w,/for\(let h=0;h<24;h\+\+\)/);
  assert.match(w,/block.after\(detail\);cellDetail/);
 } else {
  assert.match(w,/const blocks=view.value==='hour'\?\[0,6,12,18\]:\[hourStart\]/);
  assert.match(w,/line.after\(detail\);cellDetail/);
 }
 assert.doesNotMatch(w,/760px/);
 assert.match(w,/data\?\.players\?\.\[scope.value==='enemy'\?'enemies':'friendly'\]/);
 assert.match(w,/selectedPlayer\(\)!==selected/);
 assert.match(w,/box.insertBefore\(detail,methodology\);chart.replaceChildren/);
 assert.match(w,/c\?fmt\(c.value\):'-'/);
 assert.match(w,/selectedCell=null;data=null;draw\(\)/);
});
