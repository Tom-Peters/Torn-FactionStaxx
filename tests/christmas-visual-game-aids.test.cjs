'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const src=require('./support/readable-bundle.cjs').readReadableBundle();
const a=src.indexOf('// BEGIN CHRISTMAS VISUAL GAME AIDS'),b=src.indexOf('// END CHRISTMAS VISUAL GAME AIDS');
assert.ok(a>=0&&b>a);
const {title,kind,allowed}=new Function(src.slice(a,b)+'\nreturn {title:fsChristmasVisualTitle,kind:fsChristmasVisualKind,allowed:fsChristmasVisualAllowed};')();
test('visual assistance requires an exact game name and treats sprite labels conservatively',()=>{
 assert.equal(title('clawz','Santa Claws'),true);
 assert.equal(title('clawz',' Santa Clawz '),true);
 assert.equal(title('wreath','Christmas Wreath'),true);
 assert.equal(title('wreath','Christmas Wreath instructions'),false);
 assert.equal(title('constructor','constructor'),false);
 assert.equal(kind('wreath','Christmas Wreath'),'Wreath image');
 assert.equal(kind('wreath','christmas wreath other'),null);
 assert.equal(kind('snowball','Santa 1'),'Santa image');
 assert.equal(kind('snowball','santa_2'),'Santa image');
 assert.equal(kind('snowball','santafoo'),null);
 assert.equal(kind('clawz',''),'Visible cell image');
 assert.equal(kind('unknown','Santa'),null);
});
test('visual scanning requires confirmed event, current page, focus, and trusted user action',()=>{
 const args=[true,true,'/christmas_town.php',true,true,true];
 assert.equal(allowed(...args),true);
 for(let i=0;i<args.length;i++){const copy=args.slice();copy[i]=i===2?'/index.php':false;assert.equal(allowed(...copy),false);}
});
test('visual aids add only detached noninteractive annotations with bounded lifetime',()=>{
 const ui=src.slice(src.indexOf('function renderChristmasVisualGames('),src.indexOf('// BEGIN CHRISTMAS TYPOCALYPSE READING AID'));
 assert.match(ui,/games\.length!==1/);
 assert.match(ui,/document\.elementFromPoint/);
 assert.match(ui,/pointer-events:none/);
 assert.match(ui,/observer\?\.disconnect\(\)/);
 assert.match(ui,/layer\?\.remove\(\)/);
 assert.match(ui,/timer=setTimeout\(\(\)=>clear\('Highlight expired\.'\),3000\)/);
 assert.match(src,/for\(const aid of visual\)aid\.clear\(\)/);
 assert.doesNotMatch(ui,/\b(?:fetch|XMLHttpRequest|GM_xmlhttpRequest|dispatchEvent|setInterval)\s*\(/);
 assert.doesNotMatch(ui,/\.click\(|img\.style|base64|\.value\s*=/);
 assert.doesNotMatch(src,/[^\x00-\x7f]/);
});

test('visual or text snapshots retain only stable inner-overlay scrolling and clear on native geometry changes',()=>{
 const a=src.indexOf('function renderChristmasVisualGames('),b=src.indexOf('// BEGIN CHRISTMAS GAME PREFERENCES',a),ui=src.slice(a,b);
 assert.equal((ui.match(/frame=fsCtSnapshotOverlayFrame\(detail\)/g)||[]).length,2);
 assert.equal((ui.match(/function onScroll\(e\)\{if\(!fsCtSnapshotOwnScroll\(e,frame\)\)clear\(\);\}/g)||[]).length,2);
 assert.equal((ui.match(/document\.removeEventListener\('scroll',onScroll,true\)/g)||[]).length,2);
});
