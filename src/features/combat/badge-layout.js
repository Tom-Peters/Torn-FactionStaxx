 function fsLayoutPageBadges(){
  if(document.hidden)return;
  const vw=document.documentElement.clientWidth,vh=window.innerHeight,styles=new Map(),inkCache=new Map(),placed=[],plans=[],scrolling=Date.now()-fsPageBadgeScrollAt<160;
  if(scrolling)for(const [a,b] of fsFFBadges)if(!b.inline&&b.placed&&!b.node.hidden&&a.isConnected&&b.host?.contains(a)&&b.node.parentElement===b.host)placed.push(b.node.getBoundingClientRect());
  for(const [a,b] of fsFFBadges){
   if(!a.isConnected||!fsCombatTarget(fsCombatPlayerId(a))||fsCombatPlayerId(a)!==b.id||a.closest('.faction-war li.your,.wsnw-enhanced,.fsnw-enhanced')){plans.push({b});continue;}
   if(b.inline)continue;
   if(!b.host?.contains(a)||b.node.parentElement!==b.host){plans.push({b});continue;}
   if(scrolling&&b.placed&&!b.node.hidden)continue;
   const outer=a.getBoundingClientRect();
   if(!b.view||outer.width<=0||outer.height<=0){plans.push({b});continue;}
   if(outer.right<=0||outer.left>=vw||outer.bottom<=0||outer.top>=vh)continue;
   const r=fsPageBadgeAnchor(a,styles,inkCache),hit=fsPageBadgeHit(r.left+r.width/2,r.top+r.height/2);
   if(!hit||(!a.contains(hit)&&!hit.contains(a))){plans.push({b});continue;}
   const bounds=fsPageBadgeBounds(a,r,vw,vh,styles,inkCache);
   const candidate=fsPageBadgeCandidates(r,bounds,b.widths,placed,box=>[
    [box.left+1,box.top+1],[box.right-1,box.top+1],[box.left+1,box.bottom-1],[box.right-1,box.bottom-1],[box.left+box.width/2,box.top+box.height/2]
   ].every(([x,y])=>fsPageBadgeClearPoint(a,x,y)));
   if(!candidate){if(!b.placed||!scrolling&&outer.top>=24&&outer.bottom<=vh-24)plans.push({b});continue;}
   const local=fsPageBadgeLocalRect(candidate.rect,fsPageBadgeHostBox(b.host));
   placed.push(candidate.rect);plans.push({b,...candidate,local});
  }
  // Write native-relative coordinates; scrolling never moves an existing badge in JS.
  for(const {b,local,fit} of plans){
   if(!fit){if(fsPageBadgeOpen===b)fsClosePageBadge();b.node.hidden=true;b.placed=false;continue;}
   b.node.dataset.layout=fit.mode;
   const fair=fit.mode==='full'?b.view.fair:fit.mode==='compact'?b.widths.compact:'F';
   if(b.ffs.textContent!==fair)b.ffs.textContent=fair;
   const total=fit.mode==='full'?b.view.total:b.widths.shortTotal;if(b.total.textContent!==total)b.total.textContent=total;
   for(const key of ['left','top','width','height']){const value=local[key]+'px';if(b.node.style[key]!==value)b.node.style[key]=value;}
   b.node.hidden=false;b.placed=true;
  }
  if(fsPageBadgeOpen)fsPageBadgePopup(fsPageBadgeOpen);
 }
 function fsQueuePageBadgeLayout(){
  if(fsPageBadgeFrame!==null||document.hidden||!fsFFBadges.size)return;
  fsPageBadgeFrame=requestAnimationFrame(()=>{fsPageBadgeFrame=null;fsLayoutPageBadges();});
 }
 function fsSyncFFBadges(fetchData){
  if(!fsCombatAllowed()||!fsCombatPref('ff')||document.getElementById('ws-page-bse-style')){fsClearFFBadges();return;}
  const attack=/^\/attack(?:\.php)?$/i.test(location.pathname)||(new URLSearchParams(location.search).get('sid')||'').toLowerCase().startsWith('attack');
  const links=attack?[]:[...document.querySelectorAll('a[href*="profiles.php" i]')].filter(a=>fsCombatTarget(fsCombatPlayerId(a))&&fsCombatName(a)&&a.getClientRects().length&&!a.nextElementSibling?.classList.contains('ws-page-bse')&&!a.closest('.faction-war li.your,.wsnw-enhanced,.fsnw-enhanced')).slice(0,1000);
  const live=new Set(links),ids=[];
  for(const [a,b] of fsFFBadges)if(!live.has(a)||!fsCombatTarget(b.id)||fsCombatPlayerId(a)!==b.id){fsRemovePageBadge(b);fsFFBadges.delete(a);}
  for(const a of links){const id=fsCombatPlayerId(a);if(!fsCombatTarget(id))continue;let b=fsFFBadges.get(a);
   if(!b){const node=document.createElement('span'),control=document.createElement('button'),detail=document.createElement('small'),ffs=document.createElement('span'),total=document.createElement('span');
    node.className='fs-page-bse';node.hidden=true;ffs.className='fs-page-ffs';total.className='fs-page-total';control.type='button';control.append(ffs,total);control.setAttribute('aria-expanded','false');detail.className='fs-page-bse-popup';detail.hidden=true;
    b={node,id,control,detail,ffs,total};fsFFBadges.set(a,b);
    control.onclick=e=>{e.preventDefault();e.stopPropagation();if(!a.isConnected||fsCombatPlayerId(a)!==b.id||!fsCombatTarget(b.id)){fsRemovePageBadge(b);fsFFBadges.delete(a);return;}const wasOpen=fsPageBadgeOpen===b;fsClosePageBadge();if(!wasOpen){fsPageBadgeOpen=b;detail.hidden=false;control.setAttribute('aria-expanded','true');fsPageBadgePopup(b);}};
    node.append(control);document.body.append(detail);}
   if(!fsPageBadgeAttach(a,b)){fsRemovePageBadge(b);fsFFBadges.delete(a);continue;}
   const view=fsFFPresentation(fsFFEstimate(id),Date.now(),validApiKey(fsFFKey()),fsFFError);
   if(!b.view||b.view.fair!==view.fair||b.view.total!==view.total)b.widths=fsPageBadgeWidths(view);
   b.view=view;
   if(b.inline){
    if(b.ffs.textContent!==b.widths.compact)b.ffs.textContent=b.widths.compact;
    if(b.total.textContent!==b.widths.shortTotal)b.total.textContent=b.widths.shortTotal;
    b.node.hidden=false;
   }else if(b.placed){
    const mode=b.node.dataset.layout,fair=mode==='full'?view.fair:mode==='compact'?b.widths.compact:'F',total=mode==='full'?view.total:b.widths.shortTotal;
    if(b.ffs.textContent!==fair)b.ffs.textContent=fair;if(b.total.textContent!==total)b.total.textContent=total;
   }
   b.ffs.dataset.band=view.band;b.node.dataset.stale=String(view.stale);
   const info=view.fair+' | '+view.total+'. '+view.detail;
   if(b.detail.textContent!==info)b.detail.textContent=info;b.control.setAttribute('aria-label',view.fair+' / '+view.total+' for '+a.textContent.trim()+'. '+view.band+'. Tap for details.');
   const rect=a.getBoundingClientRect();if(rect.bottom>=-300&&rect.top<window.innerHeight+600)ids.push(id);
  }
  fsQueuePageBadgeLayout();
  if(fetchData)void fsFetchCombatFF(ids);
 }
