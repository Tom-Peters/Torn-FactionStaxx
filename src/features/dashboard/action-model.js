function fsUiActionModel(key,d,now=Date.now(),manage=false){
 const result={},count=(id,n,note)=>{result[id]={n:Number.isFinite(n)&&n>=0?n:null,note};};
 if(key==='discord-personal'){
  const known=typeof d?.linked==='boolean'&&typeof d?.enabled==='boolean';
  count('discord',known&&d.enabled?(d.linked?0:1):null,!known?'Link status unavailable':!d.enabled?'Personal Discord service disabled':d.linked?'Your Discord is linked':'Your Discord needs verification');
 }
 if(key==='circle_development'){
  const rows=Array.isArray(d?.members)&&d.members.every(m=>Array.isArray(m.attention)&&Array.isArray(m.gaps))?d.members:null;
  count('member-review',rows?rows.filter(m=>m.attention.length>0).length:null,d?.paused?'Historical review; training alerts paused':'Members with recorded review flags');
  count('member-gaps',rows?rows.filter(m=>m.gaps.length>0).length:null,'Members with missing evidence');
 }
 if(key==='competitions'){
  count('comp-pending',Array.isArray(d?.competitions)?d.competitions.filter(c=>c.awaitingResults===true).length:null,'Competitions, not individual unverified players');
  if(manage){const cash=Array.isArray(d?.outstandingPrizes)?d.outstandingPrizes.length:null,items=Array.isArray(d?.outstandingItems)?d.outstandingItems.length:null;count('comp-prizes',cash!==null&&items!==null?cash+items:cash!==null&&d?.itemPrizesEnabled===false?cash:null,'Outstanding recorded cash or item obligations');}
 }
 if(key==='circle_oc'){
  const fresh=ocSnapshotFresh(d||{},now/1000)&&d?.partial!==true;
  const models=fresh&&Array.isArray(d?.crimes)?d.crimes.map(c=>ocReadiness(c,d,now/1000)).filter(c=>c.state!=='expired'):null;
  count('oc-open',models&&models.every(c=>c.unknown===0&&c.slots>0)?models.reduce((n,c)=>n+c.open,0):null,'Open positions in fresh captured crimes');
  count('oc-ready',models&&models.every(c=>c.unknown===0&&c.unknownItems===0&&c.slots>0)?models.filter(c=>c.ready).length:null,'Captured crimes ready for review');
 }
 if(key==='case_management'){const rows=Array.isArray(d?.members)?d.members:null,today=Math.floor(now/86400000)*86400000;count('cases-due',rows?rows.filter(m=>m.case&&m.case.state!=='resolved'&&Number.isFinite(m.case.due)&&m.case.due<=today).length:null,'Open cases due or overdue');}
 return result;
}
function fsUiCanManageCompetitions(d){return d?.manage===true&&['inner_circle','leadership'].some(g=>verified.groups?.includes(g))&&['reports','targets'].every(p=>verified.permissions?.includes(p));}
