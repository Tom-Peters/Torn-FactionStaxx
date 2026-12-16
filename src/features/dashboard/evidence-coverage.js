function circleEvidenceRows(members,now){
 return members.map(m=>({member:m,stats:statEvidence(m.stats,now),gym:gymHealthLabel(m.gymGains?.health,now)}));
}
function circleEvidenceFilter(rows,key){
 return rows.filter(r=>key==='all'||(key==='sync'?r.gym.key!=='captured':key==='aged'?r.stats.key==='delayed'||r.stats.key==='stale':r.stats.key===key));
}
// Last collector-attempt coverage, not live roster completeness or account-wide savings.
function fsScouterCollectionView(collection,now=Date.now()){
 const unavailable=status=>({status,rows:[]});
 if(!collection)return unavailable('unsupported');
 if(collection.status==='disabled')return unavailable('disabled');
 if(collection.status!=='available')return unavailable('unavailable');
 const count=v=>Number.isSafeInteger(v)&&v>=0?v:null;
 const rows=[];
 for(const [key,label] of [['friendly','Friendly roster'],['war','Current war / preparation']]){
  const raw=collection[key];
  if(!raw){if(key==='friendly')rows.push({label,status:'unavailable',at:null,covered:null,missing:null,total:null,percent:null});continue;}
  const at=Number.isSafeInteger(raw.observedAt)&&raw.observedAt>0&&raw.observedAt<=now?raw.observedAt:null;
  const status=at!==null&&['success','partial','pending','failed'].includes(raw.status)?raw.status:'unavailable';
  const covered=['success','partial'].includes(status)?count(raw.covered):null,missing=covered!==null?count(raw.missing):null;
  const sum=covered!==null&&missing!==null?covered+missing:null;
  const total=Number.isSafeInteger(sum)&&sum>0&&raw.total===sum?sum:null;
  const percent=total!==null?Math.round(1000*covered/total)/10:null;
  rows.push({label,status,at,covered,missing,total,percent});
 }
 return {status:'available',rows};
}
