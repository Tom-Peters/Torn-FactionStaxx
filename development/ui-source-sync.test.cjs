'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {spawnSync}=require('node:child_process');
const start='// BEGIN GENERATED UI DESIGN SYSTEM\n',end='\n// END GENERATED UI DESIGN SYSTEM';
const prefix='// ==UserScript==\n// @version 0.7.102\n// ==/UserScript==\n';
const suffix='\nconst untouched = "outside generated code";\n';
const marker='/* @fs-ui-css */',tokens='#root { --accent: purple; }',components='#root button { color: var(--accent); }';
const template='function fsDsExample(){\n skin.textContent=`\n'+marker+'\n`;\n}';
const source=template.replace(marker,()=>tokens+'\n'+components);
function fixture(t,body=source,bundle=prefix+start+body+end+suffix){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'fs-ui-sync-'));
 t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 fs.mkdirSync(path.join(dir,'development'));fs.mkdirSync(path.join(dir,'src','ui'),{recursive:true});
 const script=path.join(dir,'development','sync-ui-design-system.cjs'),target=path.join(dir,'FactionStaxx.user.js');
 fs.copyFileSync(path.join(__dirname,'sync-ui-design-system.cjs'),script);
 const ui=path.join(dir,'src','ui');
 fs.mkdirSync(path.join(ui,'theme'));
 fs.writeFileSync(path.join(ui,'design-system.js'),(body===source?template:body)+'\n');
 fs.writeFileSync(path.join(ui,'theme','tokens.css'),tokens+'\n');
 fs.writeFileSync(path.join(ui,'components.css'),components+'\n');
 fs.writeFileSync(target,bundle);
 return {run:(...args)=>spawnSync(process.execPath,[script,...args],{encoding:'utf8'}),read:()=>fs.readFileSync(target,'utf8'),original:bundle,script,ui};
}
test('exact generated region passes without modifying the bundle',t=>{
 const f=fixture(t);assert.equal(f.run().status,0);assert.equal(f.read(),f.original);
});
test('drift fails read-only check and deterministic regeneration changes only the marked region',t=>{
 const f=fixture(t,source,prefix+start+'old'+end+suffix);
 assert.equal(f.run().status,1);assert.equal(f.read(),f.original);
 assert.equal(f.run('--write').status,0);
 assert.equal(f.read(),prefix+start+source+end+suffix);
 assert.equal(f.run('--write').status,0);assert.equal(f.read(),prefix+start+source+end+suffix);
 assert.equal(f.run().status,0);
});
test('missing, duplicate and reversed markers fail closed without writes',async t=>{
 for(const bundle of [prefix+source+suffix,prefix+start+source+end+start+source+end+suffix,prefix+end+start+source+suffix]){
  await t.test('invalid marker arrangement',st=>{const f=fixture(st,source,bundle);assert.equal(f.run('--write').status,1);assert.equal(f.read(),bundle);});
 }
});
test('empty or marker-containing canonical source is rejected before writes',async t=>{
 for(const body of ['',start+'unexpected',end+'unexpected']){
  await t.test('invalid canonical source',st=>{const f=fixture(st,body,prefix+start+source+end+suffix);assert.equal(f.run('--write').status,1);assert.equal(f.read(),f.original);});
 }
});
test('requiring the synchronizer cannot trigger write mode through caller arguments',t=>{
 const f=fixture(t,source,prefix+start+'old'+end+suffix);
 const r=spawnSync(process.execPath,['-e','process.argv.push("--write"); require('+JSON.stringify(f.script)+');'],{encoding:'utf8'});
 assert.equal(r.status,1);assert.equal(f.read(),f.original);
});

test('CSS source edits invalidate parity and regenerate only the intended region',t=>{
 const f=fixture(t);
 const updated='#root button { color: white; }';
 fs.writeFileSync(path.join(f.ui,'components.css'),updated+'\n');
 assert.equal(f.run().status,1);assert.equal(f.read(),f.original);
 assert.equal(f.run('--write').status,0);
 assert.equal(f.read(),prefix+start+source.replace(components,()=>updated)+end+suffix);
 assert.equal(f.run().status,0);
});
test('empty, missing or unsafe CSS input fails closed',async t=>{
 for(const bad of ['',null,'a { content: "`"; }','a { content: "${x}"; }','a { content: "\\a"; }',marker,start]){
  await t.test('invalid CSS input',st=>{
   const f=fixture(st),file=path.join(f.ui,'theme','tokens.css');
   if(bad===null)fs.unlinkSync(file);else fs.writeFileSync(file,bad);
   assert.equal(f.run('--write').status,1);assert.equal(f.read(),f.original);
  });
 }
});
test('missing or repeated stylesheet placeholder fails closed',async t=>{
 for(const body of [template.replace(marker,''),template+marker]){
  await t.test('invalid placeholder',st=>{
   const f=fixture(st,body,prefix+start+source+end+suffix);
   assert.equal(f.run('--write').status,1);assert.equal(f.read(),f.original);
  });
 }
});
