let fsChristmasOverlay=null,fsChristmasOverlayToggle=null,fsChristmasOverlayPanel=null,fsChristmasRadarClear=null,fsChristmasToolsClear=null;
function fsChristmasOverlayCurrent(){
 return fsChristmasOverlayAllowed(location.pathname,!document.hidden,document.hasFocus(),allowedFeature('seasonal')&&!warWorkspaceActive(),!panel.hidden);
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
function renderChristmasOverlayDailyControls(parent,host,body){
 const member=verified?.id,year=fsSeasonalContext().event.year,prefix='factionstaxx-christmas-sessions-v1:'+member+':'+year;
 const current=()=>host.isConnected&&!body.hidden&&parent.open&&fsChristmasOverlayCurrent()&&verified?.id===member&&fsSeasonalContext().event.year===year&&fsChristmasDisplayMode()==='event';
 const read=(suffix,fallback)=>{try{return JSON.parse(localStorage.getItem(prefix+suffix)||'null')??fallback}catch{return fallback}};
 const controls=make('div',null,parent);controls.style.cssText='display:grid;gap:4px;padding:4px 0';
 make('small','Mark only rewards already collected in Torn.',controls,'sx-caption');
 const note=make('p','',controls,'sx-caption');note.setAttribute('role','status');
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
  const snapshot=fsCtOverlayLootSnapshot(read(':sessions',[]),year,Date.now()),format=n=>n===null?'Unknown':(n<0?'-$':'$')+Math.abs(n).toLocaleString('en-GB');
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
 const allowed=fsChristmasOverlayCurrent();
 if(!allowed){closeChristmasManualOverlay();return}
 const scope=String(verified?.id)+':'+fsSeasonalContext().event.year;
 if(fsChristmasOverlay?.isConnected&&fsChristmasOverlay.dataset.ctOverlayScope!==scope)closeChristmasManualOverlay();
 if(fsChristmasOverlay?.isConnected){fsChristmasPaintOverlayStatus();}
 if(fsChristmasOverlay?.isConnected)return;
 closeChristmasManualOverlay();
 const host=make('aside',null,root);fsChristmasOverlay=host;host.dataset.ctOverlayScope=scope;
 host.id='fs-christmas-manual-overlay';host.style.cssText='position:fixed;left:max(8px,env(safe-area-inset-left));bottom:max(8px,env(safe-area-inset-bottom));width:min(390px,calc(100vw - max(8px,env(safe-area-inset-left)) - max(8px,env(safe-area-inset-right))));pointer-events:none;z-index:4';
 const body=make('section',null,host,'sx-card');fsChristmasOverlayPanel=body;body.hidden=true;body.setAttribute('aria-label','Christmas Town manual tools');body.id='fs-ct-overlay-body';body.style.cssText='pointer-events:auto;max-height:min(42vh,320px);max-height:min(42dvh,320px);overflow:auto;overscroll-behavior:contain;box-sizing:border-box;min-width:0;border:1px solid #477e70;border-radius:14px;background:var(--sx-card,#10263a);margin-bottom:4px;padding:8px;box-shadow:0 4px 20px #000a';
 const toggle=button('CT tools',host,e=>{
  if(!fsChristmasOverlayCurrent()){closeChristmasManualOverlay();return;}
  const initial=body.hidden?fsChristmasReadGameContext(e?.isTrusted===true):null;
  fsChristmasRadarClear?.();fsChristmasRadarClear=null;fsChristmasToolsClear?.();fsChristmasToolsClear=null;body.hidden=!body.hidden;toggle.setAttribute('aria-expanded',String(!body.hidden));toggle.textContent=body.hidden?'CT tools':'Close CT tools';
  if(!body.hidden){
   body.replaceChildren();
   const heading=make('div',null,body,'sx-row');heading.style.cssText='display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:4px';
   const title=make('div',null,heading);title.style.cssText='flex:1;min-width:0';make('strong','Christmas Town',title);make('div','Companion preview',title,'sx-caption');
   let expanded=false;
   body.style.maxHeight='min(42vh,320px)';if(CSS.supports('max-height','min(42dvh,320px)'))body.style.maxHeight='min(42dvh,320px)';
   const size=button('Expand',heading,()=>{
    if(!fsChristmasOverlayCurrent()||body.hidden)return;
    fsChristmasRadarClear?.();fsChristmasToolsClear?.();expanded=!expanded;
    const fallback=expanded?'min(58vh,480px)':'min(42vh,320px)',dynamic=expanded?'min(58dvh,480px)':'min(42dvh,320px)';
    body.style.maxHeight=CSS.supports('max-height',dynamic)?dynamic:fallback;
    size.textContent=expanded?'Compact':'Expand';size.setAttribute('aria-pressed',String(expanded));
   });size.style.cssText='min-height:44px;padding:4px 8px';size.setAttribute('aria-pressed','false');
   button('Close',heading,()=>{
    fsChristmasRadarClear?.();fsChristmasRadarClear=null;fsChristmasToolsClear?.();fsChristmasToolsClear=null;
    body.hidden=true;toggle.setAttribute('aria-expanded','false');fsChristmasPaintOverlayStatus();toggle.focus({preventScroll:true});
   }).style.minHeight='44px';
   const daily=make('details',null,body,'sx-card');daily.dataset.ctOverlayDaily='1';daily.style.cssText='padding:6px;margin:4px 0';
   const status=make('summary',null,daily);status.dataset.ctOverlayProgress='1';status.style.cssText='font-weight:600;min-height:44px;align-content:center';
   const progress=make('progress',null,daily);progress.max=8;progress.dataset.ctOverlayBar='1';progress.setAttribute('aria-label','Daily Christmas rewards');progress.style.cssText='width:100%;height:8px;accent-color:#4ade80';
   const next=make('div',null,daily,'sx-caption');next.dataset.ctOverlayNext='1';
   const shortcuts=make('div',null,daily);shortcuts.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px';
   button('Daily route',shortcuts,()=>{if(fsChristmasOverlayCurrent())fsOpenChristmasStatus()}).style.minHeight='44px';
   button('Loot journal',shortcuts,()=>{if(fsChristmasOverlayCurrent())fsOpenChristmasStatus('rewards')}).style.minHeight='44px';
   renderChristmasOverlayDailyControls(daily,host,body);
   const nav=make('div',null,body);nav.setAttribute('role','group');nav.setAttribute('aria-label','Christmas overlay sections');nav.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px;margin:6px 0';
   let selected=initial?'tools':'radar';
   const tabs=new Map(),sections=new Map();
   const visible=key=>host.isConnected&&!body.hidden&&selected===key&&fsChristmasOverlayCurrent();
   function paint(){
    for(const [key,tab] of tabs){const on=selected===key;tab.setAttribute('aria-pressed',String(on));tab.classList.toggle('sx-primary',on);}
    for(const [key,section] of sections){section.hidden=selected!==key;section.style.display=selected===key?'':'none';}
   }
   for(const [key,label] of [['radar','Nearby loot'],['tools','Game helpers & routes']]){
    const tab=button(label,nav,()=>{
     if(!fsChristmasOverlayCurrent()||body.hidden||selected===key)return;
     fsChristmasRadarClear?.();fsChristmasToolsClear?.();selected=key;paint();
    });tab.style.cssText='min-height:44px;padding:4px;white-space:normal';tabs.set(key,tab);
   }
   fsChristmasRadarClear=renderChristmasVisibleRadar(body,()=>visible('radar'));sections.set('radar',body.lastElementChild);
   fsChristmasToolsClear=renderChristmasManualAssistant(body,()=>visible('tools'),{overlay:true,initial});sections.set('tools',body.lastElementChild);
   paint();fsChristmasPaintOverlayStatus();body.scrollTop=0;
  }
 });fsChristmasOverlayToggle=toggle;toggle.style.cssText='pointer-events:auto;min-height:44px;background:#193e36;border-color:#477e70';toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls',body.id);fsChristmasPaintOverlayStatus();
}
function fsChristmasPaintOverlayStatus(){
 const body=fsChristmasOverlayPanel,toggle=fsChristmasOverlayToggle;if(!body||!toggle)return;
 const event=fsChristmasDisplayMode()==='event',p=event?fsChristmasStatusProgress():null;
 const label=body.hidden?'CT tools'+(p?' | '+p.done+'/8':''):'Close CT tools';if(toggle.textContent!==label)toggle.textContent=label;
 const daily=body.querySelector('[data-ct-overlay-daily]');if(!daily)return;daily.hidden=!p;
 if(p&&!body.hidden&&daily.open&&daily.dataset.ctOverlayControlsDay!==fsCtDay())daily.dispatchEvent(new Event('fs:ct-overlay-day-change'));
 if(p){const progress=daily.querySelector('[data-ct-overlay-progress]'),next=daily.querySelector('[data-ct-overlay-next]'),bar=daily.querySelector('[data-ct-overlay-bar]');const text=p.done+'/8 daily rewards | Routes & journal';if(progress.textContent!==text)progress.textContent=text;if(next.textContent!==p.next)next.textContent=p.next;if(bar&&bar.value!==p.done)bar.value=p.done;}
}
function closeChristmasManualOverlay(){fsChristmasRadarClear?.();fsChristmasRadarClear=null;fsChristmasToolsClear?.();fsChristmasToolsClear=null;if(fsChristmasOverlay){fsChristmasOverlay.remove();fsChristmasOverlay=null;fsChristmasOverlayToggle=null;fsChristmasOverlayPanel=null;}}
