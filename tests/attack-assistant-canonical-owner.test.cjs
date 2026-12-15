'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {renderAttackOwner}=require('../development/attack-assistant/render-owner.cjs');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
test('canonical runtime owner uses the shared factories and matches the draft',()=>{
 const source=renderAttackOwner(read),installed=read('FactionStaxx.user.js');
 assert.equal(source,read('src/features/attack-assistant/owner.js'));
 assert.ok(installed.includes('// BEGIN ATTACK ASSISTANT OWNER\n'+source.slice(0,-1)+'\n// END ATTACK ASSISTANT OWNER'));
 assert.equal((installed.match(/void fsAttackRuntimeShellTick\(\)/g)||[]).length,1);
 assert.equal((installed.match(/fsAttackRuntimeNativeRefresh\(\);/g)||[]).length,1);
 const shared=vm.runInNewContext(read('src/core/registry/integration-runtime.js')+'\nfsCreateSharedModuleFactories();',{});
 assert.equal(typeof shared.createActivationExecutor,'function');assert.equal(typeof shared.createContextActivationCoordinator,'function');
});
test('disabled owner does not construct shared factories or callbacks',async()=>{
 const api=vm.runInNewContext(renderAttackOwner(read)+'\n({owner:fsAttackRuntimeOwner,tick:fsAttackRuntimeShellTick,refresh:fsAttackRuntimeNativeRefresh})',{fsCreateSharedModuleFactories:()=>{throw Error('Unexpected construction')}});
 assert.equal(api.owner(),null);assert.equal(await api.tick(),false);assert.equal(api.refresh(),false);
});
test('enabled fixture dispatches existing callbacks without a second timer',async()=>{
 const source=renderAttackOwner(read).replace('function fsAttackRuntimeOwner(){return null;}','function fsAttackRuntimeOwner(){return fixtureOwner;}');
 let ticks=0,refreshes=0;const api=vm.runInNewContext(source+'\n({tick:fsAttackRuntimeShellTick,refresh:fsAttackRuntimeNativeRefresh})',{fixtureOwner:{tick:async()=>{ticks++;return true},nativeRefresh:()=>{refreshes++;return true}}});
 assert.equal(await api.tick(),true);assert.equal(api.refresh(),true);assert.equal(ticks,1);assert.equal(refreshes,1);
});
