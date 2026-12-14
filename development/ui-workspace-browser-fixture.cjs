'use strict';
// Browser fixtures execute the exact generated workspace region from the distributable.
const fs=require('node:fs'),path=require('node:path');
const {BEGIN,END}=require('./ui-workspace-bundle.cjs');
const bundle=fs.readFileSync(path.join(__dirname,'../FactionStaxx.user.js'),'utf8');
if(bundle.split(BEGIN).length!==2||bundle.split(END).length!==2)throw Error('Missing or repeated generated workspace region');
const from=bundle.indexOf(BEGIN)+BEGIN.length,to=bundle.indexOf(END,from);
if(to<from)throw Error('Invalid generated workspace region');
const source=bundle.slice(from,to);
module.exports=async function installWorkspaceFixture(page){
 await page.addScriptTag({content:source});
 await page.evaluate(()=>{
  const first=fsDsInstallWorkspaceStyles(document),second=fsDsInstallWorkspaceStyles(document);
  if(first!==second||document.querySelectorAll('#fs-workspace-component-styles').length!==1)throw Error('Workspace style installation is not idempotent');
 });
};
