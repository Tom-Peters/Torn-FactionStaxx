'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
test('tactical windows are lazy, restricted and available during preparation and active war',()=>{
 const code=src.slice(src.indexOf('function renderTacticalWindows('),src.indexOf('function periodButtons('));
 for(const t of ["v3('war-tactical','GET',auth)","canViewWarReadiness(verified)","r?.phase?.warId!==warId","token!==serial","!parent.open","[30,60,120]","Immediate favourable targets","Conditional target opportunities","Hospital and flight timeline","warViewNodes.tactical?.tick()"])assert.ok(code.includes(t),t);
 assert.doesNotThrow(()=>new Function(src));assert.doesNotMatch(src,/[^\x00-\x7f]/);
});

test('tactical windows keep a focused summary, chronological events and per-window expansion state',()=>{
 const w=src.slice(src.indexOf('function renderTacticalWindows('),src.indexOf('function renderWarRollCall('));
 assert.match(w,/openByWindow.set\(displayed,new Set/);
 assert.match(w,/openByWindow.get\(selected\)/);
 assert.match(w,/\[\.\.\.w.events\].sort\(\(a,b\)=>\(a.earliest\?\?Infinity\)-\(b.earliest\?\?Infinity\)\)/);
 assert.match(w,/events.open=false/);assert.ok(w.includes('Compare horizons and target coverage'));
 assert.match(w,/Detailed energy and activity coverage/);
 assert.match(w,/warEvidenceNote\(r\)/);
});
