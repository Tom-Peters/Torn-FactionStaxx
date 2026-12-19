function renderLeadership(parent,data,auth,fresh){
 if(data?.access!=='leadership'&&data?.access!=='owner'){fsUiStatus(parent,'error','Management access unavailable','Verified management access is required.');return}
 parent.classList.add('fs-visual-admin','fs-management-workspace');
 const phases=['training','peace','preparation','war','recovery'],roles=['member','skull','officer','inner_circle','leadership'];
 const roleName=r=>({member:'Member',skull:'Black Skull',officer:'Officer',inner_circle:'Inner Circle',leadership:'Leadership'})[r]||r;
 const members=Array.isArray(data.members)?data.members:[];
 const section=make('details',null,parent,'sx-card fs-ui-workspace-summary');section.hidden=true;make('summary','Faction status',section);fsDecorateDisclosure(section,'dashboard');const phaseGrid=make('div',null,section,'sx-grid');
 featureCard(phaseGrid,'Current phase',phaseName(data.effectivePhase));featureCard(phaseGrid,'Next phase',phaseCountdown(data.nextPhase)||'No change scheduled');featureCard(phaseGrid,'Members',fmt(members.length));featureCard(phaseGrid,'Role objectives',data.roleObjectivesEnabled?'Enabled':'Disabled');
 const message=fsStatusNotice(parent,'Changes are server-verified. Scheduled settings apply at Torn midnight.','sx-caption','p',true);
 let saving=false;
 const save=async body=>{
  if(saving||!fresh())return;saving=true;message.textContent='Saving\u2026';
  try{const result=await v3('admin','PUT',auth,body);if(!fresh())return;if(result?.saved!==true)throw Error('Save not confirmed');void selectFeature('manage_faction')}
  catch(e){if(fresh()){fsPaintStatusNotice(message,e.message||'Unable to save','sx-warn')}}finally{saving=false}
 };
 const nav=fsSubnav(parent,'Leadership sections','sx-tabs fs-admin-nav'),body=make('div',null,parent,'fs-workspace-surface fs-admin-body');
 const select=(host,label,options,value)=>{const l=make('label',label,host,'sx-field'),el=make('select',null,l);for(const [v,t] of options){const o=make('option',t,el);o.value=v}el.value=value;return el};
 const field=(host,label,type,value)=>{const l=make('label',label,host,'sx-field'),el=make('input',null,l);el.type=type;el.value=String(value??'');return el};
 const policyName=p=>p==='training'?'Peacetime (legacy gym objectives)':p==='recovery'?'Peacetime (recovery objectives)':phaseName(p);
 const schedulePhases=['peace','preparation','war'];
 const phaseOpts=[['unknown','Automatic'],...schedulePhases.map(p=>[p,phaseName(p)])];
 function drawSchedule(){
  const scheduled=make('section',null,body,'fs-admin-block');make('h3','Scheduled phases',scheduled);
  const inputs=make('div',null,scheduled,'fs-admin-fields');
  const day=field(inputs,'TCT date','date',new Date().toISOString().slice(0,10));day.min=day.value;day.max=new Date(Date.now()+90*86400000).toISOString().slice(0,10);
  const phase=select(inputs,'Phase',phaseOpts,'peace');
  button('Save scheduled day',scheduled,()=>{const at=Date.parse(day.value+'T00:00:00Z');if(Number.isFinite(at))void save({type:'phase',phase:phase.value,day:at})},'sx-primary');
  const scheduledRows=make('div',null,scheduled,'fs-admin-schedule');if(!(data.schedule||[]).length)make('p','No dated overrides scheduled.',scheduledRows,'sx-caption');
  for(const row of data.schedule||[]){const r=make('div',null,scheduledRows,'fs-admin-phase-row');make('span',tctDate(row.day),r);const value=make('strong',row.phase==='unknown'?'Automatic':phaseName(row.phase),r);value.style.color=phaseColor(row.phase);}
  const weekly=make('section',null,body,'fs-admin-block');make('h3','Recurring weekly plan',weekly);make('p','Dated overrides and verified ranked wars take precedence. Weekly changes apply tomorrow.',weekly,'sx-caption');const weekFields=make('div',null,weekly,'fs-admin-fields fs-admin-week');
  const names=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const fields=names.map((n,i)=>select(weekFields,n,[['','Automatic'],...schedulePhases.filter(p=>p!=='war').map(p=>[p,phaseName(p)]),...(['training','recovery'].includes(data.weekly?.[i])?[[data.weekly[i],policyName(data.weekly[i])]]:[])],data.weekly?.[i]||''));
  button('Save weekly schedule',weekly,()=>void save({type:'weekly_phases',plan:fields.map(f=>f.value||null)}),'sx-primary');
 }
 function drawTargets(){
  make('h3','Objectives',body);fsReadableNotes(body,'Target rules',['Individual overrides take precedence.','Role targets apply only when enabled.','Changes start tomorrow.']);
  button(data.roleObjectivesEnabled?'Disable role objectives':'Enable role objectives',body,()=>void save({type:'role_settings',enabled:!data.roleObjectivesEnabled}),'sx-primary');
  const choose=select(body,'Target scope',[['default','Faction default'],...phases.map(p=>['phase:'+p,'Phase: '+policyName(p)]),...roles.flatMap(r=>phases.map(p=>['role:'+r+':'+p,roleName(r)+' \u00b7 '+policyName(p)])),...members.map(m=>['member:'+m.id,m.name])],'default');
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
 const who=select(host,'Member',[['0','Entire faction'],...members.map(m=>[String(m.id),m.name])],'0'),phase=select(host,'Phase',phases.map(p=>[p,policyName(p)]),'peace');
 const input=make('textarea',null,host);input.rows=5;input.maxLength=1500;input.style.cssText='width:100%;background:#24232b;color:inherit';
 let rows=[];const draw=()=>{input.value=rows.find(r=>r.player===Number(who.value)&&r.phase===phase.value)?.instructions||''};who.onchange=draw;phase.onchange=draw;
 button('Save routine',host,()=>void save({type:'routine',id:Number(who.value),phase:phase.value,instructions:input.value}),'sx-primary');
 try{const result=await v3('admin?view=routines','GET',auth);if(fresh()&&host.isConnected){rows=result.routines||[];draw()}}catch(e){if(fresh()&&host.isConnected)make('p','Routines require the updated Worker.',host,'sx-warn')}
 }
 async function drawDiscord(){
  const host=make('section',null,body,'fs-admin-block fs-discord-control-centre');
  make('h3','Discord Control Centre',host);
  const status=fsStatusNotice(host,'Loading Discord settings\u2026','sx-caption','p',true);
  const panel=make('div',null,host);
  let data=null,busy=false;
  const current=()=>fresh()&&host.isConnected;
  const date=at=>at?new Date(at).toISOString().slice(0,16).replace('T',' ')+' TCT':'Not confirmed';
  async function load(){
   try{data=await v3('admin?view=discord','GET',auth);if(!current())return;draw();}
   catch(e){if(current()){fsPaintStatusNotice(status,e.message||'Discord settings unavailable. The backend may still be updating.','sx-warn');button('Retry',panel,()=>void load());}}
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
 const tabs=[['Home',drawHome],['Routines',drawRoutines],['Development',drawDevelopment],['Members',drawMembers],['Schedule',drawSchedule],['Objectives',drawTargets],['Goals',drawGoals],['Faction goals',drawFactionGoals],['Monthly',drawMonthly],['Discord',drawDiscord],...(fsWatchlistAllowed(verified)?[['Watchlist',()=>renderFactionWatchlist(body,auth,fresh)]]:[])];
 const prefs=fsViewState('leadership-tab',()=>({tab:'Home'}));let displayed=null;const show=(name,draw)=>{if(!fresh())return;if(displayed!==null&&displayed!==name&&fsUiRoute?.key==='manage_faction')fsUiRecord({key:'manage_faction',tab:name},false);displayed=name;prefs.tab=name;body.replaceChildren();section.hidden=name==='Home';section.open=false;syncPicker(name);draw()};
 const syncPicker=fsUiWorkspacePicker(nav,'More management views',[['Home','Overview'],['Members','Members'],['Discord','Discord']],[['Planning',[['Routines','Routines'],['Schedule','Schedule'],['Objectives','Objectives'],...(fsWatchlistAllowed(verified)?[['Watchlist','Faction watchlist']]:[])]],['Progress',[['Development','Development'],['Goals','Individual goals'],['Faction goals','Faction goals'],['Monthly','Monthly review']]]],name=>{const tab=tabs.find(t=>t[0]===name);if(tab&&displayed!==name)show(...tab)});show(...(tabs.find(t=>t[0]===prefs.tab)||tabs[0]));
}

// Faction intelligence uses only explicit, session-scoped CoreStaxx requests.
// Never store private responses in local storage or a shared dashboard cache.
function fsWatchlistAllowed(member){
 return !!member&&Array.isArray(member.groups)&&member.groups.some(g=>g==='leadership'||g==='inner_circle')&&Array.isArray(member.permissions)&&['war','stats_all','activity_all','reports','review','targets','orders'].every(p=>member.permissions.includes(p));
}
function fsWatchlistId(value){return Number.isSafeInteger(value)&&value>0&&value<=9999999999}
function fsWatchlistRecord(raw){
 if(raw?.version!==1||!fsWatchlistId(raw.faction)||!Number.isSafeInteger(raw.revision)||raw.revision<0||!Number.isInteger(raw.limit)||raw.limit<1||raw.limit>20||!Number.isInteger(raw.retentionDays)||raw.retentionDays<7||raw.retentionDays>90||!Array.isArray(raw.entries)||raw.entries.length>raw.limit)throw Error('Invalid watchlist response');
 const seen=new Set();
 for(const e of raw.entries){if(!fsWatchlistId(e?.factionId)||e.factionId===raw.faction||seen.has(e.factionId)||!Array.isArray(e.tags)||e.tags.length>5||e.tags.some(t=>typeof t!=='string'||t.length>24)||typeof e.note!=='string'||e.note.length>300)throw Error('Invalid watchlist entry');seen.add(e.factionId)}
 return raw;
}
function fsWatchlistCommand(record,action,input){
 const base={version:1,expectedRevision:record.revision,action};
 if(action==='configure'){
  const limit=Number(input.limit),retentionDays=Number(input.retentionDays);
  if(!Number.isInteger(limit)||limit<record.entries.length||limit<1||limit>20||!Number.isInteger(retentionDays)||retentionDays<7||retentionDays>90)throw Error('Choose a limit of 1\u201320 (not below the current count) and retention of 7\u201390 days.');
  return {...base,limit,retentionDays};
 }
 const factionId=Number(input.factionId),exists=record.entries.some(e=>e.factionId===factionId);
 if(!fsWatchlistId(factionId)||factionId===record.faction)throw Error('Enter a valid other faction ID.');
 if(action==='remove'&&exists)return {...base,factionId};
 if(!['add','edit'].includes(action)||(action==='add'&&(exists||record.entries.length>=record.limit))||(action==='edit'&&!exists))throw Error('Refresh the watchlist and check the faction and limit.');
 const tags=String(input.tags??'').split(',').map(t=>t.trim().normalize('NFC')).filter(Boolean),note=String(input.note??'').trim().normalize('NFC');
 if(tags.length>5||tags.some(t=>t.length>24||!/^[\p{L}\p{N}][\p{L}\p{N} _-]*$/u.test(t))||new Set(tags.map(t=>t.toLowerCase())).size!==tags.length||note.length>300||/[\p{Cc}\p{Cf}]/u.test(note))throw Error('Use up to five unique tags of 24 characters and a single-line note of up to 300 characters.');
 return {...base,factionId,tags,note};
}
function fsWatchlistValue(n,suffix=''){return Number.isFinite(n)?String(Math.round(n*100)/100)+suffix:'Unknown'}
function fsWatchlistDate(n){return Number.isSafeInteger(n)&&n>0&&n<=8640000000000000?new Date(n).toISOString().replace('T',' ').slice(0,16)+' TCT':'Unknown'}
function renderFactionWatchlist(parent,auth,fresh){
 const host=make('section',null,parent,'fs-admin-block'),principal=verified?.id,scope=accessSignature(verified),epoch=connectionEpoch;
 const current=()=>host.isConnected&&fresh()&&session?.token===auth&&session.expires>Date.now()&&identity?.id===principal&&verified?.id===principal&&connectionEpoch===epoch&&accessSignature(verified)===scope&&fsWatchlistAllowed(verified);
 const request=(route,method='GET',body=null)=>{if(!current())throw Error('Watchlist access changed');return v3Request(route,method,auth,body,current)};
 make('h3','Faction watchlist',host);
 make('p','Private to authorised leadership and Inner Circle. Uses existing CoreStaxx evidence; no additional client polling.',host,'sx-caption');
 const status=fsStatusNotice(host,'Load the current watchlist.','sx-caption','p',true),content=make('div',null,host);
 let busy=false,record=null,report=null;
 const putStatus=(message,warn=false)=>fsPaintStatusNotice(status,message,warn?'sx-warn':'sx-caption');
 const accessError=e=>[401,403,404].includes(e?.status);
 const deny=e=>{record=null;report=null;content.replaceChildren();putStatus(e?.status===404?'Watchlist is not enabled.':'Watchlist access unavailable. Check account and permissions.',true)};
 const invalid=()=>{record=null;report=null;content.replaceChildren();putStatus('Watchlist unavailable. Reload to try again.',true)};
 const field=(p,label,type,value)=>{const l=make('label',label,p,'sx-field'),n=make('input',null,l);n.type=type;n.value=String(value??'');n.style.maxWidth='100%';return n};
 const rows=(p,items)=>{const grid=make('div',null,p,'sx-grid');for(const [label,value] of items)featureCard(grid,label,value)};
 const details=(p,label)=>{const d=fsDetailPanel(p,label,'sx-card');fsDecorateDisclosure(d,'chart');return d};
 const buttonRun=(label,p,fn,primary=false)=>button(label,p,()=>{if(current()&&!busy)void fn()},primary?'sx-primary':undefined);
 async function load(message=''){
  if(busy||!current())return;busy=true;record=null;report=null;content.replaceChildren();putStatus(message||'Loading watchlist\u2026');
  try{
   const r=await request('faction-watchlist');if(!current())return;record=fsWatchlistRecord(r?.record);
   try{
    const intel=await request('faction-watchlist-intelligence');if(!current())return;
    if(intel?.version!==1||intel.faction!==record.faction||intel.revision!==record.revision||!Array.isArray(intel.entries)||intel.entries.length>record.limit+1||intel.entries.some(e=>!fsWatchlistId(e?.factionId)||e.factionId===record.faction||!Array.isArray(e.sources))||new Set(intel.entries.map(e=>e.factionId)).size!==intel.entries.length||record.entries.some(r=>!intel.entries.some(e=>e.factionId===r.factionId&&e.sources.includes('manual')))||intel.entries.some(e=>e.sources.includes('manual')!==record.entries.some(r=>r.factionId===e.factionId))){record=null;throw Object.assign(Error('Evidence changed'),{status:409})}
    report=intel;putStatus(message||'Watchlist loaded. Evidence as of '+fsWatchlistDate(intel.asOf)+'.',message.startsWith('Change not saved')||message.startsWith('Save not confirmed'));
   }catch(e){if(!current())return;if(accessError(e)){deny(e);return}if(e?.status===409){record=null;content.replaceChildren();putStatus('Watchlist or war phase changed. Reload before editing.',true);return}putStatus((message?message+' ':'')+'Manual list loaded; intelligence unavailable. Reload for evidence.',true)}
   if(record&&current())draw();
  }catch(e){if(current()){if(accessError(e))deny(e);else invalid()}}finally{busy=false}
 }
 async function save(action,input){
  if(busy||!current()||!record)return;let command;
  try{command=fsWatchlistCommand(record,action,input)}catch(e){putStatus(e.message,true);return}
  busy=true;content.replaceChildren();putStatus('Saving\u2026');
  let next='';
  try{
   const result=await request('faction-watchlist','PUT',command);if(!current())return;
   const saved=fsWatchlistRecord(result?.record);
   if(!['saved','unchanged'].includes(result?.status)||saved.faction!==record.faction||saved.revision!==command.expectedRevision+(result.status==='saved'?1:0))throw Error('Save not confirmed');
   next=result.status==='saved'?'Watchlist saved.':'No changes needed.';
  }catch(e){
   if(!current())return;
   if(accessError(e)){deny(e);return}
   next=e?.status===409?'Change not saved: the watchlist changed or the requested change conflicts. Review the refreshed list and submit again.':'Save not confirmed. Review the refreshed list before trying again.';
  }finally{busy=false;record=null;report=null}
  if(current())await load(next);
 }
 function roster(p,r){
  if(!r){make('p','Roster evidence unknown.',p,'sx-caption');return}
  make('p',String(r.state||'Unknown')+' \u00b7 '+String(r.coverage||'Unknown')+' \u00b7 '+String(r.source||'Unknown')+' \u00b7 '+fsWatchlistDate(r.observedAt),p,'sx-caption');
  rows(p,[['Observed',fsWatchlistValue(r.observed)],['Online',fsWatchlistValue(r.online)],['Idle',fsWatchlistValue(r.idle)],['Offline',fsWatchlistValue(r.offline)],['Unknown status',fsWatchlistValue(r.unknown)]]);
 }
 function ranked(p,title,r){
  const d=details(p,title);if(!r){make('p','No suitable cached result evidence.',d,'sx-caption');return}
  make('p',String(r.source||'Unknown')+' \u00b7 '+String(r.coverage||'Unknown')+' \u00b7 '+fsWatchlistDate(r.observedAt),d,'sx-caption');
  rows(d,[['Observed wars',fsWatchlistValue(r.observedWars)],['Wins',fsWatchlistValue(r.wins)],['Losses',fsWatchlistValue(r.losses)],['Unknown results',fsWatchlistValue(r.unknownResults)],['Known-result win rate',fsWatchlistValue(Number.isFinite(r.knownResultWinRate)?100*r.knownResultWinRate:null,'%')]]);
  for(const w of Array.isArray(r.wars)?r.wars.slice(0,50):[])make('p','War '+String(w.warId)+' \u00b7 '+fsWatchlistDate(w.end)+' \u00b7 '+String(w.result||'Unknown')+' \u00b7 '+fsWatchlistValue(w.score)+' / '+fsWatchlistValue(w.against),d,'sx-caption');
 }
 function strength(p,s){
  const d=details(p,'Estimated strength (BSE / BSS)');if(!s){make('p','No suitable cached scouting evidence.',d,'sx-caption');return}
  make('p','Estimates only. '+String(s.rosterCoverage||'Unknown')+' roster \u00b7 '+String(s.rosterState||'Unknown')+' \u00b7 '+fsWatchlistDate(s.rosterObservedAt),d,'sx-caption');
  for(const [label,m] of [['BSE',s.bse],['BSS',s.bss]]){make('h4',label,d);rows(d,[['Known',fsWatchlistValue(m?.known)],['Unknown',fsWatchlistValue(m?.unknown)],['Observed subtotal',fsWatchlistValue(m?.observedTotal)],['Mean estimate',fsWatchlistValue(m?.mean)]]);make('p','Oldest estimate: '+fsWatchlistDate(m?.oldestEstimateAt)+' \u00b7 oldest cache: '+fsWatchlistDate(m?.oldestCacheAt),d,'sx-caption')}
 }
 function activity(p,a,comparison){
  const d=details(p,'Seven-day activity (TCT)');if(!a){make('p','Activity evidence unknown.',d,'sx-caption');return}
  let drawn=false;d.ontoggle=()=>{if(!d.open||!current()||drawn)return;drawn=true;
  make('p','Roster samples: '+fsWatchlistValue(a.rosterSamples)+' \u00b7 Scanner samples: '+fsWatchlistValue(a.scannerSamples)+' \u00b7 Through '+fsWatchlistDate(a.observedThrough),d,'sx-caption');
  make('p','Sampled online percentage among known statuses, not continuous presence. Scanner score is a separate metric.',d,'sx-caption');
  const grid=make('div',null,d,'sx-grid');
  for(const cell of Array.isArray(a.hours)?a.hours.slice(0,24):[]){
   const c=make('div',null,grid,'sx-card'),paired=comparison?.hours?.find(h=>h.hour===cell.key);
   make('strong',String(cell.key).padStart(2,'0')+':00',c);
   make('p',fsWatchlistValue(cell.onlinePercent,'%')+' online \u00b7 '+fsWatchlistValue(cell.knownSamples)+' known samples',c,'sx-caption');
   if(Number.isFinite(cell.onlinePercent)&&cell.onlinePercent>=0&&cell.onlinePercent<=100){const bar=make('progress',null,c);bar.max=100;bar.value=cell.onlinePercent;bar.setAttribute('aria-label','Sampled online percentage');bar.style.maxWidth='100%'}
   make('p','Partial: '+fsWatchlistValue(cell.partialSamples)+' \u00b7 Scanner: '+fsWatchlistValue(cell.scannerScore)+' ('+fsWatchlistValue(cell.scannerSamples)+' samples; '+fsWatchlistValue(cell.scannerPartialSamples)+' partial)',c,'sx-caption');
   if(comparison)make('p','Target \u2212 own: '+fsWatchlistValue(paired?.onlineDifferencePoints,' pp')+' \u00b7 '+fsWatchlistValue(paired?.pairedSamples)+' paired',c,'sx-caption');
  }
  make('h4','Daily observations',d);
  for(const cell of Array.isArray(a.daily)?a.daily.slice(0,7):[])make('p',fsWatchlistDate(cell.key).slice(0,10)+' \u00b7 '+fsWatchlistValue(cell.onlinePercent,'%')+' online \u00b7 '+fsWatchlistValue(cell.knownSamples)+' known / '+fsWatchlistValue(cell.samples)+' samples \u00b7 scanner '+fsWatchlistValue(cell.scannerScore),d,'sx-caption');
  if(comparison)make('p','Paired within ten minutes: '+fsWatchlistValue(comparison.pairedSamples)+' observations. Not complete faction coverage.',d,'sx-caption');
  };
 }
 function editor(p,entry){
  const fields=make('div',null,p,'fs-admin-fields'),id=field(fields,'Faction ID','number',entry?.factionId??'');id.min='1';id.max='9999999999';id.step='1';id.disabled=!!entry;
  const tags=field(fields,'Tags (comma separated)','text',entry?.tags?.join(', ')||'');tags.maxLength=130;
  const note=field(fields,'Private note','text',entry?.note||'');note.maxLength=300;
  buttonRun(entry?'Save changes':'Add faction',p,()=>save(entry?'edit':'add',{factionId:id.value,tags:tags.value,note:note.value}),true);
 }
 function draw(){
  content.replaceChildren();
  make('p',record.entries.length+' / '+record.limit+' manual factions \u00b7 '+record.retentionDays+' day retention \u00b7 revision '+record.revision,content,'sx-caption');
  if(report){
   const own=details(content,'Our faction \u00b7 shared evidence');roster(own,report.ours);ranked(own,'Our ranked-war history',report.ownComparison?.rankedWars);strength(own,report.ownComparison?.strength);activity(own,report.ownComparison?.activity);
  }
  const entries=report?report.entries:record.entries.map(e=>({...e,sources:['manual']}));
  if(!entries.length)make('p','No watched or verified ranked-war opponents.',content,'sx-caption');
  for(const e of entries){
   const manual=record.entries.find(r=>r.factionId===e.factionId),card=make('section',null,content,'sx-card');
   make('h4','Faction #'+e.factionId,card);link('View faction in Torn','factions.php?step=profile&ID='+e.factionId,card);
   make('p',e.sources.map(s=>({'manual':'Manual','ranked-war-current':'Current ranked war','ranked-war-scheduled':'Scheduled ranked war'})[s]||'Unknown source').join(' \u00b7 '),card,'sx-caption');
   if(manual){if(manual.tags.length)make('p',manual.tags.join(' \u00b7 '),card);if(manual.note)make('p',manual.note,card)}
   if(report){
    make('p','Collection: '+(({'shared-war-collector':'Shared war collector','eligible':'Eligible, subject to budget','disabled':'Disabled','deferred-war-or-unknown':'Deferred (war or phase unknown)'})[e.collection]||'Unknown'),card,'sx-caption');
    roster(card,e.roster);
    rows(card,[['Roster difference (target \u2212 own)',fsWatchlistValue(e.comparison?.rosterDifference)],['Online difference (target \u2212 own)',fsWatchlistValue(e.comparison?.onlineDifference)],['Estimated BSE ratio (target / own)',fsWatchlistValue(e.strengthComparison?.estimatedTotalRatio,'\u00d7')],['Estimated BSS ratio (target / own)',fsWatchlistValue(e.strengthComparison?.estimatedBssRatio,'\u00d7')]]);
    ranked(card,'Target ranked-war history',e.rankedWars);ranked(card,'Head-to-head (our perspective)',e.headToHead);strength(card,e.strength);activity(card,e.activity,e.activityComparison);
   }
   if(manual){const edit=details(card,'Edit manual entry');editor(edit,manual);buttonRun('Remove manual entry',edit,()=>{if(confirm('Remove this manual entry? Verified ranked-war coverage is unaffected.'))return save('remove',{factionId:e.factionId})})}
  }
  const add=details(content,'Add a manual faction');if(record.entries.length<record.limit)editor(add,null);else make('p','Manual limit reached.',add,'sx-caption');
  const settings=details(content,'Watchlist limits'),group=make('div',null,settings,'fs-admin-fields'),limit=field(group,'Manual limit (1\u201320)','number',record.limit),retention=field(group,'Retention in days (7\u201390)','number',record.retentionDays);
  limit.min='1';limit.max='20';retention.min='7';retention.max='90';
  buttonRun('Save limits',settings,()=>save('configure',{limit:limit.value,retentionDays:retention.value}),true);
  const audit=details(content,'Change audit'),auditRows=make('div',null,audit);let before=null;
  async function auditPage(){
   if(busy||!record)return;busy=true;
   try{const result=await request('faction-watchlist-audit?limit=20'+(before?'&beforeRevision='+before:''));if(!current())return;
    if(!Array.isArray(result?.entries)||result.entries.length>20||result.entries.some(e=>e.faction!==record.faction)||!(result.nextBeforeRevision===null||Number.isSafeInteger(result.nextBeforeRevision)&&result.nextBeforeRevision>0))throw Error('Invalid audit response');
    for(const e of result.entries)make('p','Revision '+e.revision+' \u00b7 '+fsWatchlistDate(e.at)+' \u00b7 Player #'+e.actorId+' \u00b7 '+e.action+(e.targetId?' \u00b7 Faction #'+e.targetId:''),auditRows,'sx-caption');
    if(!result.entries.length)make('p','No further changes.',auditRows,'sx-caption');before=result.nextBeforeRevision;more.disabled=before===null;more.textContent='Load older changes';
   }catch(e){if(current()){if(accessError(e))deny(e);else putStatus('Audit unavailable; retry manually.',true)}}finally{busy=false}
  }
  const more=buttonRun('Load change audit',audit,auditPage);
 }
 if(!current()){deny({status:403});return}
 buttonRun('Load / refresh watchlist',host,()=>load(),true);
}
