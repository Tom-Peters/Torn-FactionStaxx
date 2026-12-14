'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const a=src.indexOf('// BEGIN CHRISTMAS TYPOCALYPSE READING AID'),b=src.indexOf('// END CHRISTMAS TYPOCALYPSE READING AID');
assert.ok(a>=0&&b>a);
const {words,allowed}=new Function(src.slice(a,b)+'\nreturn {words:fsChristmasTypocalypseWords,allowed:fsChristmasTypocalypseAllowed};')();
test('visible words preserve spelling and duplicate gifts, ordered by screen position',()=>{
 const r=[{text:'Snow',x:10,y:10},{text:'Candy Cane',x:30,y:40},{text:'Snow',x:20,y:40},{text:'  Holly   and Ivy ',x:5,y:20}];
 assert.deepEqual(words(r),['Snow','Candy Cane','Holly and Ivy','Snow']);
 assert.deepEqual(words([{text:'North-Pole',x:0,y:0},{text:"Santa's",x:0,y:1}]),["Santa's",'North-Pole']);
});
test('invalid, oversized and arbitrary text is rejected; output bounded',()=>{
 assert.deepEqual(words(null),[]);
 assert.deepEqual(words([{text:'<script>',x:0,y:0},{text:'123',x:0,y:0},{text:'Snow',x:NaN,y:0},{text:'a'.repeat(81),x:0,y:0}]),[]);
 assert.equal(words(Array.from({length:100},(_,i)=>({text:'Snow',x:0,y:i}))).length,20);
});
test('snapshot requires a verified event, active page, foreground focus and trusted action',()=>{
 const args=[true,true,'/christmas_town.php',true,true,true];
 assert.equal(allowed(...args),true);
 for(let i=0;i<args.length;i++){const copy=args.slice();copy[i]=i===2?'/index.php':false;assert.equal(allowed(...copy),false);}
});
test('reading aid checks real visibility and never changes native game input',()=>{
 const ui=src.slice(src.indexOf('function renderChristmasTypocalypse('),src.indexOf('function renderChristmasManualAssistant('));
 assert.match(ui,/if\(!e\.isTrusted\)return/);
 assert.match(ui,/document\.elementFromPoint/);
 assert.match(ui,/boards\.length!==1/);
 assert.match(ui,/timer=setTimeout\(\(\)=>clear\('Snapshot expired/);
 assert.match(ui,/document\.removeEventListener\('keydown',outside,true\)/);
 assert.doesNotMatch(ui,/\b(?:fetch|XMLHttpRequest|GM_xmlhttpRequest|dispatchEvent|setInterval)\s*\(/);
 assert.doesNotMatch(ui,/\.value\s*=|\.click\(|clipboard/);
 assert.match(src,/fsChristmasToolsClear=renderChristmasManualAssistant\(body,/);
 assert.match(src,/function closeChristmasManualOverlay\(\)\{[^\n]*fsChristmasToolsClear\?\.\(\)/);
 assert.doesNotMatch(src,/[^\x00-\x7f]/);
});
