// Browser-wide cooldown contains timestamps only, never a key or session token.
const fsTornCooldownSlot='staxx-torn-api-cooldown-v1';
let fsTornLocalUntil=0;
const fsTornPending=new Map(),fsTornResponseCache=new Map();
function fsTornCooldownUntil(){
 const now=Date.now();let until=fsTornLocalUntil;
 for(const storage of [()=>localStorage,()=>sessionStorage]){
  try{const value=Number(storage().getItem(fsTornCooldownSlot));if(Number.isFinite(value)&&value>now&&value<=now+600000)until=Math.max(until,value)}catch{}
 }
 return until>now?until:0;
}
function fsTornRecordLimit(e){
 if(e?.apiCode!==5&&e?.apiCode!==14&&e?.status!==429)return;
 if(e.cooldownActive)return;
 fsTornLocalUntil=Math.max(fsTornCooldownUntil(),Date.now()+(e.apiCode===14?600000:90000));
 for(const storage of [()=>localStorage,()=>sessionStorage])try{storage().setItem(fsTornCooldownSlot,String(fsTornLocalUntil))}catch{}
}
function fsTornGuard(){
 const until=fsTornCooldownUntil();if(!until)return;
 const e=Error('Torn API cooldown');e.retryable=true;e.cooldownActive=true;e.retryDelayMs=Math.max(1,until-Date.now());throw e;
}
function fsCooldownLabel(ms){const seconds=Math.max(0,Math.ceil(ms/1000));return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');}
