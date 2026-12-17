 function fsPersonalFightKey(){return fsLiveContext()&&fsCombatPref('native')?fsLiveContext():'';}
 function fsPersonalAttackRows(body,owner){
  if(!Array.isArray(body?.attacks))throw Error('Personal attack records unavailable');
  const pairs=new Map(),seen=new Set();
  for(const a of body.attacks){
   const id=Number(a.id??a.attack_id),attacker=Number(a.attacker?.id??a.attacker_id),defender=Number(a.defender?.id??a.defender_id);
   const raw=Number(a.timestamp_ended??a.ended??a.timestamp_started??a.started),at=raw>0?(raw<1e12?raw*1000:raw):0;
   if(!Number.isSafeInteger(id)||id<=0||seen.has(id)||!at||!(attacker===owner||defender===owner))continue;
   const outgoing=attacker===owner,target=outgoing?defender:attacker;
   if(!Number.isSafeInteger(target)||target<=0||target===owner)continue;
   seen.add(id);
   const result=String(a.result||'').trim(),win=/^(attacked|mugged|hospitali[sz]ed)$/i.test(result),loss=/^lost$/i.test(result),draw=/^stalemate$/i.test(result);
   const respect=a.respect_gain??a.respect;
   const row={id,at,outgoing,result,win,loss,draw,respect:respect!==null&&respect!==undefined&&respect!==''&&Number.isFinite(Number(respect))&&Number(respect)>=0?Number(respect):null};
   if(!pairs.has(target))pairs.set(target,[]);pairs.get(target).push(row);
  }
  for(const rows of pairs.values())rows.sort((a,b)=>b.at-a.at||b.id-a.id);
  return pairs;
 }
 function fsPersonalFightSummary(rows){
  const outgoing=rows.filter(x=>x.outgoing),wins=outgoing.filter(x=>x.win).length,losses=outgoing.filter(x=>x.loss).length,draws=outgoing.filter(x=>x.draw).length;
  const gains=outgoing.filter(x=>x.win&&Number.isFinite(x.respect)).map(x=>x.respect);
  let lossStreak=0;for(const r of outgoing){if(!r.loss)break;lossStreak++;}
  return {wins,losses,draws,other:outgoing.length-wins-losses-draws,incoming:rows.length-outgoing.length,last:outgoing[0]||null,lossStreak,average:gains.length?gains.reduce((a,b)=>a+b,0)/gains.length:null};
 }
 function fsPersonalFightState(now){
  const key=fsPersonalFightKey();
  return key&&fsPersonalFights.key===key&&fsPersonalFights.loaded===true?fsPersonalFights:null;
 }
 function fsPersonalThreatSchedule(cache,state,now){
  const previous=cache.ownState;
  if(['ready','hospital','travelling','abroad','unavailable'].includes(state)){
   if(previous&&previous!=='unknown'&&previous!==state&&(state==='hospital'||previous==='hospital'&&['ready','abroad'].includes(state)))cache.threatDue=now+300000;
   cache.ownState=state;
  }
  if(cache.threatDue&&cache.threatDue<now)cache.threatDue=0;
  if(cache.busy)return false;
  const age=now-cache.attempt;
  return !cache.attempt||age>=300000||Boolean(cache.threatDue&&age>=60000);
 }
 async function fsPollPersonalFights(){
  const key=fsPersonalFightKey(),scope=fsWarFightScope(),now=Date.now();
  if(key!==fsPersonalFights.key)fsPersonalFights=fsWarFightResume(scope,key);
  if(!key||!scope||document.hidden||!/^\/factions\.php$/i.test(location.pathname)||!/^#\/war(?:\/|$)/i.test(location.hash||'')||document.getElementById('wsnw-toolbar')||!document.querySelector('.faction-war li.enemy'))return;
  const cache=fsPersonalFights;if(!fsPersonalThreatSchedule(cache,fsOwnWarAvailability(now),now))return;
  cache.busy=true;cache.attempt=now;cache.threatDue=0;
  const from=Math.max(Math.floor(scope.start/1000),cache.marker>0?Math.floor(cache.marker/1000)-90:0);
  try{
   const url='https://api.torn.com/v2/user/attacksfull?sort=DESC&limit=1000&from='+from;
   const attackHistoryTicket=typeof fsAttackCaptureNativeEvidence==='function'?fsAttackCaptureNativeEvidence():null;
   let attackHistoryAt=null;
   const body=await fsReadTornUrl(url,undefined,false,attackHistoryTicket?at=>{attackHistoryAt=at;}:null);
   if(cache!==fsPersonalFights||key!==fsPersonalFightKey()||fsWarFightScope()?.key!==scope.key)return;
   const parsed=fsPersonalAttackRows(body,scope.owner),updated=fsWarFightMerge(scope,cache.stored,parsed,body.attacks.length,from,Date.now());
   if(attackHistoryTicket&&attackHistoryAt!==null)fsAttackRecordPersonalHistory(attackHistoryTicket,body,attackHistoryAt,Date.now());
   cache.rows=fsWarFightInflate(updated.records);cache.count=updated.records.length;cache.at=updated.at;cache.marker=updated.marker;cache.partial=updated.partial;cache.loaded=true;cache.stored=updated;cache.error='';cache.requestCount=body.attacks.length;
   cache.localSaved=fsWarFightSave(scope,updated);
  }catch(e){if(cache===fsPersonalFights){cache.error=fsPersonalFightError(e);}}
  finally{cache.busy=false;if(cache===fsPersonalFights&&key===fsPersonalFightKey())fsQueueLiveTacticalRefresh();}
 }
