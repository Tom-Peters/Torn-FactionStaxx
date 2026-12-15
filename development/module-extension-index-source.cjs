'use strict';
// Static browser composition. No runtime require, activation or authority.
function renderExtensionIndex(read){
 const input=read('development/module-extension-index.cjs');
 const prefix="'use strict';\n",footer='module.exports={createExtensionIndex};\n';
 if(typeof input!=='string'||!input.startsWith(prefix)||!input.endsWith(footer))throw Error('Unexpected extension index source');
 const body=input.slice(prefix.length,-footer.length);
 const result='// Generated dormant module extension index; admission is disabled.\nfunction fsCreateExtensionIndex(dependencies){\n'+body+
  ' return createExtensionIndex({...dependencies,authorize:()=>false});\n}\n';
 if(/[^\x00-\x7f]|\brequire\s*\(|\bmodule\.exports\b/.test(result))throw Error('Unsafe extension source');
 return result;
}
module.exports={renderExtensionIndex};
