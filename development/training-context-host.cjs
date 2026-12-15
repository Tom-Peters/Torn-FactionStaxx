'use strict';
// Read-only placement selection. Reuse the existing verified status-bar
// anchor resolver; never fall back to document.body or move native controls.
function resolveTrainingContextHost({platform,resolveAnchor}){
 try{
  const doc=platform?.document,url=new URL(platform?.window?.location?.href);
  if(!doc||url.protocol!=='https:'||!['torn.com','www.torn.com'].includes(url.host)||url.username||url.password||url.pathname.toLowerCase()!=='/gym.php'||doc.hidden||typeof resolveAnchor!=='function')return null;
  const host=resolveAnchor(doc);
  if(!host||host===doc.body||host===doc.documentElement||host.ownerDocument!==doc||host.isConnected!==true||typeof host.append!=='function'||typeof host.closest!=='function'||host.closest('#factionstaxx-root,#factionstaxx-status-host,[data-fs-module]')||!host.getClientRects?.().length)return null;
  return host;
 }catch{return null;}
}
module.exports={resolveTrainingContextHost};
