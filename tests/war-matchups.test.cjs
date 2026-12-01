'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
test('matchup matrix is lazy, war scoped, permission gated and supports both perspectives',()=>{
 const code=src.slice(src.indexOf('function renderWarMatchups('),src.indexOf('function periodButtons('));
 for(const text of ["v3('war-matchups'+query,'GET',auth)","canViewWarReadiness(verified)","r?.phase?.warId!==warId","featureEpoch===epoch","!parent.open","serial!==requestSerial","Our hitters","Enemy targets","warViewNodes.matchups?.tick()","rows.slice(0,limit)"])assert.ok(code.includes(text),text);
 assert.doesNotThrow(()=>new Function(src));assert.doesNotMatch(src,/[^\x00-\x7f]/);
});
