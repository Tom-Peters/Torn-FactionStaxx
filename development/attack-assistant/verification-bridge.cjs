'use strict';
// Shared scheduler offer bridge; no provider transport, timers or cache writes.
function createVerificationBridge({read,readDemand,offerStatus,offerFF,onRefresh=()=>{},onStatus=()=>{}}={}){
 if([read,readDemand,offerStatus,offerFF].some(f=>typeof f!=='function'))throw TypeError('Shared verification services required');
 let active=null,disposed=false,scopeKey=null;
 const attempted=new Map(),MAX_TRACKED=1000;
 const id=v=>Number.isSafeInteger(v)&&v>0;
 const fresh=(now,at,age)=>Number.isFinite(now)&&Number.isFinite(at)&&Number.isFinite(age)&&age>0&&at<=now&&now-at<=age;
 const notify=s=>{try{onStatus(s);}catch{}};
 function context(){
  const s=read();
  if(!s||!id(s.actorId)||typeof s.epoch!=='string'||!s.epoch||s.epoch.length>128||s.permitted!==true||s.consent!==true||s.enabled!==true||s.foreground!==true||!fresh(s.now,s.authorizationAt,s.authorizationMs))return null;
  return s;
 }
 function scope(s){return s.actorId+':'+s.epoch;}
 function demand(s,kind){
  const d=readDemand(s.now);
  if(!d||d.actorId!==s.actorId||d.epoch!==s.epoch||!fresh(s.now,d.at,s.demandMs))return [];
  const raw=kind==='status'?d.statusDemand:d.ffDemand;
  const limit=kind==='status'?s.maxStatus:s.maxFF;
  if(!Array.isArray(raw)||!Number.isSafeInteger(limit)||limit<1||limit>50)return [];
  return [...new Set(raw.filter(v=>id(v)&&v!==s.actorId))].slice(0,limit);
 }
 function prune(now){for(const [k,until] of attempted)if(until<=now)attempted.delete(k);}
 function usable(s,kind){
  const p=s.providers?.[kind];
  if(p?.available!==true||p.ownerVerified!==true||p.actorId!==s.actorId||p.busy!==false||!Number.isFinite(p.cooldownUntil)||p.cooldownUntil>s.now)return false;
  if(kind==='ff'&&s.ffEnabled!==true)return false;
  return Number.isSafeInteger(p.retryMs)&&p.retryMs>=60000&&p.retryMs<=3600000;
 }
 async function tick(){
  if(disposed||active)return {state:'idle'};
  let s;try{s=context();}catch{return {state:'unavailable'};}
  if(!s)return {state:'unavailable'};
  const key=scope(s);
  if(scopeKey!==key){scopeKey=key;} // retain attempt deadlines for other scopes until they expire
  prune(s.now);
  if(attempted.size>=MAX_TRACKED)return {state:'deferred'};
  const candidates=['status','ff'];
  let op=null;
  try{
   for(const kind of candidates){
    if(!usable(s,kind))continue;
    const keys=v=>key+':'+kind+':'+v;
    const requested=demand(s,kind).filter(v=>!attempted.has(keys(v)));
    if(!requested.length)continue;
    const latest=context();
    if(!latest||scope(latest)!==key||!usable(latest,kind))return {state:'unavailable'};
    const still=new Set(demand(latest,kind));
    const ids=requested.filter(v=>still.has(v)).slice(0,MAX_TRACKED-attempted.size);
    if(!ids.length)continue;
    // Record attempted offers before dispatch. A shared governor can decline the
    // offer; never retry every render frame or interpret a resolved void as success.
    const until=latest.now+latest.providers[kind].retryMs;
    for(const v of ids)attempted.set(keys(v),until);
    op={key,kind,ids};active=op;
    const offer=kind==='status'?offerStatus:offerFF;
    const reply=await offer({actorId:latest.actorId,epoch:latest.epoch,ids:ids.slice(),priority:'normal'});
    if(disposed)return {state:'discarded'};
    const after=context();
    if(!after||scope(after)!==key)return {state:'discarded'};
    if(reply?.status==='deferred'&&Number.isFinite(reply.retryAfterMs)&&reply.retryAfterMs>0){
     const retry=after.now+Math.min(3600000,Math.max(60000,reply.retryAfterMs));
     for(const v of ids)attempted.set(keys(v),Math.max(attempted.get(keys(v))||0,retry));
    }
    // A completion merely asks the existing renderer to reread shared caches.
    // No response rows are accepted by this bridge.
    if(reply?.status==='completed'){try{onRefresh();}catch{}}
    const state=reply?.status==='completed'?'offered':reply?.status==='deferred'?'deferred':'unknown';
    notify(state);return {state,kind,count:ids.length};
   }
   return {state:'idle'};
  }catch{notify('unavailable');return {state:'unavailable'};}
  finally{if(active===op)active=null;}
 }
 return {tick,dispose(){disposed=true;attempted.clear();},snapshot(){return {busy:!!active,tracked:attempted.size,disposed};}};
}
module.exports={createVerificationBridge};
