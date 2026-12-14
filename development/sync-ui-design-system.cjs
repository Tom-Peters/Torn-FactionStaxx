'use strict';
// Canonical source -> standalone userscript. No network or dependencies.
// Default: check exact parity; --write: regenerate only the marked region.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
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
const target=path.join(root,'FactionStaxx.user.js');
const bundle=fs.readFileSync(target,'utf8');
const start='// BEGIN GENERATED UI DESIGN SYSTEM\n',end='\n// END GENERATED UI DESIGN SYSTEM';
if(!source.trim()||source.includes(start.trim())||source.includes(end.trim()))throw Error('Invalid canonical UI source: empty or contains generated region markers');
if(bundle.split(start).length!==2||bundle.split(end).length!==2)throw Error('Expected exactly one design system region');
const from=bundle.indexOf(start)+start.length,to=bundle.indexOf(end,from);
if(to<from)throw Error('Invalid design system region');
const generated=bundle.slice(0,from)+source+bundle.slice(to);
if(require.main===module&&process.argv.includes('--write')){
 if(generated!==bundle)fs.writeFileSync(target,generated);
}else if(generated!==bundle)throw Error('Design source differs from installed bundle. Run node development/sync-ui-design-system.cjs --write');
console.log('PASS canonical UI source matches standalone userscript');
