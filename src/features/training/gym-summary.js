// Private presentation-only preference binding. Until an approved pilot
// attaches a verified reader, preserve the existing status summary behavior.
let fsGymSummaryBinding=null,fsGymSummaryPreferenceEpoch=0,fsGymSummaryLastEnabled=true;
function fsBindGymSummaryPreference(readPreference){
 if(typeof readPreference!=='function')throw Error('Gym summary preference reader required');
 const binding={readPreference};
 fsGymSummaryBinding=binding;fsGymSummaryPreferenceEpoch++;
 return ()=>{
  if(fsGymSummaryBinding!==binding)return;
  fsGymSummaryBinding=null;fsGymSummaryPreferenceEpoch++;
 };
}
function fsGymSummaryEnabled(){
 let enabled=true;
 try{enabled=fsGymSummaryBinding?.readPreference()!==false;}catch{}
 if(enabled!==fsGymSummaryLastEnabled){fsGymSummaryLastEnabled=enabled;fsGymSummaryPreferenceEpoch++;}
 return enabled;
}
const fsGymCatalogKey='factionstaxx-gym-catalog-v1',fsGymActiveKey='factionstaxx-active-gym-v1:';
let fsGymReading=null,fsGymRequest=null,fsGymAttempt={owner:null,at:0};
function fsGymCacheRead(key,store){try{return JSON.parse(store.getItem(key)||'null')}catch{return null}}
function fsGymCacheWrite(key,store,value){try{store.setItem(key,JSON.stringify(value))}catch{}}
function fsGymCost(gym,rows){
 const active=gym?.gym??gym?.active_gym;
 const id=Number(active?.id??active);
 if(!Number.isSafeInteger(id)||id<=0)return null;
 const row=(Array.isArray(rows)?rows:Object.values(rows||{})).find(x=>Number(x?.id)===id);
 const cost=Number(row?.energy_cost);
 return Number.isSafeInteger(cost)&&cost>0?{id,cost,name:String(row.name||active?.name||'Active gym').slice(0,80),dots:fsGymDots(row)}:null;
}
// Only numeric published gym dots are accepted; absent values are not zero.
function fsGymDots(row){
 const out={};for(const stat of ['strength','defense','speed','dexterity']){
  const value=row?.[stat];if(typeof value==='number'&&Number.isFinite(value)&&value>=0&&value<=10)out[stat]=value;
 }return out;
}
function fsGymRecentRates(owner,now){
 const out={};if(typeof ownItemCache==='undefined')return out;
 for(const [key,entry] of ownItemCache){
  if(!key.startsWith(owner+':')||!Number.isFinite(entry.at)||entry.at>now||now-entry.at>86400000)continue;
  for(const e of entry.activity?.timeline||[]){
   if(e.kind!=='gym'||!['strength','defense','speed','dexterity'].includes(e.stat)||!Number.isFinite(e.at)||e.at>now||now-e.at>86400000||!Number.isFinite(e.gain)||e.gain<=0||!Number.isFinite(e.energy)||e.energy<=0)continue;
   if(!out[e.stat]||e.at>out[e.stat].at)out[e.stat]={at:e.at,rate:e.gain/e.energy};
  }
 }return out;
}
function fsAvailableGymTrains(energy,cost){
 return Number.isSafeInteger(energy)&&energy>=0&&Number.isSafeInteger(cost)&&cost>0?Math.floor(energy/cost):null;
}
function fsGymReadingFor(owner,now){
 if(!owner)return null;
 if(fsGymReading?.owner!==owner){try{fsGymReading=fsGymCacheRead(fsGymActiveKey+owner,sessionStorage)}catch{fsGymReading=null}}
 const g=fsGymReading;
 return g?.owner===owner&&Number.isFinite(g.at)&&g.at<=now&&now-g.at<600000&&Number.isSafeInteger(g.cost)&&g.cost>0?g:null;
}
// Read-only shared summary boundary for contextual consumers. The existing
// status-bar scheduler continues to own all data acquisition and cache writes.
function fsReadSharedGymSummary(now=Date.now()){
 if(!statusBarAllowed()||!verified?.permissions?.includes('personal')||!identity?.id||
  !fsGymSummaryEnabled()||warWorkspaceActive()||fsChristmasDisplayMode(now)==='event'||
  fsOtherActiveEvent(now)||!['training','peace'].includes(verified.war?.phase))return null;
 const gym=fsGymReadingFor(identity.id,now);
 const energy=fsWarEnergy(now),count=fsAvailableGymTrains(energy,gym?.cost),trainEnergy=count===null?null:count*gym.cost;
 const dots=fsGymDots(gym?.dots),rates=fsGymRecentRates(identity.id,now);
 return Object.freeze({gymName:gym?.name??null,energyCost:gym?.cost??null,
  availableTrains:count,trainEnergy,unusedEnergy:trainEnergy===null?null:energy-trainEnergy,
  stats:['strength','defense','speed','dexterity'].map(stat=>({stat,dots:dots[stat]??null,
   // Historic rates may be from another gym or happy level. Never imply exact current gains.
   historicalGain:dots[stat]>0&&trainEnergy>0&&rates[stat]?Math.round(rates[stat].rate*trainEnergy):null,
   historicalRate:dots[stat]>0&&rates[stat]?rates[stat].rate:null}))});
}
// Lazily allocate subscribers only when an admitted consumer actually mounts.
// Subscribers receive an invalidation signal, never account data or credentials.
let fsGymSummarySubscribers=null;
function fsSubscribeSharedGymSummary(listener){
 if(typeof listener!=='function')throw Error('Invalid gym summary listener');
 const subscribers=fsGymSummarySubscribers??=new Set(),entry={listener};
 subscribers.add(entry);
 return ()=>{subscribers.delete(entry);if(!subscribers.size&&fsGymSummarySubscribers===subscribers)fsGymSummarySubscribers=null;};
}
function fsNotifySharedGymSummary(){
 const subscribers=fsGymSummarySubscribers;
 if(!subscribers?.size)return;
 for(const entry of [...subscribers]){
  if(!subscribers.has(entry))continue;
  try{entry.listener();}catch{}
 }
}
async function fsRefreshGymReading(now){
 if(!statusBarAllowed()||!verified.permissions.includes('personal')||!fsGymSummaryEnabled()||warWorkspaceActive()||fsChristmasDisplayMode(now)==='event'||fsOtherActiveEvent(now)||!['training','peace'].includes(verified.war?.phase))return;
 const owner=identity.id,epoch=connectionEpoch,preferenceEpoch=fsGymSummaryPreferenceEpoch,reading=fsGymReadingFor(owner,now),onGym=location.pathname==='/gym.php';
 const interval=onGym?60000:300000;
 if(fsGymRequest||reading&&now-reading.at<interval||fsGymAttempt.owner===owner&&now-fsGymAttempt.at<60000)return;
 fsGymAttempt={owner,at:now};
 const fresh=()=>statusBarAllowed()&&identity?.id===owner&&connectionEpoch===epoch&&verified.permissions.includes('personal')&&fsGymSummaryEnabled()&&fsGymSummaryPreferenceEpoch===preferenceEpoch;
 const task=(async()=>{
  let catalog=null;try{catalog=fsGymCacheRead(fsGymCatalogKey,localStorage)}catch{}
  if(!catalog||!Number.isFinite(catalog.at)||catalog.at>now||now-catalog.at>=86400000||!Array.isArray(catalog.rows)){
   const {body,observedAt}=await fsReadPublicReference('gyms',()=>fsReadTornUrl('https://api.torn.com/v2/torn/gyms'),fresh);
   if(!fresh())return;
   if(!Array.isArray(body?.gyms)&&(!body?.gyms||typeof body.gyms!=='object'))return;
   catalog={at:observedAt,rows:Object.values(body.gyms).map(g=>({id:g.id,name:g.name,energy_cost:g.energy_cost,...fsGymDots(g)}))};
   try{fsGymCacheWrite(fsGymCatalogKey,localStorage,catalog)}catch{}
  }
  const body=await tornRead('gym');if(!fresh())return;
  const gym=fsGymCost(body,catalog.rows);
  if(!gym){fsGymReading=null;try{sessionStorage.removeItem(fsGymActiveKey+owner)}catch{};paintStatusBar();return;}
  fsGymReading={...gym,owner,at:Date.now()};
  try{fsGymCacheWrite(fsGymActiveKey+owner,sessionStorage,fsGymReading)}catch{}
  paintStatusBar();
 })();
 fsGymRequest=task;
 try{await task}catch{}finally{if(fsGymRequest===task)fsGymRequest=null;}
}
function fsPaintGymTrains(now,phase){
 const show=['training','peace'].includes(phase)&&verified.permissions.includes('personal')&&fsGymSummaryEnabled();
 barTrainCell.hidden=!show;barData.classList.toggle('fs-has-trains',show);
 if(!show)return;
 const gym=fsGymReadingFor(identity.id,now),energy=fsWarEnergy(now);
 const count=fsAvailableGymTrains(energy,gym?.cost);
 const value=count===null?'\u2014':String(count);
 if(barValues.trains.textContent!==value)barValues.trains.textContent=value;
 barValues.trains.style.color=count===null||count===0?'#94a3b8':'#4ade80';
 barTrainCell.title=gym?gym.name+' \u00b7 '+gym.cost+' E per train'+(count===null?' \u00b7 energy unavailable':' \u00b7 '+count+' available'):'Active gym not verified yet';
 barTrainCell.setAttribute('aria-label','Open gym; '+barTrainCell.title);
}

