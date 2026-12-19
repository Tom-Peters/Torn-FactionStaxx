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
 else if(barHost.isConnected){barHost.remove();fsHeaderScrollAnchor?.remove();}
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
 return {mode:['full','compact','minimal'].includes(raw?.mode)?raw.mode:'compact',chainWarning:Number.isSafeInteger(raw?.chainWarning)&&raw.chainWarning>=1&&raw.chainWarning<=300?raw.chainWarning:90};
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
// Retain the normal-flow height while pinned so a density change never moves Torn content.
let fsStickyNaturalHeight=0,fsStickyNaturalKey='';
function fsSyncCompactHeaderStickiness(){
 const preferred=fsHeaderDisplayPrefs().mode;
 const clear=()=>{
  delete barHost.dataset.compactSticky;delete barHost.dataset.stuck;
  barHost.style.removeProperty('--fs-sticky-reserve');fsStickyNaturalHeight=0;fsStickyNaturalKey='';
  if(!barResuming)barHost.dataset.headerDisplay=preferred;
 };
 if(!barHost.isConnected||barHost.hidden||barResuming||!panel.hidden){clear();return;}
 const headers=[...document.querySelectorAll('#headerroot,#header-root,#header,[role="banner"]')].filter(n=>!n.closest('#factionstaxx-root,#factionstaxx-status-host')&&n.getClientRects().length);
 const rect=barHost.getBoundingClientRect();
 const offset=fsCompactHeaderOffset(headers,window.innerHeight,Math.min(rect.height,80),n=>getComputedStyle(n));
 if(offset===null){clear();return;}
 const wasStuck=barHost.dataset.stuck==='true';
 // Small hysteresis prevents repeated toggles around the native header edge.
 const stuck=!!fsHeaderScrollAnchor?.isConnected&&fsHeaderScrollAnchor.getBoundingClientRect().top<offset-(wasStuck?1:8);
 const display=fsStickyHeaderDisplay(preferred,stuck,barHost.dataset.layoutPhase);
 const key=preferred+'|'+barHost.dataset.layoutPhase+'|'+Math.round(rect.width);
 if(display===preferred||fsStickyNaturalKey!==key||barHost.dataset.headerDisplay===preferred){
  barHost.dataset.headerDisplay=preferred;
  fsStickyNaturalHeight=barHost.getBoundingClientRect().height;fsStickyNaturalKey=key;
 }
 barHost.dataset.headerDisplay=display;
 const height=barHost.getBoundingClientRect().height;
 const safe=fsCompactHeaderOffset(headers,window.innerHeight,height,n=>getComputedStyle(n));
 if(safe===null){clear();return;}
 const reserve=display===preferred?0:Math.max(0,fsStickyNaturalHeight-height);
 barHost.style.setProperty('--fs-sticky-reserve',reserve+'px');
 barHost.style.setProperty('--fs-native-header-offset',safe+'px');barHost.dataset.compactSticky='true';barHost.dataset.stuck=String(stuck);
}
function syncLauncher(){const visible=!barHost.hidden&&barHost.isConnected&&barEnabled()&&(barResuming||statusBarAllowed());toggle.hidden=visible;toggle.style.display=visible?'none':'block';barOpen.setAttribute('aria-expanded',String(!panel.hidden));}
function hideBar(){if(typeof fsAttackCommandFallback!=='undefined')fsAttackCommandFallback.hidden=true;barResuming=false;fsStatusResumeLock(false);delete barHost.dataset.compactSticky;delete barHost.dataset.stuck;barHost.style.removeProperty('--fs-sticky-reserve');fsStickyNaturalHeight=0;fsStickyNaturalKey='';barHost.style.removeProperty('min-height');fsNavMark.hidden=true;fsWarCompetitionPosition.hidden=true;barCompCell.hidden=true;barTrainCell.hidden=true;barData.classList.remove('fs-has-comp','fs-has-trains');barCompetition=null;barCompetitionAt=0;barHost.hidden=true;fsSyncNativeGymToolbar();barText.textContent='';barPlan.textContent='';barHint.textContent='';for(const v of Object.values(barValues))v.textContent='\u2014';toggle.textContent='FS';toggle.style.borderColor='';syncLauncher()}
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
