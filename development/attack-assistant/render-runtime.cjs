'use strict';
// Static candidate factory generation, intentionally outside installed bundle.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const sources=Object.freeze(['controller','discovery','historical-seeds','combat-evidence','preferences','top-bar','top-bar-presentation','chain-save','plan','top-bar-renderer','module','native-observations','opponent-sources','combat-sources','runtime-input','native-producers','runtime-services','protected-layout','fs-adapter','verification-bridge','lifecycle-adapter','native-handoff','shell-registration','shell-binding','registry-entry','native-evidence-buffer','ff-evidence-bridge','settings-entry','settings-renderer','settings-shell','receipt-client','intent-journal','receipt-settings','war-policy-panel','war-policy-bridge','outside-core-client','native-actions','combat-page','war-queue','browser-entry']);
function renderAttackRuntime(read){
 const aliases=new Map(),parts=[];
 for(const name of sources){
  let body=read('development/attack-assistant/'+name+'.cjs');
  if(typeof body!=='string'||!body.endsWith('\n'))throw Error('Missing attack source: '+name);
  body=body.replace(/require\('\.\/([a-z-]+)\.cjs'\)/g,(_,dep)=>{
   if(!aliases.has(dep))throw Error('Unexpected attack dependency: '+dep);
   return aliases.get(dep);
  });
  const exports=/^module\.exports=(\{[^\n]+\});\n$/m;
  if(!exports.test(body))throw Error('Invalid attack exports: '+name);
  body=body.replace(exports,'return $1;\n');
  if(/\brequire\s*\(|\bmodule\.exports\b|\bexports\./.test(body))throw Error('Unsupported attack source: '+name);
  const alias='part'+parts.length;aliases.set(name,alias);
  parts.push(' const '+alias+'=(()=>{\n'+body+' })();\n');
 }
 const result='// Generated Attack Assistant candidate; no automatic activation.\nfunction fsCreateAttackAssistantFactories(){\n'+parts.join('')+' return Object.freeze('+aliases.get('browser-entry')+');\n}\n';
 const ascii=result.replace(/[^\x00-\x7f]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'));
 new vm.Script(ascii,{filename:'attack-runtime.js'});
 return ascii;
}
if(require.main===module){
 if(process.argv.length!==2)throw Error('Usage: node development/attack-assistant/render-runtime.cjs');
 const root=path.resolve(__dirname,'../..');
 process.stdout.write(renderAttackRuntime(p=>fs.readFileSync(path.join(root,p),'utf8')));
}
module.exports={renderAttackRuntime,sources};
