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
 assert.ok(w.includes('verified?.id===member&&host.isConnected'));
 assert.ok(w.includes('renderSeasonalGlobes(section,active)'));assert.ok(w.includes('renderSeasonalSessions(section,active)'));
 // The personal workspace stays local; explicitly opted-in participation
 // and restricted leadership reporting have separate authenticated handlers.
 const local=w.slice(0,w.indexOf('function fsEventLeadership('));
 const shell=w.slice(w.indexOf('function renderSeasonalPreparation('));
 assert.ok(local.length>0&&shell.length>0);
 assert.doesNotMatch(local,/\bv3\(|\bfetch\(/);
 assert.doesNotMatch(shell,/\bv3\(|\bfetch\(/);
 const sharing=w.slice(w.indexOf('function fsEventScheduleSync('),w.indexOf('function renderSeasonalPreparation('));
 assert.equal((sharing.match(/\bv3\(/g)||[]).length,3);
 assert.doesNotMatch(sharing,/\bfetch\(/);
 assert.ok(sharing.includes('if(!fsEventShareCurrent(member,year)||!fsEventAutoEnabled(member,year)||warWorkspaceActive())return;'));
 assert.ok(sharing.includes("v3('event-participation?year='+year,'PUT',auth,body)"));
 assert.ok(sharing.includes("if(!live())throw Error('View closed');return v3(route,method,auth,body)"));
 assert.ok(sharing.includes("v3('event-participation?year='+year+'&view=leadership','GET',auth)"));
 assert.ok(sharing.includes('session?.token===auth&&session.expires>Date.now()&&fsEventLeadership(verified)&&card.isConnected'));
 assert.doesNotThrow(()=>new Function(src));
});