// Production contextual toolbar: native read-only module, not the remote
// preference pilot. The central activation boundary owns mount and cleanup.
let fsNativeGymToolbar=null,fsNativeGymRetiring=null;
function fsNativeGymToolbarAllowed(){
 return !document.hidden&&!barHost.hidden&&barEnabled()&&!barResuming&&location.pathname==='/gym.php'&&statusBarAllowed()&&
  consentFor(identity.id)&&verified.permissions.includes('personal')&&fsGymSummaryEnabled()&&
  !warWorkspaceActive()&&fsChristmasDisplayMode(Date.now())!=='event'&&!fsOtherActiveEvent(Date.now())&&
  ['training','peace'].includes(verified.war?.phase);
}
function fsSyncNativeGymToolbar(){
 const eligible=fsNativeGymToolbarAllowed(),owner=fsNativeGymToolbar;
 if(owner&&(!eligible||owner.id!==identity?.id||owner.auth!==session?.token||owner.epoch!==connectionEpoch)){
  fsNativeGymToolbar=null;
  // Invalidate immediately; hide the old read-only view while cleanup drains.
  fsNotifySharedGymSummary();
  fsNativeGymRetiring=Promise.resolve(owner.boundary.close()).then(result=>{if(result?.status==='CLOSED'){fsNativeGymRetiring=null;fsSyncNativeGymToolbar();}},()=>{});
  return;
 }
 if(!eligible||owner||fsNativeGymRetiring)return;
 try{
  const entry={id:identity.id,auth:session.token,epoch:connectionEpoch,boundary:null};
  const admitted=()=>fsNativeGymToolbar===entry&&fsNativeGymToolbarAllowed()&&identity?.id===entry.id&&session?.token===entry.auth&&connectionEpoch===entry.epoch;
  const platform={window,document},registration=fsCreateTrainingContextRegistration({platform,resolveAnchor:statusBarAnchor,isAdmitted:admitted,readPreference:()=>fsGymSummaryEnabled(),isGymForeground:fsNativeGymToolbarAllowed,readSummary:fsReadSharedGymSummary,subscribeSummary:fsSubscribeSharedGymSummary});
  entry.boundary=fsCreateBrowserActivationBoundary({platform,...registration,admitted});fsNativeGymToolbar=entry;
  void entry.boundary.start().catch(()=>{}); // Navigation/permission changes retire any failed generation.
 }catch{}
}
