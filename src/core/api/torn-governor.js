const staxxTornSlots={cooldown:'staxx-torn-api-cooldown-v1',budget:'staxx-torn-api-budget-v1'};
let staxxTornLocalUntil=0,staxxTornLocalHits=[];
function staxxTornUntil(){
 const now=Date.now();let until=staxxTornLocalUntil;
 for(const storage of [()=>localStorage,()=>sessionStorage])try{
  const t=Number(storage().getItem(staxxTornSlots.cooldown));
  if(t>now&&t<=now+600000)until=Math.max(until,t);
 }catch{}
 return until>now?until:0;
}
function staxxObserveTorn(code,status){
 code=Number(code);status=Number(status);
 if(code!==5&&code!==14&&status!==429)return;
 staxxTornLocalUntil=Math.max(staxxTornUntil(),Date.now()+(code===14?600000:90000));
 for(const storage of [()=>localStorage,()=>sessionStorage])try{storage().setItem(staxxTornSlots.cooldown,String(staxxTornLocalUntil));}catch{}
}
function fsTornBudgetLimit(mode,priority=false){
 if(priority==='identity'||priority==='war-critical'&&mode==='war')return 30;
 // Foreground War ownership may use the routine allowance. Leave one
 // manual lookup plus eight sign-ins before kickoff, four critical slots live.
 if(priority==='war-viewer')return mode==='war'?26:21;
 if(priority)return 26; // Preserve four of the existing 30 slots for verification and transport fallback.
 return mode==='war'?10:mode==='stacking'?12:mode==='preparing'?15:20;
}
function fsTornBudgetRetry(hits,limit,now){
 return hits.length>=limit?Math.max(1,hits[hits.length-limit]+60000-now):0;
}
// Locks only protect short reservation writes or an explicitly scoped roster read.
async function fsTornBrowserLock(locks,name,run,timeout=25000){
 if(!locks||typeof locks.request!=='function'||typeof AbortController!=='function')return run();
 const abort=new AbortController();let entered=false,expired=false,timer;
 // Some PDA WebViews do not settle an aborted lock request. Bound our own
 // wait as well; a callback granted after expiry must never execute the read.
 const busy=()=>Object.assign(Error('Staxx API coordination busy'),{retryable:true,retryDelayMs:2000,coordinationBusy:true});
 const deadline=new Promise((_,reject)=>{timer=setTimeout(()=>{expired=true;reject(busy());abort.abort();},timeout);});
 try{
  const pending=locks.request(name,{mode:'exclusive',signal:abort.signal},async()=>{
   if(expired)return;
   entered=true;clearTimeout(timer);return run();
  });
  return await Promise.race([pending,deadline]);
 }catch(e){if(entered)throw e;if(expired)throw busy();return run();}
 finally{clearTimeout(timer);}
}
function fsTornBrowserLocks(){try{return navigator.locks}catch{return null}}
let fsPdaBudgetRecoveryUntil=0;
async function staxxReserveTorn(priority=false,url='',fallback=false){
 const reserve=()=>{fsTornGuard();return staxxReserveTornNow(priority,url,fallback)};
 // Recovery is restricted to the synchronous budget reservation on PDA.
 // Keep the same shared storage counters and provider cooldown checks.
 // Never bypass a live roster lock or the actual API allowance.
 if(hasPdaKey&&Date.now()<fsPdaBudgetRecoveryUntil)return reserve();
 try{return await fsTornBrowserLock(fsTornBrowserLocks(),'staxx-torn-api-budget-v1',reserve,2000);}
 catch(e){
  if(!hasPdaKey||e?.coordinationBusy!==true)throw e;
  fsPdaBudgetRecoveryUntil=Date.now()+60000;
  return reserve();
 }
}
function staxxReserveTornNow(priority=false,url='',fallback=false){
 const now=Date.now(),until=staxxTornUntil();
 const blocked=(delay,cooldownActive=false)=>Object.assign(Error(cooldownActive?'Torn API cooldown':'Staxx API budget temporarily reserved'),{retryable:true,retryDelayMs:Math.max(1,delay),cooldownActive});
 if(until)throw blocked(until-now,true);
 let hits=staxxTornLocalHits,storage=null;
 for(const getStorage of [()=>localStorage,()=>sessionStorage])try{
  const store=getStorage(),raw=JSON.parse(store.getItem(staxxTornSlots.budget)||'[]');
  if(Array.isArray(raw)){hits=raw;storage=store;break;}
 }catch{}
 hits=hits.filter(t=>Number.isFinite(t)&&t>now-60000&&t<=now).sort((a,b)=>a-b).slice(-60);
 // Repeated PDA page opens share this minute. Leave room for four
 // two-read sign-ins before spending the last slots on routine personal reads.
 const mode=warMode(verified?.war);
 // Leave the final personal slot for a manual check on an opted-in
 // PDA. Do not spend the eight sign-in slots, or change a war allowance.
 const personal=priority===true&&typeof hasPdaKey!=='undefined'&&hasPdaKey&&mode!=='war';
 const routine=personal&&/^https:\/\/api\.torn\.com\/v2\/user\/(bars|cooldowns)(?:\?|$)/.test(url);
 const protect=routine&&typeof fsAttackAccountSnapshot==='function'&&(()=>{
  const own=fsAttackAccountSnapshot();
  return own?.available&&own.actorId===verified?.id&&own.featureConsent&&own.attackDeveloperOptIn;
 })();
 const limit=personal?(protect?21:22):fsTornBudgetLimit(mode,priority);
 const retry=fsTornBudgetRetry(hits,limit,now);
 if(retry){
  if(priority==='identity'&&typeof fsBudgetSnapshot==='function')fsBudgetSnapshot(now,storage,hits,retry);
  throw blocked(retry);
 }
 hits.push(now);staxxTornLocalHits=hits;
 try{
  storage?.setItem(staxxTornSlots.budget,JSON.stringify(hits));
  if(storage&&typeof fsBudgetNote==='function')fsBudgetNote(storage,now,priority,url,fallback);
 }catch{}
}

