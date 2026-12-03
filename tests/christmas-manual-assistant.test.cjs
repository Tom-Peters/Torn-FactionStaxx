'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(require.resolve('../FactionStaxx.user.js'),'utf8');
const block=src.split('// BEGIN CHRISTMAS MANUAL ASSISTANT\n')[1].split('// END CHRISTMAS MANUAL ASSISTANT')[0];
const f=new Function(block+'return {fsChestCodes,fsChestSolve,fsChestFeedback,fsChristmasKeyStatus,fsChristmasOverlayAllowed,fsChristmasScratchpad,fsChestReset,fsChestClearDraft}')();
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
 assert.ok(src.includes("window.addEventListener('blur',closeChristmasManualOverlay)"));assert.doesNotThrow(()=>new Function(src));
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
 assert.ok(src.includes("if(key==='tools'&&previous!==key&&views.has(key))"));
 assert.ok(src.includes("Clear these clues and start a different chest?"));
});
