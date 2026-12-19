function fsUiDrawHome(){
 featureBody.replaceChildren();
 const h=make('div',null,featureBody,'fs-ui-home-summary');
 make('span','Faction status',h,'fs-ui-home-eyebrow');
 const phase=make('strong',fsUiPhaseLabel(),h,'fs-ui-phase-label');phase.style.color=fsChristmasDisplayMode()==='event'||fsOtherActiveEvent()?'#a7f3d0':phaseColor(warMode(verified.war)==='stacking'?'stacking':verified.war?.phase);
 const timing=make('p',fsUiPhaseTiming(),h,'sx-caption');timing.dataset.fsUiPhaseTiming='1';
 if(fsChristmasDisplayMode()==='event'){
  const p=fsChristmasStatusProgress();fsTouchButton('Christmas Town | '+p.done+'/8 rewards | '+p.next,h,()=>fsOpenChristmasStatus());
 }
 const action=button(null,featureBody,()=>{if(fsUiValid()&&fsUiRoute?.key==='@home')fsUiActions();},'fs-ui-home-action');
 const actionText=make('span',null,action);make('strong','Action Centre',actionText);make('small','Outstanding tasks, verification and reminders',actionText);make('span','Open',action,'fs-ui-home-action-open');
 action.setAttribute('aria-label','Open Action Centre');

 // Show only already captured, permission-verified priorities; calendar reads use their own bounded lifecycle.
 const briefing=fsUiBriefingRows();
 if(briefing.length){
  make('h3','Faction briefing',featureBody,'fs-ui-home-section');
  const known=briefing.filter(r=>Number.isFinite(r.value?.n)),urgent=known.filter(r=>r.value.n>0);
  for(const r of urgent.slice(0,3)){
   const b=button(null,featureBody,()=>{if(fsUiValid()&&fsUiRoute?.key==='@home'&&fsUiAllowed(r.key)&&fsUiActionValue(r.source,r.id)?.n>0)void fsUiGo({key:r.key,tab:r.tab,prepare:r.prepare});},'fs-ui-action-row');
   const left=make('span',null,b);make('strong',r.label,left);make('small',r.value.note,left,'sx-caption');make('strong',fmt(r.value.n),b,'sx-warn');
  }
  const detail=urgent.length>3?(urgent.length-3)+' more priority categories in Action Centre.':urgent.length?'Open Action Centre for the complete review.':known.length===briefing.length?'No outstanding actions in the captured checks.':'Open Action Centre to check outstanding actions.';
  make('p',detail+(known.length<briefing.length?' Some checks are not verified.':''),featureBody,'sx-caption');
 }
 const shortcuts=make('div',null,featureBody);shortcuts.dataset.fsHubHomeTools='1';fsHubPaintHomeTools(shortcuts);
 // Use the existing explicit consent toggle; default-on is deferred until consent migration is verified.
 if(fsCombatAllowed()){
  const ff=button('FFScouter: '+(fsCombatPref('ff')?'Enabled':'Disabled'),featureBody,()=>{
   if(!fsUiValid()||fsUiRoute?.key!=='@home'||!fsCombatAllowed())return;
   fsSetCombatToggle('ff');ff.textContent='FFScouter: '+(fsCombatPref('ff')?'Enabled':'Disabled');
   ff.setAttribute('aria-pressed',String(fsCombatPref('ff')));
  },'fs-ui-home-utility');
  ff.setAttribute('aria-pressed',String(fsCombatPref('ff')));
 }
 if(verified.permissions.includes('war'))button('My medical profile',featureBody,()=>{if(fsUiValid()&&fsUiAllowed('@settings'))void fsUiGo({key:'@settings',tab:'medical'});},'fs-ui-home-utility');
 renderPersonalTornCalendar(featureBody,()=>fsUiValid()&&fsUiRoute?.key==='@home');
 make('h3','Open in Torn',featureBody,'fs-ui-home-section');
 const quick=make('div',null,featureBody,'fs-ui-native-links');link('Gym','gym.php',quick);link('Faction','factions.php?step=your&type=1',quick);
}


function fsHubPaintHomeTools(host){
 if(!host?.isConnected||!fsUiValid()||fsUiRoute?.key!=='@home')return;
 host.replaceChildren();
 const routes=fsHubHomeRoutes(fsHubReadPins(fsHubPinContext()),fsUiQuickRoutes(),fsUiAllowed('@war'),fsChristmasDisplayMode()==='event');
 const labels={development:'My training'};
 const draw=(name,keys)=>{
  if(!keys.length)return;
  make('h3',name,host,'fs-ui-home-section');
  const grid=make('div',null,host,'fs-ui-category-grid fs-ui-quick-list');grid.setAttribute('role','group');grid.setAttribute('aria-label',name);
  for(const key of keys){const b=button(labels[key]||fsUiLabels[key],grid,()=>{if(fsUiValid()&&fsUiRoute?.key==='@home'&&fsUiAllowed(key))void fsUiGo({key});},'fs-ui-direct-tool');b.dataset.feature=key;if(key==='@war')fsControlIcon(b,'war');else addNavigationIcon(b,key,labels[key]||fsUiLabels[key]);}
 };
 // Existing priority shortcuts stay above personal choices, without duplication.
 draw('Quick tools',routes.quick);draw('Pinned tools',routes.pinned);
 if(fsHubPinContext())button('Customise shortcuts',host,()=>{if(fsUiValid()&&fsUiRoute?.key==='@home')fsUiOpenAllTools();},'fs-ui-home-utility');
}
