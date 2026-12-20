// BEGIN CHRISTMAS VISIBLE LOOT RADAR
// Explicit foreground scan of already rendered, unobscured map items. No response interception or gameplay requests.
function fsChristmasVisibleLootKind(path){
 if(typeof path!=='string'||!path.startsWith('/'))return null;
 const p=path.toLowerCase();
 if(p.includes('/combinationchest/'))return 'Combination chest';
 if(p.includes('/keys/'))return p.includes('bronze')?'Bronze key':p.includes('silver')?'Silver key':p.includes('gold')?'Gold key':'Unknown key';
 if(p.includes('/chests/'))return /\/1\.gif$/.test(p)?'Gold chest':/\/2\.gif$/.test(p)?'Silver chest':/\/3\.gif$/.test(p)?'Bronze chest':'Unknown chest';
 return 'Gift / other item';
}
function fsChristmasRadarAllowed(active,event,gesture){
 return active===true&&event===true&&gesture===true;
}
function fsChristmasRadarPoint(rect,width,height){
 if(!rect||![rect.left,rect.top,rect.right,rect.bottom,width,height].every(Number.isFinite))return null;
 const l=Math.max(0,rect.left),t=Math.max(0,rect.top),r=Math.min(width,rect.right),b=Math.min(height,rect.bottom);
 if(r<=l||b<=t)return null;
 return {x:(l+r)/2,y:(t+b)/2};
}
// A native movement hit area can be above an already-rendered sprite without
// painting anything. Skip only the two observed native control element types,
// when their own computed paint and generated content are demonstrably absent.
// Unknown overlays, actual arrows, fog, clipping and hidden sprites stay blocked.
function fsCtRadarTransparentColor(value){
 return value==='transparent'||/^rgba\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*,\s*0(?:\.0+)?\s*\)$/.test(value);
}
function fsCtRadarTransparentControl(el,town,styleOf){
 const controls=el?.closest?.('ul.map-controls');
 if(!controls||!town.contains(controls)||el!==controls&&el.tagName!=='I')return false;
 const noEffect=value=>!value||value==='none';
 const unpainted=css=>{
  if(!css)return false;
  if(css.opacity==='0')return true;
  if(!fsCtRadarTransparentColor(css.backgroundColor)||css.backgroundImage!=='none'||!noEffect(css.boxShadow)||!noEffect(css.filter)||!noEffect(css.backdropFilter)||!noEffect(css.borderImageSource))return false;
  if(css.outlineStyle!=='none'&&css.outlineStyle!=='hidden'&&css.outlineWidth!=='0px'&&!fsCtRadarTransparentColor(css.outlineColor))return false;
  for(const side of ['Top','Right','Bottom','Left'])if(css['border'+side+'Style']!=='none'&&css['border'+side+'Style']!=='hidden'&&css['border'+side+'Width']!=='0px'&&!fsCtRadarTransparentColor(css['border'+side+'Color']))return false;
  return true;
 };
 const own=styleOf(el);
 if(own?.opacity==='0')return true;
 if(!unpainted(own)||Array.from(el.childNodes).some(node=>node.nodeType===3&&node.textContent.trim()))return false;
 for(const pseudo of ['::before','::after']){
  const css=styleOf(el,pseudo);
  if(!css)return false;
  if(css.content==='none'||css.content==='normal'||css.display==='none'||css.visibility==='hidden'||css.opacity==='0')continue;
  // Nonempty generated content can itself paint even without a background.
  if(css.content!=='""'||!unpainted(css))return false;
 }
 return true;
}
function fsCtRadarStackHit(stack,owner,town,styleOf){
 for(const element of stack){
  if(element===owner||owner.contains(element))return true;
  if(!fsCtRadarTransparentControl(element,town,styleOf))return false;
 }
 return false;
}
// Historical NPC marker convention; a colour alone does not establish identity.
function fsChristmasRadarNpcKind(fill){
 return typeof fill==='string'&&fill.trim().toUpperCase()==='#FA5B27'?'Possible Santa':'NPC';
}
function fsChristmasRadarRegion(point,width,height){
 if(!point||![point.x,point.y,width,height].every(Number.isFinite)||width<=0||height<=0||point.x<0||point.y<0||point.x>width||point.y>height)return null;
 const h=point.x<width/3?-1:point.x>width*2/3?1:0,v=point.y<height/3?-1:point.y>height*2/3?1:0;
 const region=[['Upper left','Upper centre','Upper right'],['Left','Centre','Right'],['Lower left','Lower centre','Lower right']];
 const arrows=[['\u2196','\u2191','\u2197'],['\u2190','\u2022','\u2192'],['\u2199','\u2193','\u2198']];
 return {label:region[v+1][h+1],arrow:arrows[v+1][h+1]};
}
// A fixed companion's inner scroll is not a native map/board scroll. Retain
// only the existing snapshot when the exact scroller and panel bounds match.
function fsCtSnapshotOverlayFrame(owner){
 const content=owner.closest('#fs-ct-overlay-content'),panel=content?.parentElement;
 if(!panel?.isConnected)return null;
 const {left,top,right,bottom}=panel.getBoundingClientRect();
 return {content,panel,rect:[left,top,right,bottom]};
}
function fsCtSnapshotOwnScroll(event,frame){
 if(!frame||event.target!==frame.content||!frame.content.isConnected||!frame.panel.isConnected)return false;
 const {left,top,right,bottom}=frame.panel.getBoundingClientRect();
 return [left,top,right,bottom].every((value,i)=>Number.isFinite(value)&&value===frame.rect[i]);
}
// END CHRISTMAS VISIBLE LOOT RADAR
// BEGIN CHRISTMAS RADAR FILTERS
const fsCtRadarGroups=Object.freeze([['gifts','Gifts / other items'],['chests','Chests'],['keys','Keys'],['santa','Possible Santa'],['npc','Other NPCs']]);
function fsCtRadarGroup(kind){
 if(kind==='Possible Santa')return 'santa';
 if(kind==='NPC')return 'npc';
 if(['Combination chest','Gold chest','Silver chest','Bronze chest','Unknown chest'].includes(kind))return 'chests';
 if(['Gold key','Silver key','Bronze key','Unknown key'].includes(kind))return 'keys';
 return kind==='Gift / other item'?'gifts':null;
}
function fsCtRadarPrefs(raw){
 const groups=Object.fromEntries(fsCtRadarGroups.map(([key])=>[key,raw?.groups?.[key]!==false]));
 const priority=fsCtRadarGroups.some(([key])=>key===raw?.priority&&groups[key])?raw.priority:'none';
 return {groups,priority,notice:raw?.notice===true};
}
function fsCtRadarFilter(rows,raw){
 const prefs=fsCtRadarPrefs(raw);
 const included=rows.filter(row=>{const group=fsCtRadarGroup(row.kind);return group!==null&&prefs.groups[group]===true;});
 included.sort((a,b)=>Number(fsCtRadarGroup(b.kind)===prefs.priority)-Number(fsCtRadarGroup(a.kind)===prefs.priority)||a.kind.localeCompare(b.kind)||a.region.label.localeCompare(b.region.label));
 return {rows:included,hidden:rows.length-included.length,priorityCount:prefs.priority==='none'?0:included.filter(row=>fsCtRadarGroup(row.kind)===prefs.priority).length};
}
// Radar presentation consumes only the already filtered snapshot; no DOM reads.
function fsCtRadarSummary(rows,raw){
 const prefs=fsCtRadarPrefs(raw),groups=new Map();
 for(const row of rows){
  const key=fsCtRadarGroup(row.kind);
  if(!key||!prefs.groups[key])continue;
  if(!groups.has(key))groups.set(key,{key,label:fsCtRadarGroups.find(([id])=>id===key)[1],priority:key===prefs.priority,count:0,kinds:new Map()});
  const group=groups.get(key);group.count++;
  if(!group.kinds.has(row.kind))group.kinds.set(row.kind,{kind:row.kind,count:0,regions:new Map()});
  const kind=group.kinds.get(row.kind);kind.count++;
  const region=kind.regions.get(row.region.label)||{label:row.region.label,arrow:row.region.arrow,count:0};region.count++;kind.regions.set(region.label,region);
 }
 return [...groups.values()].sort((a,b)=>Number(b.priority)-Number(a.priority)||fsCtRadarGroups.findIndex(([key])=>key===a.key)-fsCtRadarGroups.findIndex(([key])=>key===b.key)).map(group=>({...group,kinds:[...group.kinds.values()].sort((a,b)=>a.kind.localeCompare(b.kind)).map(kind=>({...kind,regions:[...kind.regions.values()].sort((a,b)=>b.count-a.count||a.label.localeCompare(b.label))}))}));
}
const fsCtRadarPalette=Object.freeze({gifts:'#a7f3d0',chests:'#fcd34d',keys:'#93c5fd',santa:'#fca5a5',npc:'#67e8f9'});
const fsCtRadarRegions=Object.freeze(['Upper left','Upper centre','Upper right','Left','Centre','Right','Lower left','Lower centre','Lower right']);
function fsCtRadarScreenSummary(rows,raw){
 const prefs=fsCtRadarPrefs(raw),cells=fsCtRadarRegions.map(label=>({label,count:0,priorityCount:0}));
 const categories=fsCtRadarGroups.filter(([key])=>prefs.groups[key]).map(([key,label])=>({key,label,count:0,priority:key===prefs.priority}));
 for(const row of rows){
  const key=fsCtRadarGroup(row.kind),category=categories.find(entry=>entry.key===key),cell=cells.find(entry=>entry.label===row.region?.label);
  if(!category||!cell)continue;
  category.count++;cell.count++;if(category.priority)cell.priorityCount++;
 }
 return {cells,categories:categories.sort((a,b)=>Number(b.priority)-Number(a.priority))};
}
// END CHRISTMAS RADAR FILTERS
function renderChristmasVisibleRadar(parent,fresh,settingsOnly=false){
 const card=make('section',null,parent,'sx-card fs-christmas-radar');
 if(!settingsOnly){card.style.cssText='padding:4px;margin:0;min-width:0';}
 const actions=settingsOnly?null:make('div',null,card,'sx-row');
 if(actions){actions.classList.add('fs-ct-radar-actions');actions.style.cssText='display:grid;grid-template-columns:minmax(0,2fr) repeat(2,minmax(0,1fr));gap:4px';}
 const output=make('div','No scan yet.',card,'sx-caption');output.classList.add('fs-ct-radar-results');output.setAttribute('role','status');output.hidden=settingsOnly;
 const marks=new Set();let timer=null,style=null,observer=null,frame=null,lastSummary='';
 const member=verified?.id,year=fsSeasonalContext().event.year,prefKey='factionstaxx-christmas-radar-prefs-v1:'+member+':'+year;
 const current=()=>fsSeasonalOwnerCurrent(fresh,member,year);
 const readPrefs=()=>{try{return fsCtRadarPrefs(JSON.parse(localStorage.getItem(prefKey)||'null'));}catch{return fsCtRadarPrefs(null);}};
 let prefs=readPrefs();
 const settings=make('details',null,card,'sx-card');settings.classList.add('fs-ct-radar-settings');settings.dataset.ctToolDestination='radar';make('summary','Radar filters & priorities',settings);
 make('p','Choose what appears in visible-loot scans. Priorities affect display order only, not loot value or travel distance.',settings,'sx-caption');
 const checks=new Map();
 for(const [key,label] of fsCtRadarGroups){
  const row=make('label',null,settings);row.style.cssText='display:flex;align-items:center;gap:8px;min-height:44px';
  const input=fsInputControl(row,'checkbox');make('span',label,row);checks.set(key,input);
  input.addEventListener('change',e=>{if(!e.isTrusted||!current()){paintSettings();return;}const latest=readPrefs();savePrefs({...latest,groups:{...latest.groups,[key]:input.checked}},e);});
 }
 const priorityLabel=make('label','Show first',settings,'sx-field'),priority=make('select',null,priorityLabel);
 for(const [key,label] of [['none','No priority'],...fsCtRadarGroups]){const option=make('option',label,priority);option.value=key;}
 const noticeLabel=make('label',null,settings,'sx-row'),notice=fsInputControl(noticeLabel,'checkbox');make('span','Show priority notice after a manual scan',noticeLabel);
 const prefStatus=fsStatusNotice(settings,null);
 priority.addEventListener('change',e=>{if(e.isTrusted&&current())savePrefs({...readPrefs(),priority:priority.value},e);else paintSettings();});
 notice.addEventListener('change',e=>{if(e.isTrusted&&current())savePrefs({...readPrefs(),notice:notice.checked},e);else paintSettings();});
 function paintSettings(){
  for(const [key,input] of checks)input.checked=prefs.groups[key];
  for(const option of priority.options)option.disabled=option.value!=='none'&&!prefs.groups[option.value];
  priority.value=prefs.priority;notice.checked=prefs.notice;
 }
 function savePrefs(value,e){
  const next=fsCtRadarPrefs(value);
  try{localStorage.setItem(prefKey,JSON.stringify(next));prefs=next;prefStatus.textContent='Saved for this account and event year.';}
  catch{prefStatus.textContent='Could not save radar settings.';}
  paintSettings();clear('Filters changed. Scan again.');fsCtAutoRadar?.interact(e);
 }
 settings.addEventListener('toggle',()=>{if(settings.open&&current()){prefs=readPrefs();paintSettings();}});
 paintSettings();
 const clear=(message='Scan cleared. Scan again after moving.',retainSummary=false)=>{
  for(const node of marks)node.removeAttribute('data-fs-ct-radar-mark');
  observer?.disconnect();observer=null;frame=null;marks.clear();style?.remove();style=null;clearTimeout(timer);timer=null;
  if(output.isConnected){output.textContent=message;if(retainSummary&&lastSummary)make('small','Last scan (expired): '+lastSummary,output,'sx-caption');}
  if(!retainSummary)lastSummary='';
  document.removeEventListener('pointerdown',outside,true);
  document.removeEventListener('keydown',outside,true);
  window.removeEventListener('blur',lose);
  document.removeEventListener('visibilitychange',lose);
  window.removeEventListener('resize',lose);document.removeEventListener('scroll',onScroll,true);
 };
 function outside(e){if(!e.composedPath().includes(card))clear('View changed. Scan again.',true);}
 function lose(){clear();}
 function onScroll(e){if(!fsCtSnapshotOwnScroll(e,frame))clear('View changed. Scan again.',true);}
 if(settingsOnly){settings.open=true;return clear;}
 const scan=make('button','Scan visible loot',actions);scan.type='button';
 scan.style.cssText='min-height:44px;min-width:0;white-space:normal;padding:4px';
 // Capture a real user click on this specific control; never scan from timers or background events.
 function runScan(e){
  if(!e.isTrusted)return;
  if(fsCtAutoRadar?.enabled()){clear('Automatic loaded-nearby radar is on.');fsCtAutoRadar.interact(e);return;}
  clear('No scan yet.');
  const native=fsChristmasManualMapAccess(e);
  if(!fsChristmasRadarAllowed(fresh(),!!native.map,e.isTrusted)||!current()){output.textContent=native.reason||'Open the Radar tab on the visible Christmas Town page.';return;}
  prefs=readPrefs();paintSettings();
  if(!Object.values(prefs.groups).some(Boolean)){output.textContent='All radar categories are disabled. Enable a filter before scanning.';return;}
  const {town,map}=native;
  const {rows}=fsCtRadarCollectVisible(native,member);
  if(!fresh()){clear();return;}
  if(!rows.length){output.textContent='No recognised unobscured loot or NPCs in the current view. The rest of the map is unknown.';return;}
  const filtered=fsCtRadarFilter(rows,prefs);marks.clear();
  if(!filtered.rows.length){output.textContent='No visible markers match your filters. '+filtered.hidden+' recognised markers excluded. The rest of the map is unknown.';return;}
  for(const row of filtered.rows)marks.add(row.node);
  style=document.createElement('style');style.textContent=Object.entries(fsCtRadarPalette).map(([key,colour])=>'#christmastownroot [data-fs-ct-radar-mark="'+key+'"] {outline:3px solid '+colour+'!important;outline-offset:2px!important}').join(' ');document.head.append(style);
  for(const row of filtered.rows)row.node.setAttribute('data-fs-ct-radar-mark',fsCtRadarGroup(row.kind));
  output.replaceChildren();const loot=filtered.rows.filter(r=>r.category==='loot').length;
  lastSummary=loot+' matching visible loot / '+(filtered.rows.length-loot)+' NPC markers';
  make('strong',lastSummary,output);
  if(!loot&&prefs.groups.gifts)make('small','No visible item image recognised. Check gift filters and keep the map unobstructed.',output,'sx-caption');
  if(filtered.hidden)make('p',filtered.hidden+' recognised visible markers excluded by filters.',output,'sx-caption');
  if(prefs.notice&&filtered.priorityCount){const label=fsCtRadarGroups.find(([key])=>key===prefs.priority)[1];make('p','Priority match: '+filtered.priorityCount+' '+label+' in this scan.',output,'sx-good');}
  const palette=fsCtRadarPalette,screen=fsCtRadarScreenSummary(filtered.rows,prefs);
  const breakdown=make('details',null,output,'fs-ct-radar-breakdown');
  make('summary','Screen breakdown & category counts',breakdown);
  const legend=make('div',null,breakdown);legend.classList.add('fs-ct-radar-legend');legend.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,100px),1fr));gap:4px;margin:6px 0';
  legend.setAttribute('aria-label','Matching visible marker categories');legend.setAttribute('role','group');
  for(const category of screen.categories){
   const chip=make('div',null,legend);chip.style.cssText='display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:3px;padding:4px 5px;border:1px solid var(--sx-action);border-left:3px solid '+palette[category.key]+';border-radius:6px;min-width:0';
   const label=make('span',category.label+(category.priority?' (priority)':''),chip);label.style.overflowWrap='anywhere';make('strong',String(category.count),chip);
  }
  make('small','Current screen snapshot (0 = no matching recognised markers)',breakdown,'sx-caption');
  const screenGrid=make('div',null,breakdown);screenGrid.classList.add('fs-ct-radar-screen');screenGrid.style.cssText='display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:3px;margin:4px 0';
  screenGrid.setAttribute('role','group');screenGrid.setAttribute('aria-label','Counts in nine screen regions, not a map');
  for(const cell of screen.cells){
   const tile=make('div',null,screenGrid);tile.style.cssText='min-width:0;padding:3px 2px;text-align:center;border:1px solid '+(cell.priorityCount?palette[prefs.priority]:'var(--sx-action)')+';border-radius:5px;'+(cell.count?'background:var(--sx-action);':'');
   make('small',cell.label,tile).style.cssText='display:block;overflow-wrap:anywhere';
   make('strong',String(cell.count),tile);if(cell.priorityCount)make('small',' | '+cell.priorityCount+' priority',tile,'sx-caption');
  }
  const groups=fsCtRadarSummary(filtered.rows,prefs);
  for(const group of groups){
   const block=make('section',null,output);block.style.cssText='border-top:1px solid #475569;padding:5px 0;display:grid;gap:3px;min-width:0';
   const heading=make('div',null,block,'sx-row');heading.style.cssText='display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap';
   const label=make('strong',group.label,heading);label.style.cssText='border-left:3px solid '+palette[group.key]+';padding-left:5px';
   make('strong',String(group.count)+(group.priority?' | Priority':''),heading);
   for(const kind of group.kinds){
    const line=make('div',null,block);line.style.cssText='display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 6px;align-items:start';
    make('span',kind.kind,line);make('strong',String(kind.count),line);
    const directions=make('div',null,line);directions.style.cssText='grid-column:1/-1;display:flex;flex-wrap:wrap;gap:3px 8px';
    for(const region of kind.regions){
     const entry=make('span',region.arrow+' '+region.label+(region.count>1?' x'+region.count:''),directions,'sx-caption');
     entry.style.cssText='white-space:normal;overflow-wrap:anywhere';
    }
   }
  }
  // Put the actual matches/directions first; full nine-region detail remains available.
  output.append(breakdown);
  make('p','Screen regions only. Player-relative direction, map coordinates and tile distance are not verified.',output,'sx-caption');
  frame=fsCtSnapshotOverlayFrame(card);
  document.addEventListener('pointerdown',outside,true);document.addEventListener('keydown',outside,true);
  window.addEventListener('blur',lose);document.addEventListener('visibilitychange',lose);
  window.addEventListener('resize',lose);document.addEventListener('scroll',onScroll,true);
  // Invalidate only. Non-local character motion cannot change the screen
  // position of a loot snapshot; recognise an other-player ID only after the
  // corresponding authenticated local marker is actually present. Unknown
  // mutations, native map movement, NPC motion and item changes still clear.
  const local=Number.isSafeInteger(member)?town.querySelector('#ctUser'+member+'.ct-user'):null;
  function otherPlayerMotion(mutation){
   if(!local?.isConnected||!town.contains(local)||mutation.type!=='attributes'||!['style','transform','x','y'].includes(mutation.attributeName))return false;
   const user=mutation.target.closest?.('.users-layer .ct-user');
   return !!user&&user!==local&&!user.classList.contains('npc')&&/^ctUser[1-9][0-9]*$/.test(user.id)&&!marks.has(user)&&!map.contains(user);
  }
  observer=new MutationObserver(changes=>{if(changes.some(change=>!otherPlayerMotion(change)))clear('Map changed. Scan again.',true);});
  observer.observe(town,{subtree:true,childList:true,attributes:true,attributeFilter:['style','class','src','transform','viewBox','x','y','hidden']});
  timer=setTimeout(()=>clear('Snapshot expired. Scan again.',true),10000);

 }
 scan.addEventListener('click',runScan);
 clear.scan=runScan;
 const auto=button('Auto off',actions,e=>{
  if(!e.isTrusted||!current())return;
  clear('Manual scan cleared.');
  fsCtAutoRadar?.toggle(e);
 });auto.type='button';auto.dataset.ctAutoToggle='1';auto.setAttribute('aria-label','Automatic visible loot radar');auto.style.cssText='min-height:44px;min-width:0;white-space:normal;padding:4px';
 const autoStatus=make('div',null,card,'sx-caption');autoStatus.dataset.ctAutoStatus='1';autoStatus.hidden=true;card.insertBefore(autoStatus,settings);
 fsCtAutoRadar?.paint();
 button('Clear scan',actions,()=>clear()).style.cssText='min-height:44px;min-width:0;white-space:normal;padding:4px';
 return clear;
}

