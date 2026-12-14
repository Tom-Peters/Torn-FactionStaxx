'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {assemble,main,regions}=require('./sync-feature-sources.cjs');
const r=regions[0],prefix='// @version 0.7.104\nconst before=1;\n',suffix='\nconst after=2;\n',body='const original=before;\n';
const bundle=prefix+r.begin+body.slice(0,-1)+r.end+suffix;
test('feature assembly preserves exact text, execution position and metadata',()=>{
 assert.equal(assemble(bundle,()=>body),bundle);
 assert.equal(assemble(bundle,()=> 'const updated=before;\n'),prefix+r.begin+'const updated=before;'+r.end+suffix);
});
test('missing, duplicate or reversed markers and unsafe source fail closed',()=>{
 for(const invalid of [prefix+suffix,bundle+r.begin+body+r.end,prefix+r.end+r.begin+body+suffix])assert.throws(()=>assemble(invalid,()=>body));
 for(const invalid of ['',null,'const a=1;', 'const a=;\n',r.begin, r.end+'\n','// '+String.fromCharCode(0x2014)+'\n'])assert.throws(()=>assemble(bundle,()=>invalid));
});
test('check mode is read-only; write mode is deterministic and invalid input never writes',t=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'fs-feature-'));
 t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
 const source=path.join(root,r.file),target=path.join(root,'FactionStaxx.user.js');
 fs.mkdirSync(path.dirname(source),{recursive:true});
 fs.writeFileSync(target,bundle);fs.writeFileSync(source,'const changed=before;\n');
 assert.throws(()=>main([],root));assert.equal(fs.readFileSync(target,'utf8'),bundle);
 main(['--write'],root);const changed=fs.readFileSync(target,'utf8');
 assert.equal(changed,assemble(bundle,()=> 'const changed=before;\n'));
 main(['--write'],root);main([],root);assert.equal(fs.readFileSync(target,'utf8'),changed);
 fs.writeFileSync(source,'const invalid=;\n');assert.throws(()=>main(['--write'],root));assert.equal(fs.readFileSync(target,'utf8'),changed);
 fs.unlinkSync(source);assert.throws(()=>main(['--write'],root));assert.equal(fs.readFileSync(target,'utf8'),changed);
});
