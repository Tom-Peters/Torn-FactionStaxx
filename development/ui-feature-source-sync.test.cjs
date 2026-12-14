'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {assemble,main,regions}=require('./sync-feature-sources.cjs');
const prefix='// @version 0.7.105\nconst before=1;\n',suffix='\nconst after=2;\n';
const sources=new Map(regions.map((r,i)=>[r.file,'const fixture'+i+'=before;\n']));
const section=(r,source)=>r.begin+source.slice(0,-1)+r.end;
const build=map=>prefix+regions.map(r=>section(r,map.get(r.file))).join('\n// untouched gap\n')+suffix;
const bundle=build(sources),r=regions[0],last=regions[regions.length-1];
const reader=(file)=>sources.get(file);
test('feature assembly preserves exact text, execution position and metadata across multiple regions',()=>{
 assert.equal(assemble(bundle,reader),bundle);
 const changed=new Map(sources);changed.set(r.file,'const updated=before;\n');changed.set(last.file,'const updatedLast=before;\n');
 assert.equal(assemble(bundle,file=>changed.get(file)),build(changed));
});
test('missing, duplicate or reversed markers and unsafe source fail closed in every region',()=>{
 for(const x of regions){
  const body=sources.get(x.file);
  for(const invalid of [bundle.replace(x.begin,''),bundle+section(x,body),bundle.replace(section(x,body),()=>x.end+x.begin+body)])assert.throws(()=>assemble(invalid,reader));
  for(const invalid of ['',null,'const a=1;', 'const a=;\n',x.begin,x.end+'\n','// '+String.fromCharCode(0x2014)+'\n',last.begin+'\n'])assert.throws(()=>assemble(bundle,p=>p===x.file?invalid:reader(p)));
 }
});
test('check is read-only; deterministic write and late-region failures never partially update',t=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'fs-feature-'));
 t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
 const target=path.join(root,'FactionStaxx.user.js');
 for(const x of regions){const p=path.join(root,x.file);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,reader(x.file));}
 fs.writeFileSync(target,bundle);
 const changed=new Map(sources);changed.set(r.file,'const changed=before;\n');changed.set(last.file,'const changedLast=before;\n');
 for(const [p,content] of changed)fs.writeFileSync(path.join(root,p),content);
 assert.throws(()=>main([],root));assert.equal(fs.readFileSync(target,'utf8'),bundle);
 main(['--write'],root);const result=fs.readFileSync(target,'utf8');assert.equal(result,build(changed));
 main(['--write'],root);main([],root);assert.equal(fs.readFileSync(target,'utf8'),result);
 fs.writeFileSync(path.join(root,r.file),'const newer=before;\n');
 fs.writeFileSync(path.join(root,last.file),'const invalid=;\n');assert.throws(()=>main(['--write'],root));assert.equal(fs.readFileSync(target,'utf8'),result);
 fs.unlinkSync(path.join(root,last.file));assert.throws(()=>main(['--write'],root));assert.equal(fs.readFileSync(target,'utf8'),result);
});
