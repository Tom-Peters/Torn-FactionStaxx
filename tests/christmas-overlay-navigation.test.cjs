'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const a=src.indexOf('function syncChristmasManualOverlay()'),b=src.indexOf('// BEGIN CHRISTMAS SESSION ANALYTICS',a);
assert.ok(a>=0&&b>a);
const ui=src.slice(a,b);
test('overlay has compact accessible section navigation and safe-area sizing',()=>{
 assert.match(ui,/env\(safe-area-inset-left\)/);
 assert.match(ui,/env\(safe-area-inset-right\)/);
 assert.match(ui,/max-height:min\(42dvh,320px\)/);
 assert.match(ui,/expanded\?'min\(58dvh,480px\)':'min\(42dvh,320px\)'/);
 assert.match(ui,/aria-label','Christmas overlay sections'/);
 assert.match(ui,/aria-pressed',String\(on\)/);
 assert.match(ui,/aria-controls',body.id/);
 assert.match(ui,/section.hidden=selected!==key/);
 assert.match(ui,/section.style.display=selected===key\?'':'none'/);
});
test('selected section alone may act and switching clears both snapshots',()=>{
 assert.match(ui,/let selected=initial\?'tools':'radar'/);
 assert.match(ui,/selected===key&&fsChristmasOverlayCurrent\(\)/);
 assert.match(ui,/fsChristmasRadarClear\?\.\(\);fsChristmasToolsClear\?\.\(\);selected=key;paint\(\)/);
 assert.match(ui,/renderChristmasVisibleRadar\(body,\(\)=>visible\('radar'\)\)/);
 assert.match(ui,/renderChristmasManualAssistant\(body,\(\)=>visible\('tools'\),\{overlay:true,initial\}\)/);
 assert.match(ui,/toggle.focus\(\{preventScroll:true\}\)/);
});
test('daily progress and loot journal link use existing workspace and no additional transport',()=>{
 assert.match(ui,/fsOpenChristmasStatus\('rewards'\)/);
 assert.match(ui,/progress.max=8/);
 assert.match(ui,/bar.value=p.done/);
 assert.doesNotMatch(ui,/\b(?:fetch|GM_xmlhttpRequest|XMLHttpRequest|setInterval|v3)\s*\(/);
});

test('compact default can be explicitly expanded without retaining a stale scan or game snapshot',()=>{
 assert.match(ui,/let expanded=false/);
 assert.match(ui,/body.style.maxHeight='min\(42vh,320px\)'/);
 assert.match(ui,/if\(!fsChristmasOverlayCurrent\(\)\|\|body.hidden\)return/);
 assert.match(ui,/fsChristmasRadarClear\?\.\(\);fsChristmasToolsClear\?\.\(\);expanded=!expanded/);
 assert.match(ui,/CSS.supports\('max-height',dynamic\)\?dynamic:fallback/);
 assert.match(ui,/size.setAttribute\('aria-pressed',String\(expanded\)\)/);
 assert.match(ui,/size.setAttribute\('aria-pressed','false'\)/);
});
test('daily progress remains visible on a collapsed disclosure without crowding the game area',()=>{
 assert.match(ui,/const daily=make\('details',null,body,'sx-card'\)/);
 assert.match(ui,/const status=make\('summary',null,daily\)/);
 assert.match(ui,/p.done\+'\/8 daily rewards \| Routes & journal'/);
 assert.match(ui,/fsOpenChristmasStatus\('rewards'\)/);
 assert.match(ui,/button\('Daily route',shortcuts/);
});
