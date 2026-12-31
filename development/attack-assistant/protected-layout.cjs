'use strict';
// Measurement adapter; no observers, timers or global DOM reads.
function measureProtectedBar({bar,slot,main,readStyle,viewportWidth,minimumMainPx,mainMinPx,saveMinPx,dropdownMinPx,namePx=0,gapPx=2,commandStrip=false,commandHost,barHost}={}){
 const invalid={protected:true,valid:false,availablePx:0,mainMinPx:0,saveMinPx:0,dropdownMinPx:0,namePx:0,gapPx:2};
 const num=v=>Number.isFinite(v)&&v>=0;
 if(commandStrip===true){
  // Measure the guaranteed flex basis rather than a hidden or previously rendered slot.
  // The row may be display:none before an authorized model has been painted.
  const row=commandHost?.parentElement;
  if(!barHost?.isConnected||barHost.hidden||barHost.id!=='factionstaxx-status-host'||!bar?.isConnected||bar.parentElement!==barHost||main?.parentElement!==bar||!commandHost?.isConnected||commandHost.hidden||!commandHost.classList?.contains('fs-command-actions')||slot?.parentElement!==commandHost||!row?.isConnected||row.hidden||!row.classList?.contains('fs-command-strip')||row.parentElement!==barHost||typeof readStyle!=='function'||!num(viewportWidth))return invalid;
  try{
   const px=v=>typeof v==='string'&&/^\d+(?:\.\d+)?px$/.test(v)?parseFloat(v):v==='0'?0:null;
   const hostStyle=readStyle(barHost),rs=readStyle(row),cs=readStyle(commandHost),ss=readStyle(slot),rect=barHost.getBoundingClientRect();
   const stacked=rs.display==='grid'&&['compact','minimal'].includes(barHost.dataset?.headerDisplay);
   if(!rect||!Number.isFinite(rect.left)||!Number.isFinite(rect.right)||rect.left<0||rect.right>viewportWidth||rect.right<=rect.left||!num(barHost.clientWidth)||rs.flexWrap!=='wrap'||rs.flexDirection!=='row'||cs.flexBasis!=='280px'||!stacked&&!['flex','none'].includes(rs.display)||!['block','none'].includes(cs.display))return invalid;
   const deductions=[hostStyle.paddingLeft,hostStyle.paddingRight,rs.marginLeft,rs.marginRight,rs.paddingLeft,rs.paddingRight,rs.borderLeftWidth,rs.borderRightWidth,cs.marginLeft,cs.marginRight,cs.paddingLeft,cs.paddingRight,cs.borderLeftWidth,cs.borderRightWidth,ss.marginLeft,ss.marginRight,ss.paddingLeft,ss.paddingRight,ss.borderLeftWidth,ss.borderRightWidth].map(px);
   if(deductions.some(v=>v===null))return invalid;
   const availablePx=Math.max(0,Math.min(280,Math.floor(barHost.clientWidth-deductions.reduce((a,b)=>a+b,0)-2)));
   // In the two-row Compact/Minimal grid the actions span both rows.
   // Measure their own track, excluding the drug and energy column.
   if(stacked){
    const width=Math.min(availablePx,commandHost.clientWidth);
    if(!num(width)||width<212)return invalid;
    return {protected:true,valid:true,availablePx:width,mainMinPx:82,saveMinPx:46,dropdownMinPx:46,namePx:0,gapPx:2};
   }
   // All four controls can be present; the CSS grid's explicit minimums total 257px.
   if(availablePx<257)return invalid;
   return {protected:true,valid:true,availablePx,mainMinPx:84,saveMinPx:65,dropdownMinPx:60,namePx:0,gapPx:4};
  }catch{return invalid;}
 }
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
