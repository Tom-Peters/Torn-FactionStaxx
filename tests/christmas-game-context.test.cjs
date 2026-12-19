'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const src=require('./support/readable-bundle.cjs').readReadableBundle();
const start=src.indexOf('// BEGIN CHRISTMAS GAME PREFERENCES'),end=src.indexOf('// END CHRISTMAS GAME CONTEXT');
assert.ok(start>=0&&end>start);
const {defs,context,allowed}=new Function(src.slice(start,end)+'\nreturn {defs:fsChristmasGameDefs,context:fsChristmasGameContext,allowed:fsChristmasContextAllowed};')();
test('exact visible game names select one recognised helper only',()=>{
 for(const [key,label] of defs)assert.equal(context([' '+label.toUpperCase()+' ']),key);
 assert.equal(context(['Santa Claws']),'clawz');
 assert.equal(context(['Word Fixer instructions']),null);
 assert.equal(context(['Word Fixer','Hangman']),null);
 assert.equal(context(['Word Fixer','Word Fixer']),'word');
 assert.equal(context(['constructor','toString']),null);
 assert.equal(context(Array(81).fill('Hangman')),null);
 assert.equal(context(null),null);
});
test('game detection is limited to trusted focused confirmed event visits with access',()=>{
 const args=[true,'/christmas_town.php',true,true,true,true];
 assert.equal(allowed(...args),true);
 for(let i=0;i<args.length;i++){const copy=args.slice();copy[i]=i===1?'/index.php':false;assert.equal(allowed(...copy),false);}
 const ui=src.slice(src.indexOf('function fsChristmasReadGameContext('),src.indexOf('// END CHRISTMAS GAME CONTEXT'));
 assert.match(ui,/document\.elementFromPoint/);
 assert.match(ui,/getComputedStyle/);
 assert.match(ui,/recognised\.length===1/);
 assert.doesNotMatch(ui,/\b(?:fetch|XMLHttpRequest|GM_xmlhttpRequest|setInterval|setTimeout|MutationObserver|dispatchEvent)\s*\(/);
});
test('opening CT tools takes a snapshot before overlay opens, and never enables a disabled helper',()=>{
 assert.match(src,/const initial=body\.hidden\?fsChristmasReadGameContext\(e\?\.isTrusted===true\):null/);
 assert.match(src,/\{overlay:true,initial:context\}/);
 const ui=src.slice(src.indexOf('if(contextOptions?.overlay===true)'),src.indexOf("make('p','Automatic highlighting"));
 assert.match(ui,/if\(!enabled\(key\)\)/);
 assert.match(ui,/if\(!target\|\|target.hidden\)return/);
 assert.match(ui,/d\.open=d===target/);
 assert.match(ui,/e\.isTrusted&&active\(\)/);
 assert.doesNotMatch(ui,/localStorage\.setItem|\.click\(|dispatchEvent|fetch\(/);
});

test('manual game context recognition reveals the enabled helper without resetting the overlay scroll afterward',()=>{
 const ui=src.slice(src.indexOf('if(contextOptions?.overlay===true)'),src.indexOf("make('p','Automatic highlighting"));
 assert.ok(ui.indexOf('if(!enabled(key))')<ui.indexOf('reveal(target)'));
 assert.ok(ui.indexOf('if(!target||target.hidden)return')<ui.indexOf('reveal(target)'));
 assert.match(src,/content\.scrollTop=0;mount\(selected,context\);fsChristmasPaintOverlayStatus\(\)/);
});
