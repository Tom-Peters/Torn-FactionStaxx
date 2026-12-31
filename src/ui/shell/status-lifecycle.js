const fsWarDetails=button('\u2304',bar,()=>{const expanded=barHost.dataset.warDetails!=='true';barHost.dataset.warDetails=String(expanded);fsWarDetails.textContent=expanded?'\u2303':'\u2304';fsWarDetails.setAttribute('aria-expanded',String(expanded));});
 fsWarDetails.classList.add('fs-war-details-toggle');fsWarDetails.hidden=true;fsWarDetails.title='Show or hide additional war information';fsWarDetails.setAttribute('aria-label','Additional war information');fsWarDetails.setAttribute('aria-expanded','false');


function barEnabled(){try{return localStorage.getItem('factionstaxx-bar-hidden')!=='1'}catch{return true}}
 function setBarEnabled(enabled){
  try{if(enabled)localStorage.removeItem('factionstaxx-bar-hidden');else localStorage.setItem('factionstaxx-bar-hidden','1');}catch{return false}
  if(!enabled)hideBar();else updateBar();
  return true;
 }
// Mount inside Torn's content, not above or over its native sticky header.
// If Torn replaces the content during navigation, reattach to the new host.
function statusBarAnchor(doc=document){
 for(const selector of ['#mainContainer .content-wrapper','#mainContent','#main-content','main,[role="main"]']){
  for(const node of doc.querySelectorAll(selector)){
   if(node.isConnected&&!node.closest('#factionstaxx-root,#factionstaxx-status-host')&&node.getClientRects().length)return node;
  }
 }
 return null;
}
let fsHeaderScrollAnchor=null;
function mountStatusBar(){
 const host=statusBarAnchor();
 if(host){
  if(barHost.parentElement!==host)host.prepend(barHost);
  if(!fsHeaderScrollAnchor){fsHeaderScrollAnchor=document.createElement('span');fsHeaderScrollAnchor.setAttribute('aria-hidden','true');fsHeaderScrollAnchor.style.cssText='display:block;height:0;width:0;min-height:0;margin:0;padding:0;grid-column:1/-1;flex:0 0 0;';}
  if(fsHeaderScrollAnchor.nextElementSibling!==barHost)barHost.before(fsHeaderScrollAnchor);
  fsSyncCompactHeaderStickiness();
 }
 else if(barHost.isConnected){fsStopStickyPresentation();barHost.remove();fsHeaderScrollAnchor?.remove();}
 syncLauncher();
 return !!host;
}
// Sticky as one compact shell only when a recognized native header gives a safe offset.
 // Fail back to normal flow on unknown or cramped layouts; never use fixed positioning.
