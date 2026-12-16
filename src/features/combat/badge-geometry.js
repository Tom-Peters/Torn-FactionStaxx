 // The dedicated war list retains its own FFS/BSE chips.
 function fsPageBadgeGap(anchor,right,obstacles,top,bottom){
  const left=anchor.right+4;
  for(const r of obstacles){
   if(r.bottom<=top||r.top>=bottom||r.right<=left||r.width<=0||r.height<=0)continue;
   right=Math.min(right,r.left<=left?left:r.left-3);
  }
  return Math.max(0,Math.floor(right-left));
 }
 function fsPageBadgeFit(space,full,compact){
  if(space>=full)return {mode:'full',width:full};
  if(space>=compact)return {mode:'compact',width:compact};
  if(space>=16)return {mode:'minimal',width:16};
  return null;
 }
 function fsPageBadgeRect(left,top,width,height){return {left,top,right:left+width,bottom:top+height,width,height};}
 function fsPageBadgeIntersects(a,b){return a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;}
 function fsPageBadgeCandidates(anchor,bounds,widths,placed,accept=()=>true){
  const obstacles=[...bounds.obstacles,...placed],left=bounds.left,right=bounds.right,top=bounds.topLimit,bottom=bounds.bottomLimit;
  const h=Math.min(18,Math.max(12,Math.floor(anchor.height)));
  for(const [mode,w,height] of [['full',widths.fullWidth,h],['compact',widths.compactWidth,h],['minimal',12,12]]){
   const y=anchor.top+(anchor.height-height)/2;
   const coords=[[anchor.right+2,y,height],[anchor.left-w-2,y,height]];
   if(mode!=='full'){
    const short=mode==='compact'?14:12,under=anchor.bottom+1,above=anchor.top-short-1;
    for(const yy of [under,above])for(const xx of [anchor.left+(anchor.width-w)/2,anchor.right-w,anchor.left])coords.push([xx,yy,short]);
   }
   for(const [x,y,hh] of coords){
    const rect=fsPageBadgeRect(Math.round(x),Math.round(y),w,hh);
    if(rect.left<left||rect.right>right||rect.top<top||rect.bottom>bottom||fsPageBadgeIntersects(rect,anchor)||obstacles.some(o=>fsPageBadgeIntersects(rect,o))||!accept(rect))continue;
    return {rect,fit:{mode,width:w}};
   }
  }
  return null;
 }
 function fsPageBadgeStyle(node,styles){let s=styles.get(node);if(!s){s=getComputedStyle(node);styles.set(node,s);}return s;}
 function fsPageBadgeInk(node,styles,cache){
  if(cache.has(node))return cache.get(node);
  const r=node.getBoundingClientRect(),style=fsPageBadgeStyle(node,styles);
  let result=[];
  if(r.width<=0||r.height<=0||style.visibility==='hidden'||style.display==='none'||Number(style.opacity)===0){}
  else if(node.matches('img,svg,canvas,video,input,button,select,textarea,[role="button"]')||style.backgroundImage!=='none'||style.borderLeftWidth!=='0px'&&style.borderLeftStyle!=='none'||node.matches('a')&&node.querySelector('img,svg'))result=[r];
  else{
   for(const child of node.childNodes){
    if(child.nodeType===3&&child.textContent.trim()){
     const range=document.createRange();range.selectNodeContents(child);
     for(const box of range.getClientRects())if(box.width>0&&box.height>0)result.push(box);
    }else if(child.nodeType===1&&!child.classList.contains('fs-page-bse'))result.push(...fsPageBadgeInk(child,styles,cache));
   }
   const before=getComputedStyle(node,'::before'),after=getComputedStyle(node,'::after');
   if([before,after].some(x=>x.content!=='none'&&x.content!=='normal')||!result.length&&!['transparent','rgba(0, 0, 0, 0)'].includes(style.backgroundColor))result.push(r);
  }
  cache.set(node,result);return result;
 }
 function fsPageBadgeAnchor(a,styles,cache){
  const box=a.getBoundingClientRect(),ink=fsPageBadgeInk(a,styles,cache);
  if(!ink.length)return box;
  const left=Math.max(box.left,Math.min(...ink.map(r=>r.left))),right=Math.min(box.right,Math.max(...ink.map(r=>r.right))),top=Math.max(box.top,Math.min(...ink.map(r=>r.top))),bottom=Math.min(box.bottom,Math.max(...ink.map(r=>r.bottom)));
  return right>left&&bottom>top?fsPageBadgeRect(left,top,right-left,bottom-top):box;
 }
 function fsPageBadgeBounds(a,rect,vw,vh,styles,cache){
  let left=2,right=vw-2,topLimit=0,bottomLimit=vh;const obstacles=[];
  for(let child=a,parent=a.parentElement,depth=0;parent&&parent!==document.body&&depth<12;child=parent,parent=parent.parentElement,depth++){
   const p=parent.getBoundingClientRect(),style=fsPageBadgeStyle(parent,styles);
   const clipX=/hidden|clip|scroll|auto/.test(style.overflowX),clipY=/hidden|clip|scroll|auto/.test(style.overflowY);
   if(clipX){left=Math.max(left,p.left);right=Math.min(right,p.right);}
   if(clipY){topLimit=Math.max(topLimit,p.top);bottomLimit=Math.min(bottomLimit,p.bottom);}
   for(const sibling of parent.children){
    if(sibling===child||sibling.classList.contains('fs-page-bse'))continue;
    const r=sibling.getBoundingClientRect();
    if(r.bottom<rect.top-24||r.top>rect.bottom+24||r.right<rect.left-150||r.left>rect.right+150)continue;
    obstacles.push(...fsPageBadgeInk(sibling,styles,cache));
   }
   for(const n of parent.childNodes)if(n.nodeType===3&&n.textContent.trim()){
    const range=document.createRange();range.selectNodeContents(n);
    for(const r of range.getClientRects())if(r.width>0&&r.height>0)obstacles.push(r);
   }
   if(parent.matches('li,tr,[role="row"]')&&p.height>=rect.height&&p.width>=rect.width){
    left=Math.max(left,p.left);right=Math.min(right,p.right);
    topLimit=Math.max(topLimit,p.top);bottomLimit=Math.min(bottomLimit,p.bottom);
   }
  }
  return {left,right,topLimit,bottomLimit,obstacles};
 }
 function fsPageBadgeHit(x,y){
  const hits=document.elementsFromPoint?document.elementsFromPoint(x,y):[document.elementFromPoint(x,y)];
  return hits.find(el=>el&&!el.closest('.fs-page-bse,.fs-page-bse-popup'))||null;
 }
 function fsPageBadgeClearPoint(a,x,y){
  const hit=fsPageBadgeHit(x,y);if(!hit)return false;
  if(a.contains(hit)||hit.contains(a))return true;
  if(hit.closest('a,button,input,select,textarea,[role="button"],[role="dialog"],[role="menu"],[role="tooltip"],#factionstaxx-root,#factionstaxx-status-host'))return false;
  const common=a.parentElement?.closest('li,tr,[role="row"]')||a.parentElement?.parentElement;
  return Boolean(common?.contains(hit));
 }
