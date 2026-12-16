'use strict';
const {canonicalReadableBundlePath}=require('./readable-bundle.cjs');
const fs=require('node:fs'),path=require('node:path');
const CORE_CONTRACT='1.0.0'; // Build manifest contract, not the remote CoreStaxx API version.
function validateCatalog(manifests,sourceFiles,appVersion,coreContract){
 const fail=message=>{throw Error('Module registry: '+message);};
 const version=/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
 const idPattern=/^[a-z][a-z0-9]*(?:[.-][a-z][a-z0-9]*)+$/;
 if(!version.test(appVersion)||!version.test(coreContract))fail('invalid app/core contract version');
 const series=appVersion.split('.').slice(0,2).join('.');
 const expected=new Set(sourceFiles);
 if(expected.size!==sourceFiles.length)fail('duplicate canonical source');
 const modules=new Map(),owners=new Map();
 for(const m of manifests){
  if(!m||typeof m.id!=='string'||!idPattern.test(m.id)||modules.has(m.id))fail('invalid or duplicate ID '+m?.id);
  if(m.schemaVersion!==1||typeof m.version!=='string'||!version.test(m.version)||m.appSeries!==series||m.coreContract!==coreContract||m.stage!=='source-only')fail('invalid or incompatible manifest '+m.id);
  if(!Array.isArray(m.sources)||!m.sources.length||!Array.isArray(m.required)||!Array.isArray(m.optional)||!Array.isArray(m.capabilities)||!Array.isArray(m.extensions)||m.loadingMode!=='legacy-inline')fail('invalid contract '+m.id);
  for(const field of ['capabilities','extensions'])if(m[field].some(x=>typeof x!=='string'||!idPattern.test(x))||new Set(m[field]).size!==m[field].length)fail('invalid '+field+' '+m.id);
  const deps=new Set();
  for(const dep of [...m.required,...m.optional]){
   if(!dep||typeof dep.id!=='string'||!idPattern.test(dep.id)||typeof dep.version!=='string'||!version.test(dep.version)||deps.has(dep.id))fail('invalid or duplicate dependency '+m.id);
   deps.add(dep.id);
  }
  for(const file of m.sources){
   if(typeof file!=='string'||!expected.has(file)||owners.has(file))fail('unknown or multiply owned source '+file);
   owners.set(file,m.id);
  }
  modules.set(m.id,m);
 }
 for(const file of expected)if(!owners.has(file))fail('unowned source '+file);
 for(const m of modules.values()){
  for(const dep of m.required)if(!modules.has(dep.id))fail('missing required dependency '+m.id+' -> '+dep.id);
  for(const dep of [...m.required,...m.optional])if(modules.has(dep.id)&&modules.get(dep.id).version!==dep.version)fail('incompatible dependency '+m.id+' -> '+dep.id);
 }
 const visiting=new Set(),visited=new Set(),order=[];
 const visit=id=>{
  if(visiting.has(id))fail('dependency cycle at '+id);
  if(visited.has(id))return;
  visiting.add(id);
  const m=modules.get(id);
  for(const dep of [...m.required,...m.optional].map(d=>d.id).filter(d=>modules.has(d)).sort())visit(dep);
  visiting.delete(id);visited.add(id);order.push(id);
 };
 for(const id of [...modules.keys()].sort())visit(id);
 const entries=[...modules.keys()].sort().map(id=>{const m=modules.get(id),sortDeps=a=>[...a].sort((x,y)=>x.id<y.id?-1:x.id>y.id?1:0).map(d=>({id:d.id,version:d.version}));return {id,version:m.version,appSeries:m.appSeries,coreContract:m.coreContract,stage:m.stage,loadingMode:m.loadingMode,capabilities:[...m.capabilities].sort(),extensions:[...m.extensions].sort(),sources:[...m.sources].sort(),required:sortDeps(m.required),optional:sortDeps(m.optional)};});
 return {schemaVersion:1,appVersion,coreContract,sourceCount:expected.size,order,modules:entries};
}
function discover(root){
 const manifests=[];
 function walk(dir){
  for(const entry of fs.readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:0)){
   const full=path.join(dir,entry.name);
   if(entry.isDirectory())walk(full);
   else if(entry.name==='module.manifest.json'){
    if(!entry.isFile())throw Error('Invalid manifest entry: '+full);
    const manifest=JSON.parse(fs.readFileSync(full,'utf8'));
    const relative=path.relative(root,dir).split(path.sep).join('/')+'/';
    if(!Array.isArray(manifest?.sources)||manifest.sources.some(file=>typeof file!=='string'||!file.startsWith(relative)||path.posix.dirname(file)!==relative.slice(0,-1)))throw Error('Manifest owns source outside its directory: '+full);
    manifests.push(manifest);
   }
  }
 }
 walk(path.join(root,'src'));return manifests;
}
function catalog(root,regions,bundlePath=canonicalReadableBundlePath(root)){
 const bundle=fs.readFileSync(bundlePath,'utf8');
 const metadata=bundle.match(/^\/\/ @version\s+(\d+\.\d+\.\d+)\s*$/m),runtime=bundle.match(/^const fsVersion='(\d+\.\d+\.\d+)';$/m);
 if(!metadata||!runtime||metadata[1]!==runtime[1])throw Error('Module registry: app version markers mismatch');
 return validateCatalog(discover(root),regions.map(r=>r.file),metadata[1],CORE_CONTRACT);
}
const CATALOG_BEGIN="// BEGIN GENERATED MODULE CATALOG\n",CATALOG_END="\n// END GENERATED MODULE CATALOG";
function syncCatalog(bundle,report){
 if(bundle.split(CATALOG_BEGIN).length!==2||bundle.split(CATALOG_END).length!==2)throw Error('Module registry: expected one generated catalog region');
 const from=bundle.indexOf(CATALOG_BEGIN)+CATALOG_BEGIN.length,to=bundle.indexOf(CATALOG_END,from);
 if(to<from)throw Error('Module registry: reversed generated catalog region');
 const json=JSON.stringify(report);
 if(/[^\x00-\x7f]/.test(json)||json.includes(CATALOG_BEGIN.trim())||json.includes(CATALOG_END.trim()))throw Error('Module registry: unsafe catalog metadata');
 return bundle.slice(0,from)+'const fsModuleCatalog='+json+';'+bundle.slice(to);
}
if(require.main===module){
 if(process.argv.length!==2)throw Error('Usage: node development/module-registry.cjs');
 const root=path.resolve(__dirname,'..'),{regions}=require('./sync-feature-sources.cjs');
 console.log(JSON.stringify(catalog(root,regions),null,2));
}
module.exports={validateCatalog,discover,catalog,CORE_CONTRACT,syncCatalog,CATALOG_BEGIN,CATALOG_END};
