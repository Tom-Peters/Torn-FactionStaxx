async function fsRenderLeadershipDiscord({body,fresh,auth,field,select}){
  const host=make('section',null,body,'fs-admin-block fs-discord-control-centre');
  make('h3','Discord Control Centre',host);
  const status=fsStatusNotice(host,'Loading Discord settings\u2026','sx-caption','p',true);
  const panel=make('div',null,host);
  let data=null,busy=false,loading=false,activeView='overview';
  let retired=false;
  function current(error){
   if(retired||!host.isConnected)return false;
   if(fresh()&&error?.status!==401&&error?.status!==403)return true;
   retired=true;data=null;panel.replaceChildren();
   fsPaintStatusNotice(status,'Discord access changed. Reopen management to verify access.','sx-warn');
   return false;
  }
  const date=at=>at?new Date(at).toISOString().slice(0,16).replace('T',' ')+' TCT':'Not confirmed';
  async function load(){
   if(loading||!current())return;loading=true;panel.replaceChildren();fsPaintStatusNotice(status,'Loading verified Discord settings...','sx-caption');
   try{data=await v3('admin?view=discord','GET',auth);if(!current())return false;draw();return true;}
   catch(e){if(current(e)){panel.replaceChildren();fsPaintStatusNotice(status,e.message||'Discord settings unavailable. The backend may still be updating.','sx-warn');button('Retry',panel,()=>void load());}return false;}
   finally{loading=false;}
  }
  function draw(){
   panel.replaceChildren();status.textContent=data.configured?'Bot destination configured':'Bot configuration incomplete';status.className=data.configured?'sx-caption':'sx-warn';
   const navigation=make('div',null,panel,'sx-grid');navigation.setAttribute('role','group');navigation.setAttribute('aria-label','Discord settings categories');
   const views=new Map(),labels=[['overview','Overview'],['reports','Dashboards & reports'],['alerts','Alerts & notifications'],['routing','Channels & roles'],['diagnostics','Diagnostics']];
   for(const [key,label] of labels){
    const control=button(label,navigation,()=>showView(key));
    const section=make('section',null,panel,'fs-admin-block');section.setAttribute('aria-label',label);
    views.set(key,{control,section});
   }
   function showView(key){
    if(!current())return;
    if(!views.has(key))key='overview';
    activeView=key;
    for(const [id,{control,section}] of views){const selected=id===key;section.hidden=!selected;control.setAttribute('aria-pressed',String(selected));control.classList.toggle('sx-primary',selected);}
   }
   const overview=views.get('overview').section,reports=views.get('reports').section,alerts=views.get('alerts').section,routing=views.get('routing').section,diagnostics=views.get('diagnostics').section;
   make('h4','Service status',overview);
   const h=data.health,healthGrid=make('div',null,overview,'sx-grid fs-discord-health-grid');healthGrid.setAttribute('role','group');healthGrid.setAttribute('aria-label','Discord service health');
   const healthy=h&&Date.now()-h.checkedAt<=180000&&h.status==='checked'&&['active','inactive'].includes(h.chain)&&!h.failures;
   featureCard(healthGrid,'Alert service',healthy?'Healthy':h?'Needs attention':'Not checked');
   featureCard(healthGrid,'Last check',date(h?.checkedAt));
   featureCard(healthGrid,'Last accepted alert',date(h?.deliveredAt));
   featureCard(healthGrid,'Chain source',h?.chain||'Unknown');
   if(h?.status&&h.status!=='checked')make('p','Service: '+h.status,overview,'sx-warn');
   button('Refresh health',overview,()=>{if(!busy&&current()&&confirm('Reload verified settings and discard any unsaved changes?'))void load();});
   if(data.testingMode)make('p','Single-channel testing active. New alerts and sample messages stay in the existing Discord channel.',overview,'sx-caption');
   make('p','Manage personal DMs, quiet hours and account linking in Settings > Discord. Faction-wide settings are managed here.',overview,'sx-caption');
   make('h4','Test delivery',diagnostics);
   make('p','A test sends a real example message to the saved destination. It does not save settings or trigger a personal DM.',diagnostics,'sx-caption');
   const sample=select(diagnostics,'Test notification type',[['general','Connectivity'],['chain','Chain alerts'],['war','War preparation'],['skulls','Black Skull threat'],['oc','Organised crime'],['personal','Personal reminder (example only)'],['recognition','Member recognition'],['briefing','Daily briefing']],'general');
   button('Send test notification',diagnostics,async()=>{if(busy||!current()||!confirm('Send an example notification to the saved Discord destination?'))return;busy=true;try{const r=await v3('admin?view=discord','PUT',auth,{type:'test',sample:sample.value});if(current())status.textContent=r.content||'Test outcome unavailable.';}catch(e){if(current(e))status.textContent=e.message||'Test failed';}finally{busy=false;}},'sx-primary');
   const timings=data.timings||{},deployment=data.priorityDeployment;
   const runtimeMissing=[];
   for(const k of ['activityEnabled','overdoseEnabled','retaliationEnabled'])if(typeof timings[k]!=='boolean')runtimeMissing.push('timings.'+k);
   if(![60,120].includes(timings.activityInterval))runtimeMissing.push('timings.activityInterval');
   for(const k of ['overdose','retaliation','routeApproved'])if(typeof deployment?.[k]!=='boolean')runtimeMissing.push('priorityDeployment.'+k);
   const runtimeSupported=runtimeMissing.length===0;
   make('h4','Command Centre',reports);
   make('p','Activity dashboard uses the existing faction channel. Urgent alerts are delivered separately.',reports,'sx-caption');
   const priorityPanel=alerts;
   make('h4','Priority alerts',priorityPanel);
   const runtimeControls={};
   for(const [k,label] of [['activityEnabled','Activity dashboard'],['overdoseEnabled','Member overdose alerts'],['retaliationEnabled','Retaliation opportunities']]){
    const l=make('label',null,k==='activityEnabled'?reports:priorityPanel,'sx-field'),i=make('input',null,l);i.type='checkbox';i.checked=timings[k]===true;i.indeterminate=typeof timings[k]!=='boolean';i.disabled=!runtimeSupported;make('span',' '+label,l);runtimeControls[k]=i;
   }
   const activityOptions=[['120','Every 2 hours (default)'],['60','Every hour']];
   if(![60,120].includes(timings.activityInterval))activityOptions.unshift(['','Not confirmed']);
   const activityInterval=select(reports,'Activity dashboard interval',activityOptions,[60,120].includes(timings.activityInterval)?String(timings.activityInterval):'');
   activityInterval.disabled=!runtimeSupported;
   const ready=key=>!runtimeSupported?'Not confirmed - settings unavailable':!timings[key+'Enabled']?'Off':!deployment[key]?'Saved - deployment switch off':!deployment.routeApproved?'Saved - channel approval required':'Saved - live delivery not verified';
   featureCard(priorityPanel,'Overdose alert status',ready('overdose'));
   featureCard(priorityPanel,'Retaliation alert status',ready('retaliation'));
   if(!runtimeSupported){
    make('p','Automatic settings are read-only until CoreStaxx returns the required fields. Missing or invalid: '+runtimeMissing.join(', ')+'.',priorityPanel,'sx-warn');
    button('Retry automatic settings',priorityPanel,()=>{if(!busy&&current()&&confirm('Reload verified settings and discard any unsaved changes?'))void load();});
   }else{
    make('p','Current collection interval: '+(Number.isFinite(deployment.collectionMinutes)?deployment.collectionMinutes+' minutes':'Not confirmed')+'. Some retaliation windows may be missed. Saved settings do not confirm delivery.',priorityPanel,'sx-caption');
   }
   make('h4','Chain notifications',alerts);
   const p=data.policy||{},toggles={};
   const policySupported=Number.isSafeInteger(data.revision)&&data.revision>=0&&['start','warning','urgent'].every(k=>typeof p[k]==='boolean')&&Number.isInteger(p.warningSeconds)&&Number.isInteger(p.urgentSeconds)&&['channel','role'].every(k=>typeof p[k]==='string');
   for(const [k,label] of [['start','Chain established (10 hits)'],['warning','Early warning'],['urgent','Urgent warning']]){
    const l=make('label',null,alerts,'sx-field'),i=make('input',null,l);i.type='checkbox';i.checked=p[k]===true;i.disabled=!policySupported;make('span',' '+label,l);toggles[k]=i;
   }
   const fields=make('div',null,alerts,'fs-admin-fields');
   const early=field(fields,'Early warning (seconds)','number',p.warningSeconds),urgent=field(fields,'Urgent warning (seconds)','number',p.urgentSeconds);
   early.min='90';early.max='240';urgent.min='30';urgent.max='120';early.step=urgent.step='1';early.disabled=urgent.disabled=!policySupported;
   make('p','Checks run every minute, accelerating near active-chain warnings. Warning thresholds must be at least 60 seconds apart.',alerts,'sx-caption');
   make('h4','Report schedule (TCT)',reports);
   make('h4','Organised crime alerts',alerts);
   const scheduleToggles={};
   const scheduleSupported=['briefingEnabled','ocRecruitment','ocAttention','ocCompleted'].every(k=>typeof timings[k]==='boolean')&&Number.isInteger(timings.briefingHour)&&timings.briefingHour>=0&&timings.briefingHour<=23&&Number.isInteger(timings.briefingMinute)&&timings.briefingMinute>=0&&timings.briefingMinute<=55&&timings.briefingMinute%5===0&&[5,10,15,30,60].includes(timings.ocInterval);
   for(const [k,label] of [['briefingEnabled','Daily faction briefing'],['ocRecruitment','OC recruitment (eligible members only)'],['ocAttention','OC attention and ready timers'],['ocCompleted','OC completion results']]){
    const l=make('label',null,k==='briefingEnabled'?reports:alerts,'sx-field'),i=make('input',null,l);i.type='checkbox';i.checked=timings[k]===true;i.indeterminate=typeof timings[k]!=='boolean';i.disabled=!scheduleSupported;make('span',' '+label,l);scheduleToggles[k]=i;
   }
   const timingFields=make('div',null,reports,'fs-admin-fields');
   const briefingHour=select(timingFields,'Briefing hour (TCT)',Array.from({length:24},(_,i)=>[String(i),String(i).padStart(2,'0')]),String(timings.briefingHour??8));
   const briefingMinute=select(timingFields,'Briefing minute',Array.from({length:12},(_,i)=>[String(i*5),String(i*5).padStart(2,'0')]),String(timings.briefingMinute??0));
   const ocInterval=select(alerts,'OC notification check interval',[5,10,15,30,60].map(i=>[String(i),i+' minutes']),String(timings.ocInterval??5));
   briefingHour.disabled=briefingMinute.disabled=ocInterval.disabled=!scheduleSupported;
   const weeklySupported=typeof timings.weeklyEnabled==='boolean'&&Number.isInteger(timings.weeklyHour)&&timings.weeklyHour>=0&&timings.weeklyHour<=23&&Number.isInteger(timings.weeklyMinute)&&timings.weeklyMinute>=0&&timings.weeklyMinute<=55&&timings.weeklyMinute%5===0;
   const weeklyRow=make('label',null,reports,'sx-field'),weekly=make('input',null,weeklyRow);weekly.type='checkbox';weekly.checked=timings.weeklyEnabled===true;weekly.indeterminate=!weeklySupported;weekly.disabled=!weeklySupported;make('span',' Weekly faction report',weeklyRow);
   const weeklyFields=make('div',null,reports,'fs-admin-fields'),weeklyHour=select(weeklyFields,'Weekly report hour (TCT)',Array.from({length:24},(_,i)=>[String(i),String(i).padStart(2,'0')]),String(timings.weeklyHour??9)),weeklyMinute=select(weeklyFields,'Weekly report minute',Array.from({length:12},(_,i)=>[String(i*5),String(i*5).padStart(2,'0')]),String(timings.weeklyMinute??0));
   weeklyHour.disabled=weeklyMinute.disabled=!weeklySupported;
   fsMountDiscordEmbedPreview({reports,select,auth,current,activityInterval});
   const extendedControls={};
   make('h4','Additional alerts and reminders',alerts);
   for(const [key,label,flag] of [['inactivityEnabled','Inactivity escalation','inactivity'],['membershipEnabled','Faction membership changes','membership'],['defenceEnabled','Defensive activity','defence'],['capFollowupEnabled','Personal energy-cap follow-up (eligibility required)','capFollowup'],['finalStackingEnabled','Personal final stacking reminder (eligibility required)','finalStacking']]){
    const supported=typeof timings[key]==='boolean'&&typeof data.extendedDeployment?.[flag]==='boolean';
    const l=make('label',null,alerts,'sx-field'),i=make('input',null,l);i.type='checkbox';i.checked=timings[key]===true;i.indeterminate=!supported;i.disabled=!supported;make('span',' '+label,l);
    if(!supported){make('p','Unavailable in the current settings. Changes will be omitted.',alerts,'sx-caption');continue;}
    extendedControls[key]=i;
    const personal=flag==='capFollowup'||flag==='finalStacking';
    const state=!timings[key]?'Off':!data.extendedDeployment[flag]?'Saved - deployment switch off':
     !personal&&deployment?.routeApproved!==true?(deployment?.routeApproved===false?'Saved - channel approval required':'Saved - channel approval unknown'):
     'Saved - delivery not verified';
    make('p',state,alerts,'sx-caption');
   }
   make('p','Personal reminders require each member to opt in to energy or stacking reminders on their linked Discord account and share fresh resource data.',alerts,'sx-caption');
   make('h4','OC recruitment policy',alerts);
   make('p','Minimum role checkpoint pass rate: 60%. Only available members not already assigned to an OC are eligible. Unknown CPR or item eligibility is excluded.',alerts,'sx-caption');
   featureCard(alerts,'Faction CPR source',data.cprSource==='native-member-reported'?'Native member sharing (no extra key)':'CPR source not updated');
   if(!scheduleSupported||!weeklySupported)make('p','Unavailable schedule fields are read-only and omitted from saves.',reports,'sx-warn');
   make('h4','Chain alert destination',routing);
   const destinationFields=make('div',null,routing,'fs-admin-fields fs-discord-destination-fields');
   const channel=field(destinationFields,'Discord channel ID (blank = existing channel)','text',p.channel),role=field(destinationFields,'Discord role ID (blank = existing role)','text',p.role);
   channel.inputMode=role.inputMode='numeric';channel.maxLength=role.maxLength=22;
   channel.disabled=role.disabled=!policySupported;
   if(data.testingMode){channel.value='';channel.disabled=true;}
   make('p','Current destination: '+(data.destination?.channel||'Not configured')+' \u00b7 Role: '+(data.destination?.role||'No role ping'),routing,'sx-caption');
   make('p','Custom IDs are verified against the configured Discord server. Save before testing the new destination.',routing,'sx-caption');
   const discovery=make('section',null,routing,'fs-admin-block');
   make('h3','Server channels',discovery);
   make('p','Find existing channels and roles. Nothing is created or rerouted automatically.',discovery,'sx-caption');
   const inventory=make('div',null,discovery);
   async function discover(){
    if(!current()||!inventory.isConnected)return;
    inventory.replaceChildren();make('p','Checking Discord server...',inventory,'sx-caption');
    try{
     const result=await v3('admin?view=discord-channels','GET',auth);
     if(!current()||!inventory.isConnected)return;
     inventory.replaceChildren();
     if(!result.available){make('p',result.reason||'Discord inventory unavailable',inventory,'sx-warn');return;}
     const options=[['','Use existing default'],...result.channels.filter(x=>x.view&&x.send).map(x=>[x.id,'#'+x.name])];
     if(channel.value&&!options.some(x=>x[0]===channel.value))options.push([channel.value,'Current selection (not verified)']);
     const chooseChannel=select(inventory,'Chain channel',options,channel.value);
     chooseChannel.disabled=!policySupported||data.testingMode===true;
     chooseChannel.onchange=()=>{channel.value=chooseChannel.value;};
     const roleOptions=[['','Use existing default'],...result.roles.map(x=>[x.id,x.name+(x.mentionable?'':' (restricted ping)')])];
     if(role.value&&!roleOptions.some(x=>x[0]===role.value))roleOptions.push([role.value,'Current role (not verified)']);
     const chooseRole=select(inventory,'Chain notification role',roleOptions,role.value);
     chooseRole.disabled=!policySupported;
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
       busy=true;try{const r=await v3('admin?view=discord-channels','PUT',auth,{name:item.name,confirm:true});if(!current())return;if(!r.created)throw Error(r.error||'Creation not confirmed');status.textContent='Created #'+r.name;await discover();}catch(e){if(current(e))status.textContent=e.message||'Channel creation failed';}finally{busy=false;}
      });
     }
     make('p',data.testingMode?'Channel creation is disabled during single-channel testing.':'Private channels require a separate role review. Existing channels and permissions are never changed.',inventory,'sx-caption');
    }catch(e){if(current(e)&&inventory.isConnected){inventory.replaceChildren();make('p',e.message||'Unable to discover channels',inventory,'sx-warn');}}
   }
   button('Discover channels and roles',discovery,()=>void discover(),'sx-primary');
   showView(activeView);
   const actions=make('div',null,panel,'fs-admin-block');
   make('p','Save applies changes across all categories. Switching categories does not discard edits.',actions,'sx-caption');
   if(!policySupported)make('p','Chain policy or revision unavailable. Saving is disabled until verified settings are loaded.',actions,'sx-warn');
   const saveButton=button('Save notification settings',actions,async()=>{
    if(busy||!current()||!policySupported)return;const w=Number(early.value),u=Number(urgent.value),c=channel.value.trim(),r=role.value.trim();
    if(!Number.isInteger(w)||!Number.isInteger(u)||w<90||w>240||u<30||u>120||w-u<60||[c,r].some(v=>v&&!/^[0-9]{15,22}$/.test(v))){status.textContent='Check warning times and Discord IDs.';return;}
    busy=true;status.textContent='Saving\u2026';
    try{const saved=await v3('admin?view=discord','PUT',auth,{revision:data.revision,policy:{start:toggles.start.checked,warning:toggles.warning.checked,urgent:toggles.urgent.checked,warningSeconds:w,urgentSeconds:u,channel:c,role:r,timings:{...(scheduleSupported?{briefingEnabled:scheduleToggles.briefingEnabled.checked,briefingHour:Number(briefingHour.value),briefingMinute:Number(briefingMinute.value),ocInterval:Number(ocInterval.value),ocRecruitment:scheduleToggles.ocRecruitment.checked,ocAttention:scheduleToggles.ocAttention.checked,ocCompleted:scheduleToggles.ocCompleted.checked}:{}),...(runtimeSupported?{activityEnabled:runtimeControls.activityEnabled.checked,activityInterval:Number(activityInterval.value),overdoseEnabled:runtimeControls.overdoseEnabled.checked,retaliationEnabled:runtimeControls.retaliationEnabled.checked}:{}),...(weeklySupported?{weeklyEnabled:weekly.checked,weeklyHour:Number(weeklyHour.value),weeklyMinute:Number(weeklyMinute.value)}:{}),...Object.fromEntries(Object.entries(extendedControls).map(([key,input])=>[key,input.checked]))}}});if(!current())return;if(!saved?.saved)throw Error(saved?.error||'Save not confirmed');const refreshed=await load();if(current()&&refreshed)status.textContent='Notification settings saved.';}
    catch(e){if(current(e))status.textContent=e.message||'Unable to save settings';}finally{busy=false;}
   },'sx-primary');saveButton.disabled=!policySupported;
  }
  await load();
 }

