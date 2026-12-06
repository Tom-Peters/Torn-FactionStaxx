'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const start=src.indexOf(' async function drawDiscord(){');
const ui=src.slice(start,src.indexOf(' const tabs=',start));
const section=ui.slice(ui.indexOf('   if(notificationOwner){'),ui.indexOf('    const routing='));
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

test('routing drafts are owner-only, explicitly confirmed and never activate live delivery',()=>{
 const routing=ui.slice(ui.indexOf('    const routing='),ui.indexOf('   if(data.testingMode)'));
 assert.match(routing,/v3\('admin\?view=discord-notification-routes','GET',auth\)/);
 assert.match(routing,/v3\('admin\?view=discord-notification-routes','PUT',auth,/);
 assert.match(routing,/confirm\('Save future routing settings/);
 assert.match(routing,/saved\.mode!=='draft-only'\|\|saved\.live!==false/);
 assert.match(routing,/row\.route\.startsWith\('chain\.'\)/);
 assert.doesNotMatch(src,/[^\x00-\x7f]/);
});

test('advanced delivery preview is local and chain controls cannot defer alerts',()=>{
 const routing=ui.slice(ui.indexOf('    const routing='),ui.indexOf('   if(data.testingMode)'));
 assert.match(routing,/r\.mentionable===true/);
 assert.match(routing,/length:3/);
 assert.match(routing,/delivery:advancedDraft/);
 assert.match(routing,/quiet:!isChain&&quiet\.checked/);
 assert.match(routing,/escalation:!isChain&&escalate\.checked/);
 const preview=routing.slice(routing.indexOf("button('Preview delivery settings'"),routing.indexOf("button('Save routing draft'"));
 assert.match(preview,/No message sent/);
 assert.doesNotMatch(preview,/v3\(|fetch\(/);
 assert.match(routing,/if\(!saved\.delivery\)throw Error/);
});

test('recovery controls are owner-only and use confirmed opaque test queue references',()=>{
 const recovery=ui.slice(ui.indexOf("    const recovery=make('section'"),ui.indexOf('   if(data.testingMode)'));
 assert.ok(recovery.length>100);
 assert.match(recovery,/v3\('admin\?view=discord-notification-recovery','GET',auth\)/);
 assert.match(recovery,/v3\('admin\?view=discord-notification-recovery','PUT',auth,\{handle:entry.handle,confirm:true\}\)/);
 assert.match(recovery,/data.mode!=='isolated-test-queue'\|\|data.live!==false/);
 assert.match(recovery,/confirm\('Requeue this rejected test notification/);
 assert.match(recovery,/result.state!=='pending'\|\|result.live!==false/);
 assert.match(recovery,/Refresh before any further attempt/);
 assert.doesNotMatch(recovery,/eventKey:|messageId:|actor:|channelId:/);
 assert.ok(ui.indexOf('   if(notificationOwner){')<ui.indexOf("    const recovery=make('section'"));
});

test('migration centre is owner-only, read-only and does not imply live readiness',()=>{
 const migration=ui.slice(ui.indexOf("    const migration=make('section'"),ui.indexOf("    const migrationControls=make('section'"));
 assert.ok(migration.length>100);
 assert.match(migration,/v3\('admin\?view=discord-notification-migration','GET',auth\)/);
 assert.doesNotMatch(migration,/'PUT'|'POST'|'DELETE'/);
 assert.match(migration,/data.mode!=='migration-readiness'\|\|data.live!==false\|\|data.rollbackAvailable!==false/);
 assert.match(migration,/entry.liveReady!==false/);
 assert.match(migration,/Local database evidence only/);
 assert.match(migration,/Other producer shadow runs and safe rollback are not available yet/);
 assert.ok(ui.indexOf('   if(notificationOwner){')<ui.indexOf("    const migration=make('section'"));
});

test('competition shadow view reports metadata only and distinguishes disabled or missing evidence',()=>{
 const migration=ui.slice(ui.indexOf("    const migration=make('section'"),ui.indexOf("    const migrationControls=make('section'"));
 assert.match(migration,/data.competitionShadowEnabled!==true/);
 assert.match(migration,/data.competitionShadow.mode!=='format-compatibility'/);
 assert.match(migration,/Confirmed legacy deliveries only/);
 assert.match(migration,/No observations yet/);
 assert.match(migration,/Format shadow adapter available/);
 assert.doesNotMatch(migration,/'PUT'|'POST'|'DELETE'/);
});

test('competition ownership status is isolated and informational only',()=>{
 const migration=ui.slice(ui.indexOf("    const migration=make('section'"),ui.indexOf("    const migrationControls=make('section'"));
 assert.match(migration,/status.mode!=='isolated-competition-readiness'/);
 assert.match(migration,/status.controlsAvailable!==false/);
 assert.match(migration,/status.rollbackReady===true/);
 assert.match(migration,/status.closedReleaseReady===true/);
 assert.match(migration,/No browser actions are enabled/);
 assert.doesNotMatch(migration,/'PUT'|'POST'|'DELETE'/);
});

test('isolated competition controls require an explicit confirmation and signed action handle',()=>{
 const controls=ui.slice(ui.indexOf("    const migrationControls=make('section'"),ui.indexOf('   if(data.testingMode)'));
 assert.match(controls,/v3\('admin\?view=discord-competition-migration-controls','GET',auth\)/);
 assert.match(controls,/data.mode!=='isolated-competition-controls'\|\|data.live!==false/);
 assert.match(controls,/confirm\(label\+/);
 assert.match(controls,/v3\('admin\?view=discord-competition-migration-controls','PUT',auth,\{action:entry.action,handle:entry.handle,confirm:true\}\)/);
 assert.match(controls,/result.live!==false\|\|result.state!==successState\[entry.action\]/);
 assert.match(controls,/Do not retry automatically/);
 assert.doesNotMatch(controls,/competitionId:|messageId:|channelId:|actor:/);
 assert.ok(ui.indexOf('   if(notificationOwner){')<ui.indexOf("    const migrationControls=make('section'"));
});
