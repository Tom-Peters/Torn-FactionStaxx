'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const core=read('src/core/registry/integration-runtime.js'),indexSource=read('src/core/registry/extension-index.js');
test('shared extension runtime is installed exactly once with existing shared dependencies',()=>{
 const bundle=read('FactionStaxx.user.js');
 for(const name of ['createResourceScope','planContextualMounts','createExtensionIndex','createExtensionInvoker','createExtensionMount','createExtensionCoordinator','planExtensionContext','createContextualExtensionRuntime']){
  assert.equal((bundle.match(new RegExp('function '+name+'\\(','g'))||[]).length,1,name);
 }
 assert.ok(bundle.includes("// BEGIN CORE INTEGRATION ENGINE RUNTIME\n"+core.slice(0,-1)+"\n// END CORE INTEGRATION ENGINE RUNTIME"));
});
test('shared extension runtime denies synthetic positive authority for invocation and mounting',async()=>{
 const make=vm.runInNewContext(core+'\n'+indexSource+'\nfsCreateSharedModuleFactories',{Map,AbortController});
 const id='widget.fixture',registry={list:()=>[{id:'feature.fixture',extensions:[id],capabilities:['personal.read']}]};
 const contributions=[{id,moduleId:'feature.fixture',surface:'widget',capability:'personal.read'}];
 let invoked=0,reads=0,subscribed=0;
 const runtime=make().createDormantExtensions({registry,contributions,authorize:()=>true,index:{get:()=>contributions[0]},readEpoch:()=>1,
  handlers:new Map([[id,()=>invoked++]]),
  manager:{snapshot:()=>({contexts:['gym'],foreground:true}),subscribe:()=>{subscribed++;return ()=>{subscribed--;};}},
  readPlan:()=>{reads++;return {rules:[{id,surface:'widget',contexts:['gym'],enabled:true,available:true}],hosts:new Map([[id,{}]])};}});
 assert.equal(reads,0);assert.equal(subscribed,0);assert.equal(invoked,0);
 assert.equal(runtime.index.get(id),null);assert.equal((await runtime.invoker.invoke(id)).status,'UNAVAILABLE');
 assert.equal((await runtime.context.start()).status,'APPLIED');assert.equal(reads,1);assert.equal(invoked,0);
 assert.equal((await runtime.context.close()).status,'CLOSED');assert.equal(subscribed,0);
});

// Dashboard boundary fixtures are owned by the extension runtime suite.
require('./module-dashboard-extension-boundary.test.cjs');