// Nearby guidance uses only a recognised, already loaded native 30px item
// sprite, directly in the current item layer. No map state, network responses,
// hidden CSS nodes, or changes to map clipping/fog. Bound by the inferred
// displayed tile size; this is screen guidance, not verified map coordinates.
function fsCtRadarNearbyPoint(itemRect,origin){
 if(!itemRect||!origin||![itemRect.left,itemRect.top,itemRect.right,itemRect.bottom,origin.x,origin.y].every(Number.isFinite))return null;
 const w=itemRect.right-itemRect.left,h=itemRect.bottom-itemRect.top;
 if(w<=0||h<=0||Math.abs(w/h-1)>.1)return null;
 const x=(itemRect.left+itemRect.right)/2,y=(itemRect.top+itemRect.bottom)/2;
 return Math.max(Math.abs(x-origin.x)/w,Math.abs(y-origin.y)/h)<=9?{x,y}:null;
}
function fsCtRadarCollectVisible(native,member,includeNearby=false){
  const {town,map}=native;
  const marks=new Set(),rows=[],width=window.innerWidth,height=window.innerHeight;
  function rendered(marker){
   if(!marker?.getClientRects().length)return false;
   for(let el=marker;el;el=el.parentElement){
    const css=getComputedStyle(el);
    if(css.visibility!=='visible'||css.display==='none'||Number(css.opacity)===0||css.contentVisibility==='hidden'||el.hidden)return false;
   }
   return true;
  }
  function visiblePoint(marker,owner,allowPassiveSprite=false){
   if(!rendered(marker))return null;
   const rect=marker.getBoundingClientRect(),point=fsChristmasRadarPoint(rect,width,height);
   if(!point)return null;
   // Keep the strict hit gate for visible classification, including partial
   // sprites near a clipped edge. Never skip unknown painted controls.
   const left=Math.max(0,rect.left),top=Math.max(0,rect.top),right=Math.min(width,rect.right),bottom=Math.min(height,rect.bottom);
   const points=[point,...[.2,.8].flatMap(x=>[.2,.8].map(y=>({x:left+(right-left)*x,y:top+(bottom-top)*y})))];
   const hit=()=>points.find(point=>fsCtRadarStackHit(document.elementsFromPoint(point.x,point.y),owner,town,(el,pseudo)=>getComputedStyle(el,pseudo)))||null;
   const first=hit();if(first)return first;
   // Native decorative images can be painted but deliberately non-interactive.
   // Probe only this already-rendered image, in the active scan task;
   // never change visibility, clipping, stacking, existing native style or input.
   if(!allowPassiveSprite||getComputedStyle(marker).pointerEvents!=='none'||marker.hasAttribute('data-fs-ct-hit-probe'))return null;
   const originalTop=document.elementFromPoint(point.x,point.y);
   if(!originalTop||!town.contains(originalTop))return null;
   const probe=document.createElement('style');probe.textContent='#christmastownroot .items-layer img[data-fs-ct-hit-probe]{pointer-events:auto!important}';
   try{marker.setAttribute('data-fs-ct-hit-probe','1');document.head.append(probe);return hit();}
   finally{probe.remove();marker.removeAttribute('data-fs-ct-hit-probe');}
  }
  function record(node,kind,point,category,nearby=false){
   if(!point||marks.has(node))return;
   const screenPoint={x:Math.max(0,Math.min(width,point.x)),y:Math.max(0,Math.min(height,point.y))};
   const region=fsChristmasRadarRegion(screenPoint,width,height);if(!region)return;
   marks.add(node);rows.push({node,kind,region,category,point,nearby});
  }
  const local=Number.isSafeInteger(member)?town.querySelector('#ctUser'+member+'.ct-user'):null;
  const localMarker=local?.querySelector('svg')||local;
  const seen=local&&!local.classList.contains('npc')?visiblePoint(localMarker,local):null;
  const localRect=seen?localMarker.getBoundingClientRect():null;
  const origin=localRect?{x:(localRect.left+localRect.right)/2,y:(localRect.top+localRect.bottom)/2}:null;
  for(const item of map.querySelectorAll('.ct-item')){
   // A native item can contain more than one sprite. Use only a successfully
   // loaded visible image, and classify unrecognised sources as generic loot.
   for(const img of item.querySelectorAll('img')){
    if(!img.complete||!img.naturalWidth||!img.naturalHeight)continue;
    const point=visiblePoint(img,item,true);
    let kind='Gift / other item',nativeSprite=false;
    // Only use image metadata after loaded/displayed DOM evidence. The
    // nearby extension requires the exact observed native asset family.
    if(!point&&(!includeNearby||!origin||item.parentElement!==map||img.parentElement!==item||item.style.width!=='30px'||item.style.height!=='30px'||!rendered(img)))continue;
    try{const url=new URL(img.currentSrc||img.src,location.href);if(url.origin===location.origin)kind=fsChristmasVisibleLootKind(url.pathname)||kind;nativeSprite=url.origin===location.origin&&/^\/images\/items\/christmas_town\/(?:gifts|chests|keys|combinationchest)\//i.test(url.pathname);}catch{}
    if(point){record(img,kind,point,'loot');break;}
    if(nativeSprite){
     const nearby=fsCtRadarNearbyPoint(item.getBoundingClientRect(),origin);
     if(nearby){record(img,kind,nearby,'loot',true);break;}
    }
   }
  }
  for(const npc of town.querySelectorAll('.ct-user.npc')){
   const marker=npc.querySelector('svg');if(!marker)continue;
   const point=visiblePoint(marker,npc);if(!point)continue;
   const kind=fsChristmasRadarNpcKind(marker.getAttribute('fill'));
   record(npc,kind,point,kind==='Possible Santa'?'santa':'npc');
  }
  return {rows,origin};
}
// Automatic presentation is a separate, account/year-scoped opt-in. It owns
// its own highlights so closing the companion never expires a visible gift.
let fsCtAutoRadar=null;
// One selected target drives both the existing text arrow and the map pointer.
function fsCtRadarNearest(rows,origin){
 if(!origin)return null;
 let best=null,distance=Infinity;
 for(const row of rows){
  if(row.category!=='loot')continue;
  const dx=row.point.x-origin.x,dy=row.point.y-origin.y,d=Math.hypot(dx,dy);
  if(d<distance){distance=d;best={row,dx,dy,distance:d};}
 }
 if(!best)return null;
 const compass=['\u2192','\u2198','\u2193','\u2199','\u2190','\u2196','\u2191','\u2197'];
 best.arrow=distance<2?'\u2022':compass[(Math.round(Math.atan2(best.dy,best.dx)/(Math.PI/4))+8)%8];
 return best;
}
// Pure screen geometry only. The actual native map rectangle must contain the
// authenticated avatar. In-view pointers stay near the avatar; off-map ones
// sit just inside the edge along the same straight bearing. This is not a route.
function fsCtRadarPointerPosition(rect,origin,nearest,width,height){
 if(!rect||!origin||!nearest||![rect.left,rect.top,rect.right,rect.bottom,origin.x,origin.y,nearest.dx,nearest.dy,nearest.distance,width,height].every(Number.isFinite)||nearest.distance<36)return null;
 const l=Math.max(0,rect.left),t=Math.max(0,rect.top),r=Math.min(width,rect.right),b=Math.min(height,rect.bottom),pad=16;
 if(r-l<pad*2||b-t<pad*2||origin.x<l+pad||origin.x>r-pad||origin.y<t+pad||origin.y>b-pad)return null;
 const dx=nearest.dx/nearest.distance,dy=nearest.dy/nearest.distance;
 const edge=Math.min(dx>0?(r-pad-origin.x)/dx:dx<0?(l+pad-origin.x)/dx:Infinity,dy>0?(b-pad-origin.y)/dy:dy<0?(t+pad-origin.y)/dy:Infinity);
 const targetX=origin.x+nearest.dx,targetY=origin.y+nearest.dy,offscreen=targetX<l||targetX>r||targetY<t||targetY>b;
 const travel=Math.min(edge,offscreen?Infinity:Math.min(38,nearest.distance/2));
 if(!Number.isFinite(travel)||travel<18)return null;
 return {x:origin.x+dx*travel,y:origin.y+dy*travel,angle:Math.atan2(nearest.dy,nearest.dx)*180/Math.PI,offscreen};
}
function fsCtMountAutoRadar(host,scope){
 const member=verified?.id,year=fsSeasonalContext().event.year;
 const key='factionstaxx-christmas-auto-radar-v1:'+scope;
 let on=false;try{on=localStorage.getItem(key)==='1';}catch{}
 let minimapSnapshot=null,marks=new Set(),style=null,pointer=null,observer=null,observed=null,frame=0,lease=0,last=0,summary='Auto ready',count=0,arrow=null,active=false,disposed=false;
 const current=()=>!disposed&&host.isConnected&&fsChristmasOverlayChromeAllowed()&&verified?.id===member&&fsSeasonalContext().event.year===year;
 const allowed=()=>on&&current()&&(document.hasFocus()||performance.now()<lease);
 const text=(node,value)=>{if(node&&node.textContent!==value)node.textContent=value;};
 function paint(){
  const toggle=host.querySelector('[data-ct-auto-toggle]'),status=host.querySelector('[data-ct-auto-status]'),quick=host.querySelector('[data-ct-auto-quick]');
  if(toggle){text(toggle,on?'Auto on':'Auto off');toggle.setAttribute('aria-pressed',String(on));}
  if(status){status.hidden=!on;text(status,summary);const manual=status.parentElement?.querySelector('.fs-ct-radar-results');if(manual)manual.hidden=on;}
  text(quick,on?(active?'Auto '+count+(arrow?' '+arrow:''):'Auto ready'):'Scan');
 }
 function clearPointer(){pointer?.remove();pointer=null;}
 function paintMapPointer(native,origin,nearest){
  if(!origin||!nearest){clearPointer();return;}
  // A real native movement surface, never the whole Christmas page/root.
  const controls=native.town.querySelector('ul.map-controls');
  if(!controls?.getClientRects().length){clearPointer();return;}
  const pos=fsCtRadarPointerPosition(controls.getBoundingClientRect(),origin,nearest,window.innerWidth,window.innerHeight);
  if(!pos){clearPointer();return;}
  // Keep the pointer out of the companion/header, and never intercept the map.
  const top=document.elementFromPoint(pos.x,pos.y);
  if(!top||!native.town.contains(top)){clearPointer();return;}
  if(!pointer){
   pointer=document.createElement('span');pointer.dataset.ctAutoMapPointer='1';pointer.setAttribute('aria-hidden','true');pointer.textContent='\u27a4';
   pointer.style.cssText='position:fixed;display:grid;place-items:center;width:28px;height:28px;box-sizing:border-box;border:2px solid currentColor;border-radius:50%;background:#102521e8;font:700 21px/1 system-ui,sans-serif;box-shadow:0 1px 5px #000a;pointer-events:none!important;user-select:none;z-index:1';
   host.prepend(pointer);
  }
  pointer.dataset.ctPointerMode=pos.offscreen?'edge':'near';
  pointer.style.left=pos.x.toFixed(1)+'px';pointer.style.top=pos.y.toFixed(1)+'px';
  pointer.style.transform='translate(-50%,-50%) rotate('+pos.angle.toFixed(1)+'deg)';
  pointer.style.color=fsCtRadarPalette[fsCtRadarGroup(nearest.row.kind)]||fsCtRadarPalette.gifts;
 }
 function clearMarks(){
  minimapSnapshot=null;clearPointer();
  for(const node of marks)node.removeAttribute('data-fs-ct-auto-mark');
  marks.clear();count=0;arrow=null;active=false;summary='Auto ready';paint();
 }
 function suspend(){
  lease=0;clearTimeout(frame);frame=0;observer?.disconnect();observer=null;observed=null;clearMarks();style?.remove();style=null;
 }
 function queue(){
  if(!allowed()){clearMarks();return;}
  if(!frame)frame=setTimeout(()=>{frame=0;if(allowed())refresh();else clearMarks();},Math.max(0,120-(performance.now()-last)));
 }
 function refresh(){
  if(!on||!current()){suspend();return;}
  // On PDA a trusted native touch grants a short, visible, player-initiated
  // render window. Never renew this window from a timer or DOM mutation.
  if(!allowed())return;
  const native=fsChristmasNativeMapContext();
  if(!native.map){suspend();return;}
  if(observed!==native.town){
   observer?.disconnect();
   observed=native.town;
   const local=Number.isSafeInteger(member)?native.town.querySelector('#ctUser'+member+'.ct-user'):null;
   observer=new MutationObserver(changes=>{
    // Harmless movement of a known remote player must not expire a static PDA
    // visual after its direct-interaction window. Other changes need new proof.
    if(changes.every(change=>{const user=change.target.closest?.('.users-layer .ct-user');return local?.isConnected&&local!==user&&user&&!user.classList.contains('npc')&&/^ctUser[1-9][0-9]*$/.test(user.id)&&change.type==='attributes'&&['style','transform','x','y'].includes(change.attributeName);}))return;
    queue();
   });
   observer.observe(observed,{subtree:true,childList:true,attributes:true,attributeFilter:['style','class','src','transform','viewBox','x','y','hidden']});
  }
  last=performance.now();
  const {rows,origin}=fsCtRadarCollectVisible(native,member,true);
  if(!allowed()){suspend();return;}
  let raw=null;try{raw=JSON.parse(localStorage.getItem('factionstaxx-christmas-radar-prefs-v1:'+scope)||'null');}catch{}
  const prefs=fsCtRadarPrefs(raw);
  const filtered=fsCtRadarFilter(rows,prefs).rows,next=new Set(filtered.map(row=>row.node));
  if(!style){
   style=document.createElement('style');style.textContent=Object.entries(fsCtRadarPalette).map(([group,colour])=>'#christmastownroot [data-fs-ct-auto-mark="'+group+'"]{outline:3px solid '+colour+'!important;outline-offset:2px!important}').join(' ');document.head.append(style);
  }
  for(const node of marks)if(!next.has(node))node.removeAttribute('data-fs-ct-auto-mark');
  for(const row of filtered){const group=fsCtRadarGroup(row.kind);if(row.node.getAttribute('data-fs-ct-auto-mark')!==group)row.node.setAttribute('data-fs-ct-auto-mark',group);}
  minimapSnapshot={town:native.town,rows:filtered,origin};marks=next;count=filtered.filter(row=>row.category==='loot').length;const nearest=fsCtRadarNearest(filtered,origin);arrow=nearest?.arrow||null;active=true;
  paintMapPointer(native,origin,nearest);
  const near=filtered.filter(row=>row.category==='loot'&&row.nearby).length;
  summary=(count-near)+' visible'+(near?' + '+near+' nearby loaded':'')+' loot / '+(filtered.length-count)+' NPCs'+(arrow?' | '+arrow+' nearest loaded loot (no pathfinding)':'')+'. Highlights update as you play.';
  paint();
 }
 function interact(e){
  if(!e?.isTrusted||!on||!current())return;
  lease=performance.now()+1200;
  refresh();
  queue();
 }
 function nativeTouch(e){
  if(!e.isTrusted||!on||!current()||!e.target?.closest?.('#christmastownroot'))return;
  if(performance.now()-last<40){lease=performance.now()+1200;queue();return;}
  interact(e);
 }
 function imageReady(e){
  if(on&&current()&&e.target?.matches?.('#christmastownroot .items-layer .ct-item img'))queue();
 }
 function geometry(e){
  if(e?.target?.closest?.('#fs-christmas-manual-overlay'))return;
  if(!on)return;
  clearPointer();
  if(allowed())queue();else clearMarks();
 }
 function tick(){
  if(!on){paint();return;}
  if(!current()){suspend();return;}
  if(allowed())refresh();
  // When the native root goes away even with no document focus, drop the
  // previous visual proof without inspecting a new map.
  else if(observed&&!observed.isConnected)suspend();
 }
 function toggle(e){
  if(!e?.isTrusted||!current())return;
  on=!on;try{localStorage.setItem(key,on?'1':'0');}catch{}
  if(on)interact(e);else suspend();
  paint();
 }
 document.addEventListener('pointerup',nativeTouch,true);document.addEventListener('click',nativeTouch,true);
 document.addEventListener('load',imageReady,true);document.addEventListener('scroll',geometry,true);window.addEventListener('resize',geometry);
 function dispose(){
  disposed=true;suspend();
  document.removeEventListener('pointerup',nativeTouch,true);document.removeEventListener('click',nativeTouch,true);document.removeEventListener('load',imageReady,true);document.removeEventListener('scroll',geometry,true);window.removeEventListener('resize',geometry);
 }
 return {enabled:()=>on,paint,refresh,interact,tick,toggle,suspend,dispose,minimapSnapshot:()=>allowed()&&performance.now()-last<1200?minimapSnapshot:null};
}
