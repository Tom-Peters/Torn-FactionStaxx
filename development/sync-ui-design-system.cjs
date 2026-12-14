'use strict';
// Canonical source -> standalone userscript. No network or dependencies.
// Default: check exact parity; --write: regenerate only the marked region.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const source=fs.readFileSync(path.join(root,'src/ui/design-system.js'),'utf8').trimEnd();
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
