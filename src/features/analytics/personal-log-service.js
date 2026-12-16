function summarizeOwnItemLogs(rows,from,to){
 const seen=new Set(),items=new Map();let skipped=0;
 for(const row of rows){
  if(typeof row?.id!=='string'||!row.id||seen.has(row.id)||!Number.isSafeInteger(row.timestamp)||row.timestamp<from||row.timestamp>to)continue;
  seen.add(row.id);
  const title=String(row.details?.title||row.title||'').trim(),type=Number(row.details?.id??row.log);
  if(!/^item use(?:\s|$)/i.test(title)&&type!==2290)continue;
  const d=row.data||{},raw=d.item??d.item_id??d.itemId,id=Number(typeof raw==='object'?raw?.id:raw);
  const hasId=Number.isSafeInteger(id)&&id>0;
  let label=type===2290?'Xanax':title.replace(/^item use\s*/i,'').replace(/\s+overdose$/i,'').trim();
  if(!label&&!hasId){skipped++;continue}
  if(/^(prime|dirty bomb prime)$/i.test(label)){skipped++;continue}
  const rawQty=d.quantity??d.qty??(typeof raw==='object'?raw?.quantity:undefined)??1,quantity=Number(rawQty);
  if(!Number.isSafeInteger(quantity)||quantity<=0){skipped++;continue}
  if(/^xanax$/i.test(label))label='Xanax';
  else if(label)label=label.charAt(0).toUpperCase()+label.slice(1);
  const itemKey=hasId?'id:'+id:'name:'+label.toLowerCase();
  const item=items.get(itemKey)||{id:hasId?id:null,label:label||'Item #'+id,quantity:0,events:0,personal:0,faction:0,unknown:0};
  const f=d.faction,source=(f===0||f==='0')?'personal':(Number.isSafeInteger(Number(f))&&Number(f)>0?'faction':'unknown');
  item.quantity+=quantity;item.events++;item[source]+=quantity;items.set(itemKey,item);
 }
 // Merge named Xanax entries lacking an item ID with their unambiguous named counterpart.
 for(const [key,item] of [...items])if(item.id===null){
  const matches=[...items.values()].filter(x=>x.id!==null&&x.label.toLowerCase()===item.label.toLowerCase());
  if(matches.length===1){const target=matches[0];for(const k of ['quantity','events','personal','faction','unknown'])target[k]+=item[k];items.delete(key)}
 }
 return {items:[...items.values()].sort((a,b)=>b.quantity-a.quantity||a.label.localeCompare(b.label)),skipped,gym:summarizeOwnGym(rows,from,to),activity:summarizeActivityEvents(rows.map(r=>parseActivityEvent(r,from,to)).filter(Boolean),from*1000,to*1000)};
}
function summarizeOwnGym(rows,from,to){
 const seen=new Set(),totals={gain:null,energy:null,trains:null},stats=['strength','defense','speed','dexterity'];
 const numeric=v=>typeof v==='number'&&Number.isFinite(v)?v:typeof v==='string'&&/^\d+(?:,\d{3})*(?:\.\d+)?$/.test(v)?Number(v.replace(/,/g,'')):null;
 for(const row of rows){
  if(typeof row?.id!=='string'||seen.has(row.id)||!Number.isSafeInteger(row.timestamp)||row.timestamp<from||row.timestamp>to||String(row.details?.category||'').toLowerCase()!=='gym')continue;
  const d=row.data||{},v=d.result&&typeof d.result==='object'?{...d,...d.result}:d;
  const matched=stats.filter(k=>(numeric(v[k+'_increased'])??0)>0);
  if(matched.length>1)continue;
  const stat=matched[0]||stats.find(k=>k===String(v.stat||v.stat_name||v.attribute||v.stat_type||'').toLowerCase().replace('defence','defense'));
  const gain=numeric(matched.length===1?v[stat+'_increased']:(v.stat_gain??v.gain??v.gained??v.stats_gained??v.increased_by));
  if(!stat||!Number.isFinite(gain)||gain<=0)continue;
  seen.add(row.id);
  for(const [k,n] of [['gain',gain],['energy',numeric(v.energy_used)],['trains',numeric(v.trains)]])if(Number.isFinite(n)&&n>=0)totals[k]=(totals[k]??0)+n;
 }
 return totals;
}
const ownItemCache=new Map(),ownItemPending=new Map();
async function readOwnItemUsage(days,player,yesterday=false,force=false){
 const now=Math.floor(Date.now()/1000),midnight=Math.floor(now/86400)*86400,from=yesterday?midnight-86400:midnight-(days-1)*86400,to=yesterday?midnight-1:now;
 const key=player+':'+from+':'+yesterday,prior=ownItemCache.get(key);
 if(!force&&prior&&Date.now()-prior.at<120000)return prior;
 if(ownItemPending.has(key))return ownItemPending.get(key);
 const epoch=connectionEpoch;
 const task=(async()=>{
  const rows=[],cursors=new Set();let cursor='&to='+to,partial=true,pages=0;
  const base='log?limit=100&from='+from;
  for(let i=0;i<(days===1?6:8);i++){
   if(epoch!==connectionEpoch||identity?.id!==player)throw Error('Account changed');
   let body;try{body=await tornRead(base+cursor)}catch(e){if(!pages)throw e;break}
   const list=normalizeItemLogRows(body);pages++;rows.push(...list);
   const links=body._metadata?.links||{},prev=links.prev;
   if(!prev){partial=!Object.hasOwn(links,'prev')&&list.length>=100;break}
   let next=null;try{const u=new URL(prev,'https://api.torn.com');if(u.origin==='https://api.torn.com'&&u.pathname==='/v2/user/log'){
    const nano=u.searchParams.get('nanostamp'),end=u.searchParams.get('to');
    if(nano&&/^\d{1,30}$/.test(nano))next='&to='+to+'&nanostamp='+nano;
    else if(end&&/^\d{1,12}$/.test(end)&&Number(end)>=from&&Number(end)<=to)next='&to='+end;
   }}catch{}
   if(!next||cursors.has(next))break;cursors.add(next);cursor=next;
  }
  const result={...summarizeOwnItemLogs(rows,from,to),at:Date.now(),partial,pages,scanned:rows.length};
  if(epoch===connectionEpoch&&identity?.id===player){ownItemCache.set(key,result);while(ownItemCache.size>16)ownItemCache.delete(ownItemCache.keys().next().value);}
  return result;
 })();
 ownItemPending.set(key,task);
 try{return await task}finally{if(ownItemPending.get(key)===task)ownItemPending.delete(key)}
}
