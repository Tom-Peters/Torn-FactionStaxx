'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(require.resolve('../FactionStaxx.user.js'),'utf8');
const code=src.slice(src.indexOf('const fsChristmasViews='),src.indexOf('function fsChristmasOverviewData('));
const pick=new Function(code+'return fsChristmasWorkspaceView')();
test('four compact seasonal destinations and safe fallback',()=>{
 for(const key of ['overview','collection','rewards','tools'])assert.equal(pick(key),key);
 assert.equal(pick('invalid'),'overview');
});
test('workspace mounts requested section, guards callbacks and uses local data',()=>{
 const w=src.split('// BEGIN CHRISTMAS WORKSPACE')[1].split('// END CHRISTMAS WORKSPACE')[0];
 assert.ok(w.includes('selected===key'));assert.ok(w.includes('views.get(key)'));
 assert.ok(w.includes('fsSeasonalContext().event.year===year'));
 assert.ok(w.includes('verified.id===member'));
 assert.ok(w.includes('renderSeasonalGlobes(section,active)'));assert.ok(w.includes('renderSeasonalSessions(section,active)'));
 assert.doesNotMatch(w,/\bv3\(|\bfetch\(/);
 assert.doesNotThrow(()=>new Function(src));
});
