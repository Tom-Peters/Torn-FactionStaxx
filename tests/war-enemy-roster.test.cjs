'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
test('enemy roster is lazy, permission gated, war scoped and paginated',()=>{
 const code=src.slice(src.indexOf('function renderEnemyRoster('),src.indexOf('function periodButtons('));
 for(const text of ["v3('war-enemies','GET',auth)","canViewWarReadiness(verified)","r?.phase?.warId!==warId","featureEpoch===epoch","!parent.open","rows.slice(0,limit)","warViewNodes.enemies?.tick()","data=null;expanded.clear()"])assert.ok(code.includes(text),text);
 assert.doesNotThrow(()=>new Function(src));assert.doesNotMatch(src,/[^\x00-\x7f]/);
});
