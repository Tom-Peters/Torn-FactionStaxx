// Compare only the same captured hours, excluding missing readings.
function fsPairedActivity(left,right,key){
 const byHour=new Map((right||[]).filter(c=>Number.isFinite(c?.hour)&&Number.isFinite(c[key])).map(c=>[c.hour,c[key]]));
 const pairs=(left||[]).filter(c=>Number.isFinite(c?.hour)&&Number.isFinite(c[key])&&byHour.has(c.hour));
 if(!pairs.length)return null;
 return {count:pairs.length,left:pairs.reduce((n,c)=>n+c[key],0)/pairs.length,right:pairs.reduce((n,c)=>n+byHour.get(c.hour),0)/pairs.length};
}
// Timeline counts describe only the captured, deduplicated event sample.
function fsCapturedHours(events,kind='all'){
 const hours=Array(24).fill(null),seen=new Set();
 for(const e of events||[]){if(typeof e?.id!=='string'||!e.id||seen.has(e.id)||!Number.isFinite(e.at)||Math.abs(e.at)>8640000000000000||(kind!=='all'&&e.kind!==kind))continue;
  seen.add(e.id);const h=new Date(e.at).getUTCHours();hours[h]=(hours[h]??0)+1;
 }
 return hours;
}
