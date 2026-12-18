'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {compare,versionMarkers,prepare,gitBlob,checkBlob}=require('../development/rollback-preview.cjs');
function sample(v){return "// ==UserScript==\n// @version      "+v+"\n// @updateURL https://example.invalid/main/FactionStaxx.user.js\n// @downloadURL https://example.invalid/main/FactionStaxx.user.js\n// ==/UserScript==\nconst fsVersion='"+v+"';\nconst fsModuleCatalog={\"schemaVersion\":1,\"appVersion\":\""+v+"\",\"coreContract\":\"1.0.0\"};\nconst preferences='0.7.219';\n"}
test('rollback preview is monotonically newer and changes exactly the three release markers',()=>{
 const old=sample('0.7.219'),current=sample('0.7.220'),v=prepare(old,current,'0.7.221');
 assert.equal(v.result,sample('0.7.221'));assert.equal(v.targetVersion,'0.7.219');assert.equal(v.currentVersion,'0.7.220');
 assert.equal(compare('0.7.99','0.7.100'),-1);assert.equal(compare('0.8.0','0.7.999'),1);
});
test('rollback rejects same/newer target, equal/downgrade release versions and ambiguous versions',()=>{
 for(const next of ['0.7.219','0.7.220','0.07.221','v0.7.221','0.7.221-beta','0.7.9007199254740992'])assert.throws(()=>prepare(sample('0.7.219'),sample('0.7.220'),next));
 assert.throws(()=>prepare(sample('0.7.220'),sample('0.7.220'),'0.7.221'));
 assert.throws(()=>prepare(sample('0.7.222'),sample('0.7.220'),'0.7.223'));
});
test('version marker absence, duplication and disagreement fail closed',()=>{
 const s=sample('0.7.219');
 assert.throws(()=>versionMarkers(s.replace("const fsVersion='0.7.219';",'')));
 assert.throws(()=>versionMarkers(s.replace("const fsVersion='0.7.219';","const fsVersion='0.7.218';")));
 assert.throws(()=>versionMarkers(s+"\nconst fsVersion='0.7.219';\n"));
 assert.throws(()=>versionMarkers(s.replace('appVersion','version')));
});
test('Git blob identity is content-bound and rejects mismatches and noncanonical pin',()=>{
 const bytes=Buffer.from('hello\n');
 assert.equal(gitBlob(bytes),'ce013625030ba8dba906f756967f9e9ca394464a');
 checkBlob(bytes,gitBlob(bytes));
 assert.throws(()=>checkBlob(Buffer.from('hello'),gitBlob(bytes)));
 assert.throws(()=>checkBlob(bytes,'main'));
});
