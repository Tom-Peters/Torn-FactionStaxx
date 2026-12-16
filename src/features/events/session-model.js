// BEGIN CHRISTMAS SESSION ANALYTICS
function fsCtInt(v,max){
 if(typeof v==='string'&&!/^\d+$/.test(v)||typeof v!=='string'&&typeof v!=='number')return null;
 const n=Number(v);return Number.isSafeInteger(n)&&n>=0&&n<=max?n:null;
}
function fsCtDay(now=Date.now()){return new Date(now).toISOString().slice(0,10)}
function fsCtSession(raw){
 if(!raw||typeof raw.id!=='string'||!/^[a-z0-9-]{1,80}$/.test(raw.id)||typeof raw.map!=='string'||!raw.map.trim()||raw.map.length>80||!Number.isFinite(raw.at)||raw.at<0||raw.at>8640000000000000)return null;
 const minutes=fsCtInt(raw.minutes,1440),presents=fsCtInt(raw.presents,10000),chests=fsCtInt(raw.chests,10000),bucks=fsCtInt(raw.bucks,100000),coupons=fsCtInt(raw.coupons,10000);
 const value=raw.value===null||raw.value===''?null:fsCtInt(raw.value,100000000000),cost=raw.cost===null||raw.cost===''?null:fsCtInt(raw.cost,100000000000);
 if(!minutes||[presents,chests,bucks,coupons].some(v=>v===null)||value===null&&raw.value!==null&&raw.value!==''||cost===null&&raw.cost!==null&&raw.cost!=='')return null;
 return {id:raw.id,map:raw.map.trim(),at:raw.at,minutes,presents,chests,bucks,coupons,value,cost,source:'manual'};
}
function fsCtSessions(raw){
 const seen=new Set(),rows=[];
 if(Array.isArray(raw))for(const entry of raw.slice(0,500)){const row=fsCtSession(entry);if(row&&!seen.has(row.id)){seen.add(row.id);rows.push(row);}}
 return rows.sort((a,b)=>b.at-a.at);
}
function fsCtEditSession(raw,original,changes){
 const rows=fsCtSessions(raw),current=rows.find(r=>r.id===original?.id);
 if(!current||JSON.stringify(current)!==JSON.stringify(fsCtSession(original)))return null;
 const edited=fsCtSession({...changes,id:current.id,at:current.at});
 return edited?fsCtSessions(rows.map(r=>r.id===current.id?edited:r)):null;
}
function fsCtRemoveSession(raw,original){
 const rows=fsCtSessions(raw),current=rows.find(r=>r.id===original?.id);
 if(!current||JSON.stringify(current)!==JSON.stringify(fsCtSession(original)))return null;
 return rows.filter(r=>r.id!==current.id);
}
function fsCtSummary(raw){
 const rows=fsCtSessions(raw),minutes=rows.reduce((n,r)=>n+r.minutes,0);
 const known=rows.filter(r=>r.value!==null),netKnown=rows.filter(r=>r.value!==null&&r.cost!==null);
 const value=known.reduce((n,r)=>n+r.value,0),net=netKnown.reduce((n,r)=>n+r.value-r.cost,0);
 const groups=new Map();
 for(const r of rows){
  const key=r.map.toLowerCase();if(!groups.has(key))groups.set(key,{map:r.map,sessions:0,minutes:0,valuedMinutes:0,value:0,valued:0,presents:0,chests:0,net:0,netCount:0,netMinutes:0});
  const g=groups.get(key);g.sessions++;g.minutes+=r.minutes;g.presents+=r.presents;g.chests+=r.chests;
  if(r.value!==null){g.valued++;g.valuedMinutes+=r.minutes;g.value+=r.value;if(r.cost!==null){g.net+=r.value-r.cost;g.netCount++;g.netMinutes+=r.minutes;}}
 }
 const maps=[...groups.values()].map(g=>({...g,hourly:g.valuedMinutes?Math.round(g.value*60/g.valuedMinutes):null,netHourly:g.netMinutes?Math.round(g.net*60/g.netMinutes):null})).sort((a,b)=>(b.hourly??-1)-(a.hourly??-1));
 return {rows,minutes,value,valued:known.length,net,netCount:netKnown.length,maps,
  hourly:known.length?Math.round(value*60/known.reduce((n,r)=>n+r.minutes,0)):null,
  netHourly:netKnown.length?Math.round(net*60/netKnown.reduce((n,r)=>n+r.minutes,0)):null,
  presents:rows.reduce((n,r)=>n+r.presents,0),chests:rows.reduce((n,r)=>n+r.chests,0),
  bucks:rows.reduce((n,r)=>n+r.bucks,0),coupons:rows.reduce((n,r)=>n+r.coupons,0)};
}
function fsCtDailyTrend(raw,limit=14){
 const days=new Map();
 for(const r of fsCtSessions(raw)){
  const day=fsCtDay(r.at);if(!days.has(day))days.set(day,{day,sessions:0,minutes:0,valued:0,valuedMinutes:0,value:0,presents:0,chests:0,net:0,netCount:0,netMinutes:0});
  const g=days.get(day);g.sessions++;g.minutes+=r.minutes;g.presents+=r.presents;g.chests+=r.chests;
  if(r.value!==null){g.valued++;g.valuedMinutes+=r.minutes;g.value+=r.value;if(r.cost!==null){g.net+=r.value-r.cost;g.netCount++;g.netMinutes+=r.minutes}}
 }
 return [...days.values()].sort((a,b)=>b.day.localeCompare(a.day)).slice(0,[7,14,30].includes(limit)?limit:14).reverse().map(g=>({...g,value:g.valued?g.value:null,hourly:g.valuedMinutes?Math.round(g.value*60/g.valuedMinutes):null,net:g.netCount?g.net:null,netHourly:g.netMinutes?Math.round(g.net*60/g.netMinutes):null}));
}
function fsCtCumulativeTrend(raw,limit=14){
 const rows=fsCtSessions(raw),days=fsCtDailyTrend(rows,limit);
 if(!days.length)return [];
 let value=0,net=0,valued=0,costed=0,sessions=0;
 for(const r of rows)if(fsCtDay(r.at)<days[0].day){
  sessions++;if(r.value!==null){valued++;value+=r.value;if(r.cost!==null){costed++;net+=r.value-r.cost;}}
 }
 return days.map(d=>{
  sessions+=d.sessions;valued+=d.valued;costed+=d.netCount;value+=d.value??0;net+=d.net??0;
  return {...d,cumulativeValue:valued?value:null,cumulativeNet:costed?net:null,cumulativeSessions:sessions,cumulativeValued:valued,cumulativeCosted:costed};
 });
}
function fsCtJournalFilter(raw,period,map,now=Date.now()){
 const today=fsCtDay(now),start=period==='today'?today:period==='7'||period==='14'?fsCtDay(Date.parse(today+'T00:00:00Z')-(Number(period)-1)*86400000):null;
 return fsCtSessions(raw).filter(r=>r.at<=now&&(!start||fsCtDay(r.at)>=start)&&(!map||r.map.toLowerCase()===map.toLowerCase()));
}
function fsCtMapComparison(maps,metric){
 const allowed=['hourly','netHourly','minutes','presents','chests'];
 const key=allowed.includes(metric)?metric:'hourly';
 return maps.map(g=>({...g,comparison:key==='presents'||key==='chests'?Math.round(g[key]*600/g.minutes)/10:g[key]}))
 .sort((a,b)=>Number(a.comparison===null)-Number(b.comparison===null)||(b.comparison??0)-(a.comparison??0)||a.map.localeCompare(b.map));
}
function fsCtDaily(raw,day){
 const same=raw&&raw.day===day;
 return {day,coupons:same?Math.min(5,fsCtInt(raw.coupons,5)??0):0,santa:!!(same&&raw.santa===true),wheel:!!(same&&raw.wheel===true),present:!!(same&&raw.present===true)};
}
function fsCtRecentMaps(raw,now=Date.now()){
 const seen=new Set(),out=[];
 for(const r of fsCtJournalFilter(raw,'all','',now)){
  const key=r.map.toLowerCase();if(seen.has(key))continue;
  seen.add(key);out.push(r.map);if(out.length>=5)break;
 }
 return out;
}
function fsCtEntryEstimate(value,cost){
 const parse=raw=>raw===''||raw===null?null:fsCtInt(raw,100000000000);
 const gross=parse(value),expense=parse(cost);
 const valid=(value===''||value===null||gross!==null)&&(cost===''||cost===null||expense!==null);
 return {valid,gross,expense,net:valid&&gross!==null&&expense!==null?gross-expense:null};
}
function fsCtValuationReview(raw,filter='all'){
 const rows=fsCtSessions(raw),counts={complete:0,missingValue:0,missingCost:0,missingBoth:0,needsReview:0};
 let valuedMinutes=0,netMinutes=0;
 const mode=['all','needs-review','missing-value','missing-cost','complete'].includes(filter)?filter:'all';
 const matching=[];
 for(const row of rows){
  const valueKnown=row.value!==null,costKnown=row.cost!==null;
  if(valueKnown)valuedMinutes+=row.minutes;
  if(valueKnown&&costKnown){counts.complete++;netMinutes+=row.minutes;}
  else{counts.needsReview++;if(!valueKnown&&!costKnown)counts.missingBoth++;}
  if(!valueKnown)counts.missingValue++;
  if(!costKnown)counts.missingCost++;
  if(mode==='all'||mode==='needs-review'&&(!valueKnown||!costKnown)||mode==='missing-value'&&!valueKnown||mode==='missing-cost'&&!costKnown||mode==='complete'&&valueKnown&&costKnown)matching.push(row);
 }
 return {total:rows.length,counts,minutes:rows.reduce((n,row)=>n+row.minutes,0),valuedMinutes,netMinutes,rows:matching};
}
function fsCtHistoryPage(rows,requested=0){
 const size=12,total=rows.length,pages=Math.max(1,Math.ceil(total/size));
 const page=Number.isSafeInteger(requested)?Math.max(0,Math.min(pages-1,requested)):0;
 return {page,pages,total,rows:rows.slice(page*size,(page+1)*size)};
}
// END CHRISTMAS SESSION ANALYTICS
// BEGIN CHRISTMAS PERSONAL GOALS
const fsChristmasGoalDefs=Object.freeze([['globes','Snow globes',17],['ornaments','Spawn ornaments',28],['speed','Speed upgrades',5],['presents','Presents recorded',5000000],['chests','Chests recorded',5000000],['minutes','Minutes recorded',720000]]);
function fsChristmasGoals(raw,year){
 const out={year,targets:{}};
 if(raw?.year!==year||!raw.targets||typeof raw.targets!=='object')return out;
 for(const [key,,max] of fsChristmasGoalDefs){const n=fsCtInt(raw.targets[key],max);if(n!==null&&n>0)out.targets[key]=n;}
 return out;
}
function fsChristmasGoalRows(goals,m){
 const values={globes:m.globes.owned,ornaments:m.ornaments.spawn.filter(o=>o.owned).length,speed:m.ornaments.speed.filter(o=>o.owned).length,presents:m.journal.presents,chests:m.journal.chests,minutes:m.journal.minutes};
 return fsChristmasGoalDefs.map(([key,label,max])=>{const target=goals.targets[key]??null,done=values[key];return {key,label,max,target,done,percent:target===null?null:Math.min(100,Math.floor(100*done/target)),met:target!==null&&done>=target}});
}
function fsCtSeasonDay(day,year,now){
 if(typeof day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(day))return false;
 const at=Date.parse(day+'T00:00:00Z');
 return Number.isFinite(at)&&fsCtDay(at)===day&&at>=Date.UTC(year,11,1)&&at<Date.UTC(year+1,0,15)&&at<=now;
}
function fsCtRewardHistory(raw,year,now=Date.now()){
 const days=new Map();
 if(raw?.history&&typeof raw.history==='object'&&!Array.isArray(raw.history)){
  for(const [day,record] of Object.entries(raw.history))if(fsCtSeasonDay(day,year,now)&&record?.day===day)days.set(day,fsCtDaily(record,day));
 }
 if(fsCtSeasonDay(raw?.day,year,now))days.set(raw.day,fsCtDaily(raw,raw.day));
 return [...days.values()].sort((a,b)=>a.day.localeCompare(b.day));
}
function fsCtRewardArchive(raw,current,year,now=Date.now()){
 if(!fsCtSeasonDay(current?.day,year,now)||current.day!==fsCtDay(now))return null;
 const history=Object.fromEntries(fsCtRewardHistory(raw,year,now).map(r=>[r.day,r]));
 const today=fsCtDaily(current,current.day);history[today.day]=today;
 return {...today,history};
}
function fsCtRewardChange(raw,key,delta,year,now=Date.now()){
 const current=fsCtDaily(raw,fsCtDay(now));
 if(key==='coupons'){
  if(delta!==1&&delta!==-1)return null;
  current.coupons=Math.max(0,Math.min(5,current.coupons+delta));
 }else if(['santa','wheel','present'].includes(key))current[key]=!current[key];
 else return null;
 return fsCtRewardArchive(raw,current,year,now);
}
function fsCtSeasonReview(rawSessions,rawDaily,year,now=Date.now()){
 const sessions=fsCtSummary(fsCtSessions(rawSessions).filter(r=>r.at<=now&&fsCtSeasonDay(fsCtDay(r.at),year,now)));
 const daily=fsCtRewardHistory(rawDaily,year,now).map(r=>({...r,done:r.coupons+[r.santa,r.wheel,r.present].filter(Boolean).length}));
 const fullDays=daily.filter(r=>r.done===8).length;
 return {sessions,daily,fullDays,recordedDays:daily.length,sessionDays:new Set(sessions.rows.map(r=>fsCtDay(r.at))).size};
}
function fsCtPersonalDashboard(rawSessions,rawDaily,year,now,goals,m){
 const review=fsCtSeasonReview(rawSessions,rawDaily,year,now),season=review.sessions;
 const today=fsCtSummary(fsCtJournalFilter(season.rows,'today','',now));
 const readings=summary=>({sessions:summary.rows.length,minutes:summary.minutes,gross:summary.valued?summary.value:null,net:summary.netCount?summary.net:null,valued:summary.valued,costed:summary.netCount,hourly:summary.hourly});
 const daily=review.daily.find(row=>row.day===fsCtDay(now));
 const maps=fsCtMapComparison(season.maps.filter(map=>map.valued>=3),'hourly');
 const best=maps[0]??null;
 const targets=fsChristmasGoalRows(goals,{...m,journal:season}).filter(row=>row.target!==null);
 return {today:readings(today),season:readings(season),daily:daily?.done??null,fullDays:review.fullDays,recordedDays:review.recordedDays,mapCount:season.maps.length,best:best?{map:best.map,hourly:best.hourly,valued:best.valued,sessions:best.sessions}:null,targets,met:targets.filter(row=>row.met).length};
}
// END CHRISTMAS PERSONAL GOALS
