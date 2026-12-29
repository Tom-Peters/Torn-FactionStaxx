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
async function staxxReserveTorn(priority=false){
 const reserve=()=>{fsTornGuard();return staxxReserveTornNow(priority)};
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
function staxxReserveTornNow(priority=false){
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
 const limit=priority===true&&typeof hasPdaKey!=='undefined'&&hasPdaKey&&mode!=='war'?22:fsTornBudgetLimit(mode,priority);
 const retry=fsTornBudgetRetry(hits,limit,now);
 if(retry)throw blocked(retry);
 hits.push(now);staxxTornLocalHits=hits;
 try{storage?.setItem(staxxTornSlots.budget,JSON.stringify(hits));}catch{}
}
