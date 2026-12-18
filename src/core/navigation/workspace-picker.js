function fsUiWorkspacePicker(parent,label,primary,groups,go){
 parent.classList.add('fs-ui-workspace-picker');
 parent.dataset.primaryCount=String(primary.length);
 const buttons=[];
 for(const [key,text] of primary){const b=button(text,parent,()=>go(key));b.dataset.tab=key;buttons.push([key,b]);}
 const keys=new Set(),available=groups.filter(g=>g[1].length);
 let pick=null;
 if(available.length){
  pick=make('select',null,parent,'fs-ui-workspace-select');pick.setAttribute('aria-label',label);
  const hint=make('option','More views...',pick);hint.value='';hint.disabled=true;
  for(const [name,rows] of available){const group=make('optgroup',null,pick);group.label=name;for(const [key,text] of rows){const o=make('option',text,group);o.value=key;keys.add(key);}}
  pick.onchange=()=>{if(keys.has(pick.value))go(pick.value);};
 }
 return key=>{for(const [id,b] of buttons){const active=id===key;b.setAttribute('aria-pressed',String(active));if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');}if(pick){const selected=keys.has(key);pick.value=selected?key:'';pick.dataset.active=String(selected);}};
}
function fsUiQuickRoutes(){
 const leadership=innerCircleMember(verified),war=fsUiAllowed('@war');
 const keys=['@war',...(fsChristmasDisplayMode()=== 'event'?['seasonal']:[]),'personal',...(war?[leadership?'stats_all':'objectives','competitions','my_oc','development','objectives']:['objectives','my_oc',leadership?'stats_all':'development','seasonal','competitions','development','leaderboard','circle_home'])];
 return [...new Set(keys.filter(fsUiAllowed))].slice(0,4);
}

// Reuse the approved Hub v1 preference namespace; only route keys are stored.
function fsHubPinnedKeys(raw,allowed){
 if(!Array.isArray(raw))return [];
 const valid=new Set(allowed);
 return [...new Set(raw.filter(k=>typeof k==='string'&&valid.has(k)))].slice(0,6);
}
function fsHubPinContext(){
 if(!fsUiValid()||!validId(verified?.id)||!validId(faction))return null;
 const allowed=[...new Set(fsUiOptions().flatMap(g=>g[1]).filter(k=>k!=='circle_member'&&k!=='@war'&&fsUiAllowed(k)))];
 return {slot:'factionstaxx-pinned-tools-v1:'+faction+':'+verified.id,scope:accessSignature(verified)+'|'+connectionEpoch,allowed};
}
function fsHubReadPins(context){
 if(!context)return [];
 try{return fsHubPinnedKeys(JSON.parse(localStorage.getItem(context.slot)||'[]'),context.allowed);}catch{return [];}
}
function fsHubSavePins(context,pins){
 const current=fsHubPinContext();
 if(!current||current.slot!==context?.slot||current.scope!==context.scope)return false;
 try{localStorage.setItem(current.slot,JSON.stringify(fsHubPinnedKeys(pins,current.allowed)));return true;}catch{return false;}
}
function fsHubMovePin(pins,key,step){
 const next=pins.slice(),index=next.indexOf(key),to=index+step;
 if(index<0||![-1,1].includes(step)||to<0||to>=next.length)return next;
 [next[index],next[to]]=[next[to],next[index]];return next;
}
function fsHubHomeRoutes(pins,quick,war,event){
 const reserved=[...(war?['@war']:[]),...(event?['seasonal']:[])];
 return {pinned:pins.filter(k=>!reserved.includes(k)),quick:quick.filter(k=>reserved.includes(k)||!pins.includes(k))};
}
