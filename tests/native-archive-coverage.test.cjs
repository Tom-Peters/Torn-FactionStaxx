'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const format=new Function(src.slice(src.indexOf('function fsNativeArchiveStatus('),src.indexOf('function fsNativeCombatStatus('))+'return fsNativeArchiveStatus')();
test('archive coverage is distinct from captured totals and never rounds up to full coverage',()=>{
 assert.equal(format(null),'Archive coverage unknown');
 assert.equal(format({checkedMs:0,matureMs:0}),'Archive checks warming up');
 assert.match(format({checkedMs:999,matureMs:1000,gaps:1}),/99% checked.*1 unchecked gap.*Recent tail unchecked/);
 assert.match(format({checkedMs:1000,matureMs:1000,gaps:0}),/100% checked \(older history\).*Recent tail unchecked/);
 assert.equal(format({checkedMs:1001,matureMs:1000}),'Archive coverage unknown');
 assert.match(src,/coverage:r\.coverage\?\?null/);
});
