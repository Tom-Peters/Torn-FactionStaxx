// Read only the current player's log using their existing Torn API key. Raw logs are never stored or shared.
function normalizeItemLogRows(body){
 const logs=body?.log;
 if(Array.isArray(logs))return logs;
 if(logs&&typeof logs==='object')return Object.entries(logs).map(([id,row])=>({...row,id:row.id??id}));
 throw Error('Unexpected activity log response');
}
const STATS=['strength','defense','speed','dexterity'];

const numeric=v=>typeof v==='number'&&Number.isFinite(v)?v:typeof v==='string'&&/^\d+(?:,\d{3})*(?:\.\d+)?$/.test(v)?Number(v.replace(/,/g,'')):null;
const nonnegative=v=>{const n=numeric(v);return n!==null&&n>=0?n:null};
function fsGymLogEvidence(row){
 const d=row.data||{},v=d.result&&typeof d.result==='object'?{...d,...d.result}:d;
 const matched=STATS.filter(k=>(numeric(v[k+'_increased'])??0)>0);
 if(matched.length>1)return null;
 const stat=matched[0]||STATS.find(k=>k===String(v.stat||v.stat_name||v.attribute||v.stat_type||'').toLowerCase().replace('defence','defense'));
 const gain=numeric(matched.length===1?v[stat+'_increased']:(v.stat_gain??v.gain??v.gained??v.stats_gained??v.increased_by));
 return {v,stat,gain};
}
function parseGymLog(row,from,to){
 if(typeof row?.id!=='string'||!row.id.length||row.id.length>128||!Number.isSafeInteger(row.timestamp)||row.timestamp<from||row.timestamp>to)return null;
 if(String(row.details?.category||'').toLowerCase()!=='gym')return null;
 const evidence=fsGymLogEvidence(row);if(!evidence)return null;
 const {v,stat,gain}=evidence;
 if(!stat||gain===null||gain<=0||!Number.isFinite(gain))return null;
 return {id:row.id,at:row.timestamp*1000,stat,gain,energy:nonnegative(v.energy_used),trains:nonnegative(v.trains)};
}

