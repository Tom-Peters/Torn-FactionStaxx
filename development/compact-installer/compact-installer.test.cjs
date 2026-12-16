'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {splitUserscript,compact,measure}=require('./compact-installer.cjs');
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
 const source=fs.readFileSync(path.resolve(__dirname,'../../FactionStaxx.user.js'),'utf8');
 const first=await compact(source),second=await compact(source);
 assert.equal(first,second);
 assert.equal(splitUserscript(first).header,splitUserscript(source).header);
 const metrics=measure(source,first);
 assert.ok(metrics.sourceBytes>metrics.compactBytes);
 assert.ok(metrics.sourceLines>metrics.compactLines);
 assert.ok(metrics.reductionPercent>10);
});
