let fsChristmasOverlay=null,fsChristmasOverlayToggle=null,fsChristmasOverlayPanel=null,fsChristmasRadarClear=null,fsChristmasToolsClear=null,fsChristmasLootToggle=null,fsChristmasHeaderToggle=null,fsCtWordSuggestions=null;
function fsChristmasOverlayCurrent(){
 return fsChristmasOverlayAllowed(location.pathname,!document.hidden,document.hasFocus(),allowedFeature('seasonal')&&!warWorkspaceActive(),!panel.hidden);
}
// PDA can temporarily report no document focus when tapping web UI. The
// presentation shell may open while visible; all native reads and writes
// require a trusted tap and visible native map proof; passive reads and daily writes still require focus.
function fsChristmasOverlayChromeAllowed(){
 return location.pathname==='/christmas_town.php'&&!document.hidden&&allowedFeature('seasonal')&&!warWorkspaceActive()&&panel.hidden===true;
}
function fsChristmasSuspendOverlay(){
 fsChristmasRadarClear?.();fsChristmasToolsClear?.();fsCtAutoRadar?.suspend();fsCtMinimap?.suspend();fsCtWordSuggestions?.suspend();
 if(fsChristmasOverlay?.isConnected)fsChristmasPaintOverlayStatus();
}
function fsCtOverlayRewardChange(raw,shown,key,delta,year,now){
 if(!shown||shown.day!==fsCtDay(now))return null;
 const latest=fsCtDaily(raw,shown.day);
 if(JSON.stringify(latest)!==JSON.stringify(shown))return null;
 return fsCtRewardChange(raw,key,delta,year,now);
}
function fsCtOverlayLootSnapshot(raw,year,now){
 const rows=fsCtJournalFilter(raw,'today','',now).filter(row=>fsCtSeasonDay(fsCtDay(row.at),year,now)),s=fsCtSummary(rows);
 return {sessions:rows.length,minutes:s.minutes,gross:s.valued?s.value:null,net:s.netCount?s.net:null,valued:s.valued,costed:s.netCount};
}
function renderChristmasOverlayDailyControls(parent,host,body,fresh){
 const member=verified?.id,year=fsSeasonalContext().event.year,prefix='factionstaxx-christmas-sessions-v1:'+member+':'+year;
 const current=()=>fresh()&&host.isConnected&&!body.hidden&&parent.open&&fsChristmasOverlayCurrent()&&verified?.id===member&&fsSeasonalContext().event.year===year&&fsChristmasDisplayMode()==='event';
 const read=(suffix,fallback)=>fsSeasonalReadPrefixedJson(prefix,suffix,fallback);
 const controls=make('div',null,parent);controls.style.cssText='display:grid;gap:4px;padding:4px 0';
 make('small','Mark only rewards already collected in Torn.',controls,'sx-caption');
 const note=fsStatusNotice(controls,'');
 const couponRow=make('div',null,controls);couponRow.style.cssText='display:grid;grid-template-columns:1fr auto auto;gap:4px;align-items:center';
 const couponLabel=make('strong',null,couponRow);
 const minus=button('-',couponRow,e=>change(e,'coupons',-1)),plus=button('+',couponRow,e=>change(e,'coupons',1));
 minus.setAttribute('aria-label','Remove recorded coupon');plus.setAttribute('aria-label','Add recorded coupon');minus.style.minHeight=plus.style.minHeight='44px';
 const flags=make('div',null,controls);flags.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,90px),1fr));gap:4px';
 const buttons=new Map();
 for(const [key,label] of [['santa','Santa'],['wheel','Wheel'],['present','Present']]){
  const b=button(label,flags,e=>change(e,key));b.style.cssText='min-height:44px;white-space:normal;padding:4px';buttons.set(key,{b,label});
 }
 const loot=make('div',null,controls,'sx-card');loot.style.cssText='min-width:0;padding:6px;overflow-wrap:anywhere';
 make('strong','Today: manual loot journal',loot);const value=make('p','Open to read saved estimates.',loot,'sx-caption');
 const refresh=button('Refresh saved totals',loot,e=>{if(e?.isTrusted===true&&current())drawLoot()});refresh.style.cssText='min-height:44px;width:100%';
 let shown=null;
 function paint(){
  if(!current())return;
  shown=fsCtDaily(read(':daily',{}),fsCtDay());couponLabel.textContent='Coupons '+shown.coupons+'/5';minus.disabled=shown.coupons===0;plus.disabled=shown.coupons===5;
  for(const [key,{b,label}] of buttons){b.textContent=(shown[key]?'Done: ':'To do: ')+label;b.setAttribute('aria-pressed',String(shown[key]));}
 }
 function drawLoot(){
  if(!current())return;
  const snapshot=fsCtOverlayLootSnapshot(read(':sessions',[]),year,Date.now()),format=fsCtLootFormat;
  value.textContent='Loot '+format(snapshot.gross)+' | Net '+format(snapshot.net)+' | '+snapshot.minutes+' min | '+snapshot.valued+'/'+snapshot.sessions+' valued, '+snapshot.costed+'/'+snapshot.sessions+' costed. Manual estimates; not realised profit.';
 }
 function change(e,key,delta){
  if(e?.isTrusted!==true||!current())return;
  const next=fsCtOverlayRewardChange(read(':daily',{}),shown,key,delta,year,Date.now());
  if(!next){note.textContent='Daily record changed. Review and try again.';paint();fsChristmasPaintOverlayStatus();return;}
  try{localStorage.setItem(prefix+':daily',JSON.stringify(next));}catch{note.textContent='Unable to save on this device.';return;}
  note.textContent='Saved locally. Existing sharing preference applies.';fsEventScheduleSync(member,year);paint();fsChristmasPaintOverlayStatus();
 }
 parent.dataset.ctOverlayControlsDay=fsCtDay();
 const redraw=()=>{if(current()){parent.dataset.ctOverlayControlsDay=fsCtDay();paint();drawLoot();}};
 parent.addEventListener('toggle',redraw);parent.addEventListener('fs:ct-overlay-day-change',redraw);
}
function syncChristmasManualOverlay(){
 const allowed=fsChristmasOverlayChromeAllowed();
 if(!allowed){closeChristmasManualOverlay();return}
 const scope=String(verified?.id)+':'+fsSeasonalContext().event.year;
 if(fsChristmasOverlay?.isConnected&&fsChristmasOverlay.dataset.ctOverlayScope!==scope)closeChristmasManualOverlay();
 if(fsChristmasOverlay?.isConnected){fsCtLiveFeedTick();fsCtAutoRadar?.tick();fsCtMinimap?.tick();fsCtWordSuggestions?.tick();fsChristmasPaintOverlayStatus();}
 if(fsChristmasOverlay?.isConnected)return;
 closeChristmasManualOverlay();
 const host=make('aside',null,root);fsChristmasOverlay=host;host.dataset.ctOverlayScope=scope;
 const pref=fsViewState('christmas-overlay',()=>({scope,side:'left'}));
 if(pref.scope!==scope){pref.scope=scope;pref.side='left';}
 host.id='fs-christmas-manual-overlay';host.style.cssText='position:fixed;bottom:max(8px,env(safe-area-inset-bottom));width:min(360px,calc(100vw - max(8px,env(safe-area-inset-left)) - max(8px,env(safe-area-inset-right))));pointer-events:none;z-index:4;display:flex;flex-direction:column;gap:4px';
 const body=make('section',null,host,'sx-card');fsChristmasOverlayPanel=body;body.hidden=true;body.setAttribute('aria-label','Christmas Town manual tools');body.id='fs-ct-overlay-body';body.style.cssText='display:none;flex-direction:column;gap:4px;pointer-events:auto;max-height:min(42vh,220px);max-height:min(42dvh,220px);overflow:hidden;box-sizing:border-box;width:100%;min-width:0;border:1px solid #477e70;border-radius:12px;background:var(--sx-card,#19191f);padding:6px;box-shadow:0 4px 20px #000a';
 function dock(){
  const right=pref.side==='right';
  host.style.left=right?'auto':'max(8px,env(safe-area-inset-left))';host.style.right=right?'max(8px,env(safe-area-inset-right))':'auto';
  host.style.alignItems=right?'flex-end':'flex-start';
 }
 dock();
 function close(){
  fsChristmasRadarClear?.();fsChristmasRadarClear=null;fsChristmasToolsClear?.();fsChristmasToolsClear=null;
  body.hidden=true;body.style.display='none';body.replaceChildren();toggle.setAttribute('aria-expanded','false');fsChristmasHeaderToggle?.setAttribute('aria-expanded','false');host.style.top='auto';host.style.bottom='max(8px,env(safe-area-inset-bottom))';fsChristmasPaintOverlayStatus();toggle.focus({preventScroll:true});fsCtAutoRadar?.refresh();
 }
 const dockRow=make('div',null,host);dockRow.style.cssText='display:flex;gap:4px;max-width:100%;pointer-events:auto!important;touch-action:manipulation;flex-wrap:wrap';
 function openTools(e,requested){
  if(!fsChristmasOverlayChromeAllowed()){closeChristmasManualOverlay();return;}
  e?.stopPropagation?.();
  if(!body.hidden){close();return;}
  const initial=body.hidden?fsChristmasReadGameContext(e?.isTrusted===true):null;
  body.hidden=false;body.style.display='flex';toggle.setAttribute('aria-expanded','true');fsChristmasHeaderToggle?.setAttribute('aria-expanded','true');
  if(requested==='top'){const header=document.getElementById('factionstaxx-status-host'),bottom=header?.getBoundingClientRect().bottom;if(Number.isFinite(bottom)&&bottom>0&&bottom<innerHeight-120){host.style.top=Math.ceil(bottom+4)+'px';host.style.bottom='auto';}}
  body.replaceChildren();
  const heading=make('div',null,body,'sx-row');heading.style.cssText='display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:4px;flex:none';
  const title=make('strong','CT tools',heading);title.style.cssText='flex:1;min-width:0;font-size:12px';
  let expanded=false;
  body.style.maxHeight='min(42vh,220px)';if(CSS.supports('max-height','min(42dvh,220px)'))body.style.maxHeight='min(42dvh,220px)';
  const side=fsTouchButton(pref.side==='right'?'Move left':'Move right',heading,()=>{
   if(!fsChristmasOverlayChromeAllowed()||body.hidden)return;
   fsChristmasRadarClear?.();fsChristmasToolsClear?.();pref.side=pref.side==='right'?'left':'right';dock();side.textContent=pref.side==='right'?'Move left':'Move right';
  });side.style.cssText='min-height:44px;padding:4px 8px';
  const size=button('Expand',heading,()=>{
   if(!fsChristmasOverlayChromeAllowed()||body.hidden)return;
   fsChristmasRadarClear?.();fsChristmasToolsClear?.();expanded=!expanded;
   const fallback=expanded?'min(72vh,620px)':'min(42vh,220px)',dynamic=expanded?'min(72dvh,620px)':'min(42dvh,220px)';
   body.style.maxHeight=CSS.supports('max-height',dynamic)?dynamic:fallback;
   size.textContent=expanded?'Compact':'Expand';size.setAttribute('aria-pressed',String(expanded));
  });size.style.cssText='min-height:44px;padding:4px 8px';size.setAttribute('aria-pressed','false');
  // Keep navigation visible while scrolling a single selected tool. Do not scroll the Torn page.
  const nav=make('div',null,body);nav.setAttribute('role','group');nav.setAttribute('aria-label','Christmas overlay sections');nav.style.cssText='display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;flex:none';
  const content=make('div',null,body);content.id='fs-ct-overlay-content';content.style.cssText='overflow:auto;overscroll-behavior:contain;flex:1 1 auto;min-height:0;min-width:0;scroll-padding-block:6px';
  let selected=initial?'tools':'radar';if(requested==='loot'||requested==='radar')selected=requested;
  const tabs=new Map(),sections=new Map(),mounted=new Set();
  const visible=key=>host.isConnected&&!body.hidden&&selected===key&&fsChristmasOverlayCurrent();
  const radarVisible=()=>host.isConnected&&!body.hidden&&selected==='radar'&&fsChristmasOverlayChromeAllowed();
  function mount(key,context){
   if(mounted.has(key))return;
   mounted.add(key);const section=sections.get(key);
   if(key==='radar')fsChristmasRadarClear=renderChristmasVisibleRadar(section,radarVisible);
   else if(key==='tools')fsChristmasToolsClear=renderChristmasManualAssistant(section,()=>visible('tools'),{overlay:true,initial:context});
   else if(key==='loot')renderChristmasLiveFeed(section);
   else{
    const pending=make('p','Daily recording is available during the confirmed event window.',section,'sx-caption');pending.dataset.ctOverlayPending='1';
    const daily=make('details',null,section,'sx-card');daily.dataset.ctOverlayDaily='1';daily.open=true;daily.style.cssText='padding:6px;margin:0';
    const status=make('summary',null,daily);status.dataset.ctOverlayProgress='1';status.style.cssText='font-weight:600;min-height:44px;align-content:center';
    const progress=make('progress',null,daily);progress.max=8;progress.dataset.ctOverlayBar='1';progress.setAttribute('aria-label','Daily Christmas rewards');progress.style.cssText='width:100%;height:8px;accent-color:#4ade80';
    const next=make('div',null,daily,'sx-caption');next.dataset.ctOverlayNext='1';
    const shortcuts=make('div',null,daily);shortcuts.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px';
    button('Daily route',shortcuts,()=>{if(visible('daily')&&fsChristmasDisplayMode()==='event')fsOpenChristmasStatus()}).style.minHeight='44px';
    button('Loot journal',shortcuts,()=>{if(visible('daily')&&fsChristmasDisplayMode()==='event')fsOpenChristmasStatus('rewards')}).style.minHeight='44px';
    renderChristmasOverlayDailyControls(daily,host,body,()=>visible('daily'));
   }
  }
  function paint(context){
   for(const [key,tab] of tabs){const on=selected===key;tab.setAttribute('aria-pressed',String(on));tab.classList.toggle('sx-primary',on);}
   for(const [key,section] of sections){section.hidden=selected!==key;section.style.display=selected===key?'':'none';}
   content.scrollTop=0;mount(selected,context);fsChristmasPaintOverlayStatus();
   if(selected==='daily'){const daily=sections.get('daily').querySelector('[data-ct-overlay-daily]');if(daily?.open&&!daily.hidden)daily.dispatchEvent(new Event('fs:ct-overlay-day-change'));}
  }
  for(const [key,label] of [['radar','Loot radar'],['tools','Game tools'],['loot','Live loot'],['daily','Daily']]){
   const section=make('section',null,content);section.id='fs-ct-overlay-'+key;sections.set(key,section);
   const tab=button(label,nav,e=>{
    if(!fsChristmasOverlayChromeAllowed()||body.hidden||selected===key)return;
    const context=key==='tools'&&!mounted.has(key)?fsChristmasReadGameContext(e?.isTrusted===true):null;
    fsChristmasRadarClear?.();fsChristmasToolsClear?.();selected=key;paint(context);
   });tab.style.cssText='min-height:44px;padding:4px;white-space:normal';tab.setAttribute('aria-controls',section.id);if(key==='daily')tab.dataset.ctOverlayDailyTab='1';tabs.set(key,tab);
  }
  paint(initial);
 }
 const toggle=button('CT tools',dockRow,e=>openTools(e));
 const scanToggle=button('Scan',dockRow,e=>{
  if(e?.isTrusted!==true||!fsChristmasOverlayChromeAllowed())return;
  if(!body.hidden&&!body.querySelector('[aria-controls=fs-ct-overlay-radar][aria-pressed=true]'))close();
  if(body.hidden)openTools(e,'radar');
  fsChristmasRadarClear?.scan?.(e);
 });scanToggle.dataset.ctAutoQuick='1';scanToggle.setAttribute('aria-label','Quick scan visible loot');scanToggle.style.cssText='min-height:44px;background:#203b32;border-color:#477e70;touch-action:manipulation';
 const lootToggle=button('Live loot',dockRow,e=>{if(body.hidden){openTools(e,'loot');return;}const tab=body.querySelector('[aria-controls=fs-ct-overlay-loot]');if(tab&&!tab.matches('[aria-pressed=true]')){close();openTools(e,'loot');}});
 fsChristmasLootToggle=lootToggle;lootToggle.style.cssText='min-height:44px;background:#203b32;border-color:#477e70;white-space:normal';lootToggle.setAttribute('aria-label','Open live loot activity');
 fsChristmasOverlayToggle=toggle;toggle.style.cssText='pointer-events:auto!important;touch-action:manipulation;min-height:44px;background:#193e36;border-color:#477e70';toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls',body.id);
 const header=typeof barMain!=='undefined'?barMain:document.querySelector('#factionstaxx-status-host .fs-top-main');
 if(header){const shortcut=button('CT',header,e=>openTools(e,'top'));fsChristmasHeaderToggle=shortcut;shortcut.id='fs-ct-header-toggle';shortcut.style.cssText='flex:0 0 auto;min-width:36px;min-height:32px;padding:3px 6px;border-color:#477e70;pointer-events:auto!important;touch-action:manipulation';shortcut.setAttribute('aria-label','Open Christmas Town overlay from header');shortcut.setAttribute('aria-expanded','false');shortcut.setAttribute('aria-controls',body.id);}
 fsCtAutoRadar=fsCtMountAutoRadar(host,scope);fsCtAutoRadar.tick();
 fsCtMinimap=fsCtMountMinimap(host,scope);fsCtMinimap.tick();
 fsCtWordSuggestions=fsCtMountWordSuggestions(host,scope);fsCtWordSuggestions.tick();
 fsChristmasPaintOverlayStatus();
}
function fsChristmasPaintOverlayStatus(){
 const body=fsChristmasOverlayPanel,toggle=fsChristmasOverlayToggle;if(!body||!toggle)return;
 const event=fsChristmasDisplayMode()==='event',p=event?fsChristmasStatusProgress():null;
 const label=body.hidden?'CT tools'+(p?' | '+p.done+'/8':fsChristmasNativeMapContext().map?' \u00b7 Live':''):'Close CT tools';if(toggle.textContent!==label)toggle.textContent=label;
 const feed=fsCtLiveFeedState();if(fsChristmasLootToggle&&feed){const counts=fsCtLiveActivitySummary(feed.rows),label=feed.at?counts.items+' item \u00b7 '+counts.keys+' key':feed.enabled?'Loot: tracking':'Live loot';if(fsChristmasLootToggle.textContent!==label)fsChristmasLootToggle.textContent=label;}
 fsCtLiveFeedPaint(body.querySelector('[data-ct-live-feed]'));
 const tab=body.querySelector('[data-ct-overlay-daily-tab]');if(tab){const text=p?'Daily '+p.done+'/8':'Daily';if(tab.textContent!==text)tab.textContent=text;}
 const daily=body.querySelector('[data-ct-overlay-daily]');if(!daily)return;const wasHidden=daily.hidden;daily.hidden=!p;
 const pending=body.querySelector('[data-ct-overlay-pending]');if(pending)pending.hidden=!!p;
 if(p&&!body.hidden&&daily.open&&!daily.parentElement.hidden&&(wasHidden||daily.dataset.ctOverlayControlsDay!==fsCtDay()))daily.dispatchEvent(new Event('fs:ct-overlay-day-change'));
 if(p){const progress=daily.querySelector('[data-ct-overlay-progress]'),next=daily.querySelector('[data-ct-overlay-next]'),bar=daily.querySelector('[data-ct-overlay-bar]');const text=p.done+'/8 daily rewards | Routes & journal';if(progress.textContent!==text)progress.textContent=text;if(next.textContent!==p.next)next.textContent=p.next;if(bar&&bar.value!==p.done)bar.value=p.done;}
}
let fsCtMinimap=null;
function closeChristmasManualOverlay(){fsChristmasRadarClear?.();fsCtMinimap?.dispose();fsCtMinimap=null;fsCtWordSuggestions?.dispose();fsCtWordSuggestions=null;fsCtAutoRadar?.dispose();fsCtAutoRadar=null;fsChristmasRadarClear=null;fsChristmasToolsClear?.();fsChristmasToolsClear=null;fsChristmasHeaderToggle?.remove();fsChristmasHeaderToggle=null;if(fsChristmasOverlay){fsChristmasOverlay.remove();fsChristmasOverlay=null;fsChristmasOverlayToggle=null;fsChristmasOverlayPanel=null;fsChristmasLootToggle=null;}}

