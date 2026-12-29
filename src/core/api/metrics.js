// Staxx browser request governor. Shared across tools on the same Torn origin;
// the shared list holds timestamps only. Local categories contain no request data.
// Aggregate page-local counters only; never record keys, player IDs or request URLs.
function fsCreateApiMetrics(now=Date.now()){
 const providers=['Torn','CoreStaxx','FFScouter'],fields=['dispatched','cached','shared','blocked','failed','fallback','playersCached','playersShared'];
 const rows=Object.fromEntries(providers.map(p=>[p,Object.fromEntries(fields.map(k=>[k,0]))]));
 function add(provider,field,n=1){if(providers.includes(provider)&&fields.includes(field)&&Number.isSafeInteger(n)&&n>0)rows[provider][field]=Math.min(Number.MAX_SAFE_INTEGER,rows[provider][field]+n);}
 function snapshot(){return {since:now,rows:providers.map(provider=>{const r={...rows[provider]},reused=r.cached+r.shared,total=r.dispatched+reused;return {provider,...r,reused,rate:total?Math.round(100*reused/total):null};})};}
 return {add,snapshot};
}
const fsApiMetrics=fsCreateApiMetrics();
// Minute buckets belong to the current browsing tab, not a player or API key.
// Keep at most 1440 buckets; synchronously flush before navigation.
function fsCreateApiHistory(storage,clock=Date.now,delay=2000){
 const slot='factionstaxx-api-metrics-v1',providers=['Torn','CoreStaxx','FFScouter'],fields=['dispatched','cached','shared','blocked','failed','fallback','playersCached','playersShared'],width=providers.length*fields.length;
 const buckets=new Map();let timer=null,dirty=false,lastMinute=null,error='';
 const minute=()=>Math.floor(clock()/60000),safe=n=>Number.isSafeInteger(n)&&n>=0;
 const sum=(a,b)=>Math.min(Number.MAX_SAFE_INTEGER,a+b);
 function prune(m){if(lastMinute===m)return;lastMinute=m;for(const k of buckets.keys())if(k<m-1439||k>m){buckets.delete(k);dirty=true;}}
 try{
  const raw=storage?.getItem(slot);
  if(raw&&raw.length<=500000){const saved=JSON.parse(raw),m=minute();
   if(saved?.v===1&&Array.isArray(saved.rows))for(const row of saved.rows.slice(-1440)){
    if(!Array.isArray(row)||!safe(row[0])||row[0]<m-1439||row[0]>m||!Array.isArray(row[1])||row[1].length!==width||!row[1].every(safe))continue;
    buckets.set(row[0],row[1].slice());
   }
  }
 }catch{error='History could not be restored';}
 function flush(){
  clearTimeout(timer);timer=null;prune(minute());if(!dirty)return;
  if(!storage){error='Page memory only';return;}
  try{storage.setItem(slot,JSON.stringify({v:1,rows:[...buckets].sort((a,b)=>a[0]-b[0])}));dirty=false;error='';}catch{error='History could not be saved';}
 }
 function add(provider,field,n=1){
  const p=providers.indexOf(provider),k=fields.indexOf(field);if(p<0||k<0||!safe(n)||!n)return;
  const m=minute();prune(m);let row=buckets.get(m);if(!row){row=Array(width).fill(0);buckets.set(m,row);}
  const i=p*fields.length+k;row[i]=sum(row[i],n);dirty=true;if(timer===null)timer=setTimeout(flush,delay);
 }
 function snapshot(minutes){
  const m=minute(),window=minutes===60?60:1440;prune(m);
  const counts=Array(width).fill(0);let first=null;
  for(const [k,row] of buckets){if(k<m-window+1||k>m)continue;first=first===null?k:Math.min(first,k);for(let i=0;i<width;i++)counts[i]=sum(counts[i],row[i]);}
  return {since:first===null?null:first*60000,minutes:window,error,rows:providers.map((provider,p)=>{
   const r=Object.fromEntries(fields.map((k,i)=>[k,counts[p*fields.length+i]])),reused=sum(r.cached,r.shared),total=r.dispatched+reused;
   return {provider,...r,reused,rate:total?Math.round(100*reused/total):null};
  })};
 }
 return {add,flush,snapshot};
}
const fsApiHistory=fsCreateApiHistory((()=>{try{return sessionStorage}catch{return null}})());
function fsApiMetric(provider,field,n=1){fsApiMetrics.add(provider,field,n);fsApiHistory.add(provider,field,n);}
function fsPaintApiMetrics(parent){
 parent.replaceChildren();
 const budget=typeof fsBudgetSummary==='function'?fsBudgetSummary():null;
 if(budget){
  make('h4','Shared Torn budget \u00b7 last 60 seconds',parent);
  make('p',budget.current,parent,'sx-caption');
  if(budget.last)make('p',budget.last,parent,'sx-caption');
  make('p','FactionStaxx pauses direct reads at 30 reservations. Unattributed slots can include other Staxx scripts or older versions. Fallback counts extra transport attempts.',parent,'sx-caption');
 }
 make('h4','Request reuse',parent);
 make('p','Local to this tab; no account-wide estimates. History uses one-minute buckets including the current minute. Closing the tab may clear it.',parent,'sx-caption');
 const picker=make('select',null,parent);picker.setAttribute('aria-label','API statistics period');
 for(const [value,label] of [['60','Last hour'],['1440','Last 24 hours'],['page','This page']]){const opt=make('option',label,picker);opt.value=value;}
 const body=make('div',null,parent);
 function draw(){
 body.replaceChildren();const data=picker.value==='page'?fsApiMetrics.snapshot():fsApiHistory.snapshot(Number(picker.value));
 make('p',(data.since===null?'No samples yet':'First observed minute: '+new Date(data.since).toISOString().slice(0,16).replace('T',' ')+' TCT')+'. Dispatched reads are attempts; reused reads are not measured provider savings.'+(data.error?' | '+data.error:''),body,'sx-caption');
 for(const r of data.rows){
  fsVisualBars(body,r.provider,[['Dispatched reads',r.dispatched,'#38bdf8'],['Cache hits',r.cached,'#5bd9b2'],['Joined requests',r.shared,'#a78bfa']],String);
  make('p',r.reused+' reused reads | '+(r.rate===null?'No read samples':r.rate+'% reuse')+' | '+r.blocked+' blocked | '+r.failed+' failed'+(r.fallback?' | '+r.fallback+' bridge retries':''),body,'sx-caption');
  if(r.provider==='FFScouter')make('p','Estimate lookups: '+r.playersCached+' cached / '+r.playersShared+' shared in-flight. Player counts are separate from HTTP requests.',body,'sx-caption');
 }
 }
 picker.value='60';picker.onchange=draw;draw();
}
