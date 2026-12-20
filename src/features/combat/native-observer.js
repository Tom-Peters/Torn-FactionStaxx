 const fsTacticalObserver=new MutationObserver(records=>{
  if(document.hidden)return;
  if(location.pathname==='/gym.php'&&fsNativeGymToolbarAllowed()&&records.some(fsGymNativeMutation))fsQueueNativeGymPaint();
  if(adviceContext()&&records.some(fsNativeEnergyMutation)){fsQueueLiveTacticalRefresh();return;}
  if(/^#\/war(?:\/|$)/i.test(location.hash||'')&&records.some(fsNativeTacticalMutation))fsQueueLiveTacticalRefresh(false);
 });
 fsTacticalObserver.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['title','aria-label','data-tooltip','data-status','data-online-status','alt','class']});
 setInterval(()=>{if(!document.hidden)fsPaintChainClock(Date.now());},1000);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){fsDisconnectNativeChain();fsNativeChainSearchAt=0;}else{fsNativeChainSearchAt=0;fsPaintChainClock(Date.now());void fsPollOfficialWar();fsQueueLiveTacticalRefresh();void pollWarAdvice();}});
