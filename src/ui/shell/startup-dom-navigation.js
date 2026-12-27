let barMountQueued=false;
const barObserver=new MutationObserver(()=>{if(barHost.hidden||barHost.isConnected||barMountQueued||(!barResuming&&!statusBarAllowed()))return;barMountQueued=true;requestAnimationFrame(()=>{barMountQueued=false;if(!barHost.hidden&&(barResuming||statusBarAllowed()))mountStatusBar()})});
barObserver.observe(document.body,{childList:true,subtree:true});
featureBody.addEventListener('click',e=>{if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||!fsUiAllowed('circle_member'))return;const a=e.target.closest?.('a[href]');if(!a)return;let u;try{u=new URL(a.href)}catch{return}if(u.hostname!=='www.torn.com'||u.pathname!=='/profiles.php')return;const id=u.searchParams.get('XID'),m=fsUiIndex.get('circle_member:'+id);if(m&&Date.now()-m.at<300000&&a.textContent.trim()===m.name){e.preventDefault();e.stopPropagation();fsUiPreview(id,m.name);}});
window.addEventListener('resize',fsQueueStickyMeasurement,{passive:true});
window.addEventListener('pagehide',fsUiDisarmClose);
window.addEventListener('pageshow',fsUiArmClose);
window.addEventListener('popstate',fsUiPop,true);window.addEventListener('popstate',syncProfile);window.addEventListener('hashchange',syncProfile);
let lastProfileLocation=location.href;setInterval(()=>{if(location.href!==lastProfileLocation){lastProfileLocation=location.href;clearProfile();syncProfile();syncChristmasManualOverlay();if(memberLogView?.live())memberLogView.refresh()}else if(!document.hidden&&profileHost&&!profileHost.isConnected)syncProfile()},1000);
