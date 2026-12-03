'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(require.resolve('../FactionStaxx.user.js'),'utf8');
const block=src.split('// BEGIN CHRISTMAS ENROLMENT PREVIEW')[1].split('// END CHRISTMAS ENROLMENT PREVIEW')[0];
const f=new Function(block+'return {fsChristmasConsentPreview,fsChristmasEnrolmentPreview}')();
test('demo consent defaults to private and cannot permit publication without scoring',()=>{
 assert.deepEqual(f.fsChristmasConsentPreview({}),{scoring:false,publication:false,live:false});
 assert.deepEqual(f.fsChristmasConsentPreview({scoring:false,publication:true,live:true}),{scoring:false,publication:false,live:false});
 assert.deepEqual(f.fsChristmasConsentPreview({scoring:true,publication:true}),{scoring:true,publication:true,live:false});
});
test('local countdown and draft never authorize live enrollment or locking',()=>{
 const p=f.fsChristmasEnrolmentPreview({personal:{source:'manual',confirmed:false},draft:{title:'Example'},manage:true});
 assert.equal(p.personalEntered,true);assert.equal(p.canEnrol,false);assert.equal(p.canLock,false);assert.equal(p.canPublish,false);
 assert.equal(p.rows.find(x=>x.label==='Private challenge draft').detail,'Saved on this device');
 assert.ok(f.fsChristmasEnrolmentPreview({}).rows.every(x=>x.label!=='Roster lock'));
});
test('enrollment UI is preview only, has no writes or network calls, and respects war priority',()=>{
 const ui=src.slice(src.indexOf('function renderChristmasEnrolmentPreview('),src.indexOf('function renderCompetitions('));
 assert.ok(ui.includes('warWorkspaceActive()'));
 assert.doesNotMatch(ui,/localStorage\.setItem|\bv3\(|\bfetch\(|GM_xmlhttpRequest/);
 assert.ok(src.includes("['christmas','Christmas',drawChristmas]"));
 assert.ok(src.includes('renderChristmasEnrolmentPreview(out,me,fresh,canManage)'));
 assert.doesNotThrow(()=>new Function(src));
});