function fsCompactHeaderOffset(headers, viewportHeight, height, readStyle){
 if(!Number.isFinite(viewportHeight)||!Number.isFinite(height)||height<=0||!headers.length)return null;
 let offset=0;
 for(const header of headers){
  const rect=header.getBoundingClientRect(),style=readStyle(header);
  if(!rect.height||!Number.isFinite(rect.bottom))continue;
  if(['fixed','sticky'].includes(style.position)&&rect.top<=1&&rect.bottom>0)offset=Math.max(offset,Math.ceil(rect.bottom));
 }
 return height+offset<=viewportHeight*.45?offset:null;
}
// Device-local, account-scoped display preferences only. CoreStaxx sync is a later verified contract.
function fsNormalizeHeaderPrefs(raw){
 return {mode:['full','compact','minimal'].includes(raw?.mode)?raw.mode:'compact',sticky:raw?.sticky!==false,chainWarning:Number.isSafeInteger(raw?.chainWarning)&&raw.chainWarning>=1&&raw.chainWarning<=300?raw.chainWarning:90};
}
function fsReadLocalHeaderDisplay(id){
 try{return fsNormalizeHeaderPrefs(JSON.parse(localStorage.getItem('fs-header-display-v1:'+id)||'null'));}catch{return fsNormalizeHeaderPrefs(null);}
}
function fsHeaderDisplayPrefs(){
 if(!statusBarAllowed())return fsNormalizeHeaderPrefs(null);
 return fsReadLocalHeaderDisplay(identity.id);
}
function fsSaveHeaderDisplayPrefs(value){
 if(!statusBarAllowed())return false;
 try{localStorage.setItem('fs-header-display-v1:'+identity.id,JSON.stringify(fsNormalizeHeaderPrefs(value)));return true;}catch{return false;}
}
function fsStickyHeaderDisplay(preferred,stuck,phase){
 return stuck&&String(phase||'').startsWith('normal:')&&phase!=='normal:event'?'minimal':preferred;
}
// CSS sticky owns positioning. Only visual presentation changes at the
// sentinel boundary; neither the header's layout nor the page's scroll offset changes.
let fsStickyFrame=null,fsStickyObserver=null,fsStickyObservedAnchor=null,fsStickyObservedOffset=null;
function fsQueueStickyMeasurement(){
 if(fsStickyFrame!==null)return;
 fsStickyFrame=requestAnimationFrame(()=>{fsStickyFrame=null;fsSyncCompactHeaderStickiness();});
}
function fsStopStickyPresentation(){
 if(fsStickyFrame!==null){cancelAnimationFrame(fsStickyFrame);fsStickyFrame=null;}
 if(fsStickyObserver)fsStickyObserver.disconnect();
 fsStickyObserver=null;fsStickyObservedAnchor=null;fsStickyObservedOffset=null;
 barHost.style.removeProperty('--fs-native-header-offset');
 delete barHost.dataset.compactSticky;delete barHost.dataset.stuck;
 barHost.style.removeProperty('--fs-sticky-command-shift');
}
function fsSyncCompactHeaderStickiness(){
 const prefs=fsPageHeaderPrefs(fsHeaderDisplayPrefs(),identity?.id),preferred=prefs.mode;
 if(!barResuming&&barHost.dataset.headerDisplay!==preferred)barHost.dataset.headerDisplay=preferred;
 if(barHost.dataset.localOnly==='true'||!prefs.sticky||!barHost.isConnected||barHost.hidden||barResuming||!panel.hidden){fsStopStickyPresentation();return;}
 const headers=[...document.querySelectorAll('#headerroot,#header-root,#header,[role="banner"]')].filter(n=>!n.closest('#factionstaxx-root,#factionstaxx-status-host')&&n.getClientRects().length);
 const offset=fsCompactHeaderOffset(headers,window.innerHeight,barHost.getBoundingClientRect().height,n=>getComputedStyle(n));
 if(offset===null){fsStopStickyPresentation();return;}
 const offsetValue=offset+'px';
 if(barHost.style.getPropertyValue('--fs-native-header-offset')!==offsetValue)barHost.style.setProperty('--fs-native-header-offset',offsetValue);
 if(barHost.dataset.compactSticky!=='true')barHost.dataset.compactSticky='true';
 const anchor=fsHeaderScrollAnchor;
 // IntersectionObserver reports only boundary changes, never every scroll frame.
 if(!anchor?.isConnected){fsStopStickyPresentation();return;}
 if(typeof window.IntersectionObserver==='function'&&(fsStickyObservedAnchor!==anchor||fsStickyObservedOffset!==offset)){
  if(fsStickyObserver)fsStickyObserver.disconnect();
  fsStickyObservedAnchor=anchor;fsStickyObservedOffset=offset;
  fsStickyObserver=new window.IntersectionObserver(fsQueueStickyMeasurement,{rootMargin:(1-offset)+'px 0px 0px 0px'});
  fsStickyObserver.observe(anchor);
 }
 const stuck=!!anchor?.isConnected&&anchor.getBoundingClientRect().top<offset-1;
 const collapse=fsStickyHeaderDisplay(preferred,stuck,barHost.dataset.layoutPhase)!==preferred;
 const heading=barHost.querySelector('.sx-bar'),command=barHost.querySelector('.fs-command-strip');
 // offsetTop/Height deliberately ignore visual transforms; all rows keep their space.
 const shift=collapse&&heading&&command?Math.max(0,command.offsetTop-heading.offsetTop-heading.offsetHeight):0;
 const shiftValue=-shift+'px';
 if(barHost.style.getPropertyValue('--fs-sticky-command-shift')!==shiftValue)barHost.style.setProperty('--fs-sticky-command-shift',shiftValue);
 const visual=String(collapse&&!!heading&&!!command);
 if(barHost.dataset.stuck!==visual)barHost.dataset.stuck=visual;
}
function syncLauncher(){const visible=!barHost.hidden&&barHost.isConnected&&barEnabled()&&(barResuming||statusBarAllowed()||barHost.dataset.localOnly==='true');toggle.hidden=visible;toggle.style.display=visible?'none':'block';barOpen.setAttribute('aria-expanded',String(!panel.hidden));}
function hideBar(){if(typeof fsAttackCommandFallback!=='undefined')fsAttackCommandFallback.hidden=true;barResuming=false;fsStatusResumeLock(false);fsStopStickyPresentation();barHost.style.removeProperty('min-height');fsNavMark.hidden=true;fsWarCompetitionPosition.hidden=true;barCompCell.hidden=true;barTrainCell.hidden=true;barData.classList.remove('fs-has-comp','fs-has-trains');barCompetition=null;barCompetitionAt=0;barHost.hidden=true;fsSyncNativeGymToolbar();barText.textContent='';barPlan.textContent='';barHint.textContent='';for(const v of Object.values(barValues))v.textContent='\u2014';toggle.textContent='FS';toggle.style.borderColor='';syncLauncher()}
let barOrderText='',barObjectives=null,barFetchAt=0,barObjectiveAt=0,barObjectiveObservedAt=0,barPolling=false,barResuming=false,barCompetition=null,barCompetitionAt=0,competitionLeaderboardJump=null;
function openCompetitionLeaderboardFromBar(){
 if(!allowedFeature('competitions'))return;
 const competitionId=barCompetition?.position?.competitionId||null;
 competitionLeaderboardJump=competitionId||'';
 open(true);
 if(fsUiAllowed('competitions'))void fsUiGo({key:'competitions',tab:'overview',id:competitionId});
}
function statusBarAllowed(){return !!(identity?.member&&verified?.id===identity.id&&session?.expires>Date.now()&&verified.permissions?.includes('status_bar'))}
function updateBar(text){
 barResuming=false;fsStatusResumeLock(false);
 if(typeof text==='string')barOrderText=text;
 const phase=verified?.war?.phase||'unknown';
 barHost.hidden=!(barEnabled()&&statusBarAllowed());
 bar.style.borderBottomColor=phaseColor(phase);toggle.style.borderColor=phaseColor(phase);
 // Render the verified layout before inserting the bar into Torn's page.
 paintStatusBar();if(!barHost.hidden)mountStatusBar();syncLauncher();
 if(!barHost.hidden)void pollStatusBar();
}
