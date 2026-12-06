'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const start=src.indexOf(' async function drawDiscord(){');
const ui=src.slice(start,src.indexOf(' const tabs=',start));
const section=ui.slice(ui.indexOf('   if(notificationOwner){'),ui.indexOf('   if(data.testingMode)'));
test('shared notification diagnostics is owner-only and on demand',()=>{
 assert.match(ui,/const notificationOwner=data\.access==='owner'/);
 assert.match(section,/button\('Refresh queue'/);
 assert.match(section,/v3\('admin\?view=discord-notification-diagnostics&state='\+encodeURIComponent\(selected\),'GET',auth\)/);
 assert.doesNotMatch(section,/'PUT'|'POST'|'DELETE'/);
 assert.match(section,/if\(!valid\(\)\)return/);
});
test('diagnostics explicitly separates development queue and existing live delivery',()=>{
 assert.match(section,/response\.mode!=='isolated-test-queue'\|\|response\.live!==false/);
 assert.match(section,/Existing war, chain, competition and OC publishers are not included/);
 assert.match(section,/state\.value!==selected/);
 assert.match(section,/response\.rows\.slice\(0,50\)/);
 assert.doesNotThrow(()=>new Function(src));
 assert.match(src,/^\/\/ @version\s+0\.6\.65$/m);
});
