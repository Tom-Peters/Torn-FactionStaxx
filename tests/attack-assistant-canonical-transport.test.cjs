'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {renderAttackTransport}=require('../development/attack-assistant/render-transport.cjs');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
test('canonical transport factory exactly matches source and draft region',()=>{
 const source=renderAttackTransport(read),installed=read('FactionStaxx.user.js');
 assert.equal(source,read('src/features/attack-assistant/transport.js'));
 assert.ok(installed.includes('// BEGIN ATTACK ASSISTANT TRANSPORT\n'+source.slice(0,-1)+'\n// END ATTACK ASSISTANT TRANSPORT'));
 assert.equal((installed.match(/fsAttackTransportDispatch\(route,method,auth,\(\)=>workerHttp\(/g)||[]).length,1);
 assert.ok(installed.includes('function invalidateConnection(){fsModulePilotTransportTransition();fsAttackTransportTransition();'));
});
test('dormant transport forwards response and original error without constructing owner',async()=>{
 const c=vm.runInNewContext(renderAttackTransport(read)+'\n({owner:fsAttackTransportOwner,dispatch:fsAttackTransportDispatch,transition:fsAttackTransportTransition})',{});
 assert.equal(c.owner(),null);assert.doesNotThrow(()=>c.transition());
 const response={ok:true,data:{id:1}};let n=0;assert.equal(await c.dispatch('me','GET','fixture',async()=>{n++;return response}),response);assert.equal(n,1);
 const error=Error('fixture');await assert.rejects(c.dispatch('me','GET','fixture',async()=>{throw error}),e=>e===error);
});
