function parseLiveResources(bars,cooldown,now=Date.now()){
 const data={at:now};
 for(const key of ['energy','nerve','happy']){
  const b=bars?.bars?.[key]??(key==='happy'?bars?.bars?.happiness:null);
  if(Number.isSafeInteger(b?.current)&&b.current>=0&&Number.isSafeInteger(b?.maximum)&&b.maximum>0)data[key]={current:b.current,maximum:b.maximum};
 }
 const e=bars?.bars?.energy;if(data.energy&&Number.isSafeInteger(e.interval)&&e.interval>=60&&Number.isSafeInteger(e.increment)&&e.increment>0&&Number.isFinite(e.ticktime)&&e.ticktime>=0&&e.ticktime<=e.interval)data.energyRegen={interval:e.interval,increment:e.increment,ticktime:e.ticktime};
 const drug=cooldown?.cooldowns?.drug;if(Number.isSafeInteger(drug)&&drug>=0)data.drugReadyAt=now+drug*1000;
 const medical=cooldown?.cooldowns?.medical;if(Number.isSafeInteger(medical)&&medical>=0)data.medicalCooldown=medical;
 return Object.keys(data).length>1?data:null;
}
let resourceCache=null,resourceView=null,resourcePending=null;
// Display-only cooldown snapshot; never changes tactical resource freshness.
const fsHeaderDrugSlot='factionstaxx-header-drug-v1';
function fsHeaderDrugSample(sample,now){
 if(!sample||!Number.isFinite(sample.at)||sample.at>now||!Number.isFinite(sample.readyAt)||sample.readyAt<sample.at)return null;
 return sample.readyAt>now||now-sample.at<180000?sample:null;
}
function fsReadHeaderDrug(now,id=identity?.id,expires=session?.expires){
 const sample=readSession(fsHeaderDrugSlot);
 return sample?.id===id&&sample.expires===expires&&expires>now&&sample.proof===identityKeyProof&&identityKeyProof?fsHeaderDrugSample(sample,now):null;
}
function fsPaintHeaderDrug(sample,now,cached=false){
 const fresh=sample&&now-sample.at<180000&&!cached,remaining=sample?.readyAt-now;
 barValues.drug.textContent=sample?(remaining>0?(fresh?'':'~')+countdownText(sample.readyAt,now).slice(0,5):fresh?'Ready':'Check'):'\u2014';
 barValues.drug.title=sample?(fresh?'Recent Torn cooldown reading':'Last known cooldown; verify in Torn'):'Torn drug cooldown not available yet';
 barValues.drug.style.color=sample&&remaining<=0&&fresh?'#4ade80':'#fbbf24';
}
// A failed cooldown selection must not inherit the one-minute energy cache.
// Only the existing foreground status pulse may run one targeted recovery.
let fsDrugRead=null;
function fsDrugOwned(read){
 return !!read&&read===fsDrugRead&&read.epoch===connectionEpoch&&identity?.id===read.player&&
  verified?.id===read.player&&session?.id===read.player&&session.expires>Date.now()&&
  verified.permissions.includes('personal')&&consentFor(read.player);
}
function fsCurrentDrug(now){
 const read=fsDrugRead;
 if(!fsDrugOwned(read))return null;
 if(read.sample)return read.sample.at<=now&&now-read.sample.at<180000?read.sample:null;
 // Keep a valid previous reading while the next pair is in flight.
 if(resourcePending?.player===read.player&&resourceCache?.player===read.player&&
    now>=resourceCache.at&&now-resourceCache.at<180000&&Number.isFinite(resourceCache.drugReadyAt))
  return {at:resourceCache.at,readyAt:resourceCache.drugReadyAt};
 return null;
}
function fsReceiveDrug(read,body){
 if(!fsDrugOwned(read))return;
 const seconds=body?.cooldowns?.drug,at=Date.now();
 if(!Number.isSafeInteger(seconds)||seconds<0)return;
 const readyAt=at+seconds*1000;
 if(!Number.isSafeInteger(readyAt))return;
 read.sample={at,readyAt};
 if(identityKeyProof)writeSession(fsHeaderDrugSlot,{id:read.player,expires:session.expires,proof:identityKeyProof,at,readyAt});
}
async function fsRecoverHeaderDrug(now){
 const read=fsDrugRead;
 if(!read?.retryAt||now<read.retryAt)return;
 if(!fsDrugOwned(read)||now-read.started>=60000){read.retryAt=0;return;}
 // Defer only the optional recovery. Keep its original expiry and
 // leave normal readings, sign-in and live war requests untouched.
 if(typeof fsManualRetryPending==='function'&&fsManualRetryPending(now))return;
 const live=()=>fsDrugOwned(read)&&!document.hidden&&!barHost.hidden&&!barResuming&&statusBarAllowed()&&barEnabled();
 if(!live()||connecting||recognizing||fsTornCooldownUntil()||staxxTornUntil())return;
 read.retryAt=0;
 try{
  const body=await fsReadTornUrl('https://api.torn.com/v2/user/cooldowns',PDA_KEY,false,null,live);
  if(!live())return;
  fsReceiveDrug(read,body);
  if(!read.sample)return;
  // Never advance an older energy/medical reading when only the drug timer recovered.
  if(resourceCache?.player===read.player&&resourceCache.at===read.resultAt)resourceCache.drugReadyAt=read.sample.readyAt;
  paintStatusBar();
 }catch{} // Resume the usual refresh cycle without another rapid retry.
}
async function readLiveResources(player,force=false){
 if(!force&&resourceCache?.player===player&&Date.now()-resourceCache.at<60000)return resourceCache;
 const epoch=connectionEpoch;
 if(resourcePending?.player===player&&resourcePending.epoch===epoch)return resourcePending.task;
 const read=fsDrugRead={player,epoch,started:Date.now(),sample:null,retryAt:0};
 const task=(async()=>{
  // The cooldown selection can be slow. Publish the original bar sample
  // immediately for display only, retaining its original observation time.
  const [bars,cd]=await Promise.allSettled([tornRead('bars').then(body=>{
   if(fsDrugOwned(read)){
    const sample=parseLiveResources(body,null);
    if(sample?.energy){
     read.bars=sample;
     try{if(!document.hidden&&!barResuming&&!barHost.hidden&&typeof fsPaintCommandTelemetry==='function')fsPaintCommandTelemetry(sample.at);}catch{}
    }
   }
   return body;
  }),tornRead('cooldowns').then(body=>{
   fsReceiveDrug(read,body);
   return body;
  })]);
  const data=parseLiveResources(bars.status==='fulfilled'?bars.value:null,cd.status==='fulfilled'?cd.value:null);
  if(fsDrugOwned(read)&&!read.sample){
   const e=cd.status==='rejected'?cd.reason:null;
   if(e?.retryable!==false&&!e?.cooldownActive&&e?.status!==429&&e?.apiCode==null){
    const delay=Number.isFinite(e?.retryDelayMs)?e.retryDelayMs:5000;
    read.retryAt=Date.now()+Math.max(5000,delay);
   }
  }
  if(!data)throw Error('Resource selections unavailable');
  if(read.bars)data.energyAt=read.bars.at;
  if(read.sample)data.drugReadyAt=read.sample.readyAt;
  const result={...data,player};if(fsDrugOwned(read)){resourceCache=result;read.resultAt=result.at;
  if(warMode(verified?.war)==='war')fsQueueLiveTacticalRefresh();}return result;
 })();
 resourcePending={player,epoch,task};try{return await task}finally{if(resourcePending?.task===task)resourcePending=null}
}
function renderLiveResources(parent,fresh,planned){
 const player=identity?.id,reset=tctResetAt(),card=make('div',null,parent,'sx-card fs-live-card');
 const h=fsHeadingRow(card,'Live resources','h3');const reload=fsActionButton(h,'\u21bb',()=>void refresh(true),{ariaLabel:'Refresh resources'});
 const grid=make('div',null,card,'fs-live-grid'),tiles={},tracks={};
 for(const [key,label,color] of [['energy','Energy','#38bdf8'],['nerve','Nerve','#a78bfa'],['happy','Happiness','#fbbf24'],['drug','Drug cooldown','#4ade80']]){
  const cell=make('div',null,grid,'fs-live-tile');make('div',label,cell,'sx-caption');const value=make('strong','\u2014',cell,'fs-live-value');value.style.color=color;tiles[key]=value;
  if(key!=='drug'){const track=make('div',null,cell,'fs-visual-track fs-live-resource-track');track.dataset.known='false';track.setAttribute('aria-hidden','true');const fill=make('span',null,track);fill.style.background=color;tracks[key]={track,fill};}
 }
 const status=make('div','Reading Torn\u2026',card,'sx-caption');
 const planRow=make('div',null,card,'fs-reset-row'),left=make('div',null,planRow),right=make('div',null,planRow);
 make('div','DAILY RESET \u00b7 00:00 TCT',left,'sx-caption');const clock=make('strong','\u2014',left,'fs-live-value');clock.style.color='#38bdf8';
 make('div','TOMORROW \u00b7 PLANNED',right,'sx-caption');const next=make('strong','Awaiting schedule',right,'fs-live-value');
 let current=null,lastAttempt=0,busy=false,syncText='',serverAt=0;
 const live=()=>fresh()&&card.isConnected&&identity?.id===player;
 function tick(){
  if(!live())return;
  const now=Date.now(),nextReset=tctResetAt(now);clock.textContent=countdownText(nextReset,now);
  if(nextReset!==reset){resourceView=null;void selectFeature('objectives');return}
  const p=planned?.at===nextReset?planned:verified?.war?.tomorrow?.at===nextReset?verified.war.tomorrow:verified?.war?.next?.at===nextReset?verified.war.next:null;
  next.textContent=p?phaseName(p.phase):'Awaiting schedule';next.style.color=phaseColor(p?.phase);
  for(const key of ['energy','nerve','happy']){const b=current?.[key];tiles[key].textContent=b?fmt(b.current)+' / '+fmt(b.maximum):'\u2014';const known=Number.isFinite(b?.current)&&b.current>=0&&Number.isFinite(b?.maximum)&&b.maximum>0;const {track,fill}=tracks[key];track.dataset.known=String(known);fill.style.width=known?Math.min(100,100*b.current/b.maximum)+'%':'0%';track.title=known&&b.current>b.maximum?'Above natural maximum: '+fmt(b.current-b.maximum):'';}
  tiles.drug.textContent=Number.isFinite(current?.drugReadyAt)?current.drugReadyAt<=now?'Ready':countdownText(current.drugReadyAt,now):'\u2014';
  status.textContent=(current?'Torn reading '+Math.max(0,Math.floor((now-current.at)/1000))+'s ago':'Resources unavailable')+(syncText?' \u00b7 '+syncText:'');
  if(!busy&&now-lastAttempt>=60000)void refresh(false);
 }
 async function refresh(force=false){
  if(!live()||busy)return;busy=true;lastAttempt=Date.now();reload.disabled=true;
  try{const data=await readLiveResources(player,force);if(live())current=data}catch{if(live())current=null}
  if(live()){
   if(!resourceConsentFor(player))syncText='Server sharing off \u00b7 enable in settings';
   else if(Date.now()-serverAt>=120000||force){
    serverAt=Date.now();try{const d=await v3('resources');if(live())syncText=Number.isFinite(d?.resources?.at)?'Server synced '+Math.max(0,Math.floor((Date.now()-d.resources.at)/60000))+'m ago':'Awaiting server sync'}
    catch{if(live())syncText='Server sync unavailable'}
   }
  }
  busy=false;reload.disabled=false;if(live())tick();
 }
 resourceView={tick,live};lastAttempt=Date.now();void refresh(false);tick();
}
