'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const shell=n=>read('src/ui/shell/'+n+'.js');
const mode=new Function(shell('phase-display')+'\nreturn fsHeaderOperatingMode')();
test('header mode never converts scheduled activities into operating modes',()=>{
 for(const phase of ['preparing','stacking'])assert.equal(mode(phase),'Stacking');
 assert.equal(mode('war'),'War');
 assert.equal(mode('normal'),'Peacetime');
 for(const phase of ['unknown',null,undefined,'training','event'])assert.equal(mode(phase),'Checking status');
});
test('legacy schedule phases share canonical status labels',()=>{
 const label=new Function(shell('phase-display')+'\nreturn phaseName')();
 for(const p of ['training','peace','recovery'])assert.equal(label(p),'Peacetime');
 for(const p of ['preparation','stacking'])assert.equal(label(p),'Stacking');
 assert.equal(label('war'),'War');assert.equal(label('event'),'Seasonal');assert.equal(label('unknown'),'Unknown');
});
test('normal and resume painters hide daily reset, but war retains starts/telemetry',()=>{
 assert.match(shell('status-paint-poll'),/setWarBarCell\('reset','Daily reset','',true\)/);
 assert.match(shell('status-resume'),/setWarBarCell\('reset','Daily reset','',true\)/);
 assert.match(shell('war-status-paint'),/setWarBarCell\('reset','War starts'/);
 assert.match(shell('war-status-paint'),/fsHeaderOperatingMode\(mode\).*adviceLabel/);
 assert.match(shell('status-paint-poll'),/barText\.textContent='Seasonal'/);
});
test('FFScouter home control reuses the guarded explicit preference action',()=>{
 assert.match(shell('status-shortcuts'),/fsFFToggle\.hidden=true/);
 assert.match(shell('status-resume'),/fsFFToggle\.hidden=true/);
 const home=read('src/features/dashboard/home-renderer.js');
 assert.match(home,/if\(!fsUiValid\(\)\|\|fsUiRoute\?\.key!=='@home'\|\|!fsCombatAllowed\(\)\)return;\s*fsSetCombatToggle\('ff'\)/);
 assert.match(home,/ff\.setAttribute\('aria-pressed',String\(fsCombatPref\('ff'\)\)\)/);
});
