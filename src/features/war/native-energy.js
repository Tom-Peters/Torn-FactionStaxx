// Read the member's own visible Torn sidebar only. Stacked energy may exceed the normal maximum.
const fsNativeEnergyScope='#sidebarroot,#sidebar',fsNativeEnergyBarSelector='[class*="bar_"][class*="energy_"]',fsNativeEnergyValueSelector='[class*="bar-value"],[class*="barValue"]';
function fsParseNativeEnergy(text){
 const m=String(text||'').trim().match(/^(\d+|\d{1,3}(?:,\d{3})+)\s*\/\s*(\d+|\d{1,3}(?:,\d{3})+)$/);
 if(!m)return null;
 const current=Number(m[1].replace(/,/g,'')),maximum=Number(m[2].replace(/,/g,''));
 return Number.isSafeInteger(current)&&current>=0&&Number.isSafeInteger(maximum)&&maximum>0?{current,maximum}:null;
}
function fsReadNativeEnergy(doc){
 const roots=doc.querySelectorAll(fsNativeEnergyScope),nodes=new Set();
 for(const root of roots)for(const bar of root.querySelectorAll(fsNativeEnergyBarSelector)){
  if(bar.closest('#factionstaxx-root,#factionstaxx-status-host,.fs-native-war-controls,#warstaxx-root'))continue;
  for(const node of bar.querySelectorAll(fsNativeEnergyValueSelector))if(node.getClientRects().length)nodes.add(node);
 }
 const values=new Map();
 for(const node of nodes){const value=fsParseNativeEnergy(node.textContent);if(!value)return null;values.set(value.current+':'+value.maximum,value);}
 return values.size===1?values.values().next().value:null;
}
function fsWarEnergy(now=Date.now()){
 if(!verified?.permissions?.includes('personal')||verified.id!==identity?.id)return null;
 const ticket=typeof fsAttackCaptureNativeEvidence==='function'?fsAttackCaptureNativeEvidence():null;
 const native=fsReadNativeEnergy(document);
 if(ticket&&native)fsAttackRecordNativeEvidence('energy',ticket,{at:Date.now(),source:'native-energy',value:native});
 return native?.current??warStackSummary(freshWarResources(now),now).energy;
}
function fsNativeEnergyMutation(record){
 const el=record.target.nodeType===1?record.target:record.target.parentElement;
 if(!el)return false;
 const inSidebar=Boolean(el.closest(fsNativeEnergyScope)),inEnergy=Boolean(inSidebar&&el.closest(fsNativeEnergyBarSelector));
 if(inEnergy&&el.closest(fsNativeEnergyValueSelector))return true;
 if(record.type!=='childList')return false;
 const relevant=n=>n.nodeType===1&&(n.matches(fsNativeEnergyScope)||Boolean(n.querySelector(fsNativeEnergyScope))||(inSidebar&&(n.matches(fsNativeEnergyBarSelector)||Boolean(n.querySelector(fsNativeEnergyBarSelector))))||(inEnergy&&(n.matches(fsNativeEnergyValueSelector)||Boolean(n.querySelector(fsNativeEnergyValueSelector)))));
 return [...record.addedNodes,...record.removedNodes].some(relevant);
}

// Same narrow visible-sidebar evidence boundary as the native energy reading.
function fsReadNativeGymHappy(doc){
 const values=new Map(),nodes=new Set();
 for(const root of doc.querySelectorAll(fsNativeEnergyScope))for(const bar of root.querySelectorAll('[class*="bar_"][class*="happy_"],[class*="bar_"][class*="happiness_"]')){
  if(bar.closest('#factionstaxx-root,#factionstaxx-status-host,.fs-native-war-controls,#warstaxx-root'))continue;
  for(const node of bar.querySelectorAll(fsNativeEnergyValueSelector))if(node.getClientRects().length)nodes.add(node);
 }
 for(const node of nodes){const value=fsParseNativeEnergy(node.textContent);if(!value)return null;values.set(value.current+':'+value.maximum,value);}
 return values.size===1?values.values().next().value:null;
}
