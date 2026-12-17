function fsObserveTargetReleases(cache,key,data,rows,now){
 if(cache.key!==key){cache.key=key;cache.advice=null;cache.seen=new Set();cache.due=0;cache.blockedAllocation='';}
 if(cache.advice!==data){cache.advice=data;cache.seen=new Set();}
 if(!data||!Number.isFinite(data.enemyAt)||data.enemyAt>now||now-data.enemyAt>120000)return;
 for(const t of data.upcoming||[]){
  const id=Number(t.id),row=rows.get(id);
  if(row?.status==='ready'&&row.reservation?.blocked===false&&!cache.seen.has(id)){cache.seen.add(id);cache.due=now+120000;}
 }
}
// Only expedite a fresh allocation when every assigned target is observably blocked.
function fsObserveAllocationLoss(cache,key,data,rows,now,order){
 if(cache.key!==key||order!=='attack'||!Number.isFinite(data?.enemyAt)||data.enemyAt>now||now-data.enemyAt>120000)return;
 const plan=data.allocation;
 if(!plan||!['coordinated','personal'].includes(plan.source)||!Number.isFinite(plan.asOf)||plan.asOf>now||now-plan.asOf>60000)return;
 const ids=[...new Set([plan.primary,...(plan.backups||[])].map(t=>Number(t?.id)).filter(id=>Number.isSafeInteger(id)&&id>0))].sort((a,b)=>a-b);
 if(!ids.length)return;
 const observed=ids.map(id=>rows.get(id)),signature=ids.join(',');
 if(observed.some(row=>row?.status==='ready'&&row.match?.recommended===true&&row.reservation?.blocked!==true)){
  cache.blockedAllocation='';return;
 }
 if(!observed.every(row=>row&&(row.reservation?.blocked===true||['hospital','away','unavailable'].includes(row.status))))return;
 if(cache.blockedAllocation===signature)return;
 cache.blockedAllocation=signature;cache.due=Math.max(cache.due||0,now+120000);
}
function fsWarAdviceInterval(cache,key,now){
 return cache.key===key&&cache.due>=now&&cache.due>0?30000:60000;
}
async function pollWarAdvice(force=false){
 const key=adviceContext();
 if(!key||document.hidden||panel.hidden&&barHost.hidden&&!document.querySelector('.fs-native-war-controls'))return;
 if(key!==warAdviceKey){personalWarAdvice=null;warAdviceAt=0;warAdviceKey=key;}
 const now=Date.now();
 if(warAdvicePending===key||!force&&now-warAdviceAt<fsWarAdviceInterval(fsReleaseRefresh,key,now))return;
 warAdviceAt=now;warAdvicePending=key;if(fsReleaseRefresh.key===key)fsReleaseRefresh.due=0;
 const auth=session.token,warId=verified.war.warId;
 try{
  let ticket=null,requestedAt=null;
  const data=await v3('war-advice','GET',auth,null,()=>{ticket=typeof fsAttackCaptureNativeEvidence==='function'?fsAttackCaptureNativeEvidence():null;requestedAt=Date.now();});
  if(adviceContext()!==key)return;
  if(data?.phase?.warId!==warId||!['attack','hold','turtle','travel','unknown'].includes(data.order)||!Array.isArray(data.targets)||!Array.isArray(data.upcoming))throw Error('Invalid war advice');
  personalWarAdvice={...data,receivedAt:Date.now()};
  if(ticket&&typeof fsAttackRecordNativeEvidence==='function')fsAttackRecordNativeEvidence('advice',ticket,{at:requestedAt,body:data,opponentId:verified.war.opponentId,reference:personalWarAdvice});
 }catch(e){if(adviceContext()===key)personalWarAdvice=null;}
 finally{if(warAdvicePending===key)warAdvicePending=null;if(adviceContext()===key)fsQueueLiveTacticalRefresh();}
}
