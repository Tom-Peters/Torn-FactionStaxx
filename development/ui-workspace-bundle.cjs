'use strict';
// Explicit deterministic module order. No runtime loading or network.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const JS=["components/navigation.js","components/feedback.js","components/charts.js","components/tables.js","layouts/adaptive.js"],CSS=["theme/tokens.css","theme/status.css","navigation.css","feedback.css","charts.css","tables.css","layouts/adaptive.css"];
const BEGIN="// BEGIN GENERATED WORKSPACE COMPONENTS",END="// END GENERATED WORKSPACE COMPONENTS";
function read(root,file){
 const value=fs.readFileSync(path.join(root,file),'utf8').trimEnd();
 if(!value.trim()||[BEGIN,END,'// BEGIN GENERATED UI DESIGN SYSTEM','// END GENERATED UI DESIGN SYSTEM'].some(m=>value.includes(m)))throw Error('Invalid workspace source: '+file);
 return value;
}
function buildWorkspace(ui){
 const js=JS.map(p=>read(ui,p)),css=CSS.map(p=>read(ui,p)).join('\n');
 const install="function fsDsInstallWorkspaceStyles(doc){\n const id='fs-workspace-component-styles';\n const previous=doc.getElementById(id);if(previous)return previous;\n const style=doc.createElement('style');style.id=id;\n style.textContent="+JSON.stringify(css)+";\n doc.head.append(style);return style;\n}";
 const source=[BEGIN,...js,install,END].join('\n');
 new vm.Script(source,{filename:'generated-workspace-components.js'});
 return source;
}
module.exports={buildWorkspace,JS,CSS,BEGIN,END};
