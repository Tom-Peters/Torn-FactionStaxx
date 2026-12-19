'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const src=require('./support/readable-bundle.cjs').readReadableBundle();
const a=src.indexOf('function syncChristmasManualOverlay()'),b=src.indexOf('// BEGIN CHRISTMAS SESSION ANALYTICS',a);
assert.ok(a>=0&&b>a);
const ui=src.slice(a,b);
test('overlay has compact accessible section navigation and safe-area sizing',()=>{
 assert.match(ui,/env\(safe-area-inset-left\)/);
 assert.match(ui,/env\(safe-area-inset-right\)/);
 assert.match(ui,/max-height:min\(50dvh,360px\)/);
 assert.match(ui,/expanded\?'min\(72dvh,620px\)':'min\(50dvh,360px\)'/);
 assert.match(ui,/aria-label','Christmas overlay sections'/);
 assert.match(ui,/aria-pressed',String\(on\)/);
 assert.match(ui,/aria-controls',body.id/);
 assert.match(ui,/section.hidden=selected!==key/);
 assert.match(ui,/section.style.display=selected===key\?'':'none'/);
});
test('selected section alone may act and switching clears both snapshots',()=>{
 assert.match(ui,/let selected=initial\?'tools':'radar'/);
 assert.match(ui,/selected===key&&fsChristmasOverlayCurrent\(\)/);
 assert.match(ui,/fsChristmasRadarClear\?\.\(\);fsChristmasToolsClear\?\.\(\);selected=key;paint\(context\)/);
 assert.match(ui,/renderChristmasVisibleRadar\(section,\(\)=>visible\('radar'\)\)/);
 assert.match(ui,/renderChristmasManualAssistant\(section,\(\)=>visible\('tools'\),\{overlay:true,initial:context\}\)/);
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
 assert.match(ui,/body.style.maxHeight='min\(50vh,360px\)'/);
 assert.match(ui,/if\(!fsChristmasOverlayChromeAllowed\(\)\|\|body.hidden\)return/);
 assert.match(ui,/fsChristmasRadarClear\?\.\(\);fsChristmasToolsClear\?\.\(\);expanded=!expanded/);
 assert.match(ui,/CSS.supports\('max-height',dynamic\)\?dynamic:fallback/);
 assert.match(ui,/size.setAttribute\('aria-pressed',String\(expanded\)\)/);
 assert.match(ui,/size.setAttribute\('aria-pressed','false'\)/);
});
test('daily progress has its own tab without crowding the game area',()=>{
 assert.match(ui,/const daily=make\('details',null,section,'sx-card'\)/);
 assert.match(ui,/const status=make\('summary',null,daily\)/);
 assert.match(ui,/p.done\+'\/8 daily rewards \| Routes & journal'/);
 assert.match(ui,/fsOpenChristmasStatus\('rewards'\)/);
 assert.match(ui,/button\('Daily route',shortcuts/);
});

const overlayBlock=name=>src.split('// BEGIN CHRISTMAS '+name)[1].split('// END CHRISTMAS '+name)[0];
const overlayStart=src.indexOf('function fsCtOverlayRewardChange('),overlayEnd=src.indexOf('function renderChristmasOverlayDailyControls(',overlayStart);
const overlayModel=new Function(overlayBlock('SESSION ANALYTICS')+overlayBlock('PERSONAL GOALS')+src.slice(overlayStart,overlayEnd)+'return {fsCtOverlayRewardChange,fsCtOverlayLootSnapshot,fsCtDaily}')();
const overlayNow=Date.parse('2026-12-22T12:00:00Z');
test('overlay daily controls reject stale snapshots and previous TCT day',()=>{
 const shown=overlayModel.fsCtDaily({},'2026-12-22');
 assert.equal(overlayModel.fsCtOverlayRewardChange({},shown,'coupons',1,2026,overlayNow).coupons,1);
 assert.equal(overlayModel.fsCtOverlayRewardChange({day:shown.day,coupons:1},shown,'coupons',1,2026,overlayNow),null);
 assert.equal(overlayModel.fsCtOverlayRewardChange({},shown,'santa',undefined,2026,overlayNow+86400000),null);
 assert.equal(overlayModel.fsCtOverlayRewardChange({},shown,'santa',undefined,2026,overlayNow).santa,true);
});
test('overlay journal snapshot uses only current TCT day and preserves unknown and signed estimates',()=>{
 const row=(id,at,value,cost)=>({id,at,map:'Town',minutes:30,presents:0,chests:0,bucks:0,coupons:0,value,cost});
 assert.deepEqual(overlayModel.fsCtOverlayLootSnapshot([row('a',overlayNow,0,10),row('b',overlayNow-86400000,1000,0),row('c',overlayNow+1,1000,0)],2026,overlayNow),{sessions:1,minutes:30,gross:0,net:-10,valued:1,costed:1});
 assert.deepEqual(overlayModel.fsCtOverlayLootSnapshot([],2026,overlayNow),{sessions:0,minutes:0,gross:null,net:null,valued:0,costed:0});
});
test('manual overlay controls require trusted foreground gestures and reuse existing opted-in sharing',()=>{
 const controls=src.slice(overlayEnd,a);
 assert.ok(controls.includes("if(e?.isTrusted!==true||!current())return"));
 assert.ok(controls.includes("parent.open&&fsChristmasOverlayCurrent()&&verified?.id===member"));
 assert.ok(controls.includes("fsChristmasDisplayMode()==='event'"));
 assert.ok(controls.includes("fsEventScheduleSync(member,year)"));
 assert.doesNotMatch(controls,/\b(?:fetch|GM_xmlhttpRequest|XMLHttpRequest|setInterval|setTimeout|v3)\s*\(/);
 assert.ok(ui.includes("renderChristmasOverlayDailyControls(daily,host,body,()=>visible('daily'))"));
});
test('account or season changes discard overlay and midnight refresh only touches an open daily disclosure',()=>{
 assert.ok(ui.includes('fsChristmasOverlay.dataset.ctOverlayScope!==scope)closeChristmasManualOverlay()'));
 assert.ok(ui.includes('host.dataset.ctOverlayScope=scope'));
 assert.ok(ui.includes("if(p&&!body.hidden&&daily.open&&!daily.parentElement.hidden&&(wasHidden||daily.dataset.ctOverlayControlsDay!==fsCtDay()))"));
 assert.ok(src.includes("parent.addEventListener('fs:ct-overlay-day-change',redraw)"));
});

const compactSkin=overlayBlock('COMPACT POLISH');
test('Christmas compact skin adapts to available width and preserves minimum touch targets',()=>{
 assert.ok(compactSkin.includes('repeat(auto-fit,minmax(min(100%,116px),1fr))'));
 assert.ok(compactSkin.includes('repeat(auto-fit,minmax(min(100%,105px),1fr))'));
 assert.ok(compactSkin.includes('.fs-ct-dashboard-shortcuts>div>button{min-width:0;min-height:52px!important'));
 assert.ok(compactSkin.includes('[aria-label="Christmas overlay sections"]>button{min-height:44px!important'));
 assert.ok(compactSkin.includes('@media(max-width:380px)'));
 assert.ok(compactSkin.includes('button:focus-visible{outline:2px solid #86efac!important'));
});
test('compact polish is Christmas-scoped CSS only and never overrides hidden or active gameplay states',()=>{
 // Source extraction adds only the exact paired canonical region markers.
 const statement=compactSkin.trim().replace(/^\/\/ BEGIN MODULAR STYLES CHRISTMAS COMMAND CENTRE\r?\n([\s\S]*)\r?\n\/\/ END MODULAR STYLES CHRISTMAS COMMAND CENTRE$/,'$1');
 assert.ok(statement.startsWith('fsUiTypography.textContent+='));
 const css=compactSkin.slice(compactSkin.indexOf('`')+1,compactSkin.lastIndexOf('`'));
 const selectors=css.split('\n').map(s=>s.trim()).filter(s=>s.startsWith('#'));
 assert.ok(selectors.length>15);
 for(const selector of selectors){
  const prefix=selector.slice(0,selector.indexOf('{'));
  for(const part of prefix.split(/,(?=#factionstaxx-root)/))assert.ok(part.includes('.fs-christmas-workspace')||part.includes('#fs-christmas-manual-overlay'));
 }
 assert.doesNotMatch(css,/\b(?:display|visibility|pointer-events|position|z-index|animation)\s*:/);
 assert.doesNotMatch(css,/\[(?:hidden|aria-pressed|data-state|data-done)\]/);
 assert.doesNotMatch(compactSkin,/\b(?:fetch|v3|setInterval|setTimeout|localStorage|dispatchEvent)\s*\(/);
});

const gameSkin=overlayBlock('GAME HELPER POLISH');
test('manual mini-game panels share compact styling without overriding their hidden or enabled state',()=>{
 const css=gameSkin.slice(gameSkin.indexOf('`')+1,gameSkin.lastIndexOf('`'));
 for(const line of css.split('\n').filter(x=>x.startsWith('#'))){
  const selector=line.slice(0,line.indexOf('{'));
  for(const part of selector.split(/,(?=#factionstaxx-root)/))assert.ok(part.startsWith('#factionstaxx-root .fs-christmas-manual '));
 }
 assert.doesNotMatch(css,/\b(?:display|visibility|pointer-events|position|z-index|animation)\s*:/);
 assert.ok(css.includes('.fs-ct-game-helper>div.sx-card[role=status]:empty'));
 assert.ok(css.includes('.fs-ct-game-helper button{min-height:44px!important'));
 assert.ok(css.includes('.fs-ct-game-settings>label>input[type=checkbox]'));
 assert.ok(css.includes(':focus-visible'));
 assert.doesNotMatch(gameSkin,/\b(?:fetch|v3|setInterval|setTimeout|localStorage|dispatchEvent)\s*\(/);
});
test('presentation hooks cover all optional helpers without adding or enabling any helper',()=>{
 const a=src.indexOf('function renderChristmasManualAssistant('),b=src.indexOf(' function paintTabs()',a),hooks=src.slice(a,b);
 assert.ok(hooks.includes("for(const [,detail,key] of tools)if(key){detail.classList.add('fs-ct-game-helper');if(key==='word'||key==='hang')detail.classList.add('fs-ct-word-helper');}"));
 assert.ok(hooks.includes("settings.classList.add('fs-ct-game-settings')"));
 assert.ok(hooks.includes("gameNav.classList.add('fs-ct-game-menu')"));
 assert.ok(src.includes("grid.classList.add('fs-ct-garland-grid')"));
 assert.ok(src.includes("d.hidden=b.hidden=!show;d.style.display=show?'':'none';b.style.display=show?'':'none'"));
});

const manualSkin=overlayBlock('MANUAL TOOLS POLISH');
test('chest and route styling remains scoped to the manual companion and preserves semantic colours',()=>{
 const css=manualSkin.slice(manualSkin.indexOf('`')+1,manualSkin.lastIndexOf('`'));
 for(const line of css.split('\n').filter(x=>x.startsWith('#')))assert.ok(line.startsWith('#factionstaxx-root .fs-christmas-manual '));
 assert.doesNotMatch(css,/[{;]\s*(?:display|visibility|pointer-events|position|z-index|animation|background|color|opacity)\s*:/);
 assert.ok(css.includes('.fs-ct-chest-clues>div{grid-template-columns:minmax(28px,auto) repeat(3,minmax(0,1fr))'));
 assert.ok(css.includes('.fs-ct-chest-clues button{min-width:0;min-height:44px!important'));
 assert.ok(css.includes('.fs-ct-location-panel label.sx-row>input[type=checkbox]'));
 assert.ok(css.includes(':focus-visible'));
 assert.doesNotMatch(manualSkin,/\b(?:fetch|v3|setInterval|setTimeout|localStorage|dispatchEvent)\s*\(/);
});
test('manual chest, key and route presentation hooks retain existing data and access guards',()=>{
 for(const [variable,name] of [['chest','chest-panel'],['colours','chest-clues'],['controls','chest-actions'],['keys','key-panel'],['locations','location-panel'],['card','saved-route'],['host','location-directory'],['card','coordinate-catalogue']])assert.ok(src.includes(variable+".classList.add('fs-ct-"+name+"')"));
 assert.ok(src.includes("locations.dataset.ctToolDestination='locations'"));
 assert.ok(src.includes("b.style.outline=on?'2px solid #fff':'none';b.style.opacity=on?'1':'.7'"));
 assert.ok(src.includes("if(!e.isTrusted||!canReview())return;"));
 assert.ok(src.includes("if(!e.isTrusted||!current()||picker.value!==p.map)return;"));
});
