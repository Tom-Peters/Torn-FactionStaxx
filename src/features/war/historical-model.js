// Use separate official/captured denominators. Missing records are not zero.
function fsHistoricalWarMetrics(byWar,wars){
 const finite=Number.isFinite,rows=[...byWar.values()],stats={};
 for(const key of ['officialHits','officialScore','hits','wins','losses','defeats','earned','given','net']){
  const known=rows.map(r=>r[key]).filter(finite);stats[key]={value:known.length?known.reduce((a,b)=>a+b,0):null,known:known.length};
 }
 const average=key=>({value:stats[key].known?stats[key].value/stats[key].known:null,known:stats[key].known});
 const rate=key=>{
  let total=0,hours=0,known=0;
  for(const w of wars){const v=byWar.get(w.warId)?.[key];if(!finite(v)||!finite(w.start)||!finite(w.end)||w.end<=w.start)continue;total+=v;hours+=(w.end-w.start)/3600;known++;}
  return {value:hours>0?total/hours*24:null,known,hours};
 };
 const count=(key,test)=>{const known=rows.filter(r=>finite(r[key]));return {value:known.length?known.filter(r=>test(r[key])).length:null,known:known.length};};
 stats.hitsPerWar=average('officialHits');stats.scorePerWar=average('officialScore');
 stats.hitsPerDay=rate('officialHits');stats.scorePerDay=rate('officialScore');
 stats.givenPerWar=average('given');stats.netPerWar=average('net');
 stats.active=count('officialHits',v=>v>0);stats.zeroHits=count('officialHits',v=>v===0);
 stats.negative=count('net',v=>v<0);stats.concededWars=count('given',v=>v>0);
 stats.negativeRate={value:stats.negative.known?100*stats.negative.value/stats.negative.known:null,known:stats.negative.known};
 stats.concededRate={value:stats.concededWars.known?100*stats.concededWars.value/stats.concededWars.known:null,known:stats.concededWars.known};
 return stats;
}
// Compare the same consecutive faction-war windows for each member.
function fsHistoricalWarTrends(byWar,wars){
 const finite=Number.isFinite;
 const ordered=[...wars].filter(w=>finite(w.start)).sort((a,b)=>b.start-a.start||b.warId-a.warId);
 const recent=ordered.slice(0,3),prior=ordered.slice(3,6);
 const mean=values=>values.reduce((a,b)=>a+b,0)/values.length;
 function series(group,key,perDay=false,checked=false){
  return group.map(w=>{
   const v=byWar.get(w.warId)?.[key];
   if(!finite(v)||checked&&(!w.combatBackfillComplete||!(w.coverage?.count>0)))return null;
   if(!perDay)return v;
   return finite(w.end)&&w.end>w.start?v*86400/(w.end-w.start):null;
  });
 }
 function change(key,minimum){
  const a=series(recent,key,true),b=series(prior,key,true);
  if(a.length!==3||b.length!==3||!a.every(finite)||!b.every(finite))return {state:'unknown',before:null,after:null,delta:null,percent:null};
  const before=mean(b),after=mean(a),delta=after-before,percent=before>0?delta/before*100:null;
  const gate=Math.max(minimum,Math.abs(before)*.2);
  const up=a.filter(v=>v>=before+gate).length,down=a.filter(v=>v<=before-gate).length;
  const state=delta>=gate&&up>=2?'up':delta<=-gate&&down>=2?'down':'steady';
  return {state,before,after,delta,percent};
 }
 const hits=series(recent,'officialHits'),scores=series(recent,'officialScore');
 const net=series(recent,'net',false,true),given=series(recent,'given',false,true);
 const complete=v=>v.length===3&&v.every(finite);
 const known=v=>v.filter(finite).length;
 const attackTrend=change('officialHits',2),scoreTrend=change('officialScore',10);
 const flags=[];
 if(attackTrend.state==='up')flags.push('Activity improving');
 if(attackTrend.state==='down')flags.push('Activity declining');
 if(scoreTrend.state==='up')flags.push('Score improving');
 if(scoreTrend.state==='down')flags.push('Score declining');
 if(complete(hits)&&hits.every(v=>v>0)&&complete(scores)&&scores.every(v=>v>0))flags.push('Consistent contributor');
 if(complete(hits)&&hits.filter(v=>v===0).length>=2)flags.push('Repeated zero hits');
 if(complete(net)&&net.every(v=>v>0))flags.push('Consistently positive captured net');
 if(complete(net)&&net.filter(v=>v<0).length>=2)flags.push('Repeated negative captured net');
 if(complete(given)&&given.filter(v=>v>0).length>=2)flags.push('Repeated captured concessions');
 return {attackTrend,scoreTrend,flags,officialKnown:known(hits),scoreKnown:known(scores),netKnown:known(net),givenKnown:known(given),recentCount:recent.length,comparisonCount:recent.length+prior.length};
}
// Rank only finite captured observations; retain coverage and ties rather than inventing a winner.
function fsUiWarFocus(members){
 const defs=[['officialHits','Most official attacks'],['officialScore','Highest official score'],['given','Most captured points conceded']];
 return defs.map(([key,label])=>{
  const known=members.filter(p=>Number.isFinite(p.stats?.[key]?.value)&&p.stats[key].known>0);
  if(!known.length)return {key,label,member:null,ties:0,known:0,total:members.length};
  const max=Math.max(...known.map(p=>p.stats[key].value));
  const leaders=known.filter(p=>p.stats[key].value===max).sort((a,b)=>a.name.localeCompare(b.name)||a.id-b.id);
  return {key,label,member:max>0?leaders[0]:null,value:max,ties:max>0?leaders.length:0,known:known.length,total:members.length};
 });
}
