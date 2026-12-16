const CIRCLE_COMPARE_COLUMNS=[['name','Member'],['total','Total stats'],['strength','STR'],['defense','DEF'],['speed','SPD'],['dexterity','DEX'],['gymGain','Gym gain'],['at','Snapshot'],['sync','Log sync']];
function circleCompareColumns(view){const presets={overview:['name','total','gymGain','at'],attributes:['name','total','strength','defense','speed','dexterity'],evidence:['name','total','at','sync'],all:CIRCLE_COMPARE_COLUMNS.map(([key])=>key)};const keys=Object.hasOwn(presets,view)?presets[view]:presets.overview;return CIRCLE_COMPARE_COLUMNS.filter(([key])=>keys.includes(key));}
function circleRosterMetric(member,key,evidence){
 if(key==='gymGain')return Number.isFinite(member.gymGains?.total)&&member.gymGains.total>=0?member.gymGains.total:null;
 if(evidence?.key==='unknown'||!evidence)return null;
 const value=member.stats?.[key];return Number.isFinite(value)&&value>=0?value:null;
}
function compareCircleRoster(a,b,key,reversed,evidence){
 const name=()=>String(a.name).localeCompare(String(b.name))||a.id-b.id;
 if(key==='name')return (reversed?-1:1)*name();
 const av=circleRosterMetric(a,key,evidence.get(a.id)),bv=circleRosterMetric(b,key,evidence.get(b.id));
 if((av===null)!==(bv===null))return av===null?1:-1;
 return av!==null&&av!==bv?(reversed?av-bv:bv-av):name();
}
function rosterResourceReading(snapshot,now=Date.now()){
 if(!snapshot||!Number.isFinite(snapshot.at)||snapshot.at>now||now-snapshot.at>3600000)return null;
 const bar=k=>{const b=snapshot[k];return Number.isSafeInteger(b?.current)&&b.current>=0&&Number.isSafeInteger(b?.maximum)&&b.maximum>0?{current:b.current,maximum:b.maximum}:null};
 return {at:snapshot.at,energy:bar('energy'),nerve:bar('nerve'),drugReadyAt:Number.isFinite(snapshot.drugReadyAt)&&snapshot.drugReadyAt>=snapshot.at?snapshot.drugReadyAt:null,aged:now-snapshot.at>900000};
}
function rosterLiveCell(member,key,reads,now=Date.now()){
 const r=rosterResourceReading(reads.get(member.id),now),unknown={text:'--',tone:'unknown',value:null,title:'No current shared snapshot'};
 if(key==='status'){const text=member.status&&member.status!=='Okay'?member.status:member.actionStatus;return text?{text,tone:/hospital|jail|travel/i.test(text)?'warn':text==='Online'?'good':'normal',value:null,title:'Last collected roster status'}:unknown}
 if(key==='last'){const at=member.lastAction*1000;if(!Number.isFinite(member.lastAction)||at>now||at<=0)return unknown;const min=Math.floor((now-at)/60000);return {text:min<60?min+'m':min<1440?Math.floor(min/60)+'h':Math.floor(min/1440)+'d',value:at,tone:'normal',title:'Last Torn action: '+new Date(at).toISOString()}}
 if(!r)return unknown;
 const age=Math.floor((now-r.at)/60000),title='Shared snapshot '+age+'m ago; not a live API reading';
 if(key==='resourceAt')return {text:age+'m',value:r.at,tone:r.aged?'warn':'normal',title};
 if(key==='drug'){if(r.drugReadyAt===null)return unknown;const left=Math.max(0,Math.ceil((r.drugReadyAt-now)/60000));return {text:(left?Math.floor(left/60)+'h '+left%60+'m':'Ready~')+(r.aged?'*':''),tone:r.aged?'warn':left?'normal':'good',value:r.drugReadyAt,title:title+'; projected from recorded drug cooldown, may have changed'};}
 const b=r[key];if(!b)return unknown;return {text:b.current+'/'+b.maximum+(r.aged?'*':''),tone:r.aged?'warn':b.current>=b.maximum?'good':'normal',value:b.current,title};
}
const ROSTER_LIVE_COLUMNS=[['energy','Energy'],['drug','Drug CD'],['nerve','Nerve'],['status','Status'],['last','Last action'],['resourceAt','Resource age']];
let rosterActivityView=false;
