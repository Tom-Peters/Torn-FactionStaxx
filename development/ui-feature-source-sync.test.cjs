'use strict';
const {readReadableBundle,readableBundlePath}=require('./readable-bundle.cjs');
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
 const target=path.join(root,'development','FactionStaxx.readable.user.js');fs.mkdirSync(path.dirname(target),{recursive:true});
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

test('explicit readable assembly is checked and regenerated without changing the root installer',t=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'fs-readable-'));
 t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
 const target=path.join(root,'FactionStaxx.user.js'),alternate=path.join(root,'readable.user.js');
 for(const x of regions){const p=path.join(root,x.file);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,reader(x.file));}
 fs.writeFileSync(target,'// untouched installer\n');fs.writeFileSync(alternate,bundle);
 main(['--source','readable.user.js'],root);
 const changed=new Map(sources);changed.set(r.file,'const alternateChanged=before;\n');
 fs.writeFileSync(path.join(root,r.file),changed.get(r.file));
 assert.throws(()=>main(['--source','readable.user.js'],root));
 assert.equal(fs.readFileSync(alternate,'utf8'),bundle);
 main(['--write','--source','readable.user.js'],root);
 assert.equal(fs.readFileSync(alternate,'utf8'),build(changed));
 assert.equal(fs.readFileSync(target,'utf8'),'// untouched installer\n');
 for(const args of [['--source'],['--write','--write'],['--source','readable.user.js','--source','other.js']])assert.throws(()=>main(args,root),/Usage/);
});
const {validateCatalog,catalog}=require('./module-registry.cjs');
const manifest=(id,source,required=[],optional=[])=>({schemaVersion:1,id,version:'0.1.0',appSeries:'0.7',coreContract:'1.0.0',stage:'source-only',loadingMode:'legacy-inline',capabilities:[],extensions:[],sources:[source],required,optional});
const dep=id=>({id,version:'0.1.0'});
const a=manifest('core.a','src/a.js'),b=manifest('feature.b','src/b.js',[dep('core.a')],[dep('feature.absent')]);
const validate=(ms,files=['src/a.js','src/b.js'],app='0.7.122',core='1.0.0')=>validateCatalog(ms,files,app,core);
test('module catalog covers every canonical source and emits stable dependency order',()=>{
 const live=catalog(path.resolve(__dirname,'..'),regions,readableBundlePath());
 assert.equal(live.sourceCount,regions.length);assert.ok(live.modules.length>=5);
 assert.deepEqual(validate([a,b]),validate([b,a],['src/b.js','src/a.js']));
 assert.deepEqual(validate([b,a]).order,['core.a','feature.b']);
});
test('module catalog rejects duplicate identities, unknown and duplicate ownership, uncovered sources',()=>{
 assert.throws(()=>validate([a,a,b]),/duplicate ID/);
 assert.throws(()=>validate([a,{...b,sources:['src/a.js']}]),/multiply owned/);
 assert.throws(()=>validate([a,{...b,sources:['..\/unsafe.js']}]),/unknown/);
 assert.throws(()=>validate([a]),/unowned source/);
 assert.throws(()=>validate([a,b],['src/a.js','src/a.js','src/b.js']),/duplicate canonical/);
});
test('module catalog rejects incompatible contracts, missing required dependencies and cycles',()=>{
 assert.throws(()=>validate([a,b],undefined,'0.8.0'),/incompatible manifest/);
 assert.throws(()=>validate([a,b],undefined,undefined,'2.0.0'),/incompatible manifest/);
 assert.throws(()=>validate([a,{...b,required:[dep('core.missing')]}]),/missing required/);
 assert.throws(()=>validate([{...a,version:'0.2.0'},b]),/incompatible dependency/);
 assert.throws(()=>validate([{...a,required:[dep('feature.b')]},b]),/dependency cycle/);
 assert.throws(()=>validate([{...a,optional:[dep('feature.b')]},b]),/dependency cycle/);
 assert.throws(()=>validate([a,{...b,optional:[dep('core.a')]}]),/duplicate dependency/);
 assert.throws(()=>validate([a,{...b,optional:[{id:'core.a',version:'0.2.0'}],required:[]}]),/incompatible dependency/);
});

