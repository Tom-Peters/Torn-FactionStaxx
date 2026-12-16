function fsOwnAvailabilityState(text){
 const s=String(text||'').trim().toLowerCase();
 if(/hospital/.test(s))return 'hospital';
 if(/jail|federal/.test(s))return 'unavailable';
 if(/travel|flying|returning|in flight|on flight/.test(s))return 'travelling';
 if(/\babroad\b/.test(s))return 'abroad';
 if(/\bokay\b/.test(s))return 'ready';
 return 'unknown';
}
function fsOwnWarAvailability(now){
 if(!adviceContext())return 'unknown';
 const owner=Number(identity.id),official=fsLiveValue('friendly',now,120000)?.get(owner);
 const native=new Set();
 if(/^\/factions\.php$/i.test(location.pathname)&&/^#\/war(?:\/|$)/i.test(location.hash||'')){
  for(const row of document.querySelectorAll('.faction-war ul.members-list > li.your')){
   const id=Number(row.getAttribute('data-player_id'))||fsCombatPlayerId(row.querySelector('a[href*="profiles.php" i]'));
   if(id!==owner)continue;
   const state=fsOwnAvailabilityState(row.querySelector('div.status')?.textContent);
   if(state!=='unknown')native.add(state);
  }
 }
 if(native.size>1)return 'conflict';
 if(native.size===1)return native.values().next().value;
 return fsOwnAvailabilityState(official?.rawState||official?.description);
}
function fsOwnWarBlock(state){
 return {hospital:'You are in hospital',travelling:'You are travelling',unavailable:'You are unavailable',conflict:'Your Torn status is inconsistent - recheck'}[state]||null;
}
function fsWarBaseDecision(data,energy,state){
 const base=effectiveWarOrder(data,energy),block=fsOwnWarBlock(state);
 if(block&&data&&['attack','travel','turtle'].includes(data.order))return {order:'hold',reason:block+' - wait until available'};
 return base;
}
function fsLocalRepeatedThreat(cache,enemyIds,now){
 if(!cache||!Number.isFinite(cache.at)||cache.at>now||now-cache.at>300000||!enemyIds?.size)return false;
 let hits=0;
 for(const [id,rows] of cache.rows){
  if(!enemyIds.has(id))continue;
  for(const a of rows)if(!a.outgoing&&a.win&&Number.isFinite(a.at)&&a.at<=now&&now-a.at<=300000&&++hits>=2)return true;
 }
 return false;
}
function fsLocalDefensiveHold(data,state,repeated){
 if(repeated&&['ready','abroad'].includes(state)&&!data?.override&&data?.defence?.activeDuty===false)return {order:'turtle',reason:'Repeated enemy hits in 5m; no live eligible target - review protection'};
 return {order:'hold',reason:'No live eligible target - hold / recheck'};
}