// The shared ledger must remain an array of numbers for older Staxx scripts.
// Match each of our reservations once, including same-millisecond entries.
// Never persist routes, query strings, game identifiers or response data.
const fsBudgetNames=['Account','Energy','Cooldowns','Faction','Location','Gym','Other','Fallback'];
const fsBudgetLog='factionstaxx-budget-categories-v1',fsBudgetLast='factionstaxx-budget-wait-v1';
function fsBudgetNotes(store,now){
 try{
  const rows=JSON.parse(store.getItem(fsBudgetLog));
  if(Array.isArray(rows))return rows.slice(-60).filter(r=>Array.isArray(r)&&r.length===2&&Number.isSafeInteger(r[0])&&r[0]>now-60000&&r[0]<=now&&Number.isInteger(r[1])&&r[1]>=0&&r[1]<fsBudgetNames.length);
 }catch{}
 return [];
}
function fsBudgetNote(store,now,priority,url,fallback){
 const kind=fallback?7:priority==='identity'?0:/\/user\/bars\b/.test(url)?1:/\/user\/cooldowns\b/.test(url)?2:
  /\/faction\//.test(url)?3:/\/user\/basic\?timestamp=/.test(url)?4:/\/(?:gym|gyms|battlestats|perks)\b/.test(url)?5:6;
 const rows=fsBudgetNotes(store,now);
 rows.push([now,kind]);
 store.setItem(fsBudgetLog,JSON.stringify(rows.slice(-60)));
}
function fsBudgetCounts(now,store,hits){
 const times=hits.filter(t=>Number.isFinite(t)&&t>now-60000&&t<=now).slice(-60);
 const counts=fsBudgetNames.map(()=>0);
 for(const [t,k] of fsBudgetNotes(store,now)){
  const i=times.indexOf(t);
  if(i!==-1){times.splice(i,1);counts[k]++;}
 }
 return [...counts,times.length];
}
function fsBudgetSnapshot(at,store,hits,delay){
 try{
  const counts=fsBudgetCounts(at,store,hits);
  store?.setItem(fsBudgetLast,JSON.stringify({at,counts,seconds:Math.ceil(delay/1000)}));
 }catch{}
}
function fsBudgetDescribe(counts){
 const labels=[...fsBudgetNames,'Unattributed'];
 if(!Array.isArray(counts)||counts.length!==labels.length||counts.some(v=>!Number.isInteger(v)||v<0||v>60))return '';
 const total=counts.reduce((a,b)=>a+b,0);
 if(total>60)return '';
 return [total+' shared',total-counts[counts.length-1]+' FactionStaxx',...labels.map((l,i)=>counts[i]?l+' '+counts[i]:'').filter(Boolean)].join(' \u00b7 ');
}
// Same rolling shared ledger as the request governor. The command bar
// needs only a count and a local limit, never routes or provider data.
function fsCommandBudget(now=Date.now()){
 let hits=staxxTornLocalHits;
 for(const storage of [()=>localStorage,()=>sessionStorage])try{
  const raw=JSON.parse(storage().getItem(staxxTornSlots.budget)||'[]');
  if(Array.isArray(raw)){hits=raw;break;}
 }catch{}
 const used=hits.filter(t=>Number.isFinite(t)&&t>now-60000&&t<=now).length;
 return {used,limit:fsTornBudgetLimit(warMode(verified?.war),'identity')};
}
function fsBudgetSummary(now=Date.now()){
 for(const get of [()=>localStorage,()=>sessionStorage])try{
  const store=get(),hits=JSON.parse(store.getItem(staxxTornSlots.budget)||'[]');
  if(!Array.isArray(hits))continue;
  const current=fsBudgetDescribe(fsBudgetCounts(now,store,hits));
  let last='';
  const prior=JSON.parse(store.getItem(fsBudgetLast)||'null');
  if(prior&&Number.isSafeInteger(prior.at)&&prior.at<=now&&now-prior.at<3600000&&Number.isInteger(prior.seconds)&&prior.seconds>0&&prior.seconds<=60){
   const detail=fsBudgetDescribe(prior.counts);
   if(detail)last='Last account wait at '+new Date(prior.at).toISOString().slice(11,19)+' UTC ('+prior.seconds+'s) \u00b7 '+detail;
  }else if(prior)store.removeItem(fsBudgetLast);
  return {current,last};
 }catch{}
 return null;
}
