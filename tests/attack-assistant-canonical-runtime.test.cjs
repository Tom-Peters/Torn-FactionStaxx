'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {renderAttackRuntime}=require('../development/attack-assistant/render-runtime.cjs');
const {regions}=require('../development/sync-feature-sources.cjs');
const {catalog}=require('../development/module-registry.cjs');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
test('canonical attack factory matches deterministic tested source and installed draft region',()=>{
 const generated=renderAttackRuntime(read),canonical=read('src/features/attack-assistant/runtime.js'),bundle=read('FactionStaxx.user.js');
 assert.equal(canonical,generated);
 assert.equal(bundle.split('// BEGIN ATTACK ASSISTANT RUNTIME\n').length,2);
 assert.ok(bundle.includes('// BEGIN ATTACK ASSISTANT RUNTIME\n'+generated.trimEnd()+'\n// END ATTACK ASSISTANT RUNTIME'));
 assert.equal((bundle.match(/fsCreateAttackAssistantFactories\s*\(/g)||[]).length,1);
});
test('source-only catalog records registry dependency and grants no capabilities',()=>{
 const entry=catalog(root,regions).modules.find(x=>x.id==='feature.attack-assistant');
 assert.equal(entry.stage,'source-only');assert.deepEqual(entry.required,[{id:'core.registry',version:'0.1.0'}]);assert.deepEqual(entry.capabilities,[]);assert.deepEqual(entry.extensions,[]);
});
