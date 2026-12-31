 function fsOfficialNumber(v){return v===null||v===undefined||v===''||!Number.isFinite(Number(v))||Number(v)<0?null:Number(v);}
 function fsOfficialRows(v){return Array.isArray(v)?v:v&&typeof v==='object'?Object.entries(v).map(([id,x])=>({...x,id:x?.id??Number(id)})):[];}
 function fsParseOfficialScore(body,warId,ownId,enemyId){
  const w=fsOfficialRows(body?.rankedwars).find(x=>Number(x.war_id??x.war?.id??x.war?.war_id??x.id)===warId);if(!w)return null;
  const d=w.war??w;if(Number(d.end??d.ended??d.end_time)>0)return null;
  const factions=fsOfficialRows(w.factions??w.participants??d.factions??d.participants);
  const own=factions.find(x=>Number(x.id??x.faction_id)===ownId),enemy=factions.find(x=>Number(x.id??x.faction_id)===enemyId);
  const ours=fsOfficialNumber(own?.score??own?.points),theirs=fsOfficialNumber(enemy?.score??enemy?.points);
  return ours===null||theirs===null?null:{ours,theirs,gap:ours-theirs,target:fsOfficialNumber(d.target??d.target_score),start:fsOfficialNumber(d.start??d.started??d.start_time),ownName:String(own?.name||''),enemyName:String(enemy?.name||'')};
 }
 function fsParseOfficialChain(body){
  const c=body?.chain,count=fsOfficialNumber(c?.current),timeout=fsOfficialNumber(c?.timeout),cooldown=fsOfficialNumber(c?.cooldown);
  return Number.isSafeInteger(count)&&Number.isSafeInteger(timeout)?{count,timeout,cooldown}:null;
 }
 function fsParseOfficialRoster(body,withNames=false){
  if(!body?.members||typeof body.members!=='object')return null;
  const out=new Map();
  for(const p of fsOfficialRows(body.members)){const id=Number(p.id??p.user_id??p.player_id);if(!Number.isSafeInteger(id)||id<=0)continue;
   const until=fsOfficialNumber(p.status?.until),last=fsOfficialNumber(p.last_action?.timestamp);
   out.set(id,{status:fsNativeStatus(p.status?.state),until:until>0?until*1000:null,lastAt:last>0?last*1000:null,lastStatus:String(p.last_action?.status||''),description:String(p.status?.description||''),details:String(p.status?.details||''),rawState:String(p.status?.state||''),location:String(p.location?.name||p.location||p.status?.location||''),destination:String(p.travel?.destination?.name||p.travel?.destination||p.status?.destination||'')});
   // Optional display names stay in the foreground roster, never the shared status projection.
   if(withNames===true&&typeof p.name==='string'&&p.name.trim())out.get(id).name=p.name.trim().slice(0,40);
  }return out.size?out:null;
 }
 function fsLiveObservedAt(body,requestedAt){const ts=Number(body?.timestamp);const at=ts>0?(ts<1e12?ts*1000:ts):0;return Number.isFinite(at)&&at>0&&at<=requestedAt?at:requestedAt;}
 function fsLiveContext(){const w=verified?.war;return fsCombatAllowed()&&warMode(w)==='war'&&validApiKey(PDA_KEY)&&validId(w.opponentId)?identity.id+':'+w.warId+':'+w.opponentId+':'+connectionEpoch:'';}
 function fsResetLiveContext(){const key=fsLiveContext();if(key!==fsLiveScope){fsLiveScope=key;fsLiveVisible=false;fsLiveInFlight.clear();for(const item of Object.values(fsLiveReads)){item.at=0;item.value=null;item.observedAt=0;item.retryAt=0;item.pendingDue=0;item.shared=false;}}return key;}
 async function fsOfficialFactionRead(id,route){
  return fsReadTornUrl('https://api.torn.com/v2/faction/'+id+'/'+route);
 }
