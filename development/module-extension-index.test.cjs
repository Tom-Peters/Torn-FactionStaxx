'use strict';
const {readReadableBundle}=require('./readable-bundle.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {createExtensionIndex}=require('./module-extension-index.cjs');
const {validateCatalog}=require('./module-registry.cjs');
const root=path.resolve(__dirname,'..');
const factory=vm.runInNewContext('('+fs.readFileSync(path.join(root,'src/core/registry/runtime-registry.js'),'utf8').trim()+')');
const manifest=(id,extensions,capabilities)=>({schemaVersion:1,id,version:'0.1.0',appSeries:'0.7',coreContract:'1.0.0',stage:'source-only',loadingMode:'legacy-inline',sources:['src/'+id+'.js'],required:[],optional:[],extensions,capabilities});
const a=manifest('feature.alpha',['widget.alpha','route.alpha'],['personal.read']);
const b=manifest('feature.beta',['widget.beta'],['faction.read']);
const registry=(ms=[a,b])=>factory(validateCatalog(ms,ms.map(m=>m.sources[0]),'0.7.143','1.0.0'));
const alpha={id:'widget.alpha',moduleId:a.id,surface:'widget',capability:'personal.read'};
const beta={id:'widget.beta',moduleId:b.id,surface:'widget',capability:'faction.read'};
const route={...alpha,id:'route.alpha',surface:'route'};
test('extension metadata is default denied and permission is re-evaluated for every discovery',()=>{
 let active=true,grants=new Set(['personal.read']);
 const r=registry(),rows=[beta,route,alpha];
 const closed=createExtensionIndex({registry:r,contributions:rows});
 assert.equal(closed.get(alpha.id),null);assert.equal(closed.list('widget').length,0);
 const index=createExtensionIndex({registry:r,contributions:rows,authorize:x=>active&&grants.has(x.capability)});
 assert.equal(index.list('widget').map(x=>x.id).join(','),alpha.id);
 assert.equal(index.list('route')[0].id,route.id);assert.equal(index.get(beta.id),null);
 grants.add('faction.read');assert.equal(index.list('widget').map(x=>x.id).join(','),'widget.alpha,widget.beta');
 active=false;assert.equal(index.get(alpha.id),null);assert.equal(index.list('route').length,0);
});
test('extensions require unique manifest claims and exact declared owner and capability',()=>{
 const r=registry(),build=contributions=>createExtensionIndex({registry:r,contributions});
 for(const row of [{...alpha,id:'widget.unknown'},{...alpha,moduleId:b.id},{...alpha,capability:'faction.read'},{...alpha,surface:'unknown'},{...alpha,handler:()=>{}},{...alpha,capability:null}])
  assert.throws(()=>build([row]),/extension/i);
 assert.throws(()=>build([alpha,alpha]),/extension/i);
 const conflict=registry([a,{...b,extensions:['widget.alpha']}]);
 assert.throws(()=>createExtensionIndex({registry:conflict,contributions:[]}),/Ambiguous/);
});
test('returned descriptors are immutable snapshots and unsafe admission fails closed',()=>{
 const input={...alpha};
 const index=createExtensionIndex({registry:registry(),contributions:[input],authorize:()=>true});
 input.id='widget.changed';assert.equal(index.get(alpha.id).id,alpha.id);
 assert.ok(Object.isFrozen(index.get(alpha.id)));assert.ok(Object.isFrozen(index.list('widget')));
 assert.equal(index.get('__proto__'),null);assert.equal(index.list('unknown').length,0);
 for(const authorize of [()=>1,()=>Promise.resolve(true),()=>{throw Error('private');}]){
  const denied=createExtensionIndex({registry:registry(),contributions:[alpha],authorize});
  assert.equal(denied.get(alpha.id),null);assert.equal(denied.list('widget').length,0);
 }
});
test('actual installed catalog has no extension claims and cannot admit a fabricated contribution',()=>{
 const bundle=readReadableBundle();
 const catalog=JSON.parse(bundle.match(/^const fsModuleCatalog=(.+);$/m)[1]);
 const actual=factory(catalog);
 const index=createExtensionIndex({registry:actual,contributions:[],authorize:()=>true});
 assert.equal(index.list('route').length,0);
 assert.throws(()=>createExtensionIndex({registry:actual,contributions:[alpha],authorize:()=>true}),/extension/i);
});
