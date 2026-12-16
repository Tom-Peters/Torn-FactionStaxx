'use strict';
const {readReadableBundle}=require('../readable-bundle.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {execFileSync}=require('node:child_process'),os=require('node:os');
const {splitUserscript,compact,measure,parseArgs}=require('./compact-installer.cjs');
const header='// ==UserScript==\n// @version 1.0.0\n// @updateURL https://example.invalid/FactionStaxx.user.js\n// @downloadURL https://example.invalid/FactionStaxx.user.js\n// @run-at document-end\n// ==/UserScript==\n';
test('preserves exact metadata, names, values and lexical scope while removing comments',async()=>{
 const source=header+'// old release note\n(function(){ "use strict"; function evidence(longLocalValue){ const item={observed:longLocalValue, label:"\u2603"};return [evidence.name,item.observed,item.label]; } globalThis.result=evidence(42); })();\n';
 const output=await compact(source);
 assert.equal(splitUserscript(output).header,header);
 assert.doesNotMatch(output,/old release note/);
 assert.doesNotMatch(output,/[^\x00-\x7f]/);
 const a={},b={};vm.runInNewContext(source,a);vm.runInNewContext(output,b);
 assert.equal(JSON.stringify(a.result),JSON.stringify(b.result));
 assert.ok(output.length<source.length);
});
test('fails closed on absent, duplicated or malformed metadata and invalid executable code',async()=>{
 for(const source of ['',header,header+'// ==/UserScript==\n0;',header.replace('// @version 1.0.0','')+'0;',header.replace('// @version 1.0.0','// @version 1.0.0\n// @version 1.0.1')+'0;',header+'const invalid=;'])await assert.rejects(compact(source));
});
test('exact current installer compact output is deterministic, valid, smaller and metadata-identical',async()=>{
 const source=readReadableBundle();
 const first=await compact(source),second=await compact(source);
 assert.equal(first,second);
 assert.equal(splitUserscript(first).header,splitUserscript(source).header);
 const metrics=measure(source,first);
 assert.ok(metrics.sourceBytes>metrics.compactBytes);
 assert.ok(metrics.sourceLines>metrics.compactLines);
 assert.ok(metrics.reductionPercent>10);
});
test('explicit readable source and preview output are independent, with no overwrite',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'fs-compact-'));
 try{
  const sourcePath=path.join(dir,'readable.user.js'),dest=path.join(dir,'output.preview.user.js');
  const source=header+'// readable comment\n(function(){globalThis.testValue=42;})();\n';
  fs.writeFileSync(sourcePath,source);
  const run=(...args)=>execFileSync(process.execPath,[path.join(__dirname,'compact-installer.cjs'),...args],{encoding:'utf8',stdio:['ignore','pipe','pipe']});
  const metrics=JSON.parse(run('--source',sourcePath,'--out',dest));
  assert.deepEqual(metrics,measure(source,await compact(source)));
  assert.equal(fs.readFileSync(dest,'utf8'),await compact(source));
  assert.equal(fs.readFileSync(sourcePath,'utf8'),source);
  assert.throws(()=>run('--source',sourcePath,'--out',dest),/EEXIST/);
  assert.throws(()=>run('--source',sourcePath,'--out',sourcePath),/Preview output must end/);
  assert.equal(fs.readFileSync(sourcePath,'utf8'),source);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
test('argument parser retains the original default and rejects malformed or duplicate flags',()=>{
 assert.equal(parseArgs([]).sourcePath,path.resolve(__dirname,'../FactionStaxx.readable.user.js'));
 assert.equal(parseArgs(['--out','example.preview.user.js']).dest,path.resolve('example.preview.user.js'));
 for(const args of [['--source'],['--source','--out'],['--unknown','source'],['--source','a','--source','b'],['--out','FactionStaxx.user.js']])assert.throws(()=>parseArgs(args));
});
