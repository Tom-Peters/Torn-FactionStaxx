'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
test('roll call uses authenticated current war, revision and explicit own response',()=>{
 const code=src.slice(src.indexOf('function renderWarRollCall('),src.indexOf('function periodButtons('));
 for(const t of ["v3('war-roll-call','PUT',auth,body)","revision:data.revision","?scope=all","canViewWarReadiness(verified)","r?.phase?.warId!==warId","your draft is retained","warViewNodes.rollCall?.tick()","warViewNodes.rollReport?.tick()"])assert.ok(code.includes(t),t);
 assert.doesNotThrow(()=>new Function(src));assert.doesNotMatch(src,/[^\x00-\x7f]/);
});

test('attendance prioritises response coverage and preserves detailed strength evidence',()=>{
 const w=src.slice(src.indexOf('function renderWarRollCall('),src.indexOf('function renderWarContribution('));
 assert.match(w,/progress.value=t.members\?t.reported\/t.members:0/);
 assert.match(w,/members still need to respond or reconfirm/);
 assert.match(w,/Opening force strength and energy/);
 assert.match(w,/fs-attendance-member/);
 assert.match(w,/filtered.length\+' of '\+t.members/);
 assert.match(w,/Unsaved changes/);
 assert.match(w,/dirty&&!force/);
});
