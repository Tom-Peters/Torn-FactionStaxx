'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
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
