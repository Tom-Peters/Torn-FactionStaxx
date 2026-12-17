 // Keep native roster rendering responsive without increasing API polling.
 // The signature excludes our injected rows and ignores order-only mutations.
 let fsNativeSignature='',fsTacticalFrame=null,fsTacticalForce=false;
 function fsNativeTacticalMutation(record){
  const el=record.target.nodeType===1?record.target:record.target.parentElement;
  if(!el||el.closest('.fsnw-intel,.fsnw-skull-mark,.fs-page-bse,.fs-native-war-controls,#factionstaxx-root,#factionstaxx-status-host'))return false;
  const row=el.closest('ul.members-list > li.enemy,ul.members-list > li.your');
  if(row&&el.closest('div.status,.points'))return true;
   if(row&&record.type==='attributes'&&el!==row)return true;
  if(record.type!=='childList')return false;
  const relevant=n=>n.nodeType===1&&(n.matches('.faction-war,ul.members-list,li.enemy,li.your,div.status,.points')||Boolean(n.querySelector('.faction-war,ul.members-list')));
  return [...record.addedNodes,...record.removedNodes].some(relevant);
 }
 function fsQueueLiveTacticalRefresh(force=true){
  if(document.hidden)return;
  fsTacticalForce=fsTacticalForce||force;
  if(fsTacticalFrame!==null)return;
  fsTacticalFrame=requestAnimationFrame(()=>{
   fsTacticalFrame=null;const forced=fsTacticalForce;fsTacticalForce=false;
   if(document.hidden)return;
   const changed=fsTickNativeCombat(forced);
   if(forced||changed){paintStatusBar();if(typeof fsAttackRuntimeNativeRefresh==='function')fsAttackRuntimeNativeRefresh();if(!panel.hidden)warViewNodes?.personalAdvice?.draw();}
  });
 }
