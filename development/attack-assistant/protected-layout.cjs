'use strict';
// Measurement adapter; no observers, timers or global DOM reads.
function measureProtectedBar({bar,slot,main,readStyle,viewportWidth,minimumMainPx,mainMinPx,saveMinPx,dropdownMinPx,namePx=0,gapPx=2}={}){
 const invalid={protected:true,valid:false,availablePx:0,mainMinPx:0,saveMinPx:0,dropdownMinPx:0,namePx:0,gapPx:2};
 const num=v=>Number.isFinite(v)&&v>=0;
 if(!bar?.isConnected||slot?.parentElement!==bar||main?.parentElement!==bar||typeof readStyle!=='function'||![viewportWidth,minimumMainPx,mainMinPx,saveMinPx,dropdownMinPx,namePx,gapPx].every(num)||minimumMainPx<=0||Math.min(mainMinPx,saveMinPx,dropdownMinPx)<44)return invalid;
 try{
  const px=v=>typeof v==='string'&&/^\d+(?:\.\d+)?px$/.test(v)?parseFloat(v):v==='0'?0:null;
  const style=readStyle(bar),rect=bar.getBoundingClientRect();
  if(style?.display!=='flex'||style.flexWrap!=='nowrap'||!['row','row-reverse'].includes(style.flexDirection)||!num(bar.clientWidth)||!Number.isFinite(rect.left)||!Number.isFinite(rect.right)||rect.right<=rect.left||rect.left<0||rect.right>viewportWidth)return invalid;
  const pad=[px(style.paddingLeft),px(style.paddingRight)],gap=style.columnGap==='normal'?0:px(style.columnGap);
  if(pad.some(v=>v===null)||gap===null)return invalid;
  let used=0,count=0,mainSeen=false;
  for(const child of Array.from(bar.children)){
   if(child===slot)continue;
   const cs=readStyle(child);
   if(child.hidden||cs?.display==='none'){if(child===main)return invalid;continue;}
   if(!cs||['absolute','fixed'].includes(cs.position))return invalid;
   const margins=[px(cs.marginLeft),px(cs.marginRight)],w=child.getBoundingClientRect().width;
   if(margins.some(v=>v===null)||!num(w))return invalid;
   const intrinsic=Number.isFinite(child.scrollWidth)?child.scrollWidth:0;
   used+=(child===main?Math.max(minimumMainPx,intrinsic):Math.max(w,intrinsic))+margins[0]+margins[1];
   mainSeen ||= child===main;count++;
  }
  if(!mainSeen)return invalid;
  const ss=readStyle(slot),sm=[px(ss?.marginLeft),px(ss?.marginRight)];
  if(sm.some(v=>v===null))return invalid;
  return {protected:true,valid:true,availablePx:Math.max(0,Math.floor(bar.clientWidth-pad[0]-pad[1]-used-count*gap-sm[0]-sm[1]-2)),mainMinPx,saveMinPx,dropdownMinPx,namePx,gapPx};
 }catch{return invalid;}
}
function menuBounds({anchor,viewport,menuWidth,menuHeight,margin=8,gap=4}={}){
 const valid=r=>r&&['left','right','top','bottom'].every(k=>Number.isFinite(r[k]))&&r.right>r.left&&r.bottom>r.top;
 if(!valid(anchor)||!valid(viewport)||![menuWidth,menuHeight,margin,gap].every(v=>Number.isFinite(v)&&v>=0)||anchor.left<viewport.left||anchor.right>viewport.right||anchor.top<viewport.top||anchor.bottom>viewport.bottom)return null;
 const width=Math.min(menuWidth,viewport.right-viewport.left-2*margin),below=viewport.bottom-margin-anchor.bottom-gap,above=anchor.top-viewport.top-margin-gap,up=below<Math.min(menuHeight,132)&&above>below,height=Math.min(menuHeight,up?above:below);
 if(width<44||height<44)return null;
 const left=Math.max(viewport.left+margin,Math.min(anchor.right-width,viewport.right-margin-width));
 return {left,top:up?anchor.top-gap-height:anchor.bottom+gap,width,maxHeight:height,up};
}
module.exports={measureProtectedBar,menuBounds};
