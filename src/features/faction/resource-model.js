let resourcePeriod=1;
function resourceValuation(items,prices){
 const v={faction:null,personal:null,priced:0,unpriced:0,unknown:0,factionUnits:0,personalUnits:0,factionPriced:0,personalPriced:0};
 for(const i of items){
  const p=prices[i.key],n=i.personal+i.faction;
  v.factionUnits+=i.faction;v.personalUnits+=i.personal;v.unknown+=i.unknown;
  if(Number.isFinite(p)&&p>=0){v.priced+=n;v.factionPriced+=i.faction;v.personalPriced+=i.personal;if(i.faction>0)v.faction=(v.faction??0)+i.faction*p;if(i.personal>0)v.personal=(v.personal??0)+i.personal*p}
  else v.unpriced+=n;
 }
 return v;
}
function resourceItemMetric(i,key,prices){return key==='units'?i.faction+i.personal:resourceValuation([i],prices)[key];}
function resourceItemCompare(a,b,key,prices){const name=()=>String(a.label).localeCompare(String(b.label));if(key==='name')return name();const value=i=>resourceItemMetric(i,key,prices),x=value(a),y=value(b),knownX=Number.isFinite(x),knownY=Number.isFinite(y);return knownX!==knownY?(knownX?-1:1):knownX&&x!==y?y-x:name();}
function resourceMemberRows(members,prices){
 return members.map(m=>({member:m,value:resourceValuation(m.items||[],prices)}));
}
function resourceRowMatches(row,filter){
 const v=row.value;return filter==='all'||(filter==='faction'?v.factionUnits>0:filter==='personal'?v.personalUnits>0:filter==='unpriced'?v.unpriced>0:filter==='unknown'?v.unknown>0:filter==='no-records'?v.factionUnits+v.personalUnits+v.unknown===0:false);
}
function resourceCompareRows(a,b,key,reverse=false){
 const name=()=>String(a.member.name).localeCompare(String(b.member.name))||a.member.id-b.member.id;
 if(key==='name')return (reverse?-1:1)*name();
 const metric=r=>key==='gym'?r.member.gymGain:key==='hits'?r.member.hits:key==='warHits'?r.member.warHits:r.value[key];
 const x=metric(a),y=metric(b),ax=Number.isFinite(x),by=Number.isFinite(y);
 return ax!==by?(ax?-1:1):ax&&x!==y?(reverse?x-y:y-x):name();
}
function resourceSpikes(daily,now=Date.now()){
 const today=Math.floor(now/86400000)*86400000,complete=daily.filter(d=>d.armoryComplete&&d.day<today).sort((a,b)=>a.day-b.day);
 const latest=complete.find(d=>d.day===today-86400000);
 if(!latest)return [];
 const history=complete.filter(d=>d.day<latest.day);
 if(history.length<3)return [];
 const use=(d,key)=>(d.items||[]).find(i=>i.key===key)?.armory??null;
 const flags=[];
 // Compare explicitly recorded armory quantities only, never merged logs
 // or partial days. Absent item rows have no confirmed zero.
 for(const item of latest.items||[]){
  const qty=use(latest,item.key),samples=history.map(d=>use(d,item.key)).filter(v=>Number.isFinite(v)&&v>0).sort((a,b)=>a-b);
  if(!Number.isFinite(qty)||samples.length<3)continue;
  const middle=Math.floor(samples.length/2),median=samples.length%2?samples[middle]:(samples[middle-1]+samples[middle])/2;
  if(qty>=median*2&&qty>=median+3)flags.push({label:item.label,qty,median,days:samples.length});
 }
 return flags;
}
