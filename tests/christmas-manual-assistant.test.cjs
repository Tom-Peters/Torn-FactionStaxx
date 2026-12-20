'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const src=require('./support/readable-bundle.cjs').readReadableBundle();
const block=src.split('// BEGIN CHRISTMAS MANUAL ASSISTANT\n')[1].split('// END CHRISTMAS MANUAL ASSISTANT')[0];
const f=new Function(block+'return {fsChestCodes,fsChestSolve,fsChestFeedback,fsChristmasKeyStatus,fsChristmasOverlayAllowed,fsChristmasScratchpad,fsChestReset,fsChestClearDraft,fsChestAttemptSummary}')();
test('manual chest solver narrows documented unique-digit combinations',()=>{
 assert.equal(f.fsChestCodes().length,504);assert.equal(f.fsChestSolve([]).next,'123');
 assert.deepEqual(f.fsChestSolve([{guess:'123',feedback:'RRO'},{guess:'456',feedback:'ORR'},{guess:'789',feedback:'RGR'}]).candidates,['384']);
 assert.equal(f.fsChestSolve([{guess:'112',feedback:'GOR'}]).valid,false);
 assert.equal(f.fsChestSolve([{guess:'123',feedback:'GGG'},{guess:'123',feedback:'RRR'}]).count,0);
 assert.equal(f.fsChestSolve([{guess:'123',feedback:'RRR'},{guess:'456',feedback:'RRR'},{guess:'789',feedback:'GGG'},{guess:'789',feedback:'GGG'}]).next,null);
});
test('unknown inventory is not a missing key',()=>{
 assert.equal(f.fsChristmasKeyStatus(''),'Unknown');assert.equal(f.fsChristmasKeyStatus('0'),'No matching key');assert.equal(f.fsChristmasKeyStatus('2'),'Key available');
});
test('overlay is restricted to foreground Christmas Town and verified seasonal access',()=>{
 assert.equal(f.fsChristmasOverlayAllowed('/christmas_town.php',true,true,true,false),true);
 for(const args of [['/christmas_town.php',false,true,true,false],['/christmas_town.php',true,false,true,false],['/christmas_town.php',true,true,false,false],['/christmas_town.php',true,true,true,true],['/index.php',true,true,true,false]])assert.equal(f.fsChristmasOverlayAllowed(...args),false);
 assert.ok(src.includes("window.addEventListener('blur',fsChristmasSuspendOverlay)"));assert.doesNotThrow(()=>new Function(src));
});

test('manual scratchpad restores clues and drafts for the same member and event year',()=>{
 const a=f.fsChristmasScratchpad(123,2026);
 a.history.push({guess:'123',feedback:'RRO'});a.guess='456';a.clues=['O','',''];a.keys.Gold='2';
 const b=f.fsChristmasScratchpad(123,2026);
 assert.equal(a,b);assert.equal(b.history.length,1);assert.equal(b.guess,'456');assert.deepEqual(b.clues,['O','','']);assert.equal(b.keys.Gold,'2');
 assert.equal(f.fsChristmasScratchpad(456,2026).history.length,0);
 assert.equal(f.fsChristmasScratchpad(123,2027).guess,'');
 f.fsChestReset(b);assert.equal(a.history.length,0);assert.equal(a.guess,'');assert.deepEqual(a.clues,['','','']);assert.equal(a.keys.Gold,'2');
});
test('manual assistant retains scratchpad when switching between overlay and workspace',()=>{
 assert.ok(src.includes('state=fsChristmasScratchpad(member,year)'));
 assert.ok(src.includes('guess.oninput=rememberDraft'));
 const rebuild=src.match(/if\(\[([^\]]+)\]\.includes\(key\)&&previous!==key&&views\.has\(key\)\)\{views\.get\(key\)\.remove\(\);views\.delete\(key\)\}/);
 assert.ok(rebuild,'Re-entering a tool must rebuild its view');
 const rebuilt=[...rebuild[1].matchAll(/'([^']+)'/g)].map(m=>m[1]);
 for(const key of ['tools','goals'])assert.ok(rebuilt.includes(key));
 assert.ok(src.includes("Clear these clues and start a different chest?"));
});

test('manual attempt guidance distinguishes solved, conflicting and uncertain final attempts',()=>{
 const solved=[{guess:'123',feedback:'GGG'}],s=f.fsChestSolve(solved);
 assert.equal(s.next,null);assert.equal(f.fsChestAttemptSummary(solved,s).label,'Code confirmed');
 const conflict=[...solved,{guess:'123',feedback:'RRR'}];
 assert.equal(f.fsChestAttemptSummary(conflict,f.fsChestSolve(conflict)).label,'Check clues');
 const last=[{guess:'123',feedback:'RRR'},{guess:'456',feedback:'RRR'},{guess:'123',feedback:'RRR'}];
 const result=f.fsChestSolve(last),summary=f.fsChestAttemptSummary(last,result);
 assert.equal(result.count,6);assert.equal(summary.left,1);assert.match(summary.detail,/No guaranteed solution/);
});
test('touch clues preserve manual entry and reject inconsistent history before saving',()=>{
 assert.ok(src.includes("select.value=select.value===v?'':v"));
 assert.ok(src.includes("if(!fsChestSolve([...history,entry]).count)"));
 assert.ok(src.includes("attempts.setAttribute('aria-label','Recorded chest attempts')"));
 assert.ok(src.includes("b.setAttribute('aria-pressed',String(on))"));
 assert.doesNotThrow(()=>new Function(src));
});

