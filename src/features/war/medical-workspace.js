function fsRenderWarMedical(host,player,warId,live){
 const auth=session?.token,authorized=()=>live()&&session?.token===auth&&canViewWarMedical(verified);
 if(!authorized())return;
 const key=player+':'+warId+':'+connectionEpoch+':'+accessSignature(verified);
 if(fsWarMedicalViewCache?.key!==key)fsWarMedicalViewCache={key,at:0,data:null,pending:null,error:''};
 const c=fsWarMedicalViewCache;
 const section=make('section',null,host,'fs-war-prep-armoury');make('h3','War supplies readiness \u00b7 Inner Circle',section);
 const status=make('p','Read faction medical stock and roster.',section,'sx-caption');
 const output=make('div',null,section);
 const controls=make('div',null,section,'sx-tabs');const reload=button('Refresh medical readiness',controls,()=>void load(true));link('Open armoury','factions.php?step=your&type=1#/tab=armoury',controls);
 function draw(){
  if(!authorized()||!section.isConnected)return;output.replaceChildren();reload.disabled=!!c.pending;
  if(!c.data){status.textContent=c.error||'Stock not yet verified. Open this panel and check the armoury.';return;}
  const {members,overview}=c.data,totals=fsSharedMedicalStock(overview),policy={...FS_MEDICAL_DEFAULTS,...overview?.policy};status.textContent=(totals?'CoreStaxx stock checked '+fsWarLocalTime(overview.at):'Waiting for verified CoreStaxx stock')+' \u00b7 '+c.error;
  const diagnostic=fsMedicalCollectionView(overview);
  const health=make('section',null,output,'sx-card');make('h4','Shared stock collection',health);
  const labels={fresh:'Verified stock',partial:'Partial stock',stale:'Stock expired',invalid:'Invalid stock evidence',unavailable:'Stock unavailable',unsupported:'Older CoreStaxx response'};
  make('strong',labels[diagnostic.state],health,diagnostic.state==='fresh'?'sx-good':diagnostic.state==='unsupported'?'sx-caption':'sx-warn');
  make('p',diagnostic.at===null?'Stock observation unknown':'Stock observed '+fsWarLocalTime(diagnostic.at),health,'sx-caption');
  if(diagnostic.state!=='unsupported'){
   make('p','Last collection: '+diagnostic.attempt+(diagnostic.attemptAt===null?'':' | '+fsWarLocalTime(diagnostic.attemptAt)),health,'sx-caption');
   const budgetLabels={disabled:'Disabled',unavailable:'Unknown',available:'Available', 'background-limit':'Background limit reached',cooldown:'Cooldown'};
   make('p','Shared API budget: '+budgetLabels[diagnostic.budget]+(diagnostic.used===null?'':' | '+diagnostic.used+' / '+diagnostic.limit+' background reservations')+(diagnostic.budgetAt===null?'':' | observed '+fsWarLocalTime(diagnostic.budgetAt)),health,'sx-caption');
   if(diagnostic.retryAt!==null)make('p','Retry lease eligible '+fsWarLocalTime(diagnostic.retryAt)+'; actual refresh depends on budget and schedule.',health,'sx-caption');
   if(diagnostic.unknown.length)make('p','Not verified: '+diagnostic.unknown.join(', '),health,'sx-warn');
  }else make('p','Detailed collection diagnostics require the updated backend. Existing verified stock remains compatible.',health,'sx-caption');
  const settings=make('details',null,output,'fs-war-prep-fold');make('summary','War supplies targets and alerts',settings);
  const fields={};for(const [label,key] of FS_MEDICAL_TARGET_FIELDS){const row=make('label',label+(['trainingDays','stackingDays','refillDays'].includes(key)?'':key==='blood'?' per eligible member':' per member'),settings,'sx-row');const input=make('input',null,row);input.type='number';input.min='0';input.max='1000';input.value=String(policy[key]);fields[key]=input;}
  const label=make('label','Discord shortage notifications',settings,'sx-row'),notify=make('input',null,label);notify.type='checkbox';notify.checked=policy.notify;
  make('p',overview?.discordConfigured?'New shortages and verified replenishment notify; routine updates edit.':'Leadership medical Discord destination not configured.',settings,'sx-caption');
  const save=button('Save faction targets',settings,async()=>{if(!authorized())return;const next=Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v.value.trim()===''?NaN:Number(v.value)]));if(Object.values(next).some(n=>!Number.isInteger(n)||n<0||n>1000)){status.textContent='Enter whole numbers from 0 to 1000.';return;}save.disabled=true;try{const result=await v3('medical-readiness','PUT',auth,{...next,notify:notify.checked});if(authorized()){c.data.overview=result;draw();}}catch{if(authorized())status.textContent='Could not save shared medical targets.';}finally{save.disabled=false;}},'sx-primary');save.disabled=!overview;
  const summary=make('div',null,output,'sx-grid fs-medical-kpis');
  const metric=(label,value)=>{const tile=make('div',null,summary,'sx-card');make('small',label,tile,'sx-caption');make('strong',String(value),tile,'sx-number');};
  metric('Blood bags',totals?FS_WAR_BLOOD_TYPES.reduce((n,t)=>n+totals['Blood Bag : '+t],0):'Unknown');
  metric('Blood types reported',members?members.filter(m=>m.bloodType).length+' / '+members.length:'Unknown');
  metric('IV trained',members?members.filter(m=>m.iv===true).length+' / '+members.length:'Unknown');
  metric('Medical profiles',members?members.filter(m=>m.updatedAt).length+' / '+members.length:'Unknown');
  metric('IV not trained',members?members.filter(m=>m.iv===false).length:'Unknown');
  metric('IV unknown',members?members.filter(m=>m.iv==null).length:'Unknown');
  metric('Empty blood bags',totals?totals['Empty Blood Bag']:'Unknown');
  if(members?.length){
   const trained=members.filter(m=>m.iv===true).length,notTrained=members.filter(m=>m.iv===false).length;
   fsVisualBars(output,'Reported IV eligibility',[['Trained',trained,'#86efac'],['Not trained',notTrained,'#fbbf24'],['Unknown',members.length-trained-notTrained,'#94a3b8']],v=>fmt(v)+(v===1?' member':' members'),members.length);
  }
  make('h3','War supplies readiness',output);
  const shared=totals?overview?.summary:null,targets=shared?.targets;
  make('p','Shared reserves are planning allocations, not separate armoury inventories.',output,'sx-caption');
  if(targets){
   const stats=make('div',null,output,'sx-grid');
   for(const [label,value] of [['Days until war',targets.days??'No verified upcoming start'],['Training reserve days',targets.trainingDays],['War Xanax reserve',targets.warXanax],['Training Xanax reserve',targets.trainingXanax]]){
    const tile=make('div',null,stats,'sx-card');make('small',label,tile,'sx-caption');make('strong',String(value),tile,'sx-number');
   }
   make('p','Consumption: '+shared.usageDays+' complete days in the last seven. Estimates use recorded faction use; three complete days required.',output,'sx-caption');
   for(const r of shared.supply||[]){
    const card=make('div',null,output,'sx-card fs-medical-stock-card'),row=make('div',null,card,'sx-row');make('strong',r.name,row);
    card.dataset.stockState=!Number.isFinite(r.stock)||!Number.isFinite(r.target)||!Number.isFinite(r.missing)?'unknown':r.missing>0?'short':r.target>0?'ready':'paused';
    make('span',r.stock===null?'Unknown':r.stock.toLocaleString('en-GB')+' in stock',row,'sx-caption');
    make('p',r.stock===null?'Stock not verified':r.stock+' / '+r.target+' \u00b7 '+(r.missing?'Short '+r.missing:r.target?'Target met':'Target disabled'),card,r.stock===null||r.missing?'sx-warn':'sx-good');
    if(r.target&&r.stock!==null){const bar=make('progress',null,card);bar.max=r.target;bar.value=Math.min(r.stock,r.target);bar.setAttribute('aria-label',r.name+' stock coverage');}
    if(r.name==='Xanax'&&r.trainingAvailable!==null)make('p',r.trainingAvailable+' available after protecting the war reserve.',card,'sx-caption');
    if(r.name==='Refill points'&&r.stock!==null)make('p',Math.floor(r.stock/30)+' full refills at 30 points each \u00b7 positive member balances excluded conservatively.',card,'sx-caption');
    if(r.name!=='Refill points')make('small',r.daily===null?'Insufficient verified consumption history':r.daily.toFixed(1)+' used/day \u00b7 '+(r.daysLeft===null?'No exhaustion estimate':r.daysLeft.toFixed(1)+' days remaining'),card,'sx-caption');
   }
   const cans=make('details',null,output,'fs-war-prep-fold');make('summary','Energy can breakdown \u00b7 '+(shared.energy===null?'Energy unknown':shared.energy+' base energy'),cans);
   for(const c of shared.canStock||[]){const row=make('div',null,cans,'sx-row');make('span',c.name+' \u00b7 '+c.energy+' E each',row);make('strong',c.stock===null?'Unknown':String(c.stock),row);}
  }else{
   make('p','Shared supply forecast is not available yet; unknown stock is not treated as zero.',output,'sx-warn');
   for(const [name,k] of [['Xanax','xanax'],['Vicodin','vicodin']]){
    const card=make('div',null,output,'sx-card');make('strong',name,card);const stock=totals?.[name],target=members?policy[k]*members.length:null;
    make('p',Number.isSafeInteger(stock)?stock+' in armoury'+(target===null?'':' \u00b7 base target '+target):'Stock unknown',card,'sx-caption');
   }
  }
  const log=overview?.logistics;
  if(log){
   make('h3','Faction logistics \u00b7 last 7 completed TCT days',output);
   make('p','Official faction armoury records include members regardless of script installation. Values are current market replacement estimates, not actual cash expenditure. Partial days are recorded minimums.',output,'sx-caption');
   const logisticsGrid=make('div',null,output,'sx-grid'),money=n=>'$'+Math.round(n).toLocaleString('en-GB');
   for(const [label,value] of [['Estimated supplies consumed',log.priceAt?money(log.cost):'Prices unavailable'],['Points used',log.points.toLocaleString('en-GB')],['Recorded consumers',log.players.length],['Complete days',log.completeDays+' / '+log.totalDays]]){
    const tile=make('div',null,logisticsGrid,'sx-card');make('small',label,tile,'sx-caption');make('strong',String(value),tile,'sx-number');
   }
   if(log.unpriced)make('p',log.unpriced+' units have no reliable market price; the estimate excludes their value.',output,'sx-warn');
   const history=make('details',null,output,'fs-war-prep-fold');make('summary','Daily expenditure estimates',history);
   for(const d of [...log.daily].reverse()){
    const row=make('div',null,history,'sx-row');make('span',new Date(d.day*1000).toISOString().slice(0,10)+' \u00b7 '+(d.complete?'Complete':'Partial')+' \u00b7 '+d.quantity+' units',row,'sx-caption');make('strong',log.priceAt?money(d.cost)+(d.unpriced?' + unknown':''):'Price unknown',row);
   }
   const items=make('details',null,output,'fs-war-prep-fold');make('summary','Supply usage by item',items);
   for(const x of log.items){const row=make('div',null,items,'sx-row');make('span',x.name+' \u00d7 '+x.quantity,row);make('strong',log.priceAt?money(x.cost)+(x.unpriced?' + unknown':''):'Price unknown',row);}
   const people=make('details',null,output,'fs-war-prep-fold');make('summary','Member supply usage \u00b7 '+log.players.length+' recorded consumers',people);
   make('p','Ranked by priced replacement value. No log evidence is not proof of zero usage; personal supplies are excluded.',people,'sx-caption');
   const sort=make('select',null,people);for(const [label,value] of [['Replacement value','cost'],['Units consumed','quantity'],['Points used','points']]){const o=make('option',label,sort);o.value=value;}
   const membersList=make('div',null,people);const drawConsumers=()=>{
    membersList.replaceChildren();
    const sorted=[...log.players].sort((a,b)=>b[sort.value||'cost']-a[sort.value||'cost']||a.id-b.id);
    for(const [i,m] of sorted.entries()){
     const details=make('details',null,membersList,'fs-war-prep-fold');make('summary',(i+1)+'. '+m.name+' \u00b7 '+m.quantity+' units \u00b7 '+(log.priceAt?money(m.cost)+(m.unpriced?' + unknown':''):'Price unknown'),details);
     link('Open Torn profile','https://www.torn.com/profiles.php?XID='+m.id,details);
     make('p',m.points+' faction points used',details,'sx-caption');
     for(const x of m.items){const row=make('div',null,details,'sx-row');make('span',x.name+' \u00d7 '+x.quantity,row);make('strong',log.priceAt?money(x.cost)+(x.unpriced?' + unknown':''):'Price unknown',row);}
    }
    if(!sorted.length)make('p','No recorded supply consumption in the available history.',membersList,'sx-caption');
   };sort.addEventListener('change',drawConsumers);drawConsumers();
   make('h3','Energy can purchase value',output);
   make('p','Sorted by market cost per base energy. Does not include faction perks, booster cooldown, fees or live listing availability.',output,'sx-caption');
   const ranked=log.canValue||[];
   for(const [i,c] of ranked.entries()){
    const row=make('div',null,output,'sx-row');make('span',c.name+' \u00b7 '+c.energy+' E'+(i===0&&c.costPerEnergy!==null?' \u00b7 Best value':''),row);make('strong',c.costPerEnergy===null?'Price unavailable':money(c.costPerEnergy)+'/E \u00b7 '+money(c.price),row,i===0&&c.costPerEnergy!==null?'sx-good':'');
   }
   if(log.priceAt)make('p','Market values checked '+fsWarLocalTime(log.priceAt),output,'sx-caption');
  }
  if(totals&&members){
   const plan=shared?.plan??fsMedicalPlan(totals,members,policy.blood);make('h3','War stock targets',output);
   make('p',overview?'Shared targets \u00b7 '+policy.blood+' blood bags per eligible member.':'Default targets only; shared policy unavailable.',output,'sx-caption');
   const itemTargets=[['Morphine',policy.morphine],['First Aid Kit',policy.firstAid],['Small First Aid Kit',policy.smallKit],['Ipecac Syrup',policy.ipecac],['Empty Blood Bag',policy.empty]];
   const prices=new Map((overview?.prices?.items||[]).map(p=>[p.id,p.price]));
   const drugTargets=[['Xanax',policy.xanax],['Vicodin',policy.vicodin]];
   const unknownDrugs=targets?(shared.unknown||[]).map(n=>[n]):drugTargets.filter(([name,n])=>n>0&&!Number.isSafeInteger(totals[name]));
   const list=plan.shortages.map(r=>({name:'Blood Bag : '+r.type,quantity:r.missing})).concat([...itemTargets,...(targets?[]:drugTargets)].filter(([name])=>Number.isSafeInteger(totals[name])).map(([name,n])=>({name,quantity:Math.max(0,n*members.length-totals[name])})).filter(r=>r.quantity)).concat(targets?(shared.missing||[]).filter(r=>['Xanax','Vicodin','Energy cans','Refill points'].includes(r.name)):[]);
   let cost=0,priced=0;const shopping=make('details',null,output,'fs-war-prep-fold');make('summary','Replenishment shopping list ('+list.length+')',shopping);
   for(const r of list){const p=prices.get(Number(Object.keys(FS_WAR_MEDICAL_IDS).find(id=>FS_WAR_MEDICAL_IDS[id]===r.name)));const known=Number.isSafeInteger(p)&&p>0;if(known){cost+=p*r.quantity;priced++;}const row=make('div',null,shopping,'sx-row');make('span',r.name+' \u00d7 '+r.quantity,row);make('strong',known?'$'+(p*r.quantity).toLocaleString('en-GB'):'Price unknown',row);}
   metric('Estimated replenishment',list.length?(priced?'$'+cost.toLocaleString('en-GB')+(priced<list.length||unknownDrugs.length?' + unknown':''):'Price unavailable'):unknownDrugs.length?'Stock unknown':'$0 known shortfall');
   if(unknownDrugs.length)make('p','Shopping list excludes unverified drug stock: '+unknownDrugs.map(([name])=>name).join(', ')+'.',shopping,'sx-warn');
   if(overview?.prices?.at)make('p','Torn market values checked '+fsWarLocalTime(overview.prices.at)+'; estimates only.',output,'sx-caption');
   make('p',plan.filled+' / '+plan.required+' blood bags allocatable without double counting; unknown profiles excluded.',output,plan.filled<plan.required?'sx-warn':'sx-caption');
   const incomplete=members.filter(m=>m.iv==null||m.iv===true&&!FS_WAR_BLOOD_TYPES.includes(m.bloodType)).length;
   make('p',incomplete?incomplete+' members have incomplete eligibility data; shortages are a minimum, not full faction readiness.':'Eligibility is known for the entire reported roster.',output,incomplete?'sx-warn':'sx-caption');
   make('h3','Blood bank allocation & shopping list',output);
   const bloodGrid=make('div',null,output,'fs-medical-blood-grid');
   for(const r of plan.coverage){
    const card=make('div',null,bloodGrid,'sx-card fs-medical-stock-card'),row=make('div',null,card,'sx-row');
    card.dataset.stockState=r.missing>0?'short':r.target>0?'ready':'paused';
    make('strong',r.type,row);make('span',r.members+' IV trained \u00b7 '+r.stock+' exact stock',row,'sx-caption');
    make('p',r.target?r.allocated+' / '+r.target+' allocated \u00b7 '+(r.missing?'Buy '+r.missing+' '+r.type+' bags':'Target met'):'No known eligible demand',card,r.missing?'sx-warn':r.target?'sx-good':'sx-caption');
    if(r.target){const bar=make('progress',null,card);bar.max=r.target;bar.value=r.allocated;bar.setAttribute('aria-label',r.type+' allocation');}
    if(r.donors.length)make('small','Allocated from '+r.donors.map(d=>d.type+' \u00d7 '+d.quantity).join(', '),card,'sx-caption');
   }
   make('p','Empty bags are unfilled and never count toward recovery stock. Ipecac is tracked separately for in-game self-hospitalisation, not recovery.',output,'sx-caption');
   for(const [name,n] of itemTargets){const row=make('div',null,output,'sx-row'),target=n*members.length,missing=Math.max(0,target-totals[name]);make('span',name+' \u00b7 '+totals[name]+' / '+target,row);make('strong',missing?'Short '+missing:'Target met',row,missing?'sx-warn':'sx-good');}
  }
  make('h3','Armoury stock',output);
  if(totals){const count=members?.length??null;for(const name of FS_WAR_MEDICAL_NAMES){
   const row=make('div',null,output,'sx-row');make('span',name,row);make('strong',String(totals[name]),row,totals[name]===0?'sx-danger':'sx-good');if(totals[name]===0)make('small','Out of stock',row,'sx-warn');else if(count&&['Ipecac Syrup','Morphine','First Aid Kit','Small First Aid Kit'].includes(name)){make('small',(totals[name]/count).toFixed(1)+' per member',row,'sx-caption');if(totals[name]<count)make('small','Less than 1 per member',row,'sx-warn');}
  }}else make('p','Medical stock not verified; quantities are unknown.',output,'sx-warn');
  make('h3','Member blood type coverage',output);
  if(!members){make('p','Faction roster unavailable.',output,'sx-warn');return;}
  const reported=members.filter(m=>FS_WAR_BLOOD_TYPES.includes(m.bloodType));make('p',reported.length+' / '+members.length+' types reported by members. IV therapy and blood type may be updated in account settings.',output,'sx-caption');
  for(const type of FS_WAR_BLOOD_TYPES){
   const n=reported.filter(m=>m.bloodType===type).length;const matching=totals?FS_WAR_BLOOD_TYPES.filter(d=>fsWarBloodCompatible(type,d)).reduce((a,d)=>a+totals['Blood Bag : '+d],0):null;
   const row=make('div',null,output,'sx-row');make('span',type+' \u00b7 '+n+' known members',row);make('small',matching===null?'Stock unknown':matching+' compatible bags (shared stock)',row,matching===0&&n?'sx-warn':'sx-caption');
  }
  const missing=make('details',null,output,'fs-war-prep-fold');const needs=members.filter(m=>m.iv==null||m.iv===true&&!FS_WAR_BLOOD_TYPES.includes(m.bloodType));make('summary','Needs medical profile attention ('+needs.length+')',missing);
  for(const member of needs){const row=make('div',null,missing,'sx-row');link(member.name,'profiles.php?XID='+member.id,row);make('strong',member.iv==null?'Confirm IV education':'Confirm blood type',row,'sx-warn');}
  const roster=make('details',null,output,'fs-war-prep-fold');make('summary','All member medical profiles ('+members.length+')',roster);
  for(const member of members){const row=make('div',null,roster,'sx-row');link(member.name,'profiles.php?XID='+member.id,row);make('strong',(member.bloodType||'Unknown')+' \u00b7 '+(member.iv===true?'IV trained':member.iv===false?'IV not trained':'IV unknown'),row,member.bloodType&&member.iv===true?'sx-good':'sx-caption');}
  make('p','Compatible bag totals overlap; do not add them together. Blood bag use also requires Intravenous Therapy. No items are used automatically.',output,'sx-caption');
 }
 async function load(force=false){
  if(!authorized())return;if(c.pending){await c.pending;draw();return;}
  if(!force&&c.data&&Date.now()-c.at<60000){draw();return;}
  reload.disabled=true;status.textContent='Checking faction medical supplies\u2026';
  c.pending=(async()=>{
   const sections=await fsReadBackgroundSections(auth,['medical','profiles']);if(!authorized())return;
   const read=(name,route)=>sections?.[name]?.status==='available'?Promise.resolve(sections[name].data):v3(route,'GET',auth);
   const result=await Promise.allSettled([read('profiles','medical-profile?scope=all'),read('medical','medical-readiness')]);if(!authorized())return;
   const shared=result[0].status==='fulfilled'?result[0].value?.members:null;
   const members=Array.isArray(shared)?shared.filter(m=>validId(Number(m.id))).map(m=>({id:Number(m.id),name:String(m.name||'#'+m.id),bloodType:FS_WAR_BLOOD_TYPES.includes(m.bloodType)?m.bloodType:null,iv:typeof m.iv==='boolean'?m.iv:null,updatedAt:m.updatedAt??null})):null;
   const overview=result[1].status==='fulfilled'?result[1].value:null,totals=fsSharedMedicalStock(overview);
   c.data=members||overview?{members,overview}:null;c.at=Date.now();
   c.error=[!totals?'Shared stock unavailable or expired; awaiting CoreStaxx.':'',!members?'Shared medical profiles unavailable; member data not verified.':''].filter(Boolean).join(' ');
  })();try{await c.pending;}finally{c.pending=null;draw();}
 }
 draw();host.addEventListener('toggle',()=>{if(host.open&&!c.data)void load();});
 if((host.tagName!=='DETAILS'||host.open)&&(!c.data||Date.now()-c.at>=300000))void load();
}
