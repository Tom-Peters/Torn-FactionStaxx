 function fsFFStale(data,now=Date.now()){return Boolean(data&&(now-data.at>=86400000||data.updatedAt&&now-data.updatedAt>28*86400000));}
 function fsFFMark(data,keyAvailable,error){return !keyAvailable||error?'!':data?'?':'...';}
 function fsFFAge(when,now=Date.now()){if(!when)return 'unknown';const m=Math.max(0,Math.floor((now-when)/60000));return (m<60?m+'m':m<1440?Math.floor(m/60)+'h':Math.floor(m/1440)+'d')+' ago';}
 function fsFFPresentation(data,now,keyAvailable,error){
  const stale=fsFFStale(data,now),mark=fsFFMark(data,keyAvailable,error),knownFF=data?.ff!=null,knownTotal=data?.total!=null;
  const band=knownFF?(stale?'stale':fsCombatBand(data.ff)):'unknown';
  const status=!keyAvailable?'No FFScouter key available. Check FactionStaxx Settings.':error?error+' / Check FactionStaxx Settings. Failed lookups retry with backoff.':!data?'Waiting for a visible-player lookup. New IDs are checked in rate-limited batches.':'FFScouter has no usable estimate for this value. Unknown does not mean zero.';
  const names={easy:'Easier estimate',moderate:'Moderate estimate',hard:'Difficult estimate',extreme:'Very difficult estimate',stale:'Stale estimate - refresh before judging'};
  const age=fsFFAge(data?.updatedAt||data?.at,now);
  return {fair:'FFS '+(knownFF?data.ff.toFixed(2)+(stale?'*':''):mark),total:'BSE '+(knownTotal?'~'+fsCombatTotal(data.total):mark),band,stale:knownTotal&&stale,
   detail:(knownFF?names[band]+' / FFScouter calculated Fair Fight for the API-key owner. Not a win guarantee; equipment and bonuses matter. Values above 3 are uncapped estimates, not awarded Torn FF. Updated '+age+'. Green <=2; cyan >2 to 3.5; orange >3.5 to 4.5; red >4.5.':status)+' '+(knownTotal?'Estimated total battle stats: '+data.total.toLocaleString('en-GB')+' / FFScouter '+(data.source||'public estimate')+' / '+(stale?'STALE / ':'')+'estimate updated '+age:status)};
 }
 function fsParseCombatFF(rows,ids,now){
  if(!Array.isArray(rows))throw Error('Invalid FFScouter response');
  const allowed=new Set(ids),out=new Map(ids.map(id=>[id,{ff:null,total:null,at:now,updatedAt:null}]));
  for(const p of rows){const id=Number(p?.player_id);if(!allowed.has(id))continue;
   const chosen=['bss','premium','spies'].includes(p.source)?p.available_estimates?.[p.source]:null;
   const ff=Number(p.fair_fight??chosen?.fair_fight),total=Number(p.bs_estimate??chosen?.bs_estimate),raw=p.last_updated??chosen?.last_updated;
   const numeric=Number(raw),updatedAt=raw!=null&&raw!==''?(Number.isFinite(numeric)&&numeric>0?(numeric<1e12?numeric*1000:numeric):Date.parse(raw)):null;
   out.set(id,{ff:Number.isFinite(ff)&&ff>=1?ff:null,total:Number.isFinite(total)&&total>0?total:null,at:now,updatedAt:Number.isFinite(updatedAt)?updatedAt:null,source:String(p.source||'public estimate').slice(0,35)});
  }return out;
 }
 function fsFFSafeError(e){const message=String(e?.message||'');return /^(?:FFScouter HTTP [1-5][0-9]{2}|FFScouter returned invalid JSON|FFScouter returned an empty response|FFScouter API rejected the request|FFScouter PDA bridge timed out|FFScouter cross-origin connection failed|FFScouter request timed out|FFScouter bridge failed|No FFScouter transport|Invalid FFScouter response)$/.test(message)?message:'FFScouter bridge failed';}
 function fsFFParseResponse(r){
  if(r==null)throw Error('FFScouter returned an empty response');
  const status=Number(r?.status||0),raw=r?.responseText??r;
  const rejected=status>=400&&status<=599;
  let v;try{v=typeof raw==='string'?JSON.parse(raw):raw;}catch{if(!rejected)throw Error('FFScouter returned invalid JSON');}
  if(rejected||!v||v.error||(v.code!==undefined&&Number(v.code)!==0)){
   const code=Number(v?.code),retryAfter=Number(v?.retry_after_seconds);
   throw Object.assign(Error(rejected?'FFScouter HTTP '+status:'FFScouter API rejected the request'),{status,apiCode:Number.isSafeInteger(code)?code:null,retryAfter:Number.isFinite(retryAfter)&&retryAfter>0?Math.ceil(retryAfter):null});
  }
  return v;
 }