test('floating toolbar mounts with the main panel closed and is resynced by real lifecycle hooks',()=>{
 const live=src.slice(src.indexOf('function fsChristmasOverlayCurrent()'),src.indexOf('function closeChristmasManualOverlay()'));
 assert.ok(live.includes("allowedFeature('seasonal')&&!warWorkspaceActive(),!panel.hidden"));
 assert.ok(live.includes("if(!allowed){fsChristmasHideOverlay();return}"));
 assert.match(live,/function fsChristmasHideOverlay\(\)\{\s*if\(document.hidden&&fsCtMinimap\?\.pickerPending\(\)\)\{fsChristmasSuspendOverlay\(\);return;\}\s*closeChristmasManualOverlay\(\);/);
 assert.ok(live.includes("if(fsChristmasOverlay?.isConnected)return"));
 assert.match(src,/function tickSeasonalWorkspace\(\)\{\s*(?:syncChristmasFestive\(\);\s*)?syncChristmasManualOverlay\(\);/);
 assert.ok(src.includes("if(v)closeChristmasManualOverlay();else syncChristmasManualOverlay();"));
 assert.ok(src.includes("window.addEventListener('focus',()=>{syncChristmasManualOverlay();"));
 assert.ok(src.includes("lastProfileLocation=location.href;clearProfile();syncProfile();syncChristmasManualOverlay();"));
 const tools=src.match(/const tools=\[\['Chest',chest,null\],\['Keys',keys,null\],\['Locations',locations,null\][^\n]*\],buttons=\[\],checks=new Map\(\);/);
 assert.ok(tools,'Existing manual tabs must remain registered when new game helpers are appended');
 for(const title of ['Word Fixer','Hangman','Garland'])assert.ok(tools[0].includes("'"+title+"'"));
 assert.ok(live.includes("body.replaceChildren()"));
 assert.doesNotThrow(()=>new Function(src));
});

const draftSuggestion=new Function(block+'return fsChestDraftSuggestion')();
test('suggested digits populate only a calculator draft without changing attempts or clues',()=>{
 const state={history:[],guess:'',clues:['','','']},result=f.fsChestSolve([]);
 assert.deepEqual(draftSuggestion(state,result),{guess:'123',clues:['','',''],replaces:false});
 assert.deepEqual(state,{history:[],guess:'',clues:['','','']});
 assert.equal(draftSuggestion({...state,guess:'234'},result).replaces,true);
 assert.equal(draftSuggestion({...state,guess:'123',clues:['G','','']},result).replaces,true);
 assert.equal(draftSuggestion({...state,history:[{guess:'123',feedback:'GGG'}]},result),null);
 assert.equal(draftSuggestion({...state,history:Array(4).fill({guess:'123',feedback:'RRR'})},result),null);
 assert.equal(draftSuggestion(state,{valid:true,count:1,next:'111'}),null);
});
test('manual draft shortcut protects unfinished clues and never submits to game',()=>{
 const ui=src.slice(src.indexOf('function renderChristmasManualAssistant('),src.indexOf('let fsChristmasOverlay=null'));
 assert.ok(ui.includes("if(e?.isTrusted!==true||!active())return"));
 assert.ok(ui.includes("Replace unfinished calculator entry?"));
 assert.ok(ui.includes("Replace unfinished calculator entry with the last recorded clues?"));
 assert.ok(ui.includes("state.guess=next.guess;state.clues=next.clues;restoreDraft()"));
 assert.ok(ui.includes("Enter the actual guess in Torn yourself"));
 assert.ok(ui.includes("suggestion.hidden=!draft"));
 assert.doesNotMatch(ui,/\b(?:fetch|XMLHttpRequest|GM_xmlhttpRequest)\s*\(/);
});
test('word results use compact readable chips and optional vocabulary disclosure',()=>{
 const ui=src.slice(src.indexOf('function renderChristmasWordGames('),src.indexOf('// BEGIN CHRISTMAS MANUAL GARLAND'));
 assert.ok(ui.includes('Additional dictionary words (optional)'));
 assert.ok(ui.includes('for(const word of words.slice(0,20))'));
 assert.ok(ui.includes('bar.value=x.percent'));
 assert.ok(ui.includes('Coverage of the selected candidate tier, not a guaranteed game probability.'));
});
