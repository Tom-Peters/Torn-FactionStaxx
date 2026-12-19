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
 if(verified.permissions.includes('personal')&&!warWorkspaceActive()){
  const training=make('section',null,featureBody,'sx-card');training.dataset.fsHomeTraining='1';
  make('h3','My training',training);const reading=make('p','Checking gym plan\u2026',training,'sx-caption');reading.dataset.fsHomeTrainingReading='1';
  const owner=identity.id,goal=fsGymReadGoal(owner),controls=make('div',null,training,'sx-grid');
  const label=make('label','Goal stat',controls),select=make('select',null,label);select.setAttribute('aria-label','Goal stat');
  for(const k of ['strength','defense','speed','dexterity']){const o=make('option',k[0].toUpperCase()+k.slice(1),select);o.value=k;}select.value=goal?.stat||'strength';
  const targetLabel=make('label','Target stat total',controls),target=make('input',null,targetLabel);target.type='number';target.min='1';target.step='1';target.value=goal?.target??'';target.setAttribute('aria-label','Target stat total');
  const status=make('p','Goal saved on this device.',training,'sx-caption');
  const active=()=>fsUiValid()&&fsUiRoute?.key==='@home'&&identity?.id===owner&&verified.permissions.includes('personal')&&!warWorkspaceActive();
  button('Save goal',training,()=>{if(!active())return;const n=Number(target.value);if(!Number.isSafeInteger(n)||n<=0){status.textContent='Enter a positive whole stat target.';return;}try{localStorage.setItem(fsGymGoalPrefix+owner,JSON.stringify({stat:select.value,target:n}));status.textContent='Goal saved on this device.';fsPaintHomeTraining();fsNotifySharedGymSummary();}catch{status.textContent='Unable to save goal.';}},'fs-ui-home-utility');
  button('Clear goal',training,()=>{if(!active())return;try{localStorage.removeItem(fsGymGoalPrefix+owner);target.value='';status.textContent='Goal cleared.';fsPaintHomeTraining();fsNotifySharedGymSummary();}catch{}},'fs-ui-home-utility');
  link('Open Gym','gym.php',training);fsPaintHomeTraining();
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

function fsPaintHomeTraining(){
 const node=featureBody.querySelector('[data-fs-home-training-reading]');if(!node)return;
 const d=fsReadSharedGymSummary();if(!d){node.textContent='Training plan unavailable in current faction phase.';return;}
 const pick=d.recommendation?.stat&&d.stats.find(r=>r.stat===d.recommendation.stat),goal=d.goal;
 const parts=[d.gymName||'Checking active gym',d.trainEnergy===null?'Energy plan awaiting gym data':d.trainEnergy+' E trainable'];
 if(pick&&Number.isFinite(pick.predictedGain))parts.push('Train '+pick.stat+' \u00b7 ~+'+fmt(pick.predictedGain)+(d.perksVerified?' estimated gain':' base gain'));
 if(goal)parts.push(goal.stat+' goal: '+(Number.isFinite(goal.current)?fmt(goal.current)+' / '+fmt(goal.target):'awaiting stats'));
 const value=parts.join(' \u00b7 ');if(node.textContent!==value)node.textContent=value;
}
