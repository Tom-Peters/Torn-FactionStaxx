'use strict';
// Build-time inventory only. This does not change execution or runtime module loading.
const {regions}=require('./sync-feature-sources.cjs');
const {readReadableBundle}=require('./readable-bundle.cjs');

function auditSourceOwnership(source,registry=regions){
 if(typeof source!=='string'||!source.endsWith('\n'))throw Error('Expected canonical readable source with trailing newline');
 const lines=source.slice(0,-1).split('\n'),trimmed=lines.map(line=>line.trim());
 const index=new Map();
 for(let i=0;i<trimmed.length;i++){
  const line=trimmed[i];
  if(!line.startsWith('// BEGIN ')&&!line.startsWith('// END '))continue;
  if(!index.has(line))index.set(line,[]);
  index.get(line).push(i);
 }
 const owner=new Array(lines.length).fill(null),files=new Set();
 const mark=(begin,end,kind)=>{
  const starts=index.get(begin.trim())||[],ends=index.get(end.trim())||[];
  if(starts.length!==1||ends.length!==1||starts[0]>=ends[0])throw Error('Missing, repeated or reversed ownership boundary: '+begin.trim());
  for(let i=starts[0];i<=ends[0];i++){
   if(owner[i]!==null)throw Error('Overlapping ownership boundary at line '+(i+1));
   owner[i]=i===starts[0]||i===ends[0]?'marker':kind;
  }
 };
 for(const region of registry){
  if(files.has(region.file))throw Error('Duplicate source owner: '+region.file);
  files.add(region.file);
  mark(region.begin,region.end,'registered');
 }
 mark('// BEGIN GENERATED MODULE CATALOG','// END GENERATED MODULE CATALOG','catalog');
 mark('// BEGIN GENERATED UI DESIGN SYSTEM','// END GENERATED UI DESIGN SYSTEM','designSystem');
 const metadata=source.match(/^\/\/ @version\s+(\d+\.\d+\.\d+)\s*$/m);
 if(!metadata)throw Error('Missing version metadata');
 // Deliberate installer envelope: no feature or presentation implementation may grow here.
 const bootstrap=[
  '(function(){',
  "'use strict';",
  "const fsVersion='"+metadata[1]+"';",
  'if(window.top!==window.self)return;',
  'const fsModuleRegistry=fsCreateModuleRegistry(fsModuleCatalog);',
  'function boot(){',
  "if(!document.body||!document.head||document.getElementById('factionstaxx-root'))return;",
  "const worker='https://warstaxx-shared-orders.tom-peters.workers.dev',faction=57819;",
  'const showAbsenceApprovals=false;',
  '}',
  "if(document.body&&document.head)boot();else document.addEventListener('DOMContentLoaded',boot,{once:true});",
  '})();'
 ];
 const outside=[];
 for(let i=0;i<lines.length;i++)if(owner[i]===null&&trimmed[i]&&!trimmed[i].startsWith('//'))outside.push({line:i+1,code:trimmed[i]});
 if(outside.length!==bootstrap.length||outside.some((entry,i)=>entry.code!==bootstrap[i])){
  const first=outside.find((entry,i)=>entry.code!==bootstrap[i]);
  throw Error('Unexpected unowned source outside explicit installer envelope'+(first?' at line '+first.line:''));
 }
 const count=kind=>owner.filter(item=>item===kind).length;
 const registeredLines=count('registered'),generatedDesignLines=count('designSystem'),generatedCatalogLines=count('catalog'),markerLines=count('marker');
 const bootstrapLines=outside.length,otherLines=lines.length-registeredLines-generatedDesignLines-generatedCatalogLines-markerLines-bootstrapLines;
 return {registeredRegions:registry.length,readableLines:lines.length,registeredLines,generatedDesignLines,generatedCatalogLines,markerLines,bootstrapLines,otherLines,unownedImplementationLines:0};
}
if(require.main===module)console.log(JSON.stringify(auditSourceOwnership(readReadableBundle()),null,2));
module.exports={auditSourceOwnership};