// Render only server-projected text; no remote HTML, images, mentions or clickable payload links.
function fsRenderDiscordPreviewCard(parent,result,make){
 const p=result?.payload;
 if(result?.delivery!=='not-sent'||!['example','cached'].includes(result.source)||!Array.isArray(p?.embeds)||p.embeds.length<1||p.embeds.length>10)throw Error('Embed preview unavailable on this CoreStaxx version.');
 const label=result.source==='example'?'Example data \u2014 not faction statistics':'Cached evidence \u2014 not a delivery confirmation';
 make('p',label,parent,'sx-caption');
 const safe=(value,limit)=>typeof value==='string'?value.slice(0,limit):'';
 const plain=value=>value.replace(/<t:(\d{1,12}):t>/g,(_,n)=>{
  const at=Number(n)*1000;if(!Number.isFinite(at)||at>8.64e15)return 'Time unavailable';
  return new Date(at).toISOString().slice(11,16);
 });
 const text=(container,value,limit)=>{
  const lines=plain(safe(value,limit)).split('\n');
  for(const line of lines){
   const row=make('div',null,container);
   for(const part of line.split(/(\*\*[^*]+\*\*)/g)){
    if(part)make(part.startsWith('**')&&part.endsWith('**')?'strong':'span',part.startsWith('**')&&part.endsWith('**')?part.slice(2,-2):part,row);
   }
  }
 };
 if(safe(p.content,2000))text(make('div',null,parent,'sx-caption'),p.content,2000);
 for(const e of p.embeds){
  if(!e||typeof e!=='object')continue;
  const card=make('section',null,parent,'fs-admin-block');
  if(Number.isInteger(e.color)&&e.color>=0&&e.color<=0xffffff)card.style.borderLeft='4px solid #'+e.color.toString(16).padStart(6,'0');
  if(safe(e.title,256))make('h4',safe(e.title,256),card);
  if(safe(e.description,4096))text(make('div',null,card),e.description,4096);
  const fields=Array.isArray(e.fields)?e.fields.slice(0,25):[];
  let grid=null;
  for(const f of fields){
   if(!f||!safe(f.name,256))continue;
   if(f.inline!==false&&!grid)grid=make('div',null,card,'sx-grid');
   if(f.inline===false)grid=null;
   const field=make('section',null,grid||card,'fs-admin-block');
   make('strong',safe(f.name,256),field);text(field,f.value,1024);
  }
  if(safe(e.footer?.text,2048))make('p',safe(e.footer.text,2048),card,'sx-caption');
 }
}
function fsMountDiscordEmbedPreview({reports,select,auth,current,activityInterval}){
 const section=make('section',null,reports,'fs-admin-block');
 make('h4','Embed preview',section);
 make('p','Preview the actual Discord report layout without posting, changing settings or sending pings.',section,'sx-caption');
 const kind=select(section,'Report',[['dashboard','Activity dashboard'],['daily','Daily briefing'],['weekly','Weekly report']],'dashboard');
 const mode=select(section,'Preview data',[['sample','Example data'],['cached','Cached dashboard evidence']],'sample');
 const notice=make('p','Choose a report and preview it.',section,'sx-caption');notice.setAttribute('role','status');
 const output=make('div',null,section);
 let loading=false,ticket=0;
 function reset(){
  ticket++;output.replaceChildren();notice.textContent='Settings changed. Select Preview embed to refresh.';
  mode.disabled=kind.value!=='dashboard';if(mode.disabled)mode.value='sample';
 }
 kind.addEventListener('change',reset);mode.addEventListener('change',reset);activityInterval.addEventListener('change',reset);
 const action=button('Preview embed',section,async()=>{
  if(loading||!current()||!section.isConnected)return;
  const selected=kind.value,source=mode.value,interval=activityInterval.value;
  if(!['dashboard','daily','weekly'].includes(selected)||!['sample','cached'].includes(source)||source==='cached'&&selected!=='dashboard')return;
  if(selected==='dashboard'&&!['60','120'].includes(interval)){notice.textContent='Dashboard interval unavailable. Refresh verified settings first.';return;}
  const request=++ticket;loading=true;action.disabled=true;output.replaceChildren();notice.textContent='Preparing preview...';
  try{
   const result=await v3('admin?view=discord-preview&kind='+selected+'&mode='+source+'&interval='+(['60','120'].includes(interval)?interval:'120'),'GET',auth);
   if(!current()||!section.isConnected||request!==ticket)return;
   if(result?.kind!==selected||result?.source!==(source==='sample'?'example':'cached'))throw Error('Preview not supported by the connected CoreStaxx version.');
   fsRenderDiscordPreviewCard(output,result,make);notice.textContent='Preview only \u2014 nothing sent.';
  }catch(e){if(current(e)&&section.isConnected&&request===ticket){output.replaceChildren();notice.textContent=e.message||'Preview unavailable.';}}
  finally{loading=false;action.disabled=false;}
 });
}
