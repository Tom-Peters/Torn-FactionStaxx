'use strict';
// Embed the canonical design-system source into the existing standalone userscript.
// Deliberately no dependencies, runtime imports, downloads or rewriting outside the generated block.
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const sourcePath=path.join(root,'src','ui','design-system.js');
const targetPath=path.join(root,'FactionStaxx.user.js');
const start='// BEGIN GENERATED FS DESIGN SYSTEM';
const end='// END GENERATED FS DESIGN SYSTEM';
const anchor="'use strict';\n";
function bundle(source,target){
 const block=start+'\n'+source.trimEnd()+'\n'+end+'\n';
 if(target.includes(start)||target.includes(end)){
  if(target.split(start).length!==2||target.split(end).length!==2||target.indexOf(start)>target.indexOf(end))throw Error('Invalid generated markers');
  return target.slice(0,target.indexOf(start))+block+target.slice(target.indexOf(end)+end.length+1);
 }
 const i=target.indexOf(anchor);
 if(i<0)throw Error('Missing userscript strict-mode anchor');
 return target.slice(0,i+anchor.length)+block+target.slice(i+anchor.length);
}
if(require.main===module){
 const source=fs.readFileSync(sourcePath,'utf8'),current=fs.readFileSync(targetPath,'utf8'),next=bundle(source,current);
 if(process.argv.includes('--check')){
  if(next!==current){console.error('Generated UI is stale: run node development/build-ui.cjs');process.exitCode=1;}
  else console.log('PASS canonical UI bundle matches userscript');
 }else{fs.writeFileSync(targetPath,next);console.log('Updated generated UI component block');}
}
module.exports={bundle};