const {syncCatalog,CATALOG_BEGIN,CATALOG_END}=require('./module-registry.cjs');
const vm=require('node:vm');
test('catalog uses version markers from the selected readable assembly',t=>{
 const root=path.resolve(__dirname,'..'),dir=fs.mkdtempSync(path.join(os.tmpdir(),'fs-catalog-source-'));
 t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 const alternate=path.join(dir,'readable.user.js');
 const original=catalog(root,regions,readableBundlePath()),series=original.appVersion.split('.').slice(0,2).join('.'),alternateVersion=series+'.999',mismatchVersion=series+'.998';
 fs.writeFileSync(alternate,`// @version ${alternateVersion}\nconst fsVersion='${alternateVersion}';\n`);
 assert.equal(catalog(root,regions,alternate).appVersion,alternateVersion);
 fs.writeFileSync(alternate,`// @version ${alternateVersion}\nconst fsVersion='${mismatchVersion}';\n`);
 assert.throws(()=>catalog(root,regions,alternate),/version markers mismatch/);
 assert.deepEqual(catalog(root,regions,readableBundlePath()),original);
});
test('embedded runtime catalog matches actual manifests and canonical sources',()=>{
 const root=path.resolve(__dirname,'..'),installed=readReadableBundle(),report=catalog(root,regions,readableBundlePath());
 assert.equal(syncCatalog(installed,report),installed);
 assert.equal(assemble(installed,p=>fs.readFileSync(path.join(root,p),'utf8'),report),installed);
 for(const invalid of [installed.replace(CATALOG_BEGIN,''),installed+CATALOG_BEGIN,installed.replace(CATALOG_END,'')])assert.throws(()=>syncCatalog(invalid,report),/expected one/);
 assert.throws(()=>syncCatalog(CATALOG_END+CATALOG_BEGIN,report),/reversed/);
});
test('runtime registry exposes immutable metadata without activation authority',()=>{
 const factory=vm.runInNewContext('('+fs.readFileSync(path.resolve(__dirname,'../src/core/registry/runtime-registry.js'),'utf8').trim()+')');
 const report=validate([a,b]),runtime=factory(report);
 assert.equal(runtime.get('core.a').version,'0.1.0');
 assert.equal(runtime.get('missing'),null);assert.equal(runtime.get('__proto__'),null);
 assert.ok(Object.isFrozen(runtime));assert.ok(Object.isFrozen(runtime.list()));assert.ok(Object.isFrozen(runtime.get('feature.b').required[0]));
 assert.throws(()=>{runtime.get('feature.b').required[0].version='9.9.9';},TypeError);
 report.modules[0].version='9.9.9';assert.equal(runtime.get('core.a').version,'0.1.0');
 assert.deepEqual(Object.keys(runtime).sort(),['get','list','snapshot']);
});
test('catalog drift is checked and written with canonical source changes',t=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'fs-module-'));
 t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
 const target=path.join(root,'development','FactionStaxx.readable.user.js'),report=validate([a,b]);fs.mkdirSync(path.dirname(target),{recursive:true});
 for(const x of regions){const p=path.join(root,x.file);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,reader(x.file));}
 const original=bundle+'\n'+CATALOG_BEGIN+'const fsModuleCatalog={};'+CATALOG_END+'\n';
 fs.writeFileSync(target,original);
 assert.throws(()=>main([],root,report));assert.equal(fs.readFileSync(target,'utf8'),original);
 main(['--write'],root,report);const written=fs.readFileSync(target,'utf8');assert.equal(written,syncCatalog(original,report));
 main([],root,report);main(['--write'],root,report);assert.equal(fs.readFileSync(target,'utf8'),written);
 fs.writeFileSync(path.join(root,r.file),'const invalid=;\n');
 assert.throws(()=>main(['--write'],root,{...report,appVersion:'0.7.999'}));assert.equal(fs.readFileSync(target,'utf8'),written);
});

// Run lifecycle fixtures through the existing explicit CI development test entry.
require('./module-lifecycle-fixture.test.cjs');

require('./module-resource-scope.test.cjs');

require('./module-owned-resources.test.cjs');

require('./torn-page-context.test.cjs');

require('./torn-context-manager.test.cjs');

require('./torn-navigation-observer.test.cjs');

require('./contextual-mount-policy.test.cjs');

require('./shared-service-policy.test.cjs');

require('./module-activation-executor.test.cjs');

require('./module-preference-policy.test.cjs');

require('./account-preference-sync.test.cjs');

require('./module-settings-view-model.test.cjs');

require('./module-preference-transport.test.cjs');

require('./module-settings-controller.test.cjs');

require('./module-settings-controls.test.cjs');

require('./module-preference-pilot-scope.test.cjs');

require('./module-pilot-settings.test.cjs');

require('./gym-summary-preference.test.cjs');

require('./module-pilot-runtime.test.cjs');

require('./module-pilot-lifecycle.test.cjs');
require('./training-pilot-refresh.test.cjs');

require('./context-activation-coordinator.test.cjs');

require('./browser-activation-boundary.test.cjs');

require('./browser-integration-runtime.test.cjs');

require('./verified-integration-session.test.cjs');

require('./training-context-adapter.test.cjs');

require('./training-context-registration.test.cjs');

require('./server-pilot-admission.test.cjs');

require('./pilot-admission-lifecycle.test.cjs');

require('./pilot-expiry-lifecycle.test.cjs');

require('./pilot-resource-lifecycle.test.cjs');

require('./pilot-settings-integration.test.cjs');

require('./coordinated-pilot-runtime.test.cjs');

require('./registered-pilot-runtime.test.cjs');

require('./pilot-fresh-transport.test.cjs');

require('./casino-module-foundation.test.cjs');

require('./casino-dashboard-candidate.test.cjs');

require('./casino-settings-candidate.test.cjs');

require('./casino-private-client-transport.test.cjs');

require('./casino-navigation-lifecycle.test.cjs');

require('./casino-runtime-source.test.cjs');

require('./module-extension-index.test.cjs');

require('./module-extension-index-source.test.cjs');

require('./module-extension-invoker.test.cjs');

require('./module-extension-mount.test.cjs');

require('./module-extension-coordinator.test.cjs');

require('./module-extension-context-plan.test.cjs');

require('./module-extension-context-runtime.test.cjs');

require('./module-extension-shared-runtime.test.cjs');

require('./casino-owner-admission-handshake.test.cjs');
require('./casino-privacy-withdrawal.test.cjs');
require('./casino-privacy-fence.test.cjs');

require('./casino-private-scope.test.cjs');

require('./casino-scope-lifecycle.test.cjs');

require('./casino-authority-connection.test.cjs');

require('./casino-core-transport.test.cjs');

require('./casino-rr-history-client.test.cjs');

require('./casino-rr-history-dashboard.test.cjs');

require('./casino-rr-history-workspace.test.cjs');

require('./casino-rr-import-transport.test.cjs');

require('./casino-history-admission.test.cjs');

require('./casino-rr-pilot-controller.test.cjs');
require('./casino-rr-native-bridge.test.cjs');
