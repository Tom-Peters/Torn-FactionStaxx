// Local DOM bridge exposes only an idempotent UI-open action, never credentials or private data.
const hubOpener=button('Open FactionStaxx',root,()=>{const route=hubOpener.getAttribute('data-staxx-route');hubOpener.removeAttribute('data-staxx-route');open(true);const feature=({'briefing':'reports','development':'manage_faction'})[route];if(feature&&allowedFeature(feature))void selectFeature(feature)});hubOpener.id='factionstaxx-hub-open';hubOpener.hidden=true;hubOpener.setAttribute('aria-hidden','true');hubOpener.tabIndex=-1;
document.addEventListener('staxx:closeall',()=>{if(!panel.hidden)open(false)});
// Keep the full-screen workspace keyboard-accessible without changing permission checks.
let panelReturnFocus=null;
document.addEventListener('staxx:panel',event=>{
 if(event.detail?.id!=='faction')return;
 if(event.detail.open){
  panelReturnFocus=document.activeElement;
  if(!panel.hidden)closePanel.focus({preventScroll:true});
 }else{
  const restore=panelReturnFocus;panelReturnFocus=null;
  requestAnimationFrame(()=>{
   if(!panel.hidden||!(document.activeElement===document.body||panel.contains(document.activeElement)))return;
   const visible=node=>node?.isConnected&&!node.disabled&&node.getClientRects().length>0;
   const target=visible(restore)&&!panel.contains(restore)?restore:visible(barOpen)?barOpen:visible(toggle)?toggle:null;
   target?.focus({preventScroll:true});
  });
 }
});
panel.addEventListener('keydown',event=>{
 if(event.key!=='Tab'||panel.hidden)return;
 const stops=[...panel.querySelectorAll('button,a[href],input,select,textarea,summary,[tabindex]')].filter(node=>!node.disabled&&node.tabIndex>=0&&!node.closest('[hidden]')&&node.getClientRects().length>0);
 if(!stops.length){event.preventDefault();return}
 const first=stops[0],last=stops[stops.length-1],active=document.activeElement;
 if(event.shiftKey&&(active===first||!panel.contains(active))){event.preventDefault();last.focus()}
 else if(!event.shiftKey&&(active===last||!panel.contains(active))){event.preventDefault();first.focus()}
});
