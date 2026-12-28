const fsDiscordSettings=make('section',null,identityBox,'fs-settings-section');
make('h3','Personal Discord settings',fsDiscordSettings);
make('p','Manage account linking, private reminders and optional public recognition. Faction-wide alerts and reports are managed in Leadership > Discord.',fsDiscordSettings,'sx-caption');
const fsDiscordPanel=make('div',null,fsDiscordSettings);fsDiscordPanel.hidden=true;
let fsDiscordBusy=null,fsDiscordRequest=0;
async function fsLoadDiscordSettings(body=null){
 if(identityBox.hidden||fsDiscordPanel.hidden||!fsDiscordPanel.isConnected)return;
 const auth=session?.token,epoch=connectionEpoch,actor=identity?.id,scope=accessSignature(verified);
 if(fsDiscordBusy?.current())return;
 const request=++fsDiscordRequest;
 fsDiscordPanel.replaceChildren();
 if(!auth||!actor||verified?.id!==actor||!(session.expires>Date.now())){make('p','Connect to FactionStaxx first.',fsDiscordPanel,'sx-warn');return;}
 // Never adopt a newer account, grant or session for an earlier control.
 function current(error){
  if(request!==fsDiscordRequest||identityBox.hidden||fsDiscordPanel.hidden||!fsDiscordPanel.isConnected)return false;
  if(error?.status!==401&&error?.status!==403&&session?.token===auth&&session.expires>Date.now()&&connectionEpoch===epoch&&identity?.id===actor&&verified?.id===actor&&accessSignature(verified)===scope)return true;
  fsDiscordRequest++;fsDiscordPanel.replaceChildren();
  make('p','Account access changed. Reopen Discord settings.',fsDiscordPanel,'sx-warn');
  return false;
 }
 const reload=payload=>{if(current())void fsLoadDiscordSettings(payload)};
 fsDiscordBusy={request,current};
 make('p',body?'Saving...':'Loading...',fsDiscordPanel,'sx-caption');
 try{
  const data=await v3('discord-personal',body?'PUT':'GET',auth,body);
  if(!current())return;
  if(typeof data?.linked!=='boolean')throw Error('Discord settings unavailable; the backend may still be updating.');
  fsUiSyncOwner();fsUiActionRemember('discord-personal',data);
  fsDiscordPanel.replaceChildren();
  const status=make('p',data.linked?'Torn Discord account linked':'Discord not linked',fsDiscordPanel,'sx-caption fs-discord-link-status');status.dataset.linked=String(data.linked);status.setAttribute('role','status');
  if(!data.enabled)make('p','Personal Discord service is currently disabled.',fsDiscordPanel,'sx-warn');
  if(!data.linked){
   make('p','Link Discord in Torn first. FactionStaxx verifies your own account; no manual Discord ID is needed.',fsDiscordPanel,'sx-caption');
   if(data.enabled)button('Verify and link my Discord',fsDiscordPanel,()=>reload({type:'link'}),'sx-primary');
  }else{
   if(typeof data.muted==='boolean'){
    const host=make('section',null,fsDiscordPanel,'fs-settings-section');make('h4','Notification delivery',host);
    const row=make('label',null,host,'fs-setting-row'),copy=make('span',null,row,'fs-pref-copy');make('strong','Mute all private reminders',copy);make('small','Keep your individual preferences; pause all FactionStaxx reminder DMs, including competition verification.',copy,'sx-caption');
    const mute=make('input',null,row);mute.type='checkbox';mute.checked=data.muted;mute.disabled=!data.enabled;mute.setAttribute('role','switch');
    make('p','Quiet hours use Torn City Time (UTC), including overnight periods. Faction channel posts are unaffected.',host,'sx-caption');
    const hours=make('div',null,host,'sx-grid');function quietSelect(label,value){const field=make('label',label,hours,'sx-field'),s=make('select',null,field);s.setAttribute('aria-label',label);const off=make('option','Off',s);off.value='';for(let h=0;h<24;h++){const o=make('option',String(h).padStart(2,'0')+':00',s);o.value=String(h);}s.value=Number.isInteger(value)?String(value):'';s.disabled=!data.enabled;return s;}
    const start=quietSelect('Quiet hours start (TCT)',data.quietStart),end=quietSelect('Quiet hours end (TCT)',data.quietEnd),feedback=make('p','',host,'sx-caption');feedback.setAttribute('role','status');
    if(data.enabled)button('Save delivery settings',host,()=>{const a=start.value===''?null:Number(start.value),b=end.value===''?null:Number(end.value);if((a===null)!==(b===null)||a!==null&&a===b){feedback.textContent='Choose two different hours, or set both to Off.';return;}reload({type:'delivery_preferences',muted:mute.checked,quietStart:a,quietEnd:b});},'sx-primary');
   }
   const reminderHost=make('section',null,fsDiscordPanel,'fs-settings-section');make('h4','Reminders and recognition',reminderHost);
   const preferences={};
   for(const [key,title,description] of [['energy','Energy reminder','Private DM when recorded energy reaches 90% capacity.'],['drug','Drug cooldown','Private DM when the recorded cooldown is due.'],['recognition','Public recognition','Allow your Torn name in the daily faction briefing. Optional; off by default.']]){
    const row=make('label',null,reminderHost,'fs-setting-row'),copy=make('span',null,row,'fs-pref-copy');make('strong',title,copy);make('small',description,copy,'sx-caption');
    const input=make('input',null,row);input.type='checkbox';input.setAttribute('role','switch');input.checked=data[key]===true;
    input.disabled=!data.enabled||(key!=='recognition'&&!data.resourceRemindersAvailable&&!input.checked);
    preferences[key]=input;
   }
   if(!data.resourceRemindersAvailable||!resourceConsentFor(identity?.id))make('p','Energy and cooldown reminders need resource sharing enabled and fresh readings. They may not arrive while you are offline.',reminderHost,'sx-warn');
   if(data.enabled)button('Save Discord preferences',reminderHost,()=>reload({type:'preferences',revision:data.revision,energy:preferences.energy.checked,drug:preferences.drug.checked,recognition:preferences.recognition.checked}),'sx-primary');
   const opsHost=make('section',null,fsDiscordPanel,'fs-settings-section');
   make('h4','Operational reminders',opsHost);
   const opsBody=make('div',null,opsHost);
   let opsBusy=false;
   async function loadOps(body=null){
    if(opsBusy||!current()||!opsHost.isConnected)return;
    opsBusy=true;opsBody.replaceChildren();make('p',body?'Saving...':'Loading...',opsBody,'sx-caption');
    try{
     const ops=await v3('discord-personal?view=operations',body?'PUT':'GET',auth,body);
     if(!current()||!opsHost.isConnected)return;
     opsBody.replaceChildren();
     if(!ops?.linked||!ops.enabled){make('p','Operational reminders unavailable.',opsBody,'sx-warn');return;}
     const controls={};
     for(const [key,title,description] of [['oc','My organised crime','Notify me when my OC timer is complete and slots are filled.'],['orders','Leadership instructions','Notify me when a new applicable war order is recorded.']]){
      const row=make('label',null,opsBody,'fs-setting-row'),copy=make('span',null,row,'fs-pref-copy');make('strong',title,copy);make('small',description,copy,'sx-caption');
      const input=make('input',null,row);input.type='checkbox';input.setAttribute('role','switch');input.checked=ops[key]===true;
      input.disabled=key==='orders'&&!ops.warAllowed&&!input.checked;controls[key]=input;
     }
     button('Save operational reminders',opsBody,()=>void loadOps({revision:ops.revision,oc:controls.oc.checked,orders:controls.orders.checked}),'sx-primary');
     make('p','Competition verification reminders are automatic for enrolled members with a linked Discord account, subject to mute and quiet hours. Verification itself remains mandatory.',opsBody,'sx-caption');
     if(body)make('p','Operational reminders saved.',opsBody,'sx-caption');
    }catch(e){if(current(e)&&opsHost.isConnected){opsBody.replaceChildren();make('p',e.message||'Operational reminders unavailable.',opsBody,'sx-warn');button('Retry',opsBody,()=>void loadOps());}}
    finally{opsBusy=false;}
   }
   button('Manage OC, war and competition reminders',opsHost,()=>void loadOps());
   const warHost=make('section',null,fsDiscordPanel,'fs-settings-section');
   make('h4','Personal war reminders',warHost);
   const warBody=make('div',null,warHost);let warBusy=false;
   async function loadWarPrefs(body=null){
    if(warBusy||!current()||!warHost.isConnected)return;
    warBusy=true;warBody.replaceChildren();make('p',body?'Saving...':'Loading...',warBody,'sx-caption');
    try{
     const war=await v3('discord-personal?view=war',body?'PUT':'GET',auth,body);
     if(!current()||!warHost.isConnected)return;
     warBody.replaceChildren();
     if(!war?.linked||!war.enabled){make('p','War reminders unavailable.',warBody,'sx-warn');return;}
     const controls={};
     for(const [key,title,description] of [['stacking','Stacking forecast','Notify me when my stack is ready or the forecast becomes tight or at risk.'],['targets','Assigned primary target','Notify me when fresh verified data suggests my assigned primary is available in my location.']]){
      const row=make('label',null,warBody,'fs-setting-row'),copy=make('span',null,row,'fs-pref-copy');make('strong',title,copy);make('small',description,copy,'sx-caption');
      const input=make('input',null,row);input.type='checkbox';input.setAttribute('role','switch');input.checked=war[key]===true;input.disabled=!war.warAllowed&&!input.checked;controls[key]=input;
     }
     make('p','Requires current war access, consented resource data and fresh evidence. Target alerts do not guarantee availability or a successful attack.',warBody,'sx-caption');
     button('Save war reminders',warBody,()=>void loadWarPrefs({revision:war.revision,stacking:controls.stacking.checked,targets:controls.targets.checked}),'sx-primary');
     if(body)make('p','War reminders saved.',warBody,'sx-caption');
    }catch(e){if(current(e)&&warHost.isConnected){warBody.replaceChildren();make('p',e.message||'War reminders unavailable.',warBody,'sx-warn');button('Retry',warBody,()=>void loadWarPrefs());}}
    finally{warBusy=false;}
   }
   button('Manage personal war reminders',warHost,()=>void loadWarPrefs());
   const reportHost=make('section',null,fsDiscordPanel,'fs-settings-section');
   make('h4','Daily personal report',reportHost);
   make('p','Optional private summary of your recorded training, drug use, refills and attacks. Sent during peacetime, between 08:00 and 22:00 TCT, subject to your mute and quiet hours. Missing data is shown as unavailable, not zero.',reportHost,'sx-caption');
   const reportBody=make('div',null,reportHost);let reportBusy=false;
   async function loadReport(body=null){
    if(reportBusy||!current()||!reportHost.isConnected)return;
    reportBusy=true;reportBody.replaceChildren();make('p',body?'Saving report preference...':'Checking report availability...',reportBody,'sx-caption');
    try{
     const report=await v3('discord-personal?view=report',body?'PUT':'GET',auth,body);
     if(!current()||!reportHost.isConnected)return;
     reportBody.replaceChildren();
     if(report?.linked!==true||typeof report.available!=='boolean'||typeof report.optedIn!=='boolean'||!Number.isSafeInteger(report.revision)||report.revision<0){make('p','Personal reports are not available on this backend yet.',reportBody,'sx-caption');return;}
     if(body&&(report.optedIn!==body.optedIn||report.revision<body.revision)){
      make('p','Report preference not confirmed. Reload before changing it again.',reportBody,'sx-warn');
      button('Retry report settings',reportBody,()=>void loadReport());return;
     }
     const row=make('label',null,reportBody,'fs-setting-row'),copy=make('span',null,row,'fs-pref-copy');make('strong','Receive my daily report',copy);make('small',report.optedIn?'Opted in':'Off - no daily report DMs',copy,'sx-caption');
     const input=make('input',null,row);input.type='checkbox';input.setAttribute('role','switch');input.checked=report.optedIn;input.disabled=!report.available&&!report.optedIn;
     if(!report.available)make('p','Report delivery is currently unavailable. You can still withdraw existing consent.',reportBody,'sx-caption');
     if(report.available||report.optedIn)button('Save report preference',reportBody,()=>{if(!input.isConnected||(!report.available&&input.checked))return;void loadReport({type:'report_preferences',revision:report.revision,optedIn:input.checked});},'sx-primary');
     if(body)make('p','Report preference saved.',reportBody,'sx-caption');
    }catch(e){if(current(e)&&reportHost.isConnected){reportBody.replaceChildren();make('p',body?'Report preference not confirmed. Reload before changing it again.':'Personal reports unavailable.',reportBody,'sx-warn');button('Retry report settings',reportBody,()=>void loadReport());}}
    finally{reportBusy=false;}
   }
   void loadReport();
   const linkHost=make('section',null,fsDiscordPanel,'fs-settings-section');make('h4','Account link',linkHost);
   button('Unlink Discord',linkHost,()=>{if(current()&&confirm('Remove your Discord link, personal reminders, daily report and recognition consent?'))reload({type:'unlink'});},'fs-settings-danger');
  }
  if(body)status.textContent=data.linked?'Discord settings saved.':'Discord account is not linked.';
 }catch(e){if(current(e)){fsDiscordPanel.replaceChildren();make('p',e.message||'Discord settings unavailable.',fsDiscordPanel,'sx-warn');button('Reload settings',fsDiscordPanel,()=>reload());}}
 finally{if(fsDiscordBusy?.request===request)fsDiscordBusy=null;}
}
const fsDiscordOpen=button('Manage Discord notifications',fsDiscordSettings,()=>{if(fsUiAllowed('@settings')){void fsUiGo({key:'@settings',tab:fsDiscordPanel.hidden?'discord':'notifications'});return;}fsDiscordPanel.hidden=!fsDiscordPanel.hidden;if(!fsDiscordPanel.hidden)void fsLoadDiscordSettings();else{fsDiscordRequest++;fsDiscordPanel.replaceChildren();}});
