// BEGIN CHRISTMAS PARTICIPATION
function fsEventLeadership(member){
 return ['leadership','inner_circle'].some(g=>member?.groups?.includes(g))&&['stats_all','activity_all','reports'].every(p=>member?.permissions?.includes(p));
}
function fsEventSharePayload(context,personal,progress){
 const live=context?.event?.confirmed===true&&['active','ending'].includes(context.phase);
 return {share:true,rewards:live&&Number.isSafeInteger(progress?.done)&&progress.done>=0&&progress.done<=8?progress.done:null,startAt:personal?.startAt??null,endAt:personal?.endAt??null};
}
function fsEventMemberLabel(row){
 if(!row.sharing)return 'Not shared';
 if(row.rewards===null)return 'No report today';
 return row.rewards===8?'Daily complete':row.rewards+'/8 reported';
}
// END CHRISTMAS PARTICIPATION
// Automatic sharing is separately opt-in on this device; no periodic polling.
const fsEventShareQueue=new Map(),fsEventAutoTimers=new Map(),fsEventAutoSent=new Map();
function fsEventAutoKey(member,year){return 'factionstaxx-event-auto-v1:'+member+':'+year;}
function fsEventAutoEnabled(member,year){try{return localStorage.getItem(fsEventAutoKey(member,year))==='1'}catch{return false}}
function fsEventAutoSet(member,year,on){
 const key=fsEventAutoKey(member,year);
 if(!on){clearTimeout(fsEventAutoTimers.get(key));fsEventAutoTimers.delete(key);fsEventAutoSent.delete(key);}
 try{localStorage.setItem(key,on?'1':'0');return true}catch{return false}
}
function fsEventShareCurrent(member,year){
 return verified?.id===member&&identity?.id===member&&session?.token&&session.expires>Date.now()&&fsSeasonalContext().event.year===year;
}
function fsEventShareSerial(member,year,task){
 const key=fsEventAutoKey(member,year),prior=fsEventShareQueue.get(key)||Promise.resolve();
 const next=prior.catch(()=>{}).then(task);fsEventShareQueue.set(key,next);
 const clear=()=>{if(fsEventShareQueue.get(key)===next)fsEventShareQueue.delete(key)};
 next.then(clear,clear);return next;
}
function fsEventCurrentPayload(member,year){
 const context=fsSeasonalContext(),personal=fsChristmasPersonalRead(member,year);
 let raw=null;try{raw=JSON.parse(localStorage.getItem('factionstaxx-christmas-sessions-v1:'+member+':'+year+':daily')||'null')}catch{}
 const progress=raw?.day===fsCtDay(context.now)?fsChristmasStatusProgress(context.now):null;
 return fsEventSharePayload(context,personal,progress);
}
function fsEventScheduleSync(member,year){
 if(!fsEventShareCurrent(member,year)||!fsEventAutoEnabled(member,year)||warWorkspaceActive())return;
 const key=fsEventAutoKey(member,year);clearTimeout(fsEventAutoTimers.get(key));
 fsEventAutoTimers.set(key,setTimeout(()=>{
  fsEventAutoTimers.delete(key);
  void fsEventShareSerial(member,year,async()=>{
   if(!fsEventShareCurrent(member,year)||!fsEventAutoEnabled(member,year)||warWorkspaceActive())return;
   const auth=session.token,body={...fsEventCurrentPayload(member,year),automatic:true},signature=JSON.stringify([fsCtDay(),body]);
   if(fsEventAutoSent.get(key)===signature)return;
   try{
    const result=await v3('event-participation?year='+year,'PUT',auth,body);
    if(!fsEventShareCurrent(member,year)||session.token!==auth)return;
    if(result?.shared===false)fsEventAutoSet(member,year,false);
    else if(result?.shared===true)fsEventAutoSent.set(key,signature);
   }catch{/* Keep local records; next actual change or manual update can retry. */}
  });
 },1200));
}
function renderChristmasParticipation(parent,member,year,fresh){
 const card=make('section',null,parent,'sx-card'),auth=session?.token;
 const live=()=>fresh()&&verified?.id===member&&session?.token===auth&&session.expires>Date.now()&&card.isConnected;
 const route='event-participation?year='+year;
 make('h4','Share my event progress',card).style.margin='0';
 make('p','Optional. Shares your entered event times and daily reward total with authorised leadership and Inner Circle only. No loot values or competition scores. Enable automatic updates on this device or update manually after collecting rewards.',card,'sx-caption');
 const status=make('p','Select Check shared status to load your record.',card,'sx-caption');status.setAttribute('role','status');
 const opt=make('label',null,card,'sx-row'),auto=make('input',null,opt);auto.type='checkbox';auto.checked=fsEventAutoEnabled(member,year);make('span','Automatically share changes from this device',opt);
 const controls=make('div',null,card,'sx-grid');let busy=false;
 async function run(method,body,enableAuto=false){
  if(!live()||busy)return;busy=true;auto.disabled=true;for(const b of controls.querySelectorAll('button'))b.disabled=true;
  try{
   const result=await fsEventShareSerial(member,year,()=>{if(!live())throw Error('View closed');return v3(route,method,auth,body)});
   if(!live())return;
   if(result?.shared===true&&enableAuto){fsEventAutoSet(member,year,true);auto.checked=fsEventAutoEnabled(member,year);}
   if(result?.shared===false){fsEventAutoSet(member,year,false);auto.checked=false;}
   status.textContent=result?.shared===true?'Shared | last update '+stamp(result.mine?.updated)+' | '+(result.mine?.rewards===null?'No reward count shared':result.mine?.rewards+'/8 rewards'):result?.shared===false?'Not shared.':'No verified sharing response.';
  }catch{if(live())status.textContent='Event sharing service unavailable. No change confirmed.'}
  finally{busy=false;if(live()){auto.disabled=false;auto.checked=fsEventAutoEnabled(member,year);for(const b of controls.querySelectorAll('button'))b.disabled=false;}}
 }
 auto.onchange=()=>{if(!live()||busy){auto.checked=fsEventAutoEnabled(member,year);return;}if(!auto.checked){fsEventAutoSet(member,year,false);status.textContent='Automatic updates off on this device. Existing shared records remain until removed.';return;}auto.disabled=true;void run('PUT',fsEventCurrentPayload(member,year),true);};
 button('Check shared status',controls,()=>void run('GET')).style.minHeight='44px';
 button('Share / update my progress',controls,()=>{if(live())void run('PUT',fsEventCurrentPayload(member,year));}).style.minHeight='44px';
 button('Stop sharing & remove reports',controls,()=>{if(!live())return;fsEventAutoSet(member,year,false);auto.checked=false;void run('PUT',{share:false});}).style.minHeight='44px';
}
function renderChristmasLeadership(parent,year,fresh){
 const card=make('section',null,parent,'sx-card'),auth=session?.token,member=verified.id;
 const live=()=>fresh()&&verified?.id===member&&session?.token===auth&&session.expires>Date.now()&&fsEventLeadership(verified)&&card.isConnected;
 make('h3','Faction event participation',card).style.margin='0';
 make('p','Voluntary member reports, not verified gameplay or competition standings. No report does not mean a member is inactive.',card,'sx-caption');
 const status=make('p','',card,'sx-caption');status.setAttribute('role','status');
 const filters=make('div',null,card,'sx-row'),refresh=button('Refresh',filters,()=>void load());refresh.style.minHeight='44px';
 const search=make('input',null,filters);search.type='search';search.placeholder='Find member';search.setAttribute('aria-label','Find event member');search.style.minWidth='0';
 const select=make('select',null,filters);select.setAttribute('aria-label','Filter participation');for(const [value,label] of [['all','Everyone'],['complete','Complete today'],['partial','In progress'],['missing','No report today'],['window','Event window shared']]){const o=make('option',label,select);o.value=value;}
 const content=make('div',null,card);let data=null,busy=false;
 function draw(){
  if(!live()||!data)return;content.replaceChildren();
  const summary=data.summary,grid=make('div',null,content,'sx-grid');
  for(const [label,value] of [['Faction members',summary.members],['Sharing',summary.sharing],['Reported today',summary.reported],['Completed today',summary.complete],['Shared event times',summary.windows]]){
   const tile=make('div',null,grid,'sx-card');make('small',label,tile,'sx-caption');make('strong',String(value),tile,'sx-number');
  }
  const track=make('progress',null,content);track.max=Math.max(1,summary.reported);track.value=summary.complete;track.setAttribute('aria-label','Completed among members reporting today');track.style.cssText='width:100%;accent-color:#4ade80';
  make('p',summary.complete+' of '+summary.reported+' reporting members completed today. '+(summary.members-summary.reported)+' members have no report today.',content,'sx-caption');
  const community=make('section',null,content,'sx-card');make('h4','Community challenge: complete all daily rewards',community).style.margin='0';
  make('strong',summary.complete+'/'+summary.reported+' reporting members',community);make('p','Optional shared goal, not a mandatory target or competition score.',community,'sx-caption');
  const query=search.value.trim().toLowerCase(),mode=select.value;
  const rows=data.members.filter(r=>String(r.name).toLowerCase().includes(query)&&(mode==='all'||mode==='complete'&&r.rewards===8||mode==='partial'&&r.rewards!==null&&r.rewards<8||mode==='missing'&&r.rewards===null||mode==='window'&&r.window));
  rows.sort((a,b)=>Number(b.rewards!==null)-Number(a.rewards!==null)||(b.rewards??-1)-(a.rewards??-1)||String(a.name).localeCompare(String(b.name)));
  if(!rows.length)make('p','No matching members.',content,'sx-caption');
  for(const r of rows){
   const line=make('div',null,content,'sx-card');const top=make('div',null,line,'sx-row');make('strong',r.name,top);make('span',fsEventMemberLabel(r),top,r.rewards===8?'sx-good':'sx-caption');
   if(r.rewards!==null){const bar=make('progress',null,line);bar.max=8;bar.value=r.rewards;bar.style.cssText='width:100%;accent-color:#4ade80';bar.setAttribute('aria-label',r.name+' reward progress');}
   if(r.window){const now=Date.now(),countdown=now<r.window.startAt?'Opens in '+warTime(r.window.startAt,now):now<r.window.endAt?'Closes in '+warTime(r.window.endAt,now):'Entered event ended';make('strong',countdown,line);make('p','Entered window: '+stamp(r.window.startAt)+' to '+stamp(r.window.endAt),line,'sx-caption');}
   if(r.updated!==null)make('small','Last shared: '+stamp(r.updated),line,'sx-caption');
  }
 }
 async function load(){
  if(!live()||busy)return;busy=true;refresh.disabled=true;status.textContent='Loading event reports...';
  try{const result=await v3('event-participation?year='+year+'&view=leadership','GET',auth);if(!live())return;
   if(result?.source!=='self-reported'||!Array.isArray(result.members)||!result.summary)throw Error('Invalid event report');
   data=result;status.textContent='Updated '+stamp(result.asOf);draw();
  }catch{if(live()){data=null;content.replaceChildren();status.textContent='Event dashboard unavailable. Refresh to retry.'}}
  finally{busy=false;if(live())refresh.disabled=false;}
 }
 search.addEventListener('input',draw);select.addEventListener('change',draw);void load();
}
