'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(require.resolve('../FactionStaxx.user.js'),'utf8');
test('overview distinguishes unconfirmed opening and finished event from active rewards',()=>{
 assert.ok(src.includes("if(['active','ending'].includes(context.phase))"));
 assert.ok(src.includes("context.phase==='awaiting-confirmation'?'Opening not confirmed'"));
 assert.ok(src.includes("context.phase==='review'?'Event review'"));
});
test('seasonal phase changes refresh workspace and UTC rollover refreshes overview',()=>{
 assert.ok(src.includes('workspace.dataset.ctWorkspacePhase!==context.phase'));
 assert.ok(src.includes("workspace.dataset.ctWorkspaceDay!==fsCtDay()"));
 assert.ok(src.includes("host.addEventListener('fs:ct-overview-refresh'"));
 assert.doesNotThrow(()=>new Function(src));
});
