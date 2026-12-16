 const fsPageBadgeHosts=new Map();
 let fsPageBadgeFrame=null,fsPageBadgeOpen=null,fsPageBadgeMeasure=null,fsPageBadgeScrollAt=0,fsPageBadgeScrollTimer=null;
 function fsPageBadgeLocalRect(rect,host){
  const sx=host.scaleX||1,sy=host.scaleY||1;
  return {left:(rect.left-host.left)/sx-host.clientLeft+host.scrollLeft,top:(rect.top-host.top)/sy-host.clientTop+host.scrollTop,width:rect.width/sx,height:rect.height/sy};
 }
 // Text events have genuine inline flow: reserve space by letting prose wrap,
 // instead of searching for an empty overlay gap between words.
 function fsPageBadgeProse(a){
  const parent=a.parentElement;if(!parent||parent.matches('a,button,select,ul,ol,table,tbody,thead,tfoot,tr')||a.querySelector('img,svg,canvas'))return false;
  const style=getComputedStyle(parent),link=getComputedStyle(a);
  if(/flex|grid|table-row/.test(style.display)||!/^(inline|inline-block|inline-flex|contents)$/.test(link.display)||link.backgroundImage!=='none')return false;
  const text=[...parent.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).join(' ');
  return /[A-Za-z]{2,}/.test(text);
 }
 function fsPageBadgeShortTotal(value){
  return String(value||'BSE ?').replace(/^BSE\s+/,'').replace(/^~/,'');
 }
 function fsPageBadgeHost(a){
  const cell=a.closest('td,th');if(cell)return cell;
  const row=a.closest('li,[role="row"]');
  if(row&&!row.matches('a,button'))return row;
  for(let p=a.parentElement;p&&p!==document.body;p=p.parentElement){
   if(!p.matches('a,button,select,ul,ol,table,tbody,thead,tfoot,tr')&&getComputedStyle(p).display!=='contents')return p;
  }
  return null;
 }
 function fsPageBadgeRelease(b){
  const host=b.host;if(!host)return;
  b.host=null;const state=fsPageBadgeHosts.get(host);if(!state)return;
  if(--state.count<=0){if(state.added)host.classList.remove('fs-page-badge-host');fsPageBadgeHosts.delete(host);}
 }
 function fsPageBadgeAttach(a,b){
  const prose=fsPageBadgeProse(a);
  if(prose){
   fsPageBadgeRelease(b);b.inline=true;b.placed=true;
   if(b.node.parentElement!==a.parentElement||b.node.previousElementSibling!==a)a.after(b.node);
   b.node.dataset.layout='inline';return true;
  }
  if(b.inline){b.inline=false;b.placed=false;b.node.hidden=true;delete b.node.dataset.layout;}
  const host=fsPageBadgeHost(a);if(!host)return false;
  if(b.host===host&&b.node.parentElement===host)return true;
  if(b.host!==host){
   fsPageBadgeRelease(b);
   let state=fsPageBadgeHosts.get(host);
   if(!state){const added=getComputedStyle(host).position==='static';if(added)host.classList.add('fs-page-badge-host');state={count:0,added};fsPageBadgeHosts.set(host,state);}
   state.count++;b.host=host;b.placed=false;b.node.hidden=true;
  }
  host.append(b.node);return true;
 }
 function fsPageBadgeHostBox(host){
  const r=host.getBoundingClientRect();
  return {left:r.left,top:r.top,scaleX:host.offsetWidth?r.width/host.offsetWidth:1,scaleY:host.offsetHeight?r.height/host.offsetHeight:1,clientLeft:host.clientLeft,clientTop:host.clientTop,scrollLeft:host.scrollLeft,scrollTop:host.scrollTop};
 }
 function fsPageBadgeScroll(){
  fsPageBadgeScrollAt=Date.now();fsClosePageBadge();
  fsQueuePageBadgeLayout();
  clearTimeout(fsPageBadgeScrollTimer);
  fsPageBadgeScrollTimer=setTimeout(()=>{fsPageBadgeScrollTimer=null;fsQueuePageBadgeLayout();},180);
 }

 function fsPageBadgeWidths(view){
  if(!fsPageBadgeMeasure)fsPageBadgeMeasure=document.createElement('canvas').getContext('2d');
  const measure=(t,bold)=>{if(!fsPageBadgeMeasure)return t.length*8;fsPageBadgeMeasure.font=(bold?'700 ':'400 ')+'11px system-ui';return fsPageBadgeMeasure.measureText(t).width;};
  const compact=view.fair.replace(/^FFS /,''),shortTotal=fsPageBadgeShortTotal(view.total);
  return {compact,shortTotal,fullWidth:Math.ceil(measure(view.fair,true)+measure(view.total,false))+22,compactWidth:Math.max(34,Math.ceil(measure(compact,true)+measure(shortTotal,false))+13)};
 }
 function fsClosePageBadge(){
  if(!fsPageBadgeOpen)return;
  fsPageBadgeOpen.detail.hidden=true;fsPageBadgeOpen.control.setAttribute('aria-expanded','false');fsPageBadgeOpen=null;
 }
 function fsRemovePageBadge(b){
  if(fsPageBadgeOpen===b)fsClosePageBadge();
  b.node.remove();b.detail.remove();fsPageBadgeRelease(b);
 }
 function fsClearFFBadges(){fsClosePageBadge();for(const b of fsFFBadges.values())fsRemovePageBadge(b);fsFFBadges.clear();}
 function fsPageBadgePopup(b){
  if(b.node.hidden)return;
  const r=b.node.getBoundingClientRect(),vw=document.documentElement.clientWidth,vh=window.innerHeight;
  const width=Math.min(280,vw-16);if(width<40)return;
  b.detail.style.width=width+'px';
  b.detail.style.maxHeight=Math.max(48,Math.min(260,vh-24))+'px';
  b.detail.style.left=Math.max(8,Math.min(r.left,vw-width-8))+'px';
  const height=b.detail.getBoundingClientRect().height;
  b.detail.style.top=Math.max(8,Math.min(r.bottom+6+height<=vh-8?r.bottom+6:r.top-height-6,vh-height-8))+'px';
 }