// BEGIN CHRISTMAS MINIMAP
// Coordinate schematic, not a reproduction of Torn's terrain. No full 2026
// raster or tile-to-coordinate calibration has been independently verified.
const fsCtMiniQuest2026=Object.freeze([['Do: tin',106,-129],['Re: coal',119,-125],['Mi: crystal',127,-124],['Far: gold',100,-142],['Sol: silver',106,-141],['La: platinum',139,-141],['Ti: iron',131,-134],['Fortune teller',157,27],['Prison entrance',180,155],['Prison sign',182,172],['Penguin compound approach',40,287]]);
const fsCtMiniLayers=Object.freeze([['loot','Loot'],['npc','NPC / Santa'],['games','Games'],['globe','Snowglobe'],['waypoint','Waypoint']]);
function fsCtMiniPrefs(raw){
 return {collapsed:raw?.collapsed===true,size:[112,144,176].includes(raw?.size)?raw.size:144,
  layers:Object.fromEntries(fsCtMiniLayers.map(([id])=>[id,raw?.layers?.[id]!==false]))};
}
function fsCtMiniCoordinate(town){
 // Only a visible, isolated coordinate pair in the native HUD; no hidden
 // application state, remote players, chat input, or arbitrary page text.
 const walker=document.createTreeWalker(town,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT,{acceptNode(node){
  if(node.nodeType===1)return node.matches('#world,.items-layer,.users-layer,textarea,input,script,style,[contenteditable=true]')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_SKIP;
  return fsCtCoordinate(node.nodeValue)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP;
 }});
 const found=[];let node;const controls=town.querySelector('ul.map-controls'),mapTop=controls?.getBoundingClientRect().top;
 while((node=walker.nextNode())){
  const el=node.parentElement,r=el.getBoundingClientRect(),css=getComputedStyle(el);
  if(Number.isFinite(mapTop)&&mapTop>0&&r.bottom>mapTop+2)continue;
  if(r.width<=0||r.height<=0||r.right<=0||r.bottom<=0||r.left>=innerWidth||r.top>=innerHeight||css.visibility!=='visible'||css.display==='none')continue;
  if(el.checkVisibility&&!el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}))continue;
  found.push({el,point:fsCtCoordinate(node.nodeValue)});
  if(found.length>1)return null;
 }
 return found[0]||null;
}
function fsCtMiniMapIdentity(town){
 // Require a rendered explicit map label; never treat a generic page title
 // or an old join URL as proof of the currently loaded custom map.
 const nodes=[...town.querySelectorAll('[data-map-name], [data-map-id]')].filter(el=>{
  const r=el.getBoundingClientRect();return (!el.checkVisibility||el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}))&&r.width>0&&r.height>0&&r.right>0&&r.bottom>0&&r.left<innerWidth&&r.top<innerHeight&&getComputedStyle(el).visibility==='visible';
 });
 const names=[...new Set(nodes.map(el=>el.getAttribute('data-map-name')).filter(v=>typeof v==='string'&&v.trim()&&v.length<=80))];
 const ids=[...new Set(nodes.map(el=>el.getAttribute('data-map-id')).filter(v=>typeof v==='string'&&/^[a-f0-9]{24}$/i.test(v)))];
 if(names.length!==1||ids.length!==1)return null;
 return {name:names[0],id:ids[0]};
}
function fsCtMiniVector(from,to,axis){
 const d=fsCtCoordinateDirection(from,to,axis,true);
 return d?{x:d.dx,y:axis==='up'?-d.dy:d.dy,distance:d.gridDistance}:null;
}
function fsCtMountMinimap(host,scope){
 const key='factionstaxx-christmas-minimap-v1:'+scope;
 const member=verified?.id;let prefs=fsCtMiniPrefs(fsSeasonalReadJson(key,null));
 let disposed=false,expanded=false,observer=null,town=null,frame=0,position=null,identity=null,waypoint=null,axis='',pointer=null,lease=0;
 const current=()=>!disposed&&host.isConnected&&fsChristmasOverlayChromeAllowed()&&String(verified?.id)+':'+fsSeasonalContext().event.year===scope;
 const focused=()=>current()&&(document.hasFocus()||performance.now()<lease);
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(prefs));}catch{}};
 const mini=make('section',null,root);mini.id='fs-ct-minimap';mini.hidden=true;
 mini.setAttribute('aria-label','Christmas Town minimap');
 mini.style.cssText='position:fixed;right:max(8px,env(safe-area-inset-right));bottom:max(48px,calc(env(safe-area-inset-bottom) + 44px));z-index:4;background:var(--sx-card,#19191f);color:inherit;border:1px solid #477e70;border-radius:10px;padding:5px;box-sizing:border-box;pointer-events:auto;max-width:calc(100vw - 16px);box-shadow:0 3px 12px #0008;overflow:auto;max-height:70vh';
 const heading=make('div',null,mini);heading.style.cssText='display:flex;align-items:center;gap:4px';
 const title=make('strong','Map',heading);title.style.flex='1';
 const collapse=button('\u2212',heading,e=>{if(!e.isTrusted||!current())return;prefs.collapsed=!prefs.collapsed;expanded=false;save();layout();queue();});
 collapse.setAttribute('aria-label','Collapse or restore minimap');
 const launch=button('',mini,e=>{if(!e.isTrusted||!current())return;lease=performance.now()+1200;expanded=!expanded;prefs.collapsed=false;layout();refresh();});
 launch.style.cssText='width:100%;padding:0;overflow:hidden;display:block;touch-action:manipulation';
 launch.setAttribute('aria-label','Expand or shrink Christmas map');
 const canvas=make('canvas',null,launch);canvas.width=320;canvas.height=240;canvas.style.cssText='display:block;width:100%;height:auto;background:#182923';canvas.setAttribute('aria-hidden','true');
 const coords=make('div','Waiting for coordinates',mini);coords.style.cssText='text-align:center;font-size:11px;font-variant-numeric:tabular-nums';
 const detail=make('div',null,mini);detail.style.cssText='display:grid;gap:5px;font-size:12px;padding-top:4px';
 const status=make('div','',detail,'sx-caption');
 const size=make('div',null,detail);size.style.cssText='display:flex;gap:4px;align-items:center';
 make('span','Minimap size',size);
 for(const n of [112,144,176]){const b=button(String(n),size,e=>{if(e.isTrusted&&current()){prefs.size=n;save();layout();}});b.setAttribute('aria-label','Minimap size '+n);}
 const layers=make('div',null,detail);layers.style.cssText='display:flex;flex-wrap:wrap;gap:6px';
 for(const [id,label] of fsCtMiniLayers){const l=make('label',null,layers),input=make('input',null,l);input.type='checkbox';input.checked=prefs.layers[id];make('span',label,l);input.onchange=e=>{if(e.isTrusted&&current()){prefs.layers[id]=input.checked;save();refresh();}};}
 const guides=make('div',null,detail);
 const globeLink=make('a','2026 Candy Cane community walkthrough',guides);globeLink.href='https://www.reddit.com/r/torncity/comments/1yoma7s/penguin_quest_2026_christmas_town/';globeLink.target='_blank';globeLink.rel='noopener noreferrer';
 make('div','Community reference \u2014 locations and route not independently calibrated.',guides,'sx-caption');
 const questList=make('details',null,guides);make('summary','Reported 2026 quest coordinates',questList);
 for(const [name,x,y] of fsCtMiniQuest2026)make('div',name+' | '+x+', '+y,questList);
 const gameInfo=make('div','Game pins require personally checked current-map catalogue locations.',detail,'sx-caption');
 const gamePins=make('div',null,gameInfo);let gameSignature='';
 const waypointTools=make('div',null,detail);
 const axisLabel=make('label','Confirm Y direction ',waypointTools),select=make('select',null,axisLabel);
 for(const [v,l] of [['','Not confirmed'],['up','Increasing Y moves north'],['down','Increasing Y moves south']]){const opt=make('option',l,select);opt.value=v;}
 select.onchange=e=>{if(e.isTrusted&&current()){axis=select.value;waypoint=null;refresh();}};
 const input=make('input',null,waypointTools);input.type='text';input.maxLength=30;input.placeholder='Waypoint X, Y';input.setAttribute('aria-label','Waypoint coordinates');
 button('Set waypoint',waypointTools,e=>{if(!e.isTrusted||!focused()||!identity||!axis||!position)return;const p=fsCtCoordinate(input.value);if(p){waypoint={...p,map:identity.id};refresh();}});
 button('Clear',waypointTools,e=>{if(e.isTrusted&&current()){waypoint=null;refresh();}});
 const arrow=make('div','',mini);arrow.style.cssText='text-align:center;color:#c084fc;font-weight:700;font-size:12px';
 function layout(){
  mini.style.width=prefs.collapsed?'auto':expanded?'min(360px,calc(100vw - 16px))':`min(${prefs.size}px,calc(100vw - 16px))`;
  launch.hidden=prefs.collapsed;launch.style.display=prefs.collapsed?'none':'block';coords.hidden=prefs.collapsed;detail.hidden=!expanded||prefs.collapsed;detail.style.display=detail.hidden?'none':'grid';
  collapse.textContent=prefs.collapsed?'+':'\u2212';launch.setAttribute('aria-expanded',String(expanded));arrow.hidden=prefs.collapsed;
 }
 function clearPointer(){pointer?.remove();pointer=null;arrow.textContent='';}
 function resetMap(){position=null;identity=null;waypoint=null;axis='';select.value='';clearPointer();}
 function suspend(){lease=0;observer?.disconnect();observer=null;town=null;cancelAnimationFrame(frame);frame=0;resetMap();mini.hidden=true;}
 function queue(){if(!frame&&focused())frame=requestAnimationFrame(()=>{frame=0;refresh();});}
 function refresh(){
  if(!focused()){suspend();return;}
  const native=fsChristmasNativeMapContext();
  if(!native.map){suspend();return;}
  if(town!==native.town){resetMap();observer?.disconnect();town=native.town;observer=new MutationObserver(changes=>{if(changes.some(change=>!change.target.parentElement?.closest('.users-layer')||change.target.parentElement?.closest('#ctUser'+member)))queue();});observer.observe(town,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['style','class','data-map-name','data-map-id']});}
  const live=fsCtMiniCoordinate(town);if(!live){resetMap();mini.hidden=true;return;}
  const next=fsCtMiniMapIdentity(town);
  if(next?.id!==identity?.id){waypoint=null;axis='';select.value='';clearPointer();}
  identity=next;position=live.point;
  // Dock clear of the existing bottom tools on narrow phones.
  const other=host.getBoundingClientRect(),w=expanded?Math.min(360,innerWidth-16):prefs.size;
  mini.style.bottom=Math.max(48,other.bottom>innerHeight-100&&other.right>innerWidth-w-8?innerHeight-other.top+6:48)+'px';
  mini.hidden=false;layout();
  title.textContent=expanded?(identity?.name||'Map identity unconfirmed'):'Map';
  coords.textContent='X '+position.x+' \u00b7 Y '+position.y;
  status.textContent='Coordinate schematic only \u2014 2026 terrain unavailable. '+(identity?'Current map: '+identity.name:'Map identity not confirmed; waypoints disabled.');
  guides.hidden=!prefs.layers.globe;gameInfo.hidden=!prefs.layers.games;waypointTools.hidden=!prefs.layers.waypoint;
  if(expanded&&prefs.layers.games&&identity&&axis){
   const now=Date.now(),year=fsSeasonalContext().event.year;
   const cat=fsCtCatalogue(fsSeasonalReadJson('factionstaxx-christmas-coordinate-catalogue-v1:'+scope,null),year,now,true);
   const pins=(cat?.locations||[]).filter(row=>row.category==='game'&&row.map.toLowerCase()===identity.name.toLowerCase()&&row.axis===axis&&fsCtCatalogueReviewStatus(row,now)==='checked');
   const signature=JSON.stringify(pins);
   if(signature!==gameSignature){gameSignature=signature;gamePins.replaceChildren();for(const pin of pins)button(pin.name+' | '+pin.x+', '+pin.y,gamePins,e=>{if(e.isTrusted&&focused()&&identity&&axis){waypoint={x:pin.x,y:pin.y,map:identity.id};refresh();}});}
  }else if(gameSignature){gameSignature='';gamePins.replaceChildren();}
  for(const el of waypointTools.querySelectorAll('input,select,button'))el.disabled=!identity;
  clearPointer();
  const ctx=canvas.getContext('2d');if(!ctx||prefs.collapsed)return;
  const cw=canvas.width,ch=canvas.height;ctx.fillStyle='#182923';ctx.fillRect(0,0,cw,ch);
  ctx.strokeStyle='#365044';ctx.lineWidth=1;for(let x=0;x<=cw;x+=32){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,ch);ctx.stroke();}for(let y=0;y<=ch;y+=30){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(cw,y);ctx.stroke();}
  const area=native.town.querySelector('ul.map-controls')?.getBoundingClientRect();
  // Reuse only the existing admitted live radar snapshot. Do not scan a
  // second time, cache dynamic loot, or interpret screen pixels as tiles.
  const sample=fsCtAutoRadar?.minimapSnapshot?.(),snapshot=sample?.town===town?sample:null;
  if(snapshot&&area?.width>0&&area?.height>0){
   for(const row of snapshot.rows){
    const group=fsCtRadarGroup(row.kind),layer=row.category==='loot'?'loot':'npc';if(!prefs.layers[layer])continue;
    const x=(row.point.x-area.left)/area.width*cw,y=(row.point.y-area.top)/area.height*ch;if(x<0||y<0||x>cw||y>ch)continue;
    ctx.fillStyle=fsCtRadarPalette[group]||'#a7f3d0';ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.fill();
   }
  }
  const own=snapshot?.origin;const px=own&&area?.width>0?(own.x-area.left)/area.width*cw:cw/2,py=own&&area?.height>0?(own.y-area.top)/area.height*ch:ch/2;
  ctx.beginPath();ctx.arc(px,py,7,0,Math.PI*2);ctx.fillStyle='#38bdf8';ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();
  if(prefs.layers.waypoint&&identity&&waypoint?.map===identity.id&&axis){
   const v=fsCtMiniVector(position,waypoint,axis);if(v?.distance){
    const a=Math.atan2(v.y,v.x),dx=Math.cos(a),dy=Math.sin(a),arrows=['\u2192','\u2198','\u2193','\u2199','\u2190','\u2196','\u2191','\u2197'];
    arrow.textContent=arrows[(Math.round(a/(Math.PI/4))+8)%8]+' '+v.distance+' tiles (direct)';
    const origin=snapshot?.origin;
    if(origin&&area){const pos=fsCtRadarPointerPosition(area,origin,{dx:dx*1000,dy:dy*1000,distance:1000},innerWidth,innerHeight);
     if(pos&&native.town.contains(document.elementFromPoint(pos.x,pos.y))){pointer=make('span','\u27a4',host);pointer.setAttribute('aria-hidden','true');pointer.style.cssText='position:fixed;pointer-events:none!important;color:#c084fc;font:bold 24px sans-serif;text-shadow:0 1px 5px #000;z-index:2;left:'+pos.x+'px;top:'+pos.y+'px;transform:translate(-50%,-50%) rotate('+a+'rad)';}
    }
   }
  }
 }
 function interact(e){if(!e.isTrusted||!current()||!e.target.closest?.('#christmastownroot,#fs-ct-minimap'))return;lease=performance.now()+1200;queue();}
 document.addEventListener('pointerup',interact,true);window.addEventListener('resize',queue);document.addEventListener('visibilitychange',suspend);window.addEventListener('blur',suspend);
 layout();return {tick:()=>{if(focused())queue();else suspend();},suspend,dispose(){disposed=true;suspend();mini.remove();document.removeEventListener('pointerup',interact,true);window.removeEventListener('resize',queue);document.removeEventListener('visibilitychange',suspend);window.removeEventListener('blur',suspend);}};
}
// END CHRISTMAS MINIMAP
