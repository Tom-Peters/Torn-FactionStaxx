let priorBodyOverflow=null;
function open(v){
 v=Boolean(v);const changed=panel.hidden===v;
 if(v&&changed)document.dispatchEvent(new CustomEvent('staxx:closeall'));
 panel.hidden=!v;root.setAttribute('data-open',String(v));toggle.setAttribute('aria-expanded',String(v));syncLauncher();
 if(v){if(changed)fsUiEnterHistory();if(priorBodyOverflow===null){priorBodyOverflow=document.body.style.overflow;document.body.style.overflow='hidden';}if(changed){usualWarView=false;panel.scrollTop=0;if(verified)renderFeatureAccess();}else if(verified&&featureHost.hidden)renderFeatureAccess();if(!verified||Date.now()-identityCheckedAt>300000)void recognize();}
 else{fsUiExitHistory();setCircleExpanded(false);showAccountSettings(false);if(priorBodyOverflow!==null){document.body.style.overflow=priorBodyOverflow;priorBodyOverflow=null;}clearFeatureAccess();}
 if(changed)document.dispatchEvent(new CustomEvent('staxx:panel',{detail:{id:'faction',open:v}}));
 if(v)closeChristmasManualOverlay();else syncChristmasManualOverlay();
}
document.addEventListener('keydown',e=>{if(!e.defaultPrevented&&!panel.hidden&&(e.key==='Escape'||(e.key==='BrowserBack'&&e.cancelable))){
  e.preventDefault();
  if(!e.repeat)fsUiBack();
 }});
