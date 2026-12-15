'use strict';
// Static browser composition from tested Casino modules. No runtime require,
// remote code or activation. The current release gate is deliberately false.
const {games}=require('./casino-module-foundation.cjs');
function section(source,from,to){
 const a=source.indexOf(from),b=source.indexOf(to,a+from.length);
 if(a<0||b<0||source.indexOf(from,a+from.length)>=0)throw Error('Unexpected Casino runtime source boundary');
 return source.slice(a,b).trimEnd();
}
function renderCasinoRuntimeSource(read){
 const foundation=read('development/casino-module-foundation.cjs');
 const settings=read('development/casino-settings-candidate.cjs');
 const transport=read('development/casino-private-client-transport.cjs');
 const navigation=read('development/casino-navigation-lifecycle.cjs');
 const classify=section(foundation,'const routes=Object.freeze(','const validPlayer=');
 const normalize=section(settings,'const ids=new Set(','// Defaults are proposed');
 const client=section(transport,'const plain=','module.exports=');
 const lifecycle=section(navigation,'const validId=','module.exports=');
 const out=[
 '// Generated dormant Casino runtime; no automatic activation.',
 'function fsCasinoRuntimeEnabled(){return false;}',
 'function fsCreateCasinoRuntime(){',
 ' const games='+JSON.stringify(games)+';',
 ' const classifyCasinoCandidate=(()=>{',classify,'return classifyCasinoCandidate;})();',
 ' const normalizeCasinoSettings=(()=>{',normalize,'return normalizeCasinoSettings;})();',
 ' const transport=(()=>{',client,'return createCasinoPreferenceTransport;})();',
 ' const navigation=(()=>{',lifecycle,'return createCasinoNavigationLifecycle;})();',
 ' const gated=deps=>({...deps,readState:()=>({...deps.readState(),casinoEnabled:false})});',
 ' return Object.freeze({createTransport:deps=>transport(gated(deps)),createNavigation:deps=>navigation(gated(deps))});',
 '}',''
 ].join('\n');
 if(/[^\x00-\x7f]|\brequire\s*\(|\bmodule\.exports\b/.test(out))throw Error('Unsafe Casino browser source');
 return out;
}
module.exports={renderCasinoRuntimeSource};
