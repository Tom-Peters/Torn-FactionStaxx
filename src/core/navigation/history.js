// One distinct, same-document history entry while the panel is open.
// Some native WebViews deduplicate identical URLs. Never change Torn's existing hash or query values.
function fsUiHistoryURL(base,marker){
 const hashAt=base.indexOf('#'),page=hashAt<0?base:base.slice(0,hashAt),hash=hashAt<0?'':base.slice(hashAt);
 return page+(page.includes('?')?'&':'?')+'__factionstaxx_ui='+encodeURIComponent(marker)+hash;
}
function fsUiPushHistory(){
 if(!fsUiMarker||!fsUiURL||panel.hidden)return false;
 const target=fsUiHistoryURL(fsUiURL,fsUiMarker);
 if(location.href===target)return true;
 if(location.href!==fsUiURL)return false;
 try{history.pushState({...((history.state&&typeof history.state==='object'&&!Array.isArray(history.state))?history.state:{}),__factionStaxxUI:fsUiMarker},'',target);return location.href===target;}catch{return false;}
}
// Android WebViews can deliver a native close request instead of popstate.
// Keep the marked entry as a fallback. Only consume a close for our own URL.
let fsUiWatcher=null;
function fsUiDisarmClose(){
 const watcher=fsUiWatcher;fsUiWatcher=null;
 watcher?.destroy();
}
function fsUiArmClose(){
 if(panel.hidden||fsUiWatcher||typeof window.CloseWatcher!=='function'||!/Android/i.test(window.navigator?.userAgent||''))return;
 if(!fsUiMarker||location.href!==fsUiHistoryURL(fsUiURL,fsUiMarker))return;
 try{
  const watcher=new window.CloseWatcher();
  fsUiWatcher=watcher;
  watcher.addEventListener('close',()=>{
   if(fsUiWatcher!==watcher)return;
   fsUiWatcher=null;
   if(panel.hidden||!fsUiMarker||location.href!==fsUiHistoryURL(fsUiURL,fsUiMarker))return;
   if(fsUiBack())fsUiArmClose();
  },{once:true});
 }catch{fsUiDisarmClose();}
}
function fsUiEnterHistory(){
 if(panel.hidden)return;
 if(fsUiMarker){if(location.href===fsUiURL)fsUiPushHistory();fsUiArmClose();return;}
 fsUiURL=location.href;fsUiMarker='fs-'+Date.now()+'-'+(++fsUiSerial);
 if(!fsUiPushHistory()){fsUiMarker=null;fsUiURL=null;}else fsUiArmClose();
}
function fsUiExitHistory(){
 fsUiDisarmClose();
 const m=fsUiMarker,u=fsUiURL;fsUiMarker=null;fsUiURL=null;
 if(m&&u&&location.href===fsUiHistoryURL(u,m)){try{history.back()}catch{}}
}
function fsUiBack(){
 if(fsUiCloseOverlay())return true;
 if(!identityBox.hidden&&fsUiRoute?.key!=='@settings'){if(identityBox.dataset.fsSettingsCategory!=='index'){fsSettingsOpenIndex();return true;}showAccountSettings(false);return true}
 while(fsUiStack.length){const r=fsUiStack.pop();if(fsUiRouteAllowed(r)){void fsUiGo(r,true);return true}}
 if(fsUiRoute?.key==='@war'&&fsUiAllowed('@home')){void fsUiGo({key:'@home'});return true;}
 if(!panel.hidden)open(false);return false;
}
function fsUiPop(event){
 if(panel.hidden||!fsUiMarker)return;
 const active=fsUiHistoryURL(fsUiURL,fsUiMarker);
 if(location.href===active)return;
 fsUiDisarmClose();
 if(location.href!==fsUiURL){fsUiMarker=null;fsUiURL=null;open(false);return;}
 // Own same-document traversal only: do not let native page listeners process it as a Torn route.
 event?.stopImmediatePropagation?.();
 const remain=fsUiBack();
 if(remain&&!panel.hidden&&fsUiMarker&&!fsUiPushHistory()){fsUiMarker=null;fsUiURL=null;}
 if(remain)fsUiArmClose();
}