function parseActivityEvent(row,from,to){
 if(typeof row?.id!=='string'||!row.id||row.id.length>128||!Number.isSafeInteger(row.timestamp)||row.timestamp<from||row.timestamp>to)return null;
 const base={id:row.id,at:row.timestamp*1000},d=row.data||{},title=String(row.details?.title||row.title||'').trim().toLowerCase(),type=Number(row.details?.id??row.log);
 const integer=v=>v!==null&&v!==undefined&&Number.isSafeInteger(Number(v))&&Number(v)>=0&&Number(v)<=1000000?Number(v):null;
 const g=parseGymLog(row,from,to);if(g)return {...base,kind:'gym',stat:g.stat,gain:g.gain,energy:g.energy,trains:g.trains};
 if(/^item use(?:\s|$)/.test(title)||type===2290){
  const raw=d.item??d.item_id??d.itemId,n=Number(typeof raw==='object'?raw?.id:raw),item=Number.isSafeInteger(n)&&n>0?n:null;
  let label=type===2290||item===206?'Xanax':title.replace(/^item use\s*/,'').replace(/\s+overdose$/,'').trim();
  if(/^(prime|dirty bomb prime)$/.test(label))return null;
  if(!/^[a-z0-9][a-z0-9 -]{0,59}$/i.test(label))label=item?'Item #'+item:'';
  if(!label)return null;
  const count=integer(d.quantity??d.qty??(typeof raw==='object'?raw?.quantity:undefined)??1);if(!count)return null;
  const source=d.faction===0||d.faction==='0'?'personal':Number.isSafeInteger(Number(d.faction))&&Number(d.faction)>0?'faction':'unknown';
  return {...base,kind:'item',item,label,count,source};
 }
 if(/^attack (?:leave|mug|hospitalize|hospitalise|win|lost|lose|stalemate|assist)(?:$| )/.test(title)){
  const outcome=title.split(' ')[1];return {...base,kind:'attack',win:['leave','mug','hospitalize','hospitalise','win'].includes(outcome),mug:outcome==='mug',energy:integer(d.energy_used??d.energy)};
 }
 if(/^(?:points? (?:use|refill) |refill )(?:energy|nerve)(?:$| )/.test(title)||/^(?:energy|nerve) refill(?:$| )/.test(title))return {...base,kind:'refill',refill:title.includes('nerve')?'nerve':'energy',points:integer(d.points_used??d.points??d.cost)};
 if(/^points? use(?:$| )/.test(title)){const points=integer(d.points_used??d.points??d.cost);return points===null?null:{...base,kind:'points',points}}
 if(/^(?:travel (?:initiate|depart|departure|start)|travel abroad)(?:$| )/.test(title))return {...base,kind:'flight'};
 return null;
}
function summarizeActivityEvents(events,from,to){
 const totals=Object.fromEntries(['gymEnergy','gymTrains','gymGain','attacks','wins','mugs','attackEnergy','points','xanax','energyRefill','nerveRefill','flights','items','personal','faction','unknown'].map(k=>[k,null]));
 const seen=new Set(),items=new Map(),daily=new Map(),timeline=[];
 const inc=(o,k,n)=>{if(Number.isFinite(n)&&n>=0)o[k]=(o[k]??0)+n};
 for(const e of events){
  if(!e||typeof e.id!=='string'||seen.has(e.id)||!Number.isFinite(e.at)||e.at<from||e.at>to)continue;
  seen.add(e.id);const day=Math.floor(e.at/86400000)*86400000,d=daily.get(day)||{day,gymGain:null,gymEnergy:null,attacks:null,items:null};daily.set(day,d);
  if(e.kind==='gym'){inc(totals,'gymGain',e.gain);inc(totals,'gymEnergy',e.energy);inc(totals,'gymTrains',e.trains);inc(d,'gymGain',e.gain);inc(d,'gymEnergy',e.energy)}
  else if(e.kind==='item'){inc(totals,'items',e.count);inc(d,'items',e.count);const source=['personal','faction','unknown'].includes(e.source)?e.source:'unknown';inc(totals,source,e.count);const xan=e.item===206||String(e.label).toLowerCase()==='xanax';if(xan)inc(totals,'xanax',e.count);const key=xan?'xanax':e.item?'id:'+e.item:'name:'+e.label;const i=items.get(key)||{label:xan?'Xanax':e.label,item:e.item,personal:0,faction:0,unknown:0,count:0};i[source]+=e.count;i.count+=e.count;items.set(key,i)}
  else if(e.kind==='attack'){inc(totals,'attacks',1);inc(totals,'wins',e.win?1:0);inc(totals,'mugs',e.mug?1:0);inc(totals,'attackEnergy',e.energy);inc(d,'attacks',1)}
  else if(e.kind==='refill'){inc(totals,e.refill==='nerve'?'nerveRefill':'energyRefill',1);inc(totals,'points',e.points)}
  else if(e.kind==='points')inc(totals,'points',e.points);
  else if(e.kind==='flight')inc(totals,'flights',1);
  timeline.push(e);
 }
 return {totals,items:[...items.values()].sort((a,b)=>b.count-a.count),daily:[...daily.values()].sort((a,b)=>b.day-a.day),timeline:timeline.sort((a,b)=>b.at-a.at).slice(0,100)};
}
function contributionProgress(phase,fields,totals,targets={},absent=false){
 if(absent||phase==='unknown')return {score:null,reason:'Not assessed'};
 if(['training','peace'].includes(phase)){
  const active=(fields||[]).filter(f=>f.target>0),known=active.filter(f=>Number.isFinite(f.actual));
  if(!active.length||!known.length)return {score:null,reason:'Awaiting evidence'};
  return {score:Math.round(100*active.reduce((n,f)=>n+(Number.isFinite(f.actual)?Math.min(1,f.actual/f.target):0),0)/active.length),reason:'Captured progress only; missing evidence is not a failure'};
 }
 if(phase==='war'&&Number.isFinite(targets.hits)&&targets.hits>0&&Number.isFinite(totals?.rankedWins))return {score:Math.min(100,Math.round(100*totals.rankedWins/targets.hits)),reason:'Captured ranked-war wins against configured hit target'};
 return {score:null,reason:'Follow leadership instructions'};
}


