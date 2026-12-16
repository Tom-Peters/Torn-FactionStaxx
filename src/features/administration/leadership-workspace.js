function renderLeadership(parent,data,auth,fresh){
 if(data?.access!=='leadership'&&data?.access!=='owner'){fsUiStatus(parent,'error','Management access unavailable','Verified management access is required.');return}
 parent.classList.add('fs-visual-admin','fs-management-workspace');
 const phases=['training','peace','preparation','war','recovery'],roles=['member','skull','officer','inner_circle','leadership'];
 const roleName=r=>({member:'Member',skull:'Black Skull',officer:'Officer',inner_circle:'Inner Circle',leadership:'Leadership'})[r]||r;
 const members=Array.isArray(data.members)?data.members:[];
 const section=make('details',null,parent,'sx-card fs-ui-workspace-summary');section.hidden=true;make('summary','Faction status',section);const phaseGrid=make('div',null,section,'sx-grid');
 featureCard(phaseGrid,'Current phase',phaseName(data.effectivePhase));featureCard(phaseGrid,'Next phase',phaseCountdown(data.nextPhase)||'No change scheduled');featureCard(phaseGrid,'Members',fmt(members.length));featureCard(phaseGrid,'Role objectives',data.roleObjectivesEnabled?'Enabled':'Disabled');
 const message=make('p','Changes are server-verified. Scheduled settings apply at Torn midnight.',parent,'sx-caption');message.setAttribute('role','status');message.setAttribute('aria-live','polite');
 let saving=false;
 const save=async body=>{
  if(saving||!fresh())return;saving=true;message.textContent='Saving\u2026';
  try{const result=await v3('admin','PUT',auth,body);if(!fresh())return;if(result?.saved!==true)throw Error('Save not confirmed');void selectFeature('manage_faction')}
  catch(e){if(fresh()){message.textContent=e.message||'Unable to save';message.className='sx-warn'}}finally{saving=false}
 };
 const nav=fsSubnav(parent,'Leadership sections','sx-tabs fs-admin-nav'),body=make('div',null,parent,'fs-workspace-surface fs-admin-body');
 const select=(host,label,options,value)=>{const l=make('label',label,host,'sx-field'),el=make('select',null,l);for(const [v,t] of options){const o=make('option',t,el);o.value=v}el.value=value;return el};
 const field=(host,label,type,value)=>{const l=make('label',label,host,'sx-field'),el=make('input',null,l);el.type=type;el.value=String(value??'');return el};
 const phaseOpts=[['unknown','Automatic'],...phases.map(p=>[p,phaseName(p)])];
 function drawSchedule(){
  const scheduled=make('section',null,body,'fs-admin-block');make('h3','Scheduled phases',scheduled);
  const inputs=make('div',null,scheduled,'fs-admin-fields');
  const day=field(inputs,'TCT date','date',new Date().toISOString().slice(0,10));day.min=day.value;day.max=new Date(Date.now()+90*86400000).toISOString().slice(0,10);
  const phase=select(inputs,'Phase',phaseOpts,'training');
  button('Save scheduled day',scheduled,()=>{const at=Date.parse(day.value+'T00:00:00Z');if(Number.isFinite(at))void save({type:'phase',phase:phase.value,day:at})},'sx-primary');
  const scheduledRows=make('div',null,scheduled,'fs-admin-schedule');if(!(data.schedule||[]).length)make('p','No dated overrides scheduled.',scheduledRows,'sx-caption');
  for(const row of data.schedule||[]){const r=make('div',null,scheduledRows,'fs-admin-phase-row');make('span',tctDate(row.day),r);const value=make('strong',row.phase==='unknown'?'Automatic':phaseName(row.phase),r);value.style.color=phaseColor(row.phase);}
  const weekly=make('section',null,body,'fs-admin-block');make('h3','Recurring weekly plan',weekly);make('p','Dated overrides and verified ranked wars take precedence. Weekly changes apply tomorrow.',weekly,'sx-caption');const weekFields=make('div',null,weekly,'fs-admin-fields fs-admin-week');
  const names=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const fields=names.map((n,i)=>select(weekFields,n,[['','Automatic'],...phases.filter(p=>p!=='war').map(p=>[p,phaseName(p)])],data.weekly?.[i]||''));
  button('Save weekly schedule',weekly,()=>void save({type:'weekly_phases',plan:fields.map(f=>f.value||null)}),'sx-primary');
 }
 function drawTargets(){
  make('h3','Objectives',body);fsReadableNotes(body,'Target rules',['Individual overrides take precedence.','Role targets apply only when enabled.','Changes start tomorrow.']);
  button(data.roleObjectivesEnabled?'Disable role objectives':'Enable role objectives',body,()=>void save({type:'role_settings',enabled:!data.roleObjectivesEnabled}),'sx-primary');
  const choose=select(body,'Target scope',[['default','Faction default'],...phases.map(p=>['phase:'+p,'Phase: '+phaseName(p)]),...roles.flatMap(r=>phases.map(p=>['role:'+r+':'+p,roleName(r)+' \u00b7 '+phaseName(p)])),...members.map(m=>['member:'+m.id,m.name])],'default');
  const editor=make('div',null,body,'fs-admin-block');
  function edit(){
   editor.replaceChildren();make('h4','Target values',editor);const targetFields=make('div',null,editor,'fs-admin-fields');const [scope,a,b]=choose.value.split(':');
   const targets=scope==='role'?(data.roleTargets?.[a]?.[b]||data.phaseTargets?.[b]):scope==='phase'?data.phaseTargets?.[a]:scope==='member'?members.find(m=>m.id===Number(a))?.targets:data.defaultTargets;
   const fields=[['gym','Gym energy',100000],['xanax','Xanax',10],['energyRefill','Energy refill',1],['nerveRefill','Nerve refill',1],['hits','Attack wins',1000]].map(([key,label,max])=>{const input=field(targetFields,label,'number',targets?.[key]??0);input.min='0';input.max=String(max);input.step='1';return {key,max,input}});
   button('Save targets',editor,()=>{if(fields.some(f=>f.input.value===''||!Number.isSafeInteger(Number(f.input.value))||Number(f.input.value)<0||Number(f.input.value)>f.max)){message.textContent='Enter valid whole-number targets.';return}const targets=Object.fromEntries(fields.map(f=>[f.key,Number(f.input.value)]));void save(scope==='role'?{type:'role_targets',role:a,phase:b,targets}:scope==='phase'?{type:'phase_targets',phase:a,targets}:{type:'targets',id:scope==='member'?Number(a):0,targets})},'sx-primary');
  }choose.onchange=edit;edit();
 }
 function drawMembers(){
  make('h3',showAbsenceApprovals?'Member roles and absences':'Member roles',body);
  make('p','Leadership can change ordinary roles only; protected roles and permission overrides stay owner-controlled.',body,'sx-caption');
  const who=select(body,'Member',[['','Select member'],...members.map(m=>[String(m.id),m.name])],'');
  const editor=make('div',null,body);
  who.onchange=()=>{editor.replaceChildren();const m=members.find(x=>x.id===Number(who.value));if(!m)return;
   const protectedMember=m.id===identity?.id||m.groups.some(g=>!['member','skull','officer'].includes(g));
   make('p',m.groups.map(roleName).join(' \u00b7 '),editor,'sx-caption');
   if(!protectedMember){const boxes=['member','skull','officer'].map(r=>{const l=make('label',null,editor,'sx-field'),input=make('input',null,l);input.type='checkbox';input.checked=r==='member'||m.groups.includes(r);input.disabled=r==='member';make('span',' '+roleName(r),l);return [r,input]});button('Save ordinary roles',editor,()=>void save({type:'member',id:m.id,groups:boxes.filter(([,i])=>i.checked).map(([r])=>r),overrides:m.overrides||{}}),'sx-primary')}
   else make('p','Role protected by owner.',editor,'sx-caption');
   if(showAbsenceApprovals)for(const approved of [true,false])button(approved?'Approve absence today':'Remove absence',editor,()=>void save({type:'absence',id:m.id,approved}));
  };
 }
 async function drawDevelopment(){
  const section=make('div',null,body);make('p','Building evidence-based development reports\u2026',section,'sx-caption');
  try{const result=await v3('admin?view=development','GET',auth);if(!fresh()||!section.isConnected)return;section.replaceChildren();renderMemberDevelopment(section,result,true)}
  catch(e){if(fresh()&&section.isConnected){section.replaceChildren();make('p',e.message||'Development reports unavailable',section,'sx-warn')}}
 }
 async function drawGoals(){
  const host=make('div',null,body);make('h3','Individual battle-stat goals',host);fsReadableNotes(host,'Goal rules',['One absolute stat-total target per member for each 30, 60 or 90-day horizon.','Saving replaces that slot and restarts its deadline.']);
  const who=select(host,'Member',[['','Select member'],...members.map(m=>[String(m.id),m.name])],'');
  const slot=select(host,'Horizon',[30,60,90].map(d=>[String(d),d+' days']),'30');
  const target=field(host,'Target total battle stats','number','');target.min='1';target.step='1';
  const current=make('div',null,host);
  let report=null;
  const draw=()=>{current.replaceChildren();const m=report?.members?.find(x=>x.id===Number(who.value)),g=m?.goals?.find(x=>x.days===Number(slot.value));target.value=g?String(g.target):'';if(g)renderGoalCard(current,g)};
  who.onchange=draw;slot.onchange=draw;
  button('Use suggested target',host,()=>{const m=report?.members?.find(x=>x.id===Number(who.value)),g=m?.recommendations?.find(x=>x.days===Number(slot.value));if(g)target.value=String(g.target);else message.textContent='Not enough captured gym evidence for a recommendation.'});
  button('Save goal',host,()=>{const id=Number(who.value),n=Number(target.value);if(!validId(id)||!Number.isSafeInteger(n)||n<=0){message.textContent='Select a member and enter a positive whole-number target.';return}if(confirm('Save goal and restart this deadline?'))void save({type:'development_goal',id,days:Number(slot.value),target:n})},'sx-primary');
  button('Remove goal',host,()=>{const id=Number(who.value);if(validId(id)&&confirm('Remove this goal?'))void save({type:'development_goal',id,days:Number(slot.value),target:null})});
  try{report=await v3('admin?view=development','GET',auth);if(fresh()&&host.isConnected)draw()}catch(e){if(fresh()&&host.isConnected)make('p',e.message||'Unable to load goals',current,'sx-warn')}
 }
 async function drawFactionGoals(){
 const host=make('div',null,body);make('h3','Faction growth targets',host);fsReadableNotes(host,'Faction goal rules',['Target: captured gym gains as a percentage of the fresh verified starting subtotal.','The starting cohort is fixed.','Incomplete sharing is reported.']);
 const slot=select(host,'Horizon',[30,60,90].map(d=>[String(d),d+' days']),'90'),percent=field(host,'Growth target (%)','number','20');percent.min='1';percent.max='1000';percent.step='1';
 button('Save faction goal',host,()=>{const n=Number(percent.value);if(!Number.isInteger(n)||n<1||n>1000){message.textContent='Enter a whole percentage from 1 to 1000.';return}if(confirm('Capture a fresh verified cohort and restart this goal?'))void save({type:'faction_growth_goal',days:Number(slot.value),percent:n})},'sx-primary');
 button('Remove faction goal',host,()=>{if(confirm('Remove this faction goal?'))void save({type:'faction_growth_goal',days:Number(slot.value),percent:null})});
 try{const result=await v3('admin?view=development','GET',auth);if(fresh()&&host.isConnected)renderFactionGoals(host,result.factionGoals)}catch(e){if(fresh()&&host.isConnected)make('p',e.message||'Unable to load faction goals',host,'sx-warn')}
 }
 async function drawMonthly(){
 const host=make('div',null,body);try{const result=await v3('admin?view=development','GET',auth);if(fresh()&&host.isConnected)renderMonthly(host,result)}catch(e){if(fresh()&&host.isConnected)make('p',e.message||'Monthly report unavailable',host,'sx-warn')}
 }
 async function drawHome(){
  const host=make('div',null,body);fsUiStatus(host,'loading','Loading leadership overview','Checking verified management data.');
  try{const report=await v3('admin?view=home','GET',auth);if(!fresh()||!host.isConnected)return;host.replaceChildren();renderLeadershipHome(host,report,name=>{const tab=tabs.find(t=>t[0]===name);if(tab)show(...tab)})}catch(e){if(fresh()&&host.isConnected){host.replaceChildren();fsUiStatus(host,'error','Leadership overview unavailable','Could not load the overview.',()=>{if(fresh()&&host.isConnected)show('Home',drawHome)})}}
 }
 async function drawRoutines(){
 const host=make('div',null,body);make('h3','Daily phase routines',host);make('p','Set faction-wide or member-specific instructions for each phase.',host,'sx-caption');
 const who=select(host,'Member',[['0','Entire faction'],...members.map(m=>[String(m.id),m.name])],'0'),phase=select(host,'Phase',phases.map(p=>[p,phaseName(p)]),'training');
 const input=make('textarea',null,host);input.rows=5;input.maxLength=1500;input.style.cssText='width:100%;background:#14243a;color:inherit';
 let rows=[];const draw=()=>{input.value=rows.find(r=>r.player===Number(who.value)&&r.phase===phase.value)?.instructions||''};who.onchange=draw;phase.onchange=draw;
 button('Save routine',host,()=>void save({type:'routine',id:Number(who.value),phase:phase.value,instructions:input.value}),'sx-primary');
 try{const result=await v3('admin?view=routines','GET',auth);if(fresh()&&host.isConnected){rows=result.routines||[];draw()}}catch(e){if(fresh()&&host.isConnected)make('p','Routines require the updated Worker.',host,'sx-warn')}
 }
 async function drawDiscord(){
  const host=make('section',null,body,'fs-admin-block fs-discord-control-centre');
  make('h3','Discord Control Centre',host);
  const status=make('p','Loading Discord settings\u2026',host,'sx-caption');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
  const panel=make('div',null,host);
  let data=null,busy=false;
  const current=()=>fresh()&&host.isConnected;
  const date=at=>at?new Date(at).toISOString().slice(0,16).replace('T',' ')+' TCT':'Not confirmed';
  async function load(){
   try{data=await v3('admin?view=discord','GET',auth);if(!current())return;draw();}
   catch(e){if(current()){status.textContent=e.message||'Discord settings unavailable. The backend may still be updating.';status.className='sx-warn';button('Retry',panel,()=>void load());}}
  }
  function draw(){
   panel.replaceChildren();status.textContent=data.configured?'Bot destination configured':'Bot configuration incomplete';status.className=data.configured?'sx-caption':'sx-warn';
   const h=data.health,healthGrid=make('div',null,panel,'sx-grid fs-discord-health-grid');healthGrid.setAttribute('role','group');healthGrid.setAttribute('aria-label','Discord service health');
   const healthy=h&&Date.now()-h.checkedAt<=180000&&h.status==='checked'&&['active','inactive'].includes(h.chain)&&!h.failures;
   featureCard(healthGrid,'Alert service',healthy?'Healthy':h?'Needs attention':'Not checked');
   featureCard(healthGrid,'Last check',date(h?.checkedAt));
   featureCard(healthGrid,'Last accepted alert',date(h?.deliveredAt));
   featureCard(healthGrid,'Chain source',h?.chain||'Unknown');
   if(h?.status&&h.status!=='checked')make('p','Service: '+h.status,panel,'sx-warn');
   button('Refresh health',panel,()=>void load());
   if(data.testingMode)make('p','Single-channel testing active. New alerts and sample messages stay in the existing Discord channel.',panel,'sx-caption');
   const sample=select(panel,'Test notification type',[['general','Connectivity'],['chain','Chain alerts'],['war','War preparation'],['skulls','Black Skull threat'],['oc','Organised crime'],['personal','Personal reminder (example only)'],['recognition','Member recognition'],['briefing','Daily briefing']],'general');
   button('Send test notification',panel,async()=>{if(busy||!current())return;busy=true;try{const r=await v3('admin?view=discord','PUT',auth,{type:'test',sample:sample.value});if(current())status.textContent=r.content||'Test outcome unavailable.';}catch(e){if(current())status.textContent=e.message||'Test failed';}finally{busy=false;}},'sx-primary');
   const timings=data.timings||{},deployment=data.priorityDeployment;
   const runtimeMissing=[];
   for(const k of ['activityEnabled','overdoseEnabled','retaliationEnabled'])if(typeof timings[k]!=='boolean')runtimeMissing.push('timings.'+k);
   if(![60,120].includes(timings.activityInterval))runtimeMissing.push('timings.activityInterval');
   for(const k of ['overdose','retaliation','routeApproved'])if(typeof deployment?.[k]!=='boolean')runtimeMissing.push('priorityDeployment.'+k);
   const runtimeSupported=runtimeMissing.length===0;
   const priorityPanel=make('section',null,panel,'fs-admin-block');
   make('h3','Automatic activity and priority alerts',priorityPanel);
   make('p','Uses the existing FactionStaxx Discord channel. Urgent alerts are separate from the activity dashboard.',priorityPanel,'sx-caption');
   const runtimeControls={};
   for(const [k,label] of [['activityEnabled','Activity dashboard'],['overdoseEnabled','Member overdose alerts'],['retaliationEnabled','Retaliation opportunities']]){
    const l=make('label',null,priorityPanel,'sx-field'),i=make('input',null,l);i.type='checkbox';i.checked=timings[k]===true;i.indeterminate=typeof timings[k]!=='boolean';i.disabled=!runtimeSupported;make('span',' '+label,l);runtimeControls[k]=i;
   }
   const activityOptions=[['120','Every 2 hours (default)'],['60','Every hour']];
   if(![60,120].includes(timings.activityInterval))activityOptions.unshift(['','Not confirmed']);
   const activityInterval=select(priorityPanel,'Activity dashboard interval',activityOptions,[60,120].includes(timings.activityInterval)?String(timings.activityInterval):'');
   activityInterval.disabled=!runtimeSupported;
   const ready=key=>!runtimeSupported?'Not confirmed - settings unavailable':!timings[key+'Enabled']?'Off':!deployment[key]?'Saved - deployment switch off':!deployment.routeApproved?'Saved - channel approval required':'Saved - live delivery not verified';
   featureCard(priorityPanel,'Overdose alert status',ready('overdose'));
   featureCard(priorityPanel,'Retaliation alert status',ready('retaliation'));
   if(!runtimeSupported){
    make('p','Automatic settings are read-only until CoreStaxx returns the required fields. Missing or invalid: '+runtimeMissing.join(', ')+'.',priorityPanel,'sx-warn');
    button('Retry automatic settings',priorityPanel,()=>void load());
   }else{
    make('p','Current collection interval: '+(Number.isFinite(deployment.collectionMinutes)?deployment.collectionMinutes+' minutes':'Not confirmed')+'. Some retaliation windows may be missed. Saved settings do not confirm delivery.',priorityPanel,'sx-caption');
   }
   make('h3','Chain notifications',panel);
   const p=data.policy||{},toggles={};
   for(const [k,label] of [['start','Chain established (10 hits)'],['warning','Early warning'],['urgent','Urgent warning']]){
    const l=make('label',null,panel,'sx-field'),i=make('input',null,l);i.type='checkbox';i.checked=p[k]===true;make('span',' '+label,l);toggles[k]=i;
   }
   const fields=make('div',null,panel,'fs-admin-fields');
   const early=field(fields,'Early warning (seconds)','number',p.warningSeconds),urgent=field(fields,'Urgent warning (seconds)','number',p.urgentSeconds);
   early.min='90';early.max='240';urgent.min='30';urgent.max='120';early.step=urgent.step='1';
   make('p','Checks run every minute, accelerating near active-chain warnings. Warning thresholds must be at least 60 seconds apart.',panel,'sx-caption');
   make('h3','Notification schedules (TCT)',panel);
   const scheduleToggles={};
   for(const [k,label] of [['briefingEnabled','Daily faction briefing'],['ocRecruitment','OC recruitment (eligible members only)'],['ocAttention','OC attention and ready timers'],['ocCompleted','OC completion results']]){
    const l=make('label',null,panel,'sx-field'),i=make('input',null,l);i.type='checkbox';i.checked=timings[k]!==false;make('span',' '+label,l);scheduleToggles[k]=i;
   }
   const timingFields=make('div',null,panel,'fs-admin-fields');
   const briefingHour=select(timingFields,'Briefing hour (TCT)',Array.from({length:24},(_,i)=>[String(i),String(i).padStart(2,'0')]),String(timings.briefingHour??8));
   const briefingMinute=select(timingFields,'Briefing minute',Array.from({length:12},(_,i)=>[String(i*5),String(i*5).padStart(2,'0')]),String(timings.briefingMinute??0));
   const ocInterval=select(timingFields,'OC notification check interval',[5,10,15,30,60].map(i=>[String(i),i+' minutes']),String(timings.ocInterval??5));
   make('h3','OC recruitment policy',panel);
   make('p','Minimum role checkpoint pass rate: 60%. Only available members not already assigned to an OC are eligible. Unknown CPR or item eligibility is excluded.',panel,'sx-caption');
   featureCard(panel,'Faction CPR source',data.cprSource==='native-member-reported'?'Native member sharing (no extra key)':'CPR source not updated');
   if(!data.timings)make('p','Schedule controls require the updated CoreStaxx backend.',panel,'sx-warn');
   make('h3','Chain alert destination',panel);
   const destinationFields=make('div',null,panel,'fs-admin-fields fs-discord-destination-fields');
   const channel=field(destinationFields,'Discord channel ID (blank = existing channel)','text',p.channel),role=field(destinationFields,'Discord role ID (blank = existing role)','text',p.role);
   channel.inputMode=role.inputMode='numeric';channel.maxLength=role.maxLength=22;
   if(data.testingMode){channel.value='';channel.disabled=true;}
   make('p','Current destination: '+(data.destination?.channel||'Not configured')+' \u00b7 Role: '+(data.destination?.role||'No role ping'),panel,'sx-caption');
   make('p','Custom IDs are verified against the configured Discord server. Save before testing the new destination.',panel,'sx-caption');
   const discovery=make('section',null,panel,'fs-admin-block');
   make('h3','Server channels',discovery);
   make('p','Find existing channels and roles. Nothing is created or rerouted automatically.',discovery,'sx-caption');
   const inventory=make('div',null,discovery);
   async function discover(){
    inventory.replaceChildren();make('p','Checking Discord server...',inventory,'sx-caption');
    try{
     const result=await v3('admin?view=discord-channels','GET',auth);
     if(!current()||!inventory.isConnected)return;
     inventory.replaceChildren();
     if(!result.available){make('p',result.reason||'Discord inventory unavailable',inventory,'sx-warn');return;}
     const options=[['','Use existing default'],...result.channels.filter(x=>x.view&&x.send).map(x=>[x.id,'#'+x.name])];
     if(channel.value&&!options.some(x=>x[0]===channel.value))options.push([channel.value,'Current selection (not verified)']);
     const chooseChannel=select(inventory,'Chain channel',options,channel.value);
     chooseChannel.disabled=data.testingMode===true;
     chooseChannel.onchange=()=>{channel.value=chooseChannel.value;};
     const roleOptions=[['','Use existing default'],...result.roles.map(x=>[x.id,x.name+(x.mentionable?'':' (restricted ping)')])];
     if(role.value&&!roleOptions.some(x=>x[0]===role.value))roleOptions.push([role.value,'Current role (not verified)']);
     const chooseRole=select(inventory,'Chain notification role',roleOptions,role.value);
     chooseRole.onchange=()=>{role.value=chooseRole.value;};
     const chosen=()=>result.channels.find(x=>x.id===(channel.value||data.destination?.channel));
     const note=make('p','',inventory,'sx-caption');
     const showAccess=()=>{const c=chosen(),r=result.roles.find(x=>x.id===(role.value||data.destination?.role));note.textContent=c?'Bot: '+(c.view&&c.send?'can view and send':'missing view or send permission')+(r&&!r.mentionable&&!c.mention?' | Role ping permission not verified':''):'Default destination not found in inventory.';};
     chooseChannel.addEventListener('change',showAccess);chooseRole.addEventListener('change',showAccess);showAccess();
     make('h4','Recommended channels',inventory);
     make('p',result.guildPermissions.manage?'Bot has Manage Channels permission.':'Bot cannot create channels without Manage Channels permission.',inventory,'sx-caption');
     for(const item of result.plan){
      const row=make('div',null,inventory,'fs-admin-phase-row');
      make('strong','#'+item.name,row);
      const label=item.private?'Private - review roles':item.status==='existing'?'Exists':item.status==='ambiguous'?'Duplicate names':'Missing';
      make('span',label,row,'sx-caption');
      if(!data.testingMode&&!result.testingMode&&!item.private&&item.status==='missing'&&result.guildPermissions.manage)button('Create',row,async()=>{
       if(busy||!current()||!confirm('Create empty #'+item.name+' in the Discord server with default server permissions? No alerts will be routed.'))return;
       busy=true;try{const r=await v3('admin?view=discord-channels','PUT',auth,{name:item.name,confirm:true});if(!current())return;if(!r.created)throw Error(r.error||'Creation not confirmed');status.textContent='Created #'+r.name;await discover();}catch(e){if(current())status.textContent=e.message||'Channel creation failed';}finally{busy=false;}
      });
     }
     make('p',data.testingMode?'Channel creation is disabled during single-channel testing.':'Private channels require a separate role review. Existing channels and permissions are never changed.',inventory,'sx-caption');
    }catch(e){if(current()&&inventory.isConnected){inventory.replaceChildren();make('p',e.message||'Unable to discover channels',inventory,'sx-warn');}}
   }
   button('Discover channels and roles',discovery,()=>void discover(),'sx-primary');
   button('Save notification settings',panel,async()=>{
    if(busy||!current())return;const w=Number(early.value),u=Number(urgent.value),c=channel.value.trim(),r=role.value.trim();
    if(!Number.isInteger(w)||!Number.isInteger(u)||w<90||w>240||u<30||u>120||w-u<60||[c,r].some(v=>v&&!/^[0-9]{15,22}$/.test(v))){status.textContent='Check warning times and Discord IDs.';return;}
    busy=true;status.textContent='Saving\u2026';
    try{const saved=await v3('admin?view=discord','PUT',auth,{revision:data.revision,policy:{start:toggles.start.checked,warning:toggles.warning.checked,urgent:toggles.urgent.checked,warningSeconds:w,urgentSeconds:u,channel:c,role:r,...(data.timings?{timings:{briefingEnabled:scheduleToggles.briefingEnabled.checked,briefingHour:Number(briefingHour.value),briefingMinute:Number(briefingMinute.value),ocInterval:Number(ocInterval.value),ocRecruitment:scheduleToggles.ocRecruitment.checked,ocAttention:scheduleToggles.ocAttention.checked,ocCompleted:scheduleToggles.ocCompleted.checked,...(runtimeSupported?{activityEnabled:runtimeControls.activityEnabled.checked,activityInterval:Number(activityInterval.value),overdoseEnabled:runtimeControls.overdoseEnabled.checked,retaliationEnabled:runtimeControls.retaliationEnabled.checked}:{})}}:{})}});if(!current())return;if(!saved?.saved)throw Error(saved?.error||'Save not confirmed');await load();if(current())status.textContent='Notification settings saved.';}
    catch(e){if(current())status.textContent=e.message||'Unable to save settings';}finally{busy=false;}
   },'sx-primary');
  }
  await load();
 }
 const tabs=[['Home',drawHome],['Routines',drawRoutines],['Development',drawDevelopment],['Members',drawMembers],['Schedule',drawSchedule],['Objectives',drawTargets],['Goals',drawGoals],['Faction goals',drawFactionGoals],['Monthly',drawMonthly],['Discord',drawDiscord]];
 const prefs=fsViewState('leadership-tab',()=>({tab:'Home'}));let displayed=null;const show=(name,draw)=>{if(!fresh())return;if(displayed!==null&&displayed!==name&&fsUiRoute?.key==='manage_faction')fsUiRecord({key:'manage_faction',tab:name},false);displayed=name;prefs.tab=name;body.replaceChildren();section.hidden=name==='Home';section.open=false;syncPicker(name);draw()};
 const syncPicker=fsUiWorkspacePicker(nav,'More management views',[['Home','Overview'],['Members','Members'],['Discord','Discord']],[['Planning',[['Routines','Routines'],['Schedule','Schedule'],['Objectives','Objectives']]],['Progress',[['Development','Development'],['Goals','Individual goals'],['Faction goals','Faction goals'],['Monthly','Monthly review']]]],name=>{const tab=tabs.find(t=>t[0]===name);if(tab&&displayed!==name)show(...tab)});show(...(tabs.find(t=>t[0]===prefs.tab)||tabs[0]));
}
