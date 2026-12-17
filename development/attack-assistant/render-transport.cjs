'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const paths=['development/attack-assistant/pilot-admission.cjs','development/attack-assistant/transport-lifecycle.cjs'];
function renderAttackTransport(read){
 const aliases=new Map([['development/module-resource-scope.cjs','shared']]),parts=[];
 for(const file of paths){
  let body=read(file);if(typeof body!=='string'||!body.endsWith('\n'))throw Error('Missing transport source: '+file);
  body=body.replace(/require\('(\.\/|\.\.\/)([a-z-]+)\.cjs'\)/g,(_,prefix,name)=>{
   const dependency=(prefix==='../'?'development/':'development/attack-assistant/')+name+'.cjs';
   if(!aliases.has(dependency))throw Error('Unexpected transport dependency: '+dependency);
   return aliases.get(dependency);
  });
  const exports=/^module\.exports=(\{[A-Za-z0-9_, ]+\});\n$/m;
  if(!exports.test(body))throw Error('Invalid transport exports');
  body=body.replace(exports,'return $1;\n');
  if(/\brequire\s*\(|\bmodule\.exports\b|\bexports\./.test(body))throw Error('Unsupported transport source');
  const alias='part'+parts.length;aliases.set(file,alias);parts.push(' const '+alias+'=(()=>{\n'+body+' })();\n');
 }
 const result='// Generated Attack Assistant transport lifecycle; no automatic activation.\nfunction fsCreateAttackTransportLifecycle(dependencies){\n const shared=fsCreateSharedModuleFactories();\n'+parts.join('')+
 ' return part1.createAttackTransportLifecycle(dependencies);\n}\n'+
 'function fsAttackTransportOwner(){return null;}\n'+
 'function fsAttackTransportDispatch(route,method,auth,send){const owner=fsAttackTransportOwner();return owner?owner.dispatch(route,method,auth,send):send();}\n'+
 'function fsAttackTransportTransition(){const owner=fsAttackTransportOwner();if(owner)owner.transition();}\n';
 if(/[^\x00-\x7f]/.test(result))throw Error('Non-ASCII transport source');
 new vm.Script(result);return result;
}
if(require.main===module){const root=path.resolve(__dirname,'../..');process.stdout.write(renderAttackTransport(p=>fs.readFileSync(path.join(root,p),'utf8')));}
module.exports={renderAttackTransport};
