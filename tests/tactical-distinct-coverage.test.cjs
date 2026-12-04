'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
test('tactical view distinguishes unique pairings and excluded uncertain pairs',()=>{
 const block=src.slice(src.indexOf('function renderTacticalWindows('),src.indexOf("const targets=detail('targets','Conditional target opportunities"));
 assert.match(block,/const coordinated=w.coordinated/);
 assert.match(block,/Distinct pairings/);
 assert.match(block,/Uncertain pairs excluded/);
 assert.match(block,/Distinct coverage unavailable/);
 assert.match(block,/coordinated.method/);
 assert.doesNotMatch(src,/[^\x00-\x7f]/);
});
