 // Personal attack records are read using the current member's own Torn key.
 // No attack history or keys are uploaded, and history is scoped to this connection.
 let fsPersonalFights={key:'',at:0,attempt:0,busy:false,rows:new Map(),count:0,error:'',ownState:'unknown',threatDue:0};
 const fsWarFightPrefix='factionstaxx-personal-ranked-fights-v1:',fsWarFightLimit=5000,fsWarFightArchiveLimit=20;
 let fsWarFightPastCache=new Map();
 function fsWarFightScope(){
  const w=verified?.war,owner=Number(identity?.id),warId=Number(w?.warId),opponent=Number(w?.opponentId),start=Number(w?.startAt);
  if(!fsLiveContext()||!fsCombatPref('native')||!validId(owner)||!validId(warId)||!validId(opponent)||!Number.isFinite(start)||start<=0||start>Date.now())return null;
  return {owner,warId,opponent,start,key:fsWarFightPrefix+owner+':'+warId};
 }
 function fsWarFightIndex(owner){
  if(!validId(owner))return [];
  try{
   const rows=JSON.parse(localStorage.getItem(fsWarFightPrefix+owner+':index')||'[]');
   return Array.isArray(rows)?rows.filter(r=>validId(r?.warId)&&validId(r?.opponent)&&Number.isFinite(r?.start)&&r.start>0&&r.start<=Date.now()).slice(0,fsWarFightArchiveLimit):[];
  }catch{return []}
 }
 function fsWarFightLoad(scope){
  if(!scope)return null;
  try{
   const v=JSON.parse(localStorage.getItem(scope.key)||'null');
   if(v?.v!==1||v.owner!==scope.owner||v.warId!==scope.warId||v.opponent!==scope.opponent||v.start!==scope.start||!Array.isArray(v.records)||v.records.length>fsWarFightLimit)return null;
   const ids=new Set(),records=[];
   for(const x of v.records){
    if(!Array.isArray(x)||x.length!==6)continue;
    const [id,at,target,outgoing,result,respect]=x;
    if(!Number.isSafeInteger(id)||id<=0||ids.has(id)||!Number.isFinite(at)||at<scope.start||at>Date.now()+60000||!validId(target)||target===scope.owner||![0,1].includes(outgoing)||typeof result!=='string'||result.length>48||!(respect===null||Number.isFinite(respect)&&respect>=0))continue;
    ids.add(id);records.push(x);
   }
   return {...v,records,marker:Number.isFinite(v.marker)&&v.marker>=scope.start?v.marker:0,partial:v.partial===true};
  }catch{return null}
 }
 function fsWarFightInflate(records){
  const pairs=new Map();
  for(const [id,at,target,outgoing,result,respect] of records){
   const row={id,at,outgoing:outgoing===1,result,win:/^(attacked|mugged|hospitali[sz]ed)$/i.test(result),loss:/^lost$/i.test(result),draw:/^stalemate$/i.test(result),respect};
   if(!pairs.has(target))pairs.set(target,[]);pairs.get(target).push(row);
  }
  for(const values of pairs.values())values.sort((a,b)=>b.at-a.at||b.id-a.id);
  return pairs;
 }
 function fsWarFightMerge(scope,previous,parsed,rawCount,from,now){
  if(!scope||!parsed||!Number.isFinite(now))throw Error('Invalid ranked-war fight scope');
  const ids=new Map((previous?.records||[]).map(row=>[row[0],row]));
  let marker=Number(previous?.marker)||0,oldest=Infinity;
  for(const [target,rows] of parsed)for(const r of rows){
   if(r.at<scope.start||r.at>now+60000)continue;
   ids.set(r.id,[r.id,r.at,target,r.outgoing?1:0,String(r.result||'').slice(0,48),r.respect??null]);
   marker=Math.max(marker,r.at);oldest=Math.min(oldest,r.at);
  }
  const entries=[...ids.values()].sort((a,b)=>b[1]-a[1]||b[0]-a[0]);
  const saturated=rawCount>=1000&&Number.isFinite(oldest)&&oldest>(from+10)*1000;
  return {v:1,owner:scope.owner,warId:scope.warId,opponent:scope.opponent,start:scope.start,records:entries.slice(0,fsWarFightLimit),marker,partial:previous?.partial===true||saturated||entries.length>fsWarFightLimit,at:now};
 }
 function fsWarFightSave(scope,data){
  if(!scope||!data)return false;
  try{
   localStorage.setItem(scope.key,JSON.stringify(data));
   const entries=[{warId:scope.warId,opponent:scope.opponent,start:scope.start,at:data.at,count:data.records.length},...fsWarFightIndex(scope.owner).filter(x=>x.warId!==scope.warId)].sort((a,b)=>b.start-a.start);
   const keep=entries.slice(0,fsWarFightArchiveLimit),drop=entries.slice(fsWarFightArchiveLimit);
   localStorage.setItem(fsWarFightPrefix+scope.owner+':index',JSON.stringify(keep));
   for(const old of drop)try{localStorage.removeItem(fsWarFightPrefix+scope.owner+':'+old.warId)}catch{}
   fsWarFightPastCache.clear();
   return true;
  }catch{return false}
 }
 function fsWarFightPrevious(owner,target,currentWar){
  if(!validId(owner)||!validId(target))return [];
  const scope=owner+':'+currentWar+':'+target;
  if(fsWarFightPastCache.has(scope))return fsWarFightPastCache.get(scope);
  const matches=[];
  for(const entry of fsWarFightIndex(owner)){
   if(entry.warId===currentWar)continue;
   const data=fsWarFightLoad({key:fsWarFightPrefix+owner+':'+entry.warId,owner,warId:entry.warId,opponent:entry.opponent,start:entry.start});
   if(!data)continue;
   const rows=fsWarFightInflate(data.records).get(target);
   if(!rows?.length)continue;
   const h=fsPersonalFightSummary(rows);
   matches.push({warId:entry.warId,at:entry.start,...h,count:rows.length,partial:data.partial});
  }
  const result=matches.slice(0,8);
  fsWarFightPastCache.set(scope,result);
  return result;
 }
 function fsWarFightResume(scope,key){
  const saved=fsWarFightLoad(scope);
  return {key,scope,at:saved?.at||0,attempt:0,busy:false,rows:saved?fsWarFightInflate(saved.records):new Map(),count:saved?.records.length||0,error:'',ownState:'unknown',threatDue:0,loaded:Boolean(saved),marker:saved?.marker||0,partial:saved?.partial||false,stored:saved||null,localSaved:Boolean(saved),requestCount:0};
 }
