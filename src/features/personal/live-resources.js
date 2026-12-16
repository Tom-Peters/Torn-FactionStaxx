function parseLiveResources(bars,cooldown,now=Date.now()){
 const data={at:now};
 for(const key of ['energy','nerve','happy']){
  const b=bars?.bars?.[key]??(key==='happy'?bars?.bars?.happiness:null);
  if(Number.isSafeInteger(b?.current)&&b.current>=0&&Number.isSafeInteger(b?.maximum)&&b.maximum>0)data[key]={current:b.current,maximum:b.maximum};
 }
 const drug=cooldown?.cooldowns?.drug;if(Number.isSafeInteger(drug)&&drug>=0)data.drugReadyAt=now+drug*1000;
 const medical=cooldown?.cooldowns?.medical;if(Number.isSafeInteger(medical)&&medical>=0)data.medicalCooldown=medical;
 return Object.keys(data).length>1?data:null;
}
let resourceCache=null,resourceView=null,resourcePending=null;
async function readLiveResources(player,force=false){
 if(!force&&resourceCache?.player===player&&Date.now()-resourceCache.at<60000)return resourceCache;
 if(resourcePending?.player===player)return resourcePending.task;
 const epoch=connectionEpoch;
 const task=(async()=>{
  const [bars,cd]=await Promise.allSettled([tornRead('bars'),tornRead('cooldowns')]);
  const data=parseLiveResources(bars.status==='fulfilled'?bars.value:null,cd.status==='fulfilled'?cd.value:null);
  if(!data)throw Error('Resource selections unavailable');
  const result={...data,player};if(epoch===connectionEpoch&&identity?.id===player){resourceCache=result;if(warMode(verified?.war)==='war')fsQueueLiveTacticalRefresh();}return result;
 })();
 resourcePending={player,task};try{return await task}finally{if(resourcePending?.task===task)resourcePending=null}
}
function renderLiveResources(parent,fresh,planned){
 const player=identity?.id,reset=tctResetAt(),card=make('div',null,parent,'sx-card fs-live-card');
 const h=make('div',null,card,'sx-row');make('h3','Live resources',h);const reload=button('\u21bb',h,()=>void refresh(true));reload.setAttribute('aria-label','Refresh resources');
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
