 function fsNativeEnemyKey(){return canViewWarReadiness(verified)&&fsLiveContext()?fsLiveContext()+':'+session.token:'';}
 function fsNativeEnemyRows(now){
  const shared=fsNativeMemberData(now),key=fsNativeEnemyKey(),lead=key&&key===fsNativeEnemyIntel.key&&fsNativeEnemyIntel.fresh&&now-fsNativeEnemyIntel.at<=120000?fsNativeEnemyIntel.rows:null;
  if(!shared)return lead;if(!lead)return shared.enemies;
  return new Map([...shared.enemies].map(([id,p])=>[id,{...lead.get(id),...p,heavy:lead.get(id)?.heavy??p.heavy}]));
 }
 async function fsPollNativeEnemyIntel(){
  const key=fsNativeEnemyKey(),now=Date.now();
  if(key!==fsNativeEnemyIntel.key)fsNativeEnemyIntel={key,at:0,fresh:false,rows:new Map()};
  if(!key||document.hidden||fsNativeEnemyBusy||now-fsNativeEnemyIntel.at<60000||!fsCombatPref('native')||document.getElementById('wsnw-toolbar')||!/^#\/war(?:\/|$)/i.test(location.hash||'')||!document.querySelector('.faction-war ul.members-list > li.enemy'))return;
  const warId=verified.war.warId,auth=session.token;
  fsNativeEnemyBusy=true;fsNativeEnemyIntel.at=now;
  try{
   const response=await v3('war-enemies','GET',auth);
   if(fsNativeEnemyKey()!==key)return;
   const roster=response?.roster;
   if(response?.phase?.warId!==warId||!Array.isArray(roster?.rows))throw Error('Enemy roster unavailable');
   fsNativeEnemyIntel.fresh=roster.rosterFresh===true;
   fsNativeEnemyIntel.rows=new Map(roster.rows.filter(p=>validId(Number(p.id))).map(p=>[Number(p.id),p]));
   if(fsNativeEnemyIntel.fresh)fsWarDisplayFlights(fsNativeEnemyIntel.rows);
  }catch{if(fsNativeEnemyKey()===key){fsNativeEnemyIntel.fresh=false;fsNativeEnemyIntel.rows=new Map();}}
  finally{fsNativeEnemyBusy=false;if(fsNativeEnemyKey()===key)fsSyncNativeCombat();}
 }
 function fsNativeArrivalWindow(intel,place,now){
   const a=intel?.arrival,destination=fsCountryName(intel?.destination);
   if(place.phase!=='flight'||!destination||destination!==place.country||!Number.isFinite(a?.earliest)||!Number.isFinite(a?.latest)||a.earliest<=0||a.latest<a.earliest||a.latest<=now||a.latest>8640000000000000||!Number.isFinite(a.at)||a.at>now||now-a.at>(intel?.cachedFlight===true?6*3600000:360000))return null;
   return a;
  }
  function fsNativeArrival(intel,place,now){
   const a=fsNativeArrivalWindow(intel,place,now),destination=fsCountryName(intel?.destination);
   if(!a)return '';
   const clock=t=>new Date(t).toISOString().slice(11,16);
  const nextDay=new Date(a.latest).toISOString().slice(0,10)!==new Date(a.earliest).toISOString().slice(0,10);
  return 'To '+destination+' | '+(intel?.inferredFlight?'Roster-derived: ':'')+'Est. lands '+clock(a.earliest)+(a.latest===a.earliest?'':'\u2013'+clock(a.latest)+(nextDay?' (+day)':''))+' TCT';
 }
