function fsSharedWarDecision(data,energy,now){
 const state=fsOwnWarAvailability(now),base=fsWarBaseDecision(data,energy,state);
 if(base.order==='travel'){
  if(state==='abroad')return {order:'hold',reason:'Already abroad - review current location'};
  const projection=fsTravelProjection(data,now),pref=fsTravelPreference();
  if(!projection.defensive.length&&!projection.offensive.length)return {order:'hold',reason:projection.reason};
  if(!pref)return {order:'hold',reason:'Select travel method to verify eligible routes'};
  const routes=fsEligibleTravelRoutes(projection,pref);
  if(!routes.defensive.length&&!routes.offensive.length)return {order:'hold',reason:'No eligible routes for selected travel method'};
  return {...base,reason:'Verified travel options - recheck before departure'};
 }
 const local=fsLocalWarDecision,live=local&&local.advice===data&&now-local.at<=3000&&now>=local.at;
 const age=now-data?.enemyAt;
 // Low energy blocks attack, but verified repeated pressure may warrant protection.
 if(base.order==='hold'&&data?.order==='attack'&&Number.isFinite(energy)&&energy<25&&live&&local.repeated&&Number.isFinite(age)&&age>=0&&age<=360000){
  const defensive=fsLocalDefensiveHold(data,state,true);
  if(defensive.order==='turtle')return {...defensive,reason:'Repeated enemy hits in 5m; less than 25 E - review protection'};
 }
 if(base.order!=='attack')return base;
 if(!Number.isFinite(age)||age<0||age>360000||age>120000&&!live)return {order:'unknown',reason:'Checking recommendations - verify targets in Torn'};
 if(live){
  if(!local.eligible)return fsLocalDefensiveHold(data,state,local.repeated);
  return {...base,next:local.next,reason:'Live target confirmed - '+String(local.next?.name||local.next?.id||'check war list')};
 }
 const projection=fsPersonalQueue(data,now);
 if(!projection.primary.length)return {order:'hold',reason:data?.allocation&&!projection.planFresh?'Allocation expired - awaiting refresh':'No eligible allocation - hold / recheck'};
 return {...base,next:projection.primary[0]};
 }
 const adviceLabel=order=>({attack:'ATTACK',turtle:'TURTLE',travel:'TRAVEL',hold:'HOLD',unknown:'CHECK WAR'})[order]||'CHECK WAR';
const adviceColor=order=>({attack:'#4ade80',turtle:'#f87171',travel:'#60a5fa',hold:'#fbbf24',unknown:'#94a3b8'})[order]||'#94a3b8';
