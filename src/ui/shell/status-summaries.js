function statusObjectiveSummary(o,now=Date.now()){
 if(!o||o.day!==Math.floor(now/86400000)*86400000)return null;
 if(o.absent||!['training','peace'].includes(o.phase))return {text:'Paused',remaining:null};
 const f=(Array.isArray(o.fields)?o.fields:[]).filter(x=>Number.isFinite(x.target)&&x.target>0),met=f.filter(x=>x.met).length;
 return {text:f.length?met+'/'+f.length:'None',remaining:f.length-met};
}
function competitionBarSummary(data,now=Date.now()){
 const p=data?.position,c=data?.competitions?.find(c=>['active','paused'].includes(c.status)&&c.id===p?.competitionId);
 if(!p||!c||p.competitionId!==c.id||!Number.isFinite(data.receivedAt)||data.receivedAt>now||now-data.receivedAt>600000)return null;
 const rank=Number.isSafeInteger(p.rank)&&p.rank>0?p.rank:null;
 const count=Number.isSafeInteger(p.rankedCount)?p.rankedCount:null;
 const captured=!rank&&p.scoreStatus==='captured-pending'&&Number.isFinite(p.capturedScore)&&p.capturedScore>0?p.capturedScore:null;
 const partial=!!rank&&(p.partial===true||p.scoreStatus==='provisional');
 const capturedLabel=captured===null?'':new Intl.NumberFormat('en-GB',{maximumFractionDigits:2,notation:'compact'}).format(captured)+' captured';
 return {rank,partial,text:rank?'#'+rank+(count?' / '+count:'')+(partial?'*':''):capturedLabel||(p.awaitingResults?'Pending':'Unranked'),title:c.title+' - '+competitionChallengeName(c.metric)+(rank?' - position '+rank+(count?' of '+count+' ranked':''):captured!==null?' - '+captured+' captured, verification pending; no rank':' - awaiting score')+(partial?' (partial logs)':'')+(Number.isFinite(p.asOf)?' - updated '+new Date(p.asOf).toISOString().slice(11,16)+' TCT':''),color:partial||captured!==null?'#fbbf24':rank===1?'#fbbf24':rank?'#38bdf8':'#94a3b8'};
}
function competitionOrdinal(rank){
 if(!Number.isSafeInteger(rank)||rank<1)return null;
 const n=rank%100;
 return rank+(n>=11&&n<=13?'th':rank%10===1?'st':rank%10===2?'nd':rank%10===3?'rd':'th');
}
