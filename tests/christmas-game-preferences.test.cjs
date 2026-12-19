'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const src=require('./support/readable-bundle.cjs').readReadableBundle();
const a=src.indexOf('// BEGIN CHRISTMAS GAME PREFERENCES'),b=src.indexOf('// END CHRISTMAS GAME PREFERENCES');
assert.ok(a>=0&&b>a);
const {defs,prefs,change}=new Function(src.slice(a,b)+'\nreturn {defs:fsChristmasGameDefs,prefs:fsChristmasGamePrefs,change:fsChristmasGamePrefChange};')();
test('all seven helpers are independent, explicit opt-ins',()=>{
 const keys=['word','hang','garland','typo','clawz','snowball','wreath'];
 assert.deepEqual(defs.map(d=>d[0]),keys);
 for(const raw of [null,{},'true',{word:'true',hang:1,garland:null}])assert.deepEqual(Object.values(prefs(raw)),Array(7).fill(false));
 for(const key of keys){
  const next=change({},key,true);
  assert.deepEqual(Object.keys(next).filter(k=>next[k]),[key]);
  assert.deepEqual(change(next,key,false),prefs(null));
 }
 assert.equal(change({},'constructor',true),null);
 assert.equal(change({},'word','true'),null);
 assert.deepEqual(change({word:true},'hang',true),{...prefs(null),word:true,hang:true});
});
test('preferences are account and year scoped; disabled tools are hidden and active previews clear',()=>{
 const ui=src.slice(src.indexOf('function renderChristmasManualAssistant('),src.indexOf('let fsChristmasOverlay=null'));
 assert.match(ui,/game-prefs-v1:'\+member\+':'\+year/);
 assert.match(ui,/active\(\)&&readPrefs\(\)\[key\]===true/);
 assert.match(ui,/if\(!show\)\{d.open=false;clear\?\.\(\);\}/);
 assert.match(ui,/d.hidden=b.hidden=!show/);
 assert.match(ui,/!e.isTrusted\|\|!active\(\)/);
 assert.match(ui,/renderChristmasGarland\(card,\(\)=>enabled\('garland'\)\)/);
 assert.match(ui,/renderChristmasTypocalypse\(card,\(\)=>enabled\('typo'\)\)/);
 assert.match(src,/fsChristmasVisualAllowed\(active\(\)&&enabled\(mode\)/);
 for(const key of ['word','hang'])assert.ok(src.includes("if(!active()||!enabled('"+key+"'))return;"));
 assert.doesNotMatch(ui,/\b(?:fetch|XMLHttpRequest|GM_xmlhttpRequest|setInterval)\s*\(/);
});

const gameMenu=new Function(src.slice(a,b)+'return fsChristmasGameMenu')();
test('helper menu counts only explicit opt-ins and preserves game order',()=>{
 assert.deepEqual(gameMenu(null),{enabled:0,total:7,labels:[]});
 assert.deepEqual(gameMenu({word:true,wreath:true,hang:'true'}),{enabled:2,total:7,labels:['Word Fixer','Christmas Wreath']});
 assert.equal(gameMenu({unknown:true}).enabled,0);
 assert.equal(gameMenu(Object.fromEntries(defs.map(([key])=>[key,true]))).enabled,7);
});
test('basic navigation stays separate and enabled games have responsive shortcuts and focus',()=>{
 const ui=src.slice(src.indexOf('function renderChristmasManualAssistant('),src.indexOf('let fsChristmasOverlay=null'));
 assert.ok(ui.includes('button(label,key?gameNav:basicNav'));
 assert.ok(ui.includes('gameEmpty.hidden=menu.enabled>0'));
 assert.ok(ui.includes('gameNav.hidden=menu.enabled===0'));
 assert.ok(ui.includes('reveal(settings)'));
 assert.ok(ui.includes("detail.querySelector('summary')?.focus({preventScroll:true})"));
 assert.ok(ui.includes("card.closest('#fs-ct-overlay-content')"));
 assert.ok(ui.includes("b.classList.toggle('sx-primary',on)"));
});
test('word and hangman suggestions are invalidated on editing, disabling and closing',()=>{
 const words=src.slice(src.indexOf('function renderChristmasWordGames('),src.indexOf('// BEGIN CHRISTMAS MANUAL GARLAND'));
 const ui=src.slice(src.indexOf('function renderChristmasManualAssistant('),src.indexOf('let fsChristmasOverlay=null'));
 assert.ok(words.includes("for(const input of [letters,wordExtra])input.addEventListener('input',updateWord)"));
 assert.ok(words.includes('const updateWord=()=>{wordOut.replaceChildren();'));
 assert.ok(words.includes("for(const input of [pattern,misses,hangExtra])input.addEventListener('input',updateHang)"));
 assert.ok(words.includes("const updateHang=()=>{if(!active()||!enabled('hang'))return;hangOut.replaceChildren();"));
 assert.ok(ui.includes("['Word Fixer',games.word,'word',games.clearWord]"));
 assert.ok(ui.includes("['Hangman',games.hang,'hang',games.clearHang]"));
 assert.ok(ui.includes('if(!detail.open)clear?.()'));
 assert.ok(ui.includes('games.clearWord();games.clearHang();typo.clear()'));
});
