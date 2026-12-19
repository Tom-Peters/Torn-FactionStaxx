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
 fsChristmasRadarClear?.();fsChristmasToolsClear?.();fsCtAutoRadar?.suspend();fsCtWordSuggestions?.suspend();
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
 if(fsChristmasOverlay?.isConnected){fsCtLiveFeedTick();fsCtAutoRadar?.tick();fsCtWordSuggestions?.tick();fsChristmasPaintOverlayStatus();}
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
function closeChristmasManualOverlay(){fsChristmasRadarClear?.();fsCtWordSuggestions?.dispose();fsCtWordSuggestions=null;fsCtAutoRadar?.dispose();fsCtAutoRadar=null;fsChristmasRadarClear=null;fsChristmasToolsClear?.();fsChristmasToolsClear=null;fsChristmasHeaderToggle?.remove();fsChristmasHeaderToggle=null;if(fsChristmasOverlay){fsChristmasOverlay.remove();fsChristmasOverlay=null;fsChristmasOverlayToggle=null;fsChristmasOverlayPanel=null;fsChristmasLootToggle=null;}}
