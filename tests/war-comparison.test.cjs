'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
test('pre-war comparison is role-gated, war-scoped and refreshed only while visible',()=>{
 const code=src.slice(src.indexOf('function renderWarComparison('),src.indexOf('function periodButtons('));
 assert.match(code,/canViewWarReadiness\(verified\)/);
 assert.match(code,/v3\('war-comparison','GET',auth\)/);
 assert.match(code,/r\?\.phase\?\.warId!==warId/);
 assert.match(code,/featureEpoch===epoch/);
 assert.match(code,/!document\.hidden/);
 assert.match(code,/warViewNodes\.comparison\?\.tick\(\)/);
 assert.match(code,/view\[0\]==='comparison'&&readinessAllowed/);
 assert.match(code,/view\[0\]==='stacking'&&readinessAllowed\)renderStackingCommand\(content\)/);
});
test('comparison displays separate BSE, BSS, verified stats and unknown coverage',()=>{
 const code=src.slice(src.indexOf('function renderWarComparison('),src.indexOf('function renderWarWorkspace('));
 for(const text of ['Verified total','Estimated BSE','Public BSS','Coverage','Potential heavy targets','Unknown'])assert.ok(code.includes(text),text);
 assert.doesNotThrow(()=>new Function(src));
 assert.doesNotMatch(src,/[^\x00-\x7f]/);
});
