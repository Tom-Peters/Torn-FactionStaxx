'use strict';
const {readReadableBundle}=require('./readable-bundle.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {renderExtensionIndex}=require('./module-extension-index-source.cjs');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
test('extension index canonical source matches generated browser and installed regions',()=>{
 const source=renderExtensionIndex(read),bundle=readReadableBundle();
 assert.equal(source,read('src/core/registry/extension-index.js'));
 assert.ok(bundle.includes("// BEGIN CORE EXTENSION INDEX\n"+source.slice(0,-1)+"\n// END CORE EXTENSION INDEX"));
 assert.equal((bundle.match(/function fsCreateExtensionIndex\(/g)||[]).length,1);
 assert.throws(()=>renderExtensionIndex(p=>read(p).replace('module.exports=','module.invalid=')));
});
test('installed extension factory denies even declared synthetic contributions and positive caller admission',()=>{
 const source=renderExtensionIndex(read);
 const create=vm.runInNewContext(source+'\nfsCreateExtensionIndex');
 const registry={list:()=>[{id:'feature.fixture',extensions:['widget.fixture'],capabilities:['personal.read']}]};
 const contributions=[{id:'widget.fixture',moduleId:'feature.fixture',surface:'widget',capability:'personal.read'}];
 let invoked=0;
 const index=create({registry,contributions,authorize:()=>{invoked++;return true;}});
 assert.equal(index.get('widget.fixture'),null);
 assert.equal(index.list('widget').length,0);assert.equal(invoked,0);
 const catalog=JSON.parse(readReadableBundle().match(/^const fsModuleCatalog=(.+);$/m)[1]);
 assert.ok(catalog.modules.find(x=>x.id==='core.registry').sources.includes('src/core/registry/extension-index.js'));
 assert.equal(catalog.modules.reduce((n,x)=>n+x.extensions.length,0),0);
});
