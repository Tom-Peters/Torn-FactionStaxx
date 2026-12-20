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
// Preserve only the suspended shell during a trusted native file chooser.
function fsChristmasHideOverlay(){
 if(document.hidden&&fsCtMinimap?.pickerPending()){fsChristmasSuspendOverlay();return;}
 closeChristmasManualOverlay();
}
function syncChristmasManualOverlay(){
 const allowed=fsChristmasOverlayChromeAllowed();
 if(!allowed){fsChristmasHideOverlay();return}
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
  body.hidden=true;body.style.display='none';body.replaceChildren();fsCtMinimap?.hideForTools(false);toggle.setAttribute('aria-expanded','false');fsChristmasHeaderToggle?.setAttribute('aria-expanded','false');host.style.top='auto';host.style.bottom='max(8px,env(safe-area-inset-bottom))';fsChristmasPaintOverlayStatus();toggle.focus({preventScroll:true});fsCtAutoRadar?.refresh();
 }
 const dockRow=make('div',null,host);dockRow.dataset.ctDockRow='1';dockRow.style.cssText='display:flex;gap:4px;max-width:100%;pointer-events:auto!important;touch-action:manipulation;flex-wrap:wrap';
 function openTools(e,requested){
  if(!fsChristmasOverlayChromeAllowed()){closeChristmasManualOverlay();return;}
  e?.stopPropagation?.();
  if(!body.hidden){close();return;}
  const initial=body.hidden?fsChristmasReadGameContext(e?.isTrusted===true):null;
  body.hidden=false;body.style.display='flex';fsCtMinimap?.hideForTools(true);toggle.setAttribute('aria-expanded','true');fsChristmasHeaderToggle?.setAttribute('aria-expanded','true');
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
  fsTouchButton('Map settings',heading,e=>{if(!e.isTrusted||!fsChristmasOverlayChromeAllowed())return;close();fsCtMinimap?.openSettings(e);});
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
// Owner-approved trial of Calligraphy's 2023 reference map, linked at its
// original source rather than copied into the installer. Images load only on
// a trusted tap; no background requests, no game data or terrain collection.
const fsCtMiniReferences=Object.freeze([
 ['town','Main town','https://i.imgur.com/3jJRs6e.jpg'],
 ['dungeon','Dungeon','https://i.imgur.com/IZtEwnU.jpg'],
 ['torture','Ice dungeons','https://i.imgur.com/UIWm8wC.jpg'],
 ['caves','Ice caves','https://i.imgur.com/g1Wi6Gu.jpg']
]);
function fsCtMiniFit(points){
 if(!Array.isArray(points)||points.length!==3||points.some(p=>![p.x,p.y,p.u,p.v].every(Number.isFinite)||p.u<0||p.u>1||p.v<0||p.v>1))return null;
 const [a,b,c]=points,dx=b.x-a.x,dy=b.y-a.y;
 if(Math.abs(dx)<5||Math.abs(dy)<5)return null;
 const sx=(b.u-a.u)/dx,sy=(b.v-a.v)/dy;
 // North increases Y, so screen V decreases. East-positive is confirmed by
 // the actual horizontal anchor displacement, not assumed from a join URL.
 if(!Number.isFinite(sx)||!Number.isFinite(sy)||Math.abs(sx)<.000001||sy>=-.000001)return null;
 const ox=a.u-sx*a.x,oy=a.v-sy*a.y;
 const err=Math.hypot((c.u-ox)/sx-c.x,(c.v-oy)/sy-c.y);
 if(!Number.isFinite(err)||err>2||Math.abs((b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x))<25)return null;
 return {sx,sy,ox,oy,error:err};
}
function fsCtMiniProject(fit,point){
 if(!fit||!point)return null;
 const u=fit.ox+fit.sx*point.x,v=fit.oy+fit.sy*point.y;
 return Number.isFinite(u)&&Number.isFinite(v)&&u>=0&&u<=1&&v>=0&&v<=1?{u,v}:null;
}
const fsCtMiniQuest2026=Object.freeze([['Do: tin',106,-129],['Re: coal',119,-125],['Mi: crystal',127,-124],['Far: gold',100,-142],['Sol: silver',106,-141],['La: platinum',139,-141],['Ti: iron',131,-134],['Fortune teller',157,27],['Prison entrance',180,155],['Prison sign',182,172],['Penguin compound approach',40,287]]);
const fsCtMiniLayers=Object.freeze([['loot','Loot'],['npc','NPC / Santa'],['games','Games'],['globe','Snowglobe'],['waypoint','Waypoint']]);
function fsCtMiniPrefs(raw){
 return {collapsed:raw?.collapsed===true,floatingLayout:true,size:raw?.floatingLayout===true&&[144,176,208].includes(raw?.size)?raw.size:raw?.size===112?144:raw?.size===176?208:176,reference:fsCtMiniReferences.some(row=>row[0]===raw?.reference)?raw.reference:'town',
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
// Only confirmed, manually imported image blobs are retained. No live game
// observations, alignment, remote images or network operations are cached.
function fsCtMiniImageValid(blob){
 return blob instanceof Blob&&['image/png','image/jpeg','image/webp'].includes(blob.type)&&blob.size>0&&blob.size<=24*1024*1024;
}
// Mobile document providers may supply a missing or incorrect MIME type.
// Validate the actual raster signature and copy bytes away from the picker.
async function fsCtMiniReadImage(file){
 if(!file||!Number.isFinite(file.size)||file.size<=0||file.size>24*1024*1024)return null;
 const bytes=typeof file.arrayBuffer==='function'?await file.arrayBuffer():await new Promise((resolve,reject)=>{
  const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(reader.error);reader.readAsArrayBuffer(file);
 });
 const b=new Uint8Array(bytes);
 let type='';
 if(b.length>=8&&[137,80,78,71,13,10,26,10].every((v,i)=>b[i]===v))type='image/png';
 else if(b.length>=3&&b[0]===255&&b[1]===216&&b[2]===255)type='image/jpeg';
 else if(b.length>=12&&[82,73,70,70].every((v,i)=>b[i]===v)&&[87,69,66,80].every((v,i)=>b[8+i]===v))type='image/webp';
 return type?new Blob([bytes],{type}):null;
}
function fsCtMiniImageCache(scope,id,action,blob){
 return new Promise(resolve=>{
  let request,blocked=false;
  try{request=indexedDB.open('factionstaxx-christmas-reference-v1',1);}catch{return resolve({ok:false});}
  request.onupgradeneeded=()=>{const db=request.result;if(!db.objectStoreNames.contains('images'))db.createObjectStore('images');};
  request.onerror=()=>resolve({ok:false});
  request.onblocked=()=>{blocked=true;resolve({ok:false});};
  request.onsuccess=()=>{
   const db=request.result;let tx,value;if(blocked){db.close();return;}
   try{
    tx=db.transaction('images',action==='get'?'readonly':'readwrite');const store=tx.objectStore('images'),key=scope+':'+id;
    const op=action==='get'?store.get(key):action==='delete'?store.delete(key):store.put(blob,key);
    op.onsuccess=()=>{value=op.result;};
    tx.oncomplete=()=>{db.close();resolve({ok:true,blob:value});};
    tx.onabort=tx.onerror=()=>{db.close();resolve({ok:false});};
   }catch{db.close();resolve({ok:false});}
  };
 });
}
function fsCtMountMinimap(host,scope){
 const key='factionstaxx-christmas-minimap-v1:'+scope;
 const member=verified?.id;let prefs=fsCtMiniPrefs(fsSeasonalReadJson(key,null));
 let disposed=false,expanded=false,settingsOpen=false,toolsOpen=false,observer=null,town=null,frame=0,position=null,identity=null,waypoint=null,axis='up',pointer=null,lease=0;
 let selectedReference=prefs.reference,loadedReference='',previewReference='',fileUrl='',previewFile=null,imageEpoch=0,pickerUntil=0,deferredImport=false,anchors=[],fit=null,calibrating=false,zoom=1,manualMatch=false,pinSignature='';
 const scopeCurrent=()=>!disposed&&host.isConnected&&location.pathname==='/christmas_town.php'&&allowedFeature('seasonal')&&!warWorkspaceActive()&&panel.hidden===true&&String(verified?.id)+':'+fsSeasonalContext().event.year===scope;
 const current=()=>scopeCurrent()&&!document.hidden;
 const focused=()=>current()&&(document.hasFocus()||performance.now()<lease);
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(prefs));}catch{}};
 const cacheTasks=new Map();
 // Serialize changes per region so forgetting an image cannot race a save.
 function cacheWrite(id,action,blob){
  const task=Promise.resolve(cacheTasks.get(id)).then(async()=>{
   const value=action==='put'?new Blob([await blob.arrayBuffer()],{type:blob.type}):undefined;
   return fsCtMiniImageCache(scope,id,action,value);
  }).catch(()=>({ok:false}));
  cacheTasks.set(id,task);task.then(()=>{if(cacheTasks.get(id)===task)cacheTasks.delete(id);});return task;
 }
 const mini=make('section',null,root);mini.id='fs-ct-minimap';mini.hidden=true;
 mini.setAttribute('aria-label','Christmas Town minimap');
 mini.style.cssText='position:fixed;right:max(6px,env(safe-area-inset-right));bottom:max(8px,env(safe-area-inset-bottom));z-index:4;background:var(--sx-card,#19191f);color:inherit;border:1px solid #477e70;border-radius:10px;box-sizing:border-box;pointer-events:auto;max-width:calc(100vw - 12px);box-shadow:0 3px 12px #0008;overflow:hidden;max-height:70vh';
 const heading=make('div',null,mini);heading.style.cssText='display:none;align-items:center;gap:4px;padding-right:42px;min-height:32px';
 const title=make('strong','Map settings',heading);title.style.flex='1';
 const collapse=button('\u2212',mini,e=>{if(!e.isTrusted||!current())return;lease=performance.now()+1200;
  if(settingsOpen){settingsOpen=false;expanded=false;prefs.collapsed=false;}
  else if(calibrating){expanded=!expanded;}
  else if(expanded){expanded=false;}else prefs.collapsed=!prefs.collapsed;
  save();layout();queue();
 });
 collapse.setAttribute('aria-label','Collapse or restore minimap');
 collapse.style.cssText='position:absolute;right:4px;top:4px;z-index:3;min-width:36px;min-height:36px;width:36px;height:36px;padding:0;border-radius:9px;background:#19191fdf;color:white;font-size:19px;line-height:1;touch-action:manipulation;box-shadow:0 1px 4px #0007';
 const launch=button('Set up map',mini,e=>openSettings(e));
 launch.style.cssText='width:100%;min-height:44px;padding:6px 40px 6px 6px;touch-action:manipulation';
 launch.setAttribute('aria-label','Expand or shrink Christmas map');
 const viewport=make('div',null,mini);viewport.style.cssText='position:relative;overflow:auto;max-height:44vh;touch-action:pan-x pan-y;background:#182923';
 const imagePlane=make('div',null,viewport);imagePlane.style.cssText='position:relative;width:100%;line-height:0';
 const mapImage=make('img',null,imagePlane);mapImage.alt='Christmas Town reference map';mapImage.referrerPolicy='no-referrer';mapImage.draggable=false;mapImage.tabIndex=0;mapImage.setAttribute('role','button');mapImage.setAttribute('aria-label','Expand or shrink map image');mapImage.style.cssText='display:block;width:100%;height:auto;max-width:none';
 const marker=make('span',null,imagePlane);marker.hidden=true;marker.style.cssText='position:absolute;width:12px;height:12px;border-radius:100%;border:2px solid white;background:#38bdf8;transform:translate(-50%,-50%);pointer-events:none;box-shadow:0 0 6px #000;z-index:1';
 marker.setAttribute('aria-label','Estimated player position');
 const mapPins=make('div',null,imagePlane);mapPins.style.cssText='position:absolute;inset:0;pointer-events:none';
 const placeholder=make('div','No confirmed map image.',viewport,'sx-caption');placeholder.style.padding='7px';
 mapImage.hidden=true;mapImage.style.display='none';
 const coords=make('div','Waiting for coordinates',mini);coords.style.cssText='text-align:center;font-size:11px;font-variant-numeric:tabular-nums';
 mini.insertBefore(coords,viewport);
 const referenceTools=make('div',null,mini);mini.insertBefore(referenceTools,viewport);referenceTools.style.cssText='display:grid;gap:5px;font-size:12px;padding-top:4px';
 const calibrationBar=make('div',null,mini);calibrationBar.style.cssText='display:none;gap:3px;padding:4px;font-size:11px';
 const calibrationText=make('div','',calibrationBar);
 const calibrationZoom=make('div',null,calibrationBar);calibrationZoom.style.cssText='display:flex;gap:3px;align-items:center';
 for(const n of [1,2,4,8])button(n+'x',calibrationZoom,e=>{if(e.isTrusted&&current()){zoom=n;layout();}});
 const detail=make('div',null,mini);detail.style.cssText='display:grid;gap:5px;font-size:12px;padding-top:4px';
 const status=make('div','',referenceTools,'sx-caption');
 const mapSource=make('a','Map by Calligraphy (2023 forum source)',referenceTools);mapSource.href='https://www.torn.com/forums.php?a=0&b=0&f=61&p=threads&t=16373930';mapSource.target='_blank';mapSource.rel='noopener noreferrer';
 const source=make('select',null,referenceTools);source.setAttribute('aria-label','Reference map region');
 for(const [id,label] of fsCtMiniReferences){const o=make('option',label,source);o.value=id;}source.value=prefs.reference;
 const mapMsg=make('div','Import a valid reference image, or try the original host (may be region blocked).',referenceTools,'sx-caption');
 const file=make('input',null,referenceTools);file.type='file';file.accept='image/*,.jpg,.jpeg,.png,.webp';file.setAttribute('aria-label','Import map image');file.style.cssText='max-width:100%;width:100%';
 async function importSelected(){
  pickerUntil=0;deferredImport=false;const f=file.files?.[0],id=source.value;
  if(!f){mapMsg.textContent='No file selected. Choose a saved image from your device.';return;}
  discardReference();const epoch=imageEpoch;mapMsg.textContent='Reading selected image...';placeholder.textContent='Reading local file...';layout();
  try{
   const blob=await fsCtMiniReadImage(f);
   if(!current()||epoch!==imageEpoch||source.value!==id)return;
   file.value='';
   if(!blob){mapMsg.textContent='Unsupported or empty image. Choose a PNG, JPEG or WebP up to 24 MB.';placeholder.textContent='No confirmed map image.';return;}
   loadReference(id,blob);
  }catch{
   if(current()&&epoch===imageEpoch){mapMsg.textContent='Could not read the selected file. Choose it again from Downloads.';placeholder.textContent='No confirmed map image.';}
  }
 }
 file.addEventListener('click',e=>{if(e.isTrusted&&current())pickerUntil=performance.now()+120000;});
 file.addEventListener('cancel',e=>{if(e.isTrusted){pickerUntil=0;deferredImport=false;}});
 file.onchange=e=>{
  if(!scopeCurrent())return;
  if(document.hidden){if(pickerUntil>performance.now())deferredImport=e.isTrusted;return;}
  pickerUntil=0;if(e.isTrusted)importSelected();else mapMsg.textContent='File selected. Tap Preview selected image.';
 };
 button('Preview selected image',referenceTools,e=>{if(e.isTrusted&&current())importSelected();});
 button('Try original map host',referenceTools,e=>{if(!e.isTrusted||!current())return;loadReference(source.value);});
 const verifyRow=make('div',null,referenceTools);verifyRow.style.cssText='display:none;gap:4px;flex-wrap:wrap';
 button('This is the map',verifyRow,e=>{if(!e.isTrusted||!current()||!previewReference||!mapImage.complete||!mapImage.naturalWidth)return;
  loadedReference=previewReference;previewReference='';settingsOpen=false;expanded=false;mapMsg.textContent='Map confirmed by you. Match live positions before showing your marker.';layout();queue();
  const blob=previewFile,id=loadedReference,epoch=imageEpoch;previewFile=null;
  if(blob)cacheWrite(id,'put',blob).then(r=>{if(current()&&imageEpoch===epoch&&loadedReference===id&&!calibrating&&!fit)mapMsg.textContent=r.ok?'Image saved on this device. Match live positions before showing your marker.':'Image confirmed for this session; device cache unavailable.';});
 });
 button('Not a map / image blocked',verifyRow,e=>{if(!e.isTrusted||!current())return;discardReference();mapMsg.textContent='Image rejected. Import a valid map image instead.';layout();queue();});
 source.onchange=e=>{if(!e.isTrusted||!current())return;restoreReference(source.value);};
 button('Forget saved region image',referenceTools,e=>{if(!e.isTrusted||!current())return;const id=selectedReference;discardReference();const epoch=imageEpoch;layout();queue();
  cacheWrite(id,'delete').then(r=>{if(current()&&imageEpoch===epoch)mapMsg.textContent=r.ok?'Saved image removed for this region.':'Device cache unavailable; image cleared from this view.';});
 });
 const zoomRow=make('div',null,detail);zoomRow.style.cssText='display:flex;gap:4px;flex-wrap:wrap';make('span','Map zoom',zoomRow);
 for(const n of [1,2,4,8])button(n+'x',zoomRow,e=>{if(e.isTrusted&&current()){zoom=n;layout();}});
 const matchButton=button('Match live position (3 points)',detail,e=>{if(!e.isTrusted||!current()||!loadedReference||!mapImage.complete||!mapImage.naturalWidth||!position)return;
  anchors=[];fit=null;manualMatch=true;calibrating=true;settingsOpen=false;expanded=true;mapMsg.textContent='Point 1: tap your current position on the reference map.';marker.hidden=true;layout();});
 button('Reset alignment',detail,e=>{if(!e.isTrusted||!current())return;clearCalibration();mapMsg.textContent='Alignment reset. Match three live positions when ready.';});
 function toggleImage(e){if(!e.isTrusted||!current()||settingsOpen||calibrating||!loadedReference)return;lease=performance.now()+1200;expanded=!expanded;layout();refresh();}
 mapImage.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)&&!calibrating){e.preventDefault();toggleImage(e);}});
 mapImage.addEventListener('click',e=>{
  if(!calibrating){toggleImage(e);return;}
  if(!e.isTrusted||!current()||!expanded||!position||!focused())return;
  const live=fsCtMiniCoordinate(town)?.point;if(!live||live.x!==position.x||live.y!==position.y){mapMsg.textContent='Position changed. Try again after stopping.';layout();return;}
  const r=mapImage.getBoundingClientRect();if(!r.width||!r.height)return;
  const p={x:position.x,y:position.y,u:(e.clientX-r.left)/r.width,v:(e.clientY-r.top)/r.height};
  if(anchors.some(a=>a.x===p.x&&a.y===p.y)){mapMsg.textContent='Move to a new landmark before adding another point.';layout();return;}
  anchors.push(p);
  if(anchors.length===1){mapMsg.textContent='Point 2: walk to a recognizable landmark at least five tiles away on BOTH axes, then tap its map position.';}
  else if(anchors.length===2){mapMsg.textContent='Point 3: walk to a different landmark, not in a straight line with the first two, then tap it.';}
  else{fit=fsCtMiniFit(anchors);calibrating=false;mapMsg.textContent=fit?'Reference aligned to your three checks (not independently verified for 2026).':'Alignment did not match within two tiles. Reset and try another area.';if(!fit)manualMatch=false;}
  refresh();
 });
 function clearCalibration(){anchors=[];fit=null;calibrating=false;manualMatch=false;marker.hidden=true;mapPins.replaceChildren();pinSignature='';waypoint=null;}
 function discardReference(){
  imageEpoch++;previewFile=null;mapImage.onload=null;mapImage.onerror=null;mapImage.removeAttribute('src');
  if(fileUrl)URL.revokeObjectURL(fileUrl);fileUrl='';loadedReference='';previewReference='';clearCalibration();zoom=1;
  mapImage.hidden=true;mapImage.style.display='none';placeholder.hidden=false;placeholder.style.display='block';placeholder.textContent='No confirmed map image.';
 }
 function restoreReference(id){
  discardReference();selectedReference=id;prefs.reference=id;save();const epoch=imageEpoch;mapMsg.textContent='Import a valid map image for this region.';layout();queue();
  Promise.resolve(cacheTasks.get(id)).then(()=>fsCtMiniImageCache(scope,id,'get')).then(r=>{if(!current()||epoch!==imageEpoch||selectedReference!==id)return;if(r.ok&&fsCtMiniImageValid(r.blob))loadReference(id,r.blob,true);});
 }
 function loadReference(id,localFile=null,fromCache=false){
  const entry=fsCtMiniReferences.find(row=>row[0]===id);if(!entry)return;
  discardReference();previewFile=fromCache?null:localFile;try{fileUrl=localFile?URL.createObjectURL(localFile):'';}catch{fileUrl='';}
  selectedReference=id;prefs.reference=id;save();placeholder.textContent='Loading reference preview...';mapMsg.textContent='Preview only. Confirm the actual map, not a host error image.';layout();
  let fallback=false;const epoch=imageEpoch;
  mapImage.onload=()=>{if(!current()||imageEpoch!==epoch)return;if(fromCache)loadedReference=id;else previewReference=id;mapImage.hidden=false;mapImage.style.display='block';placeholder.hidden=true;placeholder.style.display='none';mapMsg.textContent=fromCache?'Saved image restored. Match live positions before showing your marker.':'Is this the actual map? If it shows a regional restriction or error, reject it.';layout();queue();};
  mapImage.onerror=()=>{
   if(!current()||imageEpoch!==epoch)return;
   // Some PDA webviews refuse local blob URLs. Try an in-memory data URL
   // for the same validated bytes, not a network request or a new image.
   if(localFile&&!fallback){fallback=true;try{
    const reader=new FileReader();reader.onload=()=>{if(current()&&imageEpoch===epoch&&typeof reader.result==='string')mapImage.src=reader.result;};
    reader.onerror=()=>{if(current()&&imageEpoch===epoch){discardReference();mapMsg.textContent='Could not read local image bytes. Choose the file again.';layout();queue();}};
    reader.readAsDataURL(localFile);return;
   }catch{}}
   discardReference();mapMsg.textContent=localFile?'Could not display this local image. Try another saved PNG, JPEG or WebP.':'Image unavailable. Import a valid map image instead.';layout();queue();
  };
  if(localFile){if(fileUrl)mapImage.src=fileUrl;else mapImage.onerror();}else mapImage.src=entry[2];
 }
 const size=make('div',null,detail);size.style.cssText='display:flex;gap:4px;align-items:center';
 make('span','Minimap size',size);
 for(const n of [144,176,208]){const b=button(String(n),size,e=>{if(e.isTrusted&&current()){prefs.size=n;save();layout();}});b.setAttribute('aria-label','Minimap size '+n);}
 const layers=make('div',null,detail);layers.style.cssText='display:flex;flex-wrap:wrap;gap:6px';
 for(const [id,label] of fsCtMiniLayers.filter(([id])=>!['loot','npc'].includes(id))){const l=make('label',null,layers),input=make('input',null,l);input.type='checkbox';input.checked=prefs.layers[id];make('span',label,l);input.onchange=e=>{if(e.isTrusted&&current()){prefs.layers[id]=input.checked;save();refresh();}};}
 make('div','Loot and NPC arrows remain in the live CT radar. Their positions are not projected onto this older image yet.',detail,'sx-caption');
 const guides=make('div',null,detail);
 const globeLink=make('a','2026 Candy Cane community walkthrough',guides);globeLink.href='https://www.reddit.com/r/torncity/comments/1yoma7s/penguin_quest_2026_christmas_town/';globeLink.target='_blank';globeLink.rel='noopener noreferrer';
 make('div','Community reference \u2014 locations and route not independently calibrated.',guides,'sx-caption');
 const questList=make('details',null,guides);make('summary','Reported 2026 quest coordinates',questList);
 for(const [name,x,y] of fsCtMiniQuest2026)make('div',name+' | '+x+', '+y,questList);
 const gameInfo=make('div','Game pins require personally checked current-map catalogue locations.',detail,'sx-caption');
 const gamePins=make('div',null,gameInfo);let gameSignature='';
 const waypointTools=make('div',null,detail);
 make('div','North increases Y (owner confirmed). Direct waypoints require a matched map and native map identity.',waypointTools,'sx-caption');
 const input=make('input',null,waypointTools);input.type='text';input.maxLength=30;input.placeholder='Waypoint X, Y';input.setAttribute('aria-label','Waypoint coordinates');
 button('Set waypoint',waypointTools,e=>{if(!e.isTrusted||!focused()||!identity||!fit||fit.sx<=0||!axis||!position)return;const p=fsCtCoordinate(input.value);if(p){waypoint={...p,map:identity.id};refresh();}});
 button('Clear',waypointTools,e=>{if(e.isTrusted&&current()){waypoint=null;refresh();}});
 const arrow=make('div','',mini);arrow.style.cssText='text-align:center;color:#c084fc;font-weight:700;font-size:12px';
 function openSettings(e){
  if(!e?.isTrusted||!current()||!fsChristmasNativeMapContext().map)return;lease=performance.now()+1200;
  settingsOpen=true;expanded=true;prefs.collapsed=false;save();layout();refresh();
 }
 function layout(){
  const settings=settingsOpen&&!prefs.collapsed,wide=expanded||settings;
  const base=8,margin=6,maxWidth=Math.max(36,innerWidth-margin*2);
  let width=prefs.collapsed?44:Math.min(wide?360:prefs.size,maxWidth),bottom=base;
  // The dock wrapper spans the whole mobile width even when its visible
  // buttons only occupy the left side. Measure actual controls, not wrapper.
  const row=host.querySelector('[data-ct-dock-row]'),body=host.querySelector('#fs-ct-overlay-body');
  const occupied=[...row?.children||[],...body&&!body.hidden?[body]:[]].map(el=>el.getBoundingClientRect()).filter(r=>r.width>0&&r.height>0&&r.bottom>innerHeight-110&&r.top<innerHeight);
  if(!wide&&!prefs.collapsed&&occupied.length){
   const rightmost=Math.max(...occupied.map(r=>r.right)),available=innerWidth-margin-rightmost-5;
   if(available>=144)width=Math.min(width,available);
  }
  for(const r of occupied)if(r.right>innerWidth-margin-width&&r.left<innerWidth-margin)bottom=Math.max(bottom,innerHeight-r.top+4);
  mini.style.width=width+'px';mini.style.bottom='max('+Math.ceil(bottom)+'px,env(safe-area-inset-bottom))';
  mini.style.padding=settings?'5px':'0';mini.style.minHeight=prefs.collapsed?'44px':'0';mini.style.overflow=settings?'auto':'hidden';
  mini.style.maxHeight=settings?'70vh':'65vh';heading.style.display=settings?'flex':'none';
  launch.hidden=prefs.collapsed||settings||!!loadedReference;launch.style.display=launch.hidden?'none':'block';
  coords.hidden=!settings&&!calibrating;coords.style.display=coords.hidden?'none':'block';
  detail.hidden=!settings;detail.style.display=settings?'grid':'none';referenceTools.hidden=!settings;referenceTools.style.display=settings?'grid':'none';
  collapse.textContent=prefs.collapsed?'+':'\u2212';collapse.title=settings?'Close map settings':expanded?'Shrink map':prefs.collapsed?'Restore minimap':'Minimise map';
  launch.setAttribute('aria-expanded',String(settings));arrow.hidden=!settings;
  verifyRow.style.display=settings&&previewReference?'flex':'none';matchButton.disabled=!loadedReference;
  viewport.hidden=prefs.collapsed||(!settings&&!loadedReference);viewport.style.display=viewport.hidden?'none':'block';imagePlane.style.width=(wide?zoom*100:fit?300:100)+'%';
  viewport.style.maxHeight=settings?'38vh':expanded?'57vh':'min(210px,36vh)';
  mapImage.style.cursor=settings?'default':'pointer';
  calibrationBar.style.display=calibrating&&!settings&&!prefs.collapsed?'grid':'none';calibrationText.textContent=calibrating?mapMsg.textContent:'';
 }
 function clearPointer(){pointer?.remove();pointer=null;arrow.textContent='';}
 function resetMap(){position=null;identity=null;axis='up';clearCalibration();clearPointer();}
 function suspend(){lease=0;observer?.disconnect();observer=null;cancelAnimationFrame(frame);frame=0;clearPointer();marker.hidden=true;mini.hidden=true;if(disposed||document.hidden||!current()){town=null;resetMap();}}
 function queue(){if(!frame&&focused())frame=requestAnimationFrame(()=>{frame=0;refresh();});}
 function refresh(){
  if(!focused()){suspend();return;}
  if(toolsOpen){mini.hidden=true;clearPointer();return;}
  const native=fsChristmasNativeMapContext();
  if(!native.map){suspend();return;}
  if(town!==native.town||!observer){if(town!==native.town)resetMap();observer?.disconnect();town=native.town;observer=new MutationObserver(changes=>{if(changes.some(change=>!change.target.parentElement?.closest('.users-layer')||change.target.parentElement?.closest('#ctUser'+member)))queue();});observer.observe(town,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['style','class','data-map-name','data-map-id']});}
  const live=fsCtMiniCoordinate(town);if(!live){position=null;clearCalibration();clearPointer();mini.hidden=false;layout();coords.textContent='Live coordinates unavailable';status.textContent='Reference only. Position cannot be read from the native HUD.';return;}
  const next=fsCtMiniMapIdentity(town);
  if(next?.id!==identity?.id){clearCalibration();clearPointer();}
  if(position&&(Math.abs(position.x-live.point.x)>25||Math.abs(position.y-live.point.y)>25))clearCalibration();
  identity=next;position=live.point;
  mini.hidden=false;layout();
  title.textContent='Map settings';
  coords.textContent='X '+position.x+' \u00b7 Y '+position.y;
  status.textContent=(loadedReference?'Reference image confirmed by you. ':'No confirmed map image. ')+(fit?'Personally matched, not verified for 2026. ':'Not aligned yet. ')+(identity?'Current map: '+identity.name:'Native map identity unavailable; route arrows disabled.');
  guides.hidden=!prefs.layers.globe;gameInfo.hidden=!prefs.layers.games;waypointTools.hidden=!prefs.layers.waypoint;
  if(settingsOpen&&prefs.layers.games&&identity&&fit&&fit.sx>0&&axis){
   const now=Date.now(),year=fsSeasonalContext().event.year;
   const cat=fsCtCatalogue(fsSeasonalReadJson('factionstaxx-christmas-coordinate-catalogue-v1:'+scope,null),year,now,true);
   const pins=(cat?.locations||[]).filter(row=>row.category==='game'&&row.map.toLowerCase()===identity.name.toLowerCase()&&row.axis===axis&&fsCtCatalogueReviewStatus(row,now)==='checked');
   const signature=JSON.stringify(pins);
   if(signature!==gameSignature){gameSignature=signature;gamePins.replaceChildren();for(const pin of pins)button(pin.name+' | '+pin.x+', '+pin.y,gamePins,e=>{if(e.isTrusted&&focused()&&identity&&fit&&fit.sx>0&&axis){waypoint={x:pin.x,y:pin.y,map:identity.id};refresh();}});}
  }else if(gameSignature){gameSignature='';gamePins.replaceChildren();}
  for(const el of waypointTools.querySelectorAll('input,select,button'))el.disabled=!identity||!fit||fit.sx<=0;
  clearPointer();
  const area=native.town.querySelector('ul.map-controls')?.getBoundingClientRect();
  // No screen-space loot is plotted on the reference image: the existing
  // loot and NPC radar continues unchanged until tile scale is confirmed.
  const sample=fsCtAutoRadar?.minimapSnapshot?.(),snapshot=sample?.town===town?sample:null;
  const projected=loadedReference===selectedReference&&manualMatch?fsCtMiniProject(fit,position):null;
  const signature=JSON.stringify([fit,prefs.layers.globe,loadedReference,selectedReference]);
  if(signature!==pinSignature){pinSignature=signature;mapPins.replaceChildren();
  if(fit&&prefs.layers.globe&&loadedReference===selectedReference){
   const rows=selectedReference==='caves'?fsCtMiniQuest2026.slice(0,7):selectedReference==='town'?fsCtMiniQuest2026.slice(7,10):[];
   for(const [label,x,y] of rows){const pin=fsCtMiniProject(fit,{x,y});if(!pin)continue;const dot=make('span','',mapPins);dot.title=label+' (community report)';dot.setAttribute('aria-label',dot.title);dot.style.cssText='position:absolute;left:'+(pin.u*100)+'%;top:'+(pin.v*100)+'%;transform:translate(-50%,-50%);width:10px;height:10px;border:2px solid #38bdf8;border-radius:50%;background:#10182788;box-shadow:0 0 3px #000';}
  }}
  marker.hidden=!projected||prefs.collapsed;
  if(projected){marker.style.left=(projected.u*100)+'%';marker.style.top=(projected.v*100)+'%';
   if(!expanded){viewport.scrollLeft=projected.u*imagePlane.offsetWidth-viewport.clientWidth/2;viewport.scrollTop=projected.v*imagePlane.offsetHeight-viewport.clientHeight/2;}
  }
  if(prefs.layers.waypoint&&identity&&fit&&fit.sx>0&&waypoint?.map===identity.id&&axis){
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
 layout();restoreReference(selectedReference);return {pickerPending:()=>scopeCurrent()&&pickerUntil>performance.now(),tick:()=>{
  if(current()&&deferredImport){if(pickerUntil>performance.now())importSelected();else{deferredImport=false;pickerUntil=0;}}
  if(focused())queue();else suspend();
 },openSettings,hideForTools(on){toolsOpen=on===true;if(toolsOpen){mini.hidden=true;clearPointer();}else queue();},suspend,dispose(){disposed=true;suspend();if(fileUrl)URL.revokeObjectURL(fileUrl);mapImage.removeAttribute('src');mini.remove();document.removeEventListener('pointerup',interact,true);window.removeEventListener('resize',queue);document.removeEventListener('visibilitychange',suspend);window.removeEventListener('blur',suspend);}};
}
// END CHRISTMAS MINIMAP
