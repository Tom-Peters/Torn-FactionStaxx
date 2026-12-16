// A newer observation can revoke a route; it cannot create one without worker verification.
function fsRecheckTravelRoutes(travel,enemyAt,now,roster){
 const empty={defensive:[],offensive:[],reason:'Travel intelligence unavailable'};
 if(!travel?.complete||travel.unknownLocations!==0||!Number.isFinite(enemyAt)||enemyAt>now||now-enemyAt>120000)return empty;
 const fresh=r=>Number.isFinite(r?.observedAt)&&r.observedAt<=now&&now-r.observedAt<=120000&&r.incoming===0&&r.other===0;
 let defensive=(travel.defensive||[]).filter(r=>fresh(r)&&r.present===0),offensive=(travel.offensive||[]).filter(r=>fresh(r)&&Array.isArray(r.targets)&&r.targets.length>0&&r.present===r.targets.length);
 if(roster){
  const places=[...roster].map(([id,p])=>({id,p,place:fsNativePlace(p)}));
  if(!places.length||places.some(x=>x.place.country==='Unknown'||!['present','flight'].includes(x.place.phase)))return {...empty,reason:'Enemy locations unresolved - recheck travel'};
  defensive=defensive.filter(r=>!places.some(x=>x.place.country===r.name));
  offensive=offensive.filter(r=>{
   const ids=new Set(r.targets.map(t=>Number(t.id))),there=places.filter(x=>x.place.country===r.name);
   return there.length===ids.size&&there.every(x=>x.place.phase==='present'&&/^abroad$/i.test(x.p.rawState)&&ids.has(x.id));
  });
 }
 return {defensive,offensive,reason:defensive.length||offensive.length?'Routes clear at latest verified scan':'No currently verified clear destination'};
}
function fsTravelNativeConflict(rows,roster){
 if(!roster)return false;
 for(const row of rows){const id=Number(row.getAttribute('data-player_id'))||fsCombatPlayerId(row.querySelector('a[href*="profiles.php" i]'));if(!id)continue;
  const status=fsNativeStatus(row.querySelector('div.status')?.textContent),known=roster.get(id);
  if(status!=='unknown'&&(!known||status!==known.status))return true;
 }
 return false;
}
function fsTravelProjection(data,now){
 const roster=fsLiveValue('roster',now,90000),sample=fsLiveReads.roster.observedAt;
 if(roster&&/^\/factions\.php$/i.test(location.pathname)&&/^#\/war(?:\/|$)/i.test(location.hash||'')&&fsTravelNativeConflict(document.querySelectorAll('.faction-war ul.members-list > li.enemy'),roster))return {defensive:[],offensive:[],reason:'Enemy status changed - awaiting updated locations'};
 // Only use a complete official roster from a newer scan as a second check.
 const newer=roster&&Number.isFinite(sample)&&sample>=data?.enemyAt?roster:null;
 return fsRecheckTravelRoutes(data?.travel,data?.enemyAt,now,newer);
}
function fsTravelPreference(){
 try{const saved=JSON.parse(localStorage.getItem('factionstaxx-travel-preference-v1:'+verified.id)||'null');if(saved&&['0','1','2','3'].includes(saved.method))return {method:Number(saved.method),book:saved.book===true};}catch{}
 return null;
}
function fsEligibleTravelRoutes(projection,preference){
 const minutes=r=>Number((preference?.book?r.bookMinutes:r.minutes)?.[preference?.method]);
 return {defensive:projection.defensive.filter(r=>Number.isFinite(minutes(r))&&minutes(r)>30),offensive:projection.offensive.filter(r=>Number.isFinite(minutes(r))&&minutes(r)>0)};
}
