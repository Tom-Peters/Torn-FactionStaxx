'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(require.resolve('../FactionStaxx.user.js'),'utf8');
const block=src.split('// BEGIN CHRISTMAS MANUAL ASSISTANT\n')[1].split('// END CHRISTMAS MANUAL ASSISTANT')[0];
const f=new Function(block+'return {fsChestCodes,fsChestSolve,fsChestFeedback,fsChristmasKeyStatus,fsChristmasOverlayAllowed}')();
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
