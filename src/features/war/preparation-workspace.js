function renderWarTemplateReadiness(parent){
 const box=make('section',null,parent,'sx-card fs-war-template-readiness');
 const {actions,refresh}=fsToolbar(box,'Preparation actions',()=>void load(true,false),{topLevel:true});
 const warId=verified.war.warId,player=verified.id,epoch=featureEpoch,leader=canViewWarReadiness(verified),manual=fsWarPrepManual(player,warId);
 const status=make('p','Checking official war template and your equipment...',box,'sx-caption');status.setAttribute('role','status');
 const content=make('div',null,box),auth=session.token;
 let official=null,template=null,equipment=null,stock=null,stockError='',equipmentError='',descriptions=new Map(),busy=false,last=0,serial=0;
 const live=()=>box.isConnected&&fsUiValid()&&!usualWarView&&session.token===auth&&verified.id===player&&verified.war?.warId===warId&&featureEpoch===epoch&&verified.permissions.includes('war');
 const readOverride=()=>fsSharedPrepCurrent()?.template??'auto';
 const readTarget=()=>fsSharedPrepCurrent()?.energyTarget??1000;
 let publishing=false,publishMessage='';
 const expanded=new Set();
 function fold(host,key,label){const d=make('details',null,host,'fs-war-prep-fold');d.open=expanded.has(key);make('summary',label,d);d.addEventListener('toggle',()=>{if(d.isConnected){if(d.open)expanded.add(key);else expanded.delete(key);}});return d;}
 function draw(){
  if(!live())return;content.replaceChildren();const effective=fsWarTemplateEffective(fsSharedPrepCurrent()?fsWarPrepSelectTemplate(null,null):template,readOverride()),kind=fsWarTemplateKind(effective),energyTarget=readTarget(),frying=kind==='frying';
  const hero=make('section',null,content,'fs-war-template-hero');hero.dataset.tone=kind==='unknown'?'warn':frying?'danger':'neutral';
  make('strong',fsWarTemplateName(effective),hero,'sx-title');
  make('p',(effective?.source||'Template source unavailable')+(official?.id?' | Official war #'+official.id+(official.opponentName?' vs '+official.opponentName:''):' | Current match not independently verified'),hero,'sx-caption');
  if(frying)make('p','All your damaging hits in a winning attack must use a frying pan. Non-qualifying attacks do not add war score.',hero,'fs-war-template-warning');
  else if(kind==='unknown')make('p','Template is unverified. Do not assume standard rules; refresh before attacking.',hero,'fs-war-template-warning');
  const officialDescription=(effective?.rules||[]).map(x=>descriptions.get(x)).filter(Boolean).join(' ');if(officialDescription)make('p',officialDescription,hero,'sx-caption');
  if(leader){
   const settings=fold(content,'settings','Leadership settings');const controls=make('div',null,settings,'fs-war-prep-leadership'),select=make('select',null,controls);select.setAttribute('aria-label','War template override');
   for(const [value,label] of [['auto','Official template (automatic)'],['frying','Frying Pans'],['day','Day War'],['reduced','50% Reduced score'],['standard','Standard ranked war']]){const option=make('option',label,select);option.value=value;}select.value=readOverride();
   const shared=fsSharedPrepCurrent(),revision=shared?.revision;
   const energy=make('input',null,controls);energy.type='number';energy.min='0';energy.max='5000';energy.step='25';energy.value=String(energyTarget);energy.setAttribute('aria-label','Leadership energy target');
   const save=button('Publish to faction',controls,async()=>{if(publishing||!live()||!shared)return;publishing=true;save.disabled=select.disabled=energy.disabled=true;try{await fsPublishSharedPrep(select.value,fsWarPrepEnergyTarget(energy.value),revision);publishMessage='Published to faction.';}catch(e){publishMessage=e?.status===409?'Settings changed; review and publish again.':'Publication failed; no change confirmed.';await fsReadSharedPrep(true);}finally{publishing=false;if(live())draw();}});
   select.disabled=energy.disabled=save.disabled=!shared||publishing;
   const officialRefreshButton=button('Refresh official rules',controls,()=>void load(true,true));officialRefreshButton.disabled=!shared||publishing;
   make('small',publishMessage||(shared?'Automatic official rules are shared with all members. Publish only to override them or change the energy target.':'Shared settings unavailable; publishing disabled.'),controls,'sx-caption');
  }
  if(!fsSharedPrepCurrent())make('p','Shared settings unverified; showing default energy target only.',content,'sx-warn');
  const checks=make('section',null,content,'fs-war-prep-checklist');
  const relevant=frying,eqState=check=>fsWarPrepEquipmentState(kind,equipment,check);
  const resources=freshWarResources(),stack=warStackSummary(resources),energy=stack.energy,energyReady=energy!==null&&energy>=energyTarget;
  const phase=warMode(verified.war),discord=fsUiActionValue('discord-personal','discord');
  const tasks=[],add=(id,label,state,detail,actions,manualKey=null)=>tasks.push({id,label,state,detail,actions,manualKey});
  const inventory=host=>link('Open Torn items','item.php',host);
  const refreshEquipment=host=>button('Recheck equipment',host,()=>void load(true,false));
  const itemsAndCheck=host=>{inventory(host);refreshEquipment(host);};
  const manualState=k=>manual[k]===true?'ready':'action';
  add('owned','Acquire a frying pan',eqState('owned'),equipment?.owned===true?'Frying pan ownership verified.':equipment?.owned===false?'No frying pan found. Check the faction armoury or acquire one.':'Ownership not yet verified. An equipped frying pan also proves ownership for this check.',host=>{inventory(host);link('Open faction','factions.php?step=your&type=1',host);refreshEquipment(host);});
  add('equipped','Equip your frying pan',eqState('equipped'),equipment?.equipped===true?'Frying pan verified in the Melee slot.':equipment?.equipped===false?'Equip your frying pan in the Melee slot.':'Waiting for equipment verification.',itemsAndCheck);
  const temp=equipment?.temporary||[],tempState=eqState('temporary');
  add('temporary','Temporary item compatibility',tempState,temp.length?temp.map(x=>x.name+' \u2014 '+(x.classification==='safe'?'non-damaging / permitted':x.classification==='damage'?'damaging / do not use on scoring attacks':'unverified')).join('; '):equipment?.state==='unverified'?'Equipment verification pending.':'No temporary item equipped; optional.',host=>{itemsAndCheck(host);const guide=make('details',null,host,'fs-war-prep-fold');make('summary','See all temporary items',guide);make('p','Permitted: '+FS_WAR_TEMP_SAFE.join(', '),guide,'sx-good');make('p','Damaging \u2014 do not use on scoring attacks: '+FS_WAR_TEMP_DAMAGE.join(', '),guide,'sx-warn');const source=make('a','Torn Wiki: temporary items',guide);source.href='https://wiki.torn.com/wiki/Temporary';});
  add('rules','Read war instructions',manualState('rules'),kind==='unknown'?'Official rules are not verified. Refresh before attacking.':frying?'All damaging hits in a winning attack must use a frying pan.':'Follow the official matched template.',host=>{const ul=make('ul',null,host,'fs-readable-list');for(const text of fsWarTemplateStrategy(kind,energyTarget))make('li',text,ul);},'rules');
  // Medical stock is a leadership responsibility, not a personal readiness gate.
  add('cooldown','Check drug cooldown',stack.drug==='Unknown'?'unknown':'ready',stack.drug==='Unknown'?'Live cooldown unavailable. Refresh personal resources.':'Current drug cooldown: '+stack.drug,host=>{inventory(host);if(verified.permissions.includes('personal'))button('Refresh resources',host,async()=>{await refreshWarResources(true);if(live())draw();});});
  add('availability','Confirm war availability',fsWarAvailabilityState(player,warId),'War starts '+fsWarLocalTime(verified.war.startAt)+' (your local time) \u00b7 in '+warTime(verified.war.startAt)+'. Submit your actual availability in the shared roll call below.',host=>{button('Open war availability',host,()=>{const target=parent.querySelector('.fs-roll-call');if(target)target.scrollIntoView({block:'start',behavior:'smooth'});});});
  add('discord','Verify Discord',discord?.n===0?'ready':discord?.n===1?'action':'unknown',discord?.note||'Discord link status has not been verified.',host=>{if(fsUiAllowed('@settings'))button('Open Discord verification',host,()=>void fsUiGo({key:'@settings',tab:'discord'}));button('Recheck Discord',host,async()=>{try{await fsUiReadActionSource('discord-personal',true);}catch{}if(live())draw();});});
  add('energy','Stack to '+energyTarget+' E',energyReady?'ready':phase==='preparing'?'later':energy===null?'unknown':'action',energy===null?'Live energy unavailable.':energy+' / '+energyTarget+' E'+(phase==='preparing'?' \u00b7 Stacking starts in '+warTime(verified.war.stackAt):' \u00b7 '+Math.max(0,energyTarget-energy)+' E remaining'),host=>{inventory(host);if(verified.permissions.includes('personal'))button('Refresh energy',host,async()=>{await refreshWarResources(true);if(live())draw();});});
  const applicable=tasks.filter(t=>t.state!=='na'),done=applicable.filter(t=>t.state==='ready'),todo=applicable.filter(t=>t.state!=='ready'&&t.state!=='later'),later=applicable.filter(t=>t.state==='later');
  const complete=!!fsSharedPrepCurrent()&&kind!=='unknown'&&applicable.every(t=>t.state==='ready'),knownEquipment=kind!=='unknown'&&(!relevant||!!equipment&&equipment.state!=='unverified');
  const progress=make('div',null,checks,'fs-war-prep-progress');
  make('strong',done.length+' of '+applicable.length+' requirements complete',progress);
  const track=make('progress',null,progress);track.max=Math.max(1,applicable.length);track.value=done.length;track.setAttribute('aria-label','Preparation progress');
  function renderTask(host,t){
   const d=fold(host,t.id,'');d.classList.add('fs-war-prep-task');d.dataset.state=t.state;
   const heading=d.firstElementChild;make('strong',t.state==='ready'?'\u2713':t.state==='action'?'!':t.state==='later'?'\u25f7':'?',heading,'fs-war-prep-task-icon');make('span',t.label,heading);make('span','\u203a',heading,'fs-war-prep-chevron');
   const body=make('div',null,d,'fs-war-prep-task-body');make('p',t.detail,body,'sx-caption');const actions=make('div',null,body,'fs-war-prep-task-actions');t.actions?.(actions);
   if(t.manualKey){const confirm=button(t.state==='ready'?'Mark as needing attention':'Confirm completed',actions,()=>{manual[t.manualKey]=t.state!=='ready';if(!fsWarPrepSave(player,warId,manual)){manual[t.manualKey]=t.state==='ready';make('p','Unable to save confirmation.',body,'sx-warn');return;}expanded.delete(t.id);draw();},'sx-primary');if(t.id==='rules'&&kind==='unknown')confirm.disabled=true;}
  }
  if(todo.length){make('h3','Requires attention ('+todo.length+')',checks);for(const task of todo)renderTask(checks,task);}
  if(later.length){make('h3','Coming up',checks);for(const task of later)renderTask(checks,task);}
  if(done.length){const completed=fold(checks,'completed','Completed ('+done.length+')');for(const task of done)renderTask(completed,task);}
  const summary=make('p',complete?'Ready for this war template':kind==='unknown'?'War rules unverified - refresh before attacking':!knownEquipment?'Equipment verification incomplete':todo.length?todo.length+' requirement'+(todo.length===1?' needs':'s need')+' attention':later.length?'Preparation on track - stacking begins later':'Shared settings unverified',content,complete?'sx-good':'sx-warn');summary.classList.add('fs-war-prep-summary');
  fsWarPrepBarState={warId,frying,state:complete?'ready':knownEquipment?'action':'unknown',message:equipment?.message||'Open War preparation and refresh'};
  if(equipment?.checkedAt)make('p','Equipment last verified '+stamp(equipment.checkedAt)+(equipment.cached?' (cached; refresh pending)':''),content,'sx-caption');
  if(equipmentError)make('p',equipmentError+(equipment?.lastKnown?.equipped===true&&equipment.equipped!==true?' Last verified: frying pan equipped.':''),content,'sx-caption');
  const strategy=make('details',null,content,'fs-visual-section');make('summary','Template strategy',strategy);const list=make('ul',null,strategy,'fs-readable-list');for(const item of fsWarTemplateStrategy(kind,energyTarget))make('li',item,list);
  if(leader){
   const admin=fold(content,'admin','Leadership tools');const armoury=make('section',null,admin,'fs-war-prep-armoury');make('h3','Faction armoury',armoury);
   if(stock&&fsSharedPanStock({panStock:stock})){make('p',stock.available+' available | '+stock.loaned+' loaned | '+stock.total+' observed',armoury);make('small','CoreStaxx stock checked '+fsWarLocalTime(stock.at),armoury,'sx-caption');if(stock.loans.length)make('small','Loans: '+stock.loans.map(x=>x.name).join(', '),armoury,'sx-caption');}
   else make('p','Armoury stock unverified. '+(stockError||'Faction inventory data unavailable.'),armoury,'sx-caption');
   if(frying){
    const compliance=make('section',null,admin,'fs-war-prep-compliance');make('h3','Recorded attack compliance',compliance);const output=make('div',null,compliance);
    const check=button('Check recent qualifying attacks',compliance,async()=>{
     if(check.disabled||!live())return;check.disabled=true;output.replaceChildren();make('p','Reading official faction attacks and attack logs...',output,'sx-caption');
     try{
      const from=Math.floor(Math.max(Number(official?.start||verified.war.startAt/1000)||0,0)),body=await fsReadTornUrl('https://api.torn.com/v2/faction/attacks?filters=outgoing&limit=20&sort=DESC'+(from?'&from='+from:''));if(!live())return;
      const attacks=(Array.isArray(body?.attacks)?body.attacks:[]).filter(a=>a?.is_ranked_war===true&&Number(a?.attacker?.faction?.id)===faction&&Number(a?.defender?.faction?.id)===Number(verified.war.opponentId)&&Number(a?.respect_gain)>0).slice(0,10);
      const reports=await Promise.all(attacks.map(async a=>{try{return [a,fsFryingAttackCompliance(a,await fsReadTornUrl('https://api.torn.com/v2/torn/attacklog?strip_tags=true&log='+encodeURIComponent(a.code)))]}catch{return [a,{state:'unverified',hits:0,wrong:[],message:'Attack log unavailable.'}]}}));if(!live())return;
      output.replaceChildren();if(!reports.length){make('p','No supported successful outgoing ranked-war attacks were returned.',output,'sx-caption');return;}
      for(const [a,result] of reports){const row=make('div',null,output,'fs-war-prep-attack');row.dataset.state=result.state;make('strong',result.state==='compliant'?'Compliant':result.state==='noncompliant'?'Non-compliant':'Unverified',row);make('span',(a.attacker?.name||'#'+a.attacker?.id)+' -> '+(a.defender?.name||'#'+a.defender?.id),row);make('small',result.message,row,'sx-caption');}
      make('p','Only attacks with official ranked-war, faction, result and per-hit weapon evidence are classified. Missing logs remain unverified.',output,'sx-caption');
     }catch(e){output.replaceChildren();make('p',e?.apiCode===16||e?.status===403?'A Limited key with faction attack access is required.':'Attack compliance data unavailable; no attack was classified.',output,'sx-warn');}
     finally{check.disabled=false;}
    });
   }
  }
  status.textContent='Checked '+stamp(last)+(official?.id&&official.id!==warId?' | Official API returned a different current war.':'')+(readOverride()!=='auto'?' | Inner Circle override active.':'');
 }
 async function load(force=false,officialRefresh=false){
  if(!live()||busy||publishing||!force&&Date.now()-last<60000)return;busy=true;refresh.disabled=true;const token=++serial;
  try{
   await fsReadSharedPrep(force);if(!live())return;
   if(officialRefresh&&leader&&fsSharedPrepCurrent())try{await fsRefreshOfficialPrep();publishMessage='Official rules refreshed for faction.';}catch(e){publishMessage=e?.status===429?'Official rules refresh already requested this minute.':'Official refresh unavailable; existing settings unchanged.';}if(!live())return;
   const shared=fsSharedPrepCurrent();
   equipment=await fsReadWarPrepEquipment(player,warId,force);if(!live()||token!==serial)return;
   equipmentError=equipment.error||'';
   const tasks=[shared?Promise.resolve(fsCentralWarTemplate()?{id:warId,template:fsCentralWarTemplate(),opponentName:verified.war.opponentName}:null):fsWarPrepOfficialMatch(warId,verified.war.opponentId),descriptions.size?Promise.resolve(null):fsReadPublicReference('rankedwartemplates',()=>fsReadTornUrl('https://api.torn.com/v2/torn/rankedwartemplates'),live).then(r=>r.body),...(leader?[Promise.resolve(fsSharedPanStock(shared))]:[]),fsUiReadActionSource('discord-personal',false)];
   const result=await Promise.allSettled(tasks);if(!live()||token!==serial)return;
   official=result[0].status==='fulfilled'?result[0].value:null;
   template=fsWarPrepSelectTemplate(official?.template,verified.war?.template);
   if(result[1].status==='fulfilled'&&result[1].value)descriptions=new Map([...(result[1].value?.rankedwartemplates?.modes||[]),...(result[1].value?.rankedwartemplates?.rules||[])].filter(x=>typeof x?.name==='string').map(x=>[x.name,String(x.description||'')]));
   const failureText=result=>{const e=result?.reason;return Number(e?.apiCode)===16||e?.status===403?'API key lacks required access.':e?.retryable||e?.status===429?'API budget or cooldown; retry later.':Number.isSafeInteger(e?.apiCode)?'Torn API error '+e.apiCode+'.':'No verified response; retry refresh.';};
   if(leader){stock=result[2]?.status==='fulfilled'?result[2].value:null;stockError=stock?'':'Awaiting verified CoreStaxx armoury stock.';}
   last=Date.now();draw();
  }finally{busy=false;refresh.disabled=false;}
 }
 void load(true);return {updateAvailability:()=>{if(live()&&last)draw();},tick:()=>{if(live()&&Date.now()-last>=60000)void load();}};
}

function canViewWarReadiness(member){
 return !!member?.groups?.some(g=>g==='inner_circle'||g==='leadership')&&['war','stats_all','activity_all','reports','review'].every(p=>member.permissions?.includes(p));
}
