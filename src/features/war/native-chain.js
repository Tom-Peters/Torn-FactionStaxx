 // A single display snapshot for both chain surfaces. Native DOM is read-only;
 // the API remains an explicitly approximate fallback, at its existing cadence.
 let fsNativeChainRoot=null,fsNativeChainObserver=null,fsNativeChainLocation='',fsNativeChainSearchAt=0;
 function fsParseNativeChainTime(value){
  const m=String(value||'').trim().match(/^(?:(00):)?(\d{1,2}):([0-5]\d)$/);
  if(!m)return null;const seconds=Number(m[2])*60+Number(m[3]);return seconds<=300?seconds:null;
 }
 function fsNativeChainLeaves(root,pattern){
  return [...root.querySelectorAll('span,div,p,strong,b,time,li,h2,h3,h4,header')].filter(el=>pattern.test(el.textContent.trim())&&el.getClientRects().length&&!el.closest('#factionstaxx-root,#factionstaxx-status-host,#fsnw-chain-bubble,#wsnw-toolbar,#twse-chain-bubble')&&![...el.children].some(child=>pattern.test(child.textContent.trim())));
 }
 function fsReadNativeChainRoot(root){
  if(!root?.isConnected)return null;
  const headings=fsNativeChainLeaves(root,/^chain\s+(?:active|inactive|cooldown)$/i);
  if(headings.length!==1)return null;
  const state=headings[0].textContent.trim().toLowerCase();
  if(state==='chain inactive')return {count:0,cooldown:0,remaining:0,source:'native'};
  if(state==='chain cooldown')return {count:0,cooldown:1,remaining:null,source:'native'};
  const timers=fsNativeChainLeaves(root,/^(?:00:)?\d{1,2}:[0-5]\d$/).filter(el=>fsParseNativeChainTime(el.textContent)!==null);
  if(timers.length!==1)return null;
  const timer=timers[0],remaining=fsParseNativeChainTime(timer.textContent);
  let count=null;
  // Only accept an unambiguous integer in the timer's own local group.
  for(let parent=timer.parentElement;parent&&parent!==root;parent=parent.parentElement){
   const numbers=fsNativeChainLeaves(parent,/^[1-9]\d{0,5}(?:,\d{3})*$/);
   if(numbers.length===1){const n=Number(numbers[0].textContent.replace(/,/g,''));if(Number.isSafeInteger(n)&&n>0){count=n;break;}}
   if(numbers.length>1)break;
  }
  return {count,cooldown:0,remaining,source:'native'};
 }
 function fsDisconnectNativeChain(){
  fsNativeChainObserver?.disconnect();fsNativeChainObserver=null;fsNativeChainRoot=null;
 }
 function fsReadNativeChain(now){
  const locationKey=location.pathname+location.hash;
  if(locationKey!==fsNativeChainLocation){fsDisconnectNativeChain();fsNativeChainLocation=locationKey;fsNativeChainSearchAt=0;}
  if(!/^\/factions\.php$/i.test(location.pathname)){fsDisconnectNativeChain();return null;}
  const cached=fsReadNativeChainRoot(fsNativeChainRoot);if(cached)return cached;
  if(fsNativeChainRoot)fsDisconnectNativeChain();
  if(now-fsNativeChainSearchAt<1000)return null;fsNativeChainSearchAt=now;
  const candidates=new Set();
  for(const node of document.querySelectorAll('[class*="chain" i],[id*="chain" i],h2,h3,h4,header')){
   if(/^chain\s+(?:active|inactive|cooldown)$/i.test(node.textContent.trim()))candidates.add(node);
   else if(node.matches('[class*="chain" i],[id*="chain" i]'))for(const heading of fsNativeChainLeaves(node,/^chain\s+(?:active|inactive|cooldown)$/i))candidates.add(heading);
  }
  for(const heading of candidates){
   if(!heading.getClientRects().length||heading.closest('#factionstaxx-root,#factionstaxx-status-host,#fsnw-chain-bubble,#wsnw-toolbar,#twse-chain-bubble'))continue;
   for(let root=heading.parentElement,depth=0;root&&root!==document.body&&depth<5;root=root.parentElement,depth++){
    const native=fsReadNativeChainRoot(root);if(!native)continue;
    fsNativeChainRoot=root;
    fsNativeChainObserver=new MutationObserver(()=>{if(!document.hidden)fsPaintChainClock(Date.now());});
    fsNativeChainObserver.observe(root,{subtree:true,childList:true,characterData:true});
    return native;
   }
  }
  return null;
 }
 function fsChainSnapshot(now){
  if(!fsLiveContext()){
   // No new API reads outside ranked war; accept only the verified member's own visible faction page.
   if(statusBarAllowed()&&!barResuming&&verified.permissions.includes('war')&&/^\/factions\.php$/i.test(location.pathname)&&new URLSearchParams(location.search).get('step')==='your')return fsReadNativeChain(now);
   fsDisconnectNativeChain();return null;
  }
  const native=fsReadNativeChain(now);
  if(native)return native;
  const chain=fsLiveValue('chain',now,90000);
  return chain?{count:chain.count,cooldown:chain.cooldown,remaining:chain.timeout-Math.floor((now-fsLiveReads.chain.observedAt)/1000),source:'api'}:null;
 }
 function fsChainDisplay(chain,mini=false){
  const next=chain?.count>0?[10,25,50,100,250,500,1000,2500,5000,10000,25000,50000,100000].find(n=>n>chain.count):null;
  const count=chain?.count>0?String(chain.count):'';
  const top='Chain'+(count?' '+count+(next?' / '+next:''):'');
  const bubble='Chain'+(count?' #'+count:'');
  const status=!chain?'Chain unknown':chain.cooldown>0?'Chain cooldown':chain.count===0?'Chain inactive':null;
  const time=chain?.remaining>0?(chain.source==='api'?'~':'')+fsLiveClock(chain.remaining):'Verify timer';
  return {top:status||top+' | '+time,bubble:status||bubble+(mini?'':' | '+time),urgent:Boolean(chain&&!status&&Number.isFinite(chain.remaining)&&chain.remaining>0&&chain.remaining<=90),title:!chain?'No recent chain reading':chain.source==='native'?'Mirrors the visible Torn chain timer.':'API estimate; verify timing in Torn.'};
 }
 function fsPaintChainClock(now=Date.now()){
  if(barResuming||!statusBarAllowed()||!barEnabled()||!verified.permissions.includes('war'))return;
  const chain=fsChainSnapshot(now),view=fsChainDisplay(chain);
  const short=view.top.replace(/^Chain /i,'');if(fsLiveChain.textContent!==short)fsLiveChain.textContent=short;
  const remaining=chain?.remaining,threshold=fsHeaderDisplayPrefs().chainWarning;
  const urgent=Boolean(chain&&!(chain.cooldown>0)&&chain.count!==0&&Number.isFinite(remaining)&&remaining>0&&remaining<=threshold);
  if(typeof fsCelebrateChain==='function')fsCelebrateChain(chain,now,urgent);
  fsLiveChain.title=view.title;fsLiveChain.dataset.tone=urgent?'danger':'normal';
  barHost.dataset.chainWarning=String(urgent);barHost.dataset.chainState=!chain?'unknown':chain.cooldown>0?'cooldown':chain.count===0?'inactive':'active';
 }
