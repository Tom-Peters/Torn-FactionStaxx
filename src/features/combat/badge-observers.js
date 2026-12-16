 const fsCombatLinkObserver=new MutationObserver(records=>{for(const record of records){const a=record.target,b=fsFFBadges.get(a);if(b&&(!fsCombatTarget(fsCombatPlayerId(a))||fsCombatPlayerId(a)!==b.id)){fsRemovePageBadge(b);fsFFBadges.delete(a);}}});
 fsCombatLinkObserver.observe(document.body,{subtree:true,attributes:true,attributeFilter:['href']});
 window.addEventListener('scroll',fsPageBadgeScroll,{capture:true,passive:true});
 window.addEventListener('resize',fsQueuePageBadgeLayout,{passive:true});
 window.visualViewport?.addEventListener('resize',fsQueuePageBadgeLayout,{passive:true});
 document.addEventListener('pointerdown',e=>{if(fsPageBadgeOpen&&!fsPageBadgeOpen.node.contains(e.target)&&!fsPageBadgeOpen.detail.contains(e.target))fsClosePageBadge();},true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')fsClosePageBadge();});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)fsClosePageBadge();else fsQueuePageBadgeLayout();});

 setInterval(fsTickNativeCombat,500);
 setInterval(()=>fsSyncCombat(),3000);
 window.addEventListener('hashchange',()=>{fsSyncCombat();fsQueueLiveTacticalRefresh();});
