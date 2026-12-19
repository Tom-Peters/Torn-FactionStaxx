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
const fsGymCatalogKey='factionstaxx-gym-catalog-v2',fsGymActiveKey='factionstaxx-active-gym-v1:';
let fsGymReading=null,fsGymRequest=null,fsGymAttempt={owner:null,at:0};
function fsGymCacheRead(key,store){try{return JSON.parse(store.getItem(key)||'null')}catch{return null}}
function fsGymCacheWrite(key,store,value){try{store.setItem(key,JSON.stringify(value))}catch{}}
function fsGymCost(gym,rows){
 const active=gym?.gym??gym?.active_gym;
 const id=Number(active?.id??active);
 if(!Number.isSafeInteger(id)||id<=0)return null;
 const row=(Array.isArray(rows)?rows:Object.values(rows||{})).find(x=>Number(x?.id)===id);
 const cost=Number(row?.energy_cost);
 return Number.isSafeInteger(cost)&&cost>0?{id,cost,name:String(row.name||active?.name||'Active gym').slice(0,80),dots:fsGymDots(row),unlocked:Array.isArray(active?.unlocked_gyms)?active.unlocked_gyms.filter(g=>Number.isSafeInteger(g?.id)&&g.id>0&&typeof g.available==='boolean').slice(0,200).map(g=>({id:g.id,available:g.available})):null}:null;
}
// Only numeric published gym dots are accepted; absent values are not zero.
function fsGymDots(row){
 const out={};for(const stat of ['strength','defense','speed','dexterity']){
  const value=row?.modifiers?.[stat]??row?.[stat];if(typeof value==='number'&&Number.isFinite(value)&&value>=0&&value<=10)out[stat]=value;
 }return out;
}
// Published Torn Wiki estimator (base gains, without verified gym perks).
// The documented linear model is not qualified above the former 50m cap.
function fsGymPredict(stat, happy, dots, cost, count){
 if(!Number.isFinite(stat)||stat<0||stat>50000000||!Number.isFinite(happy)||happy<0||happy>99999||!Number.isFinite(dots)||dots<=0||dots>10||!Number.isSafeInteger(cost)||cost<=0||!Number.isSafeInteger(count)||count<0||count>2000)return null;
 let value=stat,h=happy;
 for(let i=0;i<count;i++){
  const x=h+250,gain=dots*cost*((3.480061091e-7*Math.log(x)+3.091619094e-6)*value+6.82775184551527e-5*x-0.0301431777);
  if(!Number.isFinite(gain)||gain<0||value+gain>50000000)return null;
  value+=gain;h=Math.max(0,h-cost*0.5);
 }
 return Math.round(value-stat);
}
const fsGymStatsSlot='factionstaxx-gym-stats-v1',fsGymGoalPrefix='factionstaxx-gym-goal-v1:';
let fsGymStatsRequest=null,fsGymStatsAttempt={owner:null,at:0};
function fsGymStatValues(raw){
 const stats=raw?.battlestats??raw,values={};
 for(const k of ['strength','defense','speed','dexterity']){
  const n=stats?.[k]?.value??stats?.[k];if(Number.isSafeInteger(n)&&n>=0)values[k]=n;
 }
 return Object.keys(values).length===4?values:null;
}
function fsGymStatsFor(owner,now){
 const shared=verified?.stats;
 if(Number.isFinite(shared?.at)&&shared.at<=now&&now-shared.at<900000&&fsGymStatValues(shared))return {values:fsGymStatValues(shared),at:shared.at};
 if(typeof session==='undefined'||typeof identityKeyProof==='undefined'||!identityKeyProof)return null;
 const r=readSession(fsGymStatsSlot);
 return r?.owner===owner&&r.proof===identityKeyProof&&r.expires===session?.expires&&r.expires>now&&Number.isFinite(r.at)&&r.at<=now&&now-r.at<900000&&fsGymStatValues(r.values)?r:null;
}
async function fsRefreshGymStats(now){
 if(!statusBarAllowed()||!fsGymSummaryEnabled()||warWorkspaceActive()||!verified.permissions.includes('personal')||!['peace','training'].includes(verified.war?.phase)||fsChristmasDisplayMode(now)==='event'||fsOtherActiveEvent(now))return;
 if(location.pathname!=='/gym.php'&&!(typeof fsUiRoute!=='undefined'&&fsUiRoute?.key==='@home'&&typeof panel!=='undefined'&&!panel.hidden))return;
 const owner=identity.id,epoch=connectionEpoch,expires=session?.expires,proof=identityKeyProof,preferenceEpoch=fsGymSummaryPreferenceEpoch;
 if(!proof||!expires||fsGymStatsFor(owner,now)||fsGymStatsRequest||fsGymStatsAttempt.owner===owner&&now-fsGymStatsAttempt.at<900000)return;
 const attempt=readSession(fsGymStatsSlot);
 if(attempt?.owner===owner&&attempt.proof===proof&&attempt.expires===expires&&Number.isFinite(attempt.at)&&attempt.at<=now&&now-attempt.at<900000)return;
 fsGymStatsAttempt={owner,at:now};
 // Record the attempt across full page loads even if the limited key is denied.
 writeSession(fsGymStatsSlot,{owner,proof,expires,at:now,values:null});
 const fresh=()=>statusBarAllowed()&&identity?.id===owner&&connectionEpoch===epoch&&session?.expires===expires&&identityKeyProof===proof&&verified.permissions.includes('personal')&&fsGymSummaryEnabled()&&fsGymSummaryPreferenceEpoch===preferenceEpoch&&!warWorkspaceActive()&&fsChristmasDisplayMode(Date.now())!=='event'&&!fsOtherActiveEvent(Date.now())&&['peace','training'].includes(verified.war?.phase);
 const task=(async()=>{try{
  const body=await tornRead('battlestats');if(!fresh())return;
  const values=fsGymStatValues(body);if(values)writeSession(fsGymStatsSlot,{owner,proof,expires,at:Date.now(),values});
  paintStatusBar();
 }catch{}})();fsGymStatsRequest=task;
 try{await task}finally{if(fsGymStatsRequest===task)fsGymStatsRequest=null;}
}
function fsGymReadGoal(owner){
 try{const g=JSON.parse(localStorage.getItem(fsGymGoalPrefix+owner)||'null');return ['strength','defense','speed','dexterity'].includes(g?.stat)&&Number.isSafeInteger(g.target)&&g.target>0?g:null;}catch{return null;}
}
function fsGymRecommendation(rows,goal){
 const trainable=rows.filter(r=>r.dots>0&&Number.isFinite(r.predictedGain)&&r.predictedGain>0);
 if(goal){const row=rows.find(r=>r.stat===goal.stat);if(!Number.isFinite(row?.current))return {stat:null,reason:'Goal progress awaiting battle stats'};
  if(row.current<goal.target)return row.dots>0&&Number.isFinite(row.predictedGain)?{stat:row.stat,reason:'Personal goal'}:{stat:null,reason:'Goal stat needs another gym or more data'};
 }
 const best=trainable.sort((a,b)=>b.predictedGain-a.predictedGain)[0];return best?{stat:best.stat,reason:'Most estimated gain for available energy'}:null;
}
function fsGymCatalogRows(body){
 const rows=Array.isArray(body?.gyms)?body.gyms:Object.values(body?.gyms||{});
 return rows.filter(g=>Number.isSafeInteger(g?.id)&&g.id>0&&typeof g.name==='string'&&Number.isSafeInteger(g.energy_cost)&&g.energy_cost>0).map(g=>({id:g.id,name:g.name.slice(0,80),energy_cost:g.energy_cost,class:g.class??null,note:typeof g.note==='string'?g.note.slice(0,250):null,...fsGymDots(g)}));
}
function fsGymCatalogComplete(rows){
 return Array.isArray(rows)&&rows.length>0&&rows.every(r=>Object.keys(fsGymDots(r)).length===4);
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
 const dots=fsGymDots(gym?.dots),rates=fsGymRecentRates(identity.id,now),sample=fsGymStatsFor(identity.id,now),goal=fsGymReadGoal(identity.id);
 const resource=typeof freshWarResources==='function'?freshWarResources(now):null,happy=resource?.happy?.current;
 const stats=['strength','defense','speed','dexterity'].map(stat=>{
  const current=sample?.values?.[stat]??null,predictedGain=fsGymPredict(current,happy,dots[stat],gym?.cost,count);
  return {stat,dots:dots[stat]??null,current,predictedGain,predictedRate:trainEnergy>0&&predictedGain!==null?predictedGain/trainEnergy:null,
   historicalGain:dots[stat]>0&&trainEnergy>0&&rates[stat]?Math.round(rates[stat].rate*trainEnergy):null,historicalRate:dots[stat]>0&&rates[stat]?rates[stat].rate:null};
 });
 const recommendation=fsGymRecommendation(stats,goal),goalCurrent=goal?stats.find(r=>r.stat===goal.stat)?.current:null;
 const catalog=fsGymCacheRead(fsGymCatalogKey,localStorage),rows=Array.isArray(catalog?.rows)?catalog.rows:[],available=gym?.unlocked;
 const unlocked=Array.isArray(available)?available.map(u=>({...u,...rows.find(r=>r.id===u.id)})).filter(u=>u.name):null;
 const bestGyms=recommendation?.stat&&unlocked?unlocked.filter(u=>u.available===true&&fsGymDots(u)[recommendation.stat]>0).sort((a,b)=>fsGymDots(b)[recommendation.stat]-fsGymDots(a)[recommendation.stat]).slice(0,3).map(u=>({name:u.name,dots:fsGymDots(u)[recommendation.stat]})):[];
 const refill=typeof barObjectives!=='undefined'&&barObjectives?.day===Math.floor(now/86400000)*86400000?barObjectives.fields?.find(f=>f.key==='energyRefill'):null;
 return Object.freeze({gymName:gym?.name??null,energyCost:gym?.cost??null,availableTrains:count,trainEnergy,unusedEnergy:trainEnergy===null?null:energy-trainEnergy,
  stats,recommendation,goal:goal?{...goal,current:goalCurrent}:null,statsAt:sample?.at??null,happy:happy??null,
  drugReadyAt:Number.isFinite(resource?.drugReadyAt)?resource.drugReadyAt:null,refill:refill?.known===true?(refill.actual>0?'recorded':'not recorded'):null,
  happyResetAt:Number.isFinite(happy)&&happy>resource.happy.maximum?(Math.floor(now/900000)+1)*900000:null,
  unlocked:available?.filter(u=>u.available).length??null,listed:available?.length??null,bestGyms,unavailableGyms:unlocked?.filter(u=>!u.available).map(u=>u.name).slice(0,8)??[]});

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
 const fresh=()=>statusBarAllowed()&&identity?.id===owner&&connectionEpoch===epoch&&verified.permissions.includes('personal')&&fsGymSummaryEnabled()&&fsGymSummaryPreferenceEpoch===preferenceEpoch&&!warWorkspaceActive()&&fsChristmasDisplayMode(Date.now())!=='event'&&!fsOtherActiveEvent(Date.now())&&['peace','training'].includes(verified.war?.phase);
 const task=(async()=>{
  let catalog=null;try{catalog=fsGymCacheRead(fsGymCatalogKey,localStorage)}catch{}
  if(!catalog||!Number.isFinite(catalog.at)||catalog.at>now||now-catalog.at>=86400000||!Array.isArray(catalog.rows)){
   let directAttempted=false;const {body,observedAt}=await fsReadPublicReference('gyms',()=>{directAttempted=true;return fsReadTornUrl('https://api.torn.com/v2/torn/gyms');},fresh);
   if(!fresh())return;
   if(!Array.isArray(body?.gyms)&&(!body?.gyms||typeof body.gyms!=='object'))return;
   let rows=fsGymCatalogRows(body);
   // CoreStaxx may publish a reduced catalogue. Fill missing public ratings once per catalogue lifetime.
   if(rows.length&&!fsGymCatalogComplete(rows)&&!directAttempted)try{
    directAttempted=true;
    const direct=await fsReadTornUrl('https://api.torn.com/v2/torn/gyms');if(!fresh())return;
    const full=fsGymCatalogRows(direct);if(fsGymCatalogComplete(full))rows=full;
   }catch{}
   if(!fresh()||!rows.length)return;
   catalog={at:observedAt,rows,directAttempted};
   try{fsGymCacheWrite(fsGymCatalogKey,localStorage,catalog)}catch{}
  }
  const body=await tornRead('gym');if(!fresh())return;
  let gym=fsGymCost(body,catalog.rows);
  if(!gym&&!catalog.directAttempted&&(body?.gym?.id||body?.active_gym?.id)) {
   catalog.directAttempted=true;fsGymCacheWrite(fsGymCatalogKey,localStorage,catalog);
   try{const full=fsGymCatalogRows(await fsReadTornUrl('https://api.torn.com/v2/torn/gyms'));if(!fresh())return;
    if(full.length){catalog.rows=full;fsGymCacheWrite(fsGymCatalogKey,localStorage,catalog);gym=fsGymCost(body,full);}
   }catch{}
  }
  if(!fresh())return;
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
