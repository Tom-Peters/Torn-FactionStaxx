function featureRoute(k){
 if(k==='stats_all'&&!innerCircleMember(verified)&&rosterDays==='yesterday')rosterDays=1;
 return ({personal:'history?days='+(historyYesterday?3:historyDays),objectives:'objectives?period='+objectivePeriod,leaderboard:'leaderboard?period='+rankPeriod,circle_home:'roster?days=7',circle_summary:'roster?days='+(circleSummaryPeriod==='yesterday'?'1&period=yesterday':circleSummaryPeriod),circle_member:'profile?player='+circleMemberId+'&days='+circleMemberDays,circle_development:'development?scope=faction',circle_oc:'oc-report?days='+ocDays,my_oc:'oc-cpr?view=assistant',circle_resources:'resource-report?days='+(resourcePeriod==='yesterday'?'1&period=yesterday':resourcePeriod),stats_all:'roster?days='+(rosterDays==='yesterday'?'1&period=yesterday':rosterDays),case_management:'cases',reports:'war-intel?section=summary'+(innerCircleMember(verified)?'&strategic=1':'')+(intelPlayer?'&player='+encodeURIComponent(intelPlayer):''),manage_faction:'admin',development:'development',competitions:'competitions'})[k];
}
async function loadFeatureRead(k,auth,route=featureRoute(k)){
 if(!route)throw Error('Unknown faction section');
 const bundle=!['personal','circle_home','circle_member','manage_faction','competitions','my_oc'].includes(k);
 const ask=bundle&&accessEnvelopeMode!==false;
 const dataTask=v3(route+(ask?(route.includes('?')?'&':'?')+'withAccess=1':''),'GET',auth);
 // The first visit probes the optional envelope and verifies the account in
 // parallel. On older Workers continue using the parallel path. Never paint
 // protected data before validating the same account and fresh permissions.
 const meTask=(!bundle||accessEnvelopeMode!==true)?v3('me','GET',auth):null;
 const [payload,full]=await Promise.all([dataTask,meTask]);
 if(ask&&payload?.accessVersion===1){
  const a=payload.access;
  if(!a||!Array.isArray(a.permissions)||!Array.isArray(a.groups)||!Object.hasOwn(payload,'data'))throw Error('Invalid faction access envelope');
  if(session?.token===auth)accessEnvelopeMode=true;
  return {data:payload.data,me:{...(full||verified),...a}};
 }
 if(ask&&session?.token===auth)accessEnvelopeMode=false;
 return {data:payload,me:full||await v3('me','GET',auth)};
}
