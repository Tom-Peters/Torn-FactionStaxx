'use strict';
const {canonicalReadableBundlePath}=require('./readable-bundle.cjs');
// Canonical source -> standalone userscript. No network or dependencies.
// Default: check exact parity; --write: regenerate only the marked region.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
function parseArgs(args){
 const usage='Usage: node development/sync-ui-design-system.cjs [--source readable.user.js] [--write]';
 let write=false,source=null;
 for(let i=0;i<args.length;i++){
  const flag=args[i];
  if(flag==='--write'&&!write){write=true;continue;}
  if(flag==='--source'&&source===null&&args[i+1]&&!args[i+1].startsWith('-')){source=args[++i];continue;}
  throw Error(usage);
 }
 return {target:source===null?canonicalReadableBundlePath(root):path.resolve(root,source),write};
}
// Imports always check the default bundle; caller arguments cannot redirect or write.
const {target,write}=parseArgs(require.main===module?process.argv.slice(2):[]);
const ui=path.join(root,'src/ui');
const template=fs.readFileSync(path.join(ui,'design-system.js'),'utf8').trimEnd();
const cssMarker='/* @fs-ui-css */';
function readCss(file){
 const value=fs.readFileSync(path.join(ui,file),'utf8').trimEnd();
 // Raw CSS is inserted into a JS template literal. Fail closed on characters
 // that would alter its evaluated value or permit JS interpolation.
 if(!value.trim()||/[\x60\\]/.test(value)||value.includes('${')||value.includes(cssMarker)||
    value.includes('// BEGIN GENERATED UI DESIGN SYSTEM')||value.includes('// END GENERATED UI DESIGN SYSTEM')){
  throw Error('Invalid inline stylesheet: '+file);
 }
 return value;
}
if(template.split(cssMarker).length!==2||!template.includes('skin.textContent=`\n'+cssMarker+'\n`;')){
 throw Error('Expected exactly one stylesheet marker in the style template');
}
const css=[readCss('theme/tokens.css'),readCss('components.css')].join('\n');
const {buildWorkspace}=require('./ui-workspace-bundle.cjs');
const source=template.replace(cssMarker,()=>css)+'\n\n'+buildWorkspace(ui);
const bundle=fs.readFileSync(target,'utf8');
const start='// BEGIN GENERATED UI DESIGN SYSTEM\n',end='\n// END GENERATED UI DESIGN SYSTEM';
if(!source.trim()||source.includes(start.trim())||source.includes(end.trim()))throw Error('Invalid canonical UI source: empty or contains generated region markers');
if(bundle.split(start).length!==2||bundle.split(end).length!==2)throw Error('Expected exactly one design system region');
const from=bundle.indexOf(start)+start.length,to=bundle.indexOf(end,from);
if(to<from)throw Error('Invalid design system region');
const generated=bundle.slice(0,from)+source+bundle.slice(to);
if(write){
 if(generated!==bundle)fs.writeFileSync(target,generated);
}else if(generated!==bundle)throw Error('Design source differs from selected bundle. Re-run with --write and the same source path');
console.log('PASS canonical UI source matches standalone userscript');
