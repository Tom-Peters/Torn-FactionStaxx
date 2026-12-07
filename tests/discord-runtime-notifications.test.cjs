'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const panel=src.slice(src.indexOf('async function drawDiscord(){'),src.indexOf("const tabs=[['Home',drawHome]"));
test('leadership Discord controls expose the two-hour default and separate urgent opt-ins',()=>{
 assert.match(panel,/Automatic activity and priority alerts/);
 assert.match(panel,/\['120','Every 2 hours \(default\)'\]/);
 for(const k of ['activityEnabled','overdoseEnabled','retaliationEnabled']){
  assert.ok(panel.includes("['"+k+"',"));
  assert.ok(panel.includes(k+':runtimeControls.'+k+'.checked'));
 }
 assert.match(panel,/activityInterval:Number\(activityInterval.value\)/);
 assert.match(panel,/i.checked=timings\[k\]===true/);
});
test('older Worker does not receive unsupported settings and saved is not delivered',()=>{
 assert.match(panel,/runtimeSupported=!!data.priorityDeployment/);
 assert.match(panel,/\.\.\.\(runtimeSupported\?/);
 assert.match(panel,/Saved - deployment switch off/);
 assert.match(panel,/Saved - channel approval required/);
 assert.match(panel,/Saved - live delivery not verified/);
 assert.match(panel,/Some retaliation windows may be missed/);
 assert.doesNotThrow(()=>new Function(src));
});
