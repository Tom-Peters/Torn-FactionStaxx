'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {buildTrainingPilotSource,VERSION,FILENAME}=require('./package-training-pilot.cjs');
const {prepareTrainingRenewal}=require('./training-renewal-candidate.cjs');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
const input={bundle:read('development/FactionStaxx.readable.user.js'),lifecycle:read('src/features/settings/module-pilot-lifecycle.js'),connection:read('src/core/connection/session.js')};
test('pilot assembly is deterministic and reversible to exact canonical source except approved regions and metadata',()=>{
 const candidate=buildTrainingPilotSource(input);assert.equal(candidate,buildTrainingPilotSource(input));
 assert.ok(candidate.includes('function fsModulePilotTransportEnabled(){return true;}'));assert.ok(candidate.includes('function fsModulePilotApprovedPlayer(){return null;}'));
 assert.match(candidate,/^\/\/ @name\s+FactionStaxx - Training Pilot \(manual\)$/m);
 assert.match(candidate,/^\/\/ @namespace\s+https:\/\/github\.com\/Tom-Peters\/Torn-FactionStaxx\/training-pilot$/m);
 for(const name of ['updateURL','downloadURL'])assert.match(candidate,new RegExp('^// @'+name+'\\s+none$','m'));
 assert.ok(candidate.includes("const fsVersion='"+VERSION+"';"));assert.ok(FILENAME.endsWith('.user.js'));
 const patches=prepareTrainingRenewal(input);
 let restored=candidate.replace(patches.lifecycle,()=>input.lifecycle).replace(patches.connection,()=>input.connection);
 restored=restored.replace(/^\/\/ @name\s+.*$/m,'// @name         FactionStaxx - Faction Tools')
  .replace(/^\/\/ @namespace\s+.*$/m,'// @namespace    https://github.com/Tom-Peters/Torn-FactionStaxx')
  .replace(/^\/\/ @version\s+.*$/m,'// @version      0.7.221')
  .replace(/^\/\/ @description\s+.*$/m,'// @description  Automatic member recognition and permission-verified personal orders.')
  .replace(/^\/\/ @updateURL\s+.*$/m,'// @updateURL    https://raw.githubusercontent.com/Tom-Peters/Torn-FactionStaxx/main/FactionStaxx.user.js')
  .replace(/^\/\/ @downloadURL\s+.*$/m,'// @downloadURL  https://raw.githubusercontent.com/Tom-Peters/Torn-FactionStaxx/main/FactionStaxx.user.js')
  .replace("const fsVersion='"+VERSION+"';","const fsVersion='0.7.221';");
 assert.ok(restored===input.bundle,'Unexpected change outside the two source regions and manual pilot metadata');
});
test('rejects changed baseline, duplicate source boundary, enabled public gate and noncanonical source',()=>{
 for(const bad of [{...input,bundle:input.bundle.replace('0.7.221','0.7.222')},{...input,bundle:input.bundle+'\n'+input.lifecycle},{...input,lifecycle:input.lifecycle.replace('TransportEnabled(){return false;}','TransportEnabled(){return true;}')},{...input,connection:input.connection+'\n// drift'}])
  assert.throws(()=>buildTrainingPilotSource(bad));
});

test('same-version source drift outside the reviewed pilot boundaries fails closed',()=>{
 assert.throws(()=>buildTrainingPilotSource({...input,bundle:input.bundle+'\n// unexpected same-version drift'}),/Qualified production baseline content mismatch/);
});
