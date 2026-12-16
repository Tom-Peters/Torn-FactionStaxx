 function fsPersonalAllocationRole(id,advice,now){
  const a=advice?.allocation;
  if(!a||!['coordinated','personal'].includes(a.source)||!Number.isFinite(a.asOf)||a.asOf>now||now-a.asOf>60000)return null;
  return {source:a.source,role:Number(a.primary?.id)===id?'Primary':(a.backups||[]).some(t=>Number(t.id)===id)?'Backup':null};
 }
 function fsChainTacticalCue(chain,order,primary){
  if(!chain||chain.cooldown!==0||!Number.isFinite(chain.remaining)||chain.remaining<=0)return null;
  const counted=Number.isFinite(chain.count)&&chain.count>0;
  if(!counted&&!(chain.source==='native'&&chain.count===null))return null;
  const next=counted?[10,25,50,100,250,500,1000,2500,5000,10000,25000,50000,100000].find(n=>n>chain.count):undefined;
  const near=next!==undefined&&next-chain.count<=5,urgent=chain.remaining<=90;
  if(!urgent&&!near)return null;
  const critical=urgent&&chain.remaining<=30,label=urgent?(critical?'Chain critical':'Chain urgent'):'Milestone '+next+' approaching';
  const timing=urgent?(chain.source==='api'?'~':'')+Math.ceil(chain.remaining)+'s':(next-chain.count)+' hits left';
  const actionable=order==='attack'&&Number.isSafeInteger(Number(primary?.id))&&Number(primary.id)>0;
  const guidance=actionable?'Coordinate with leadership before chain hit':'Follow current order; coordinate with leadership';
  return {critical,urgent,short:label+' '+timing,text:label+' | '+timing+' | '+guidance,guidance};
 }
 function fsNativeChainAdvice(chain,order,primary){
  return fsChainTacticalCue(chain,order,primary)?.text||'';
 }
 function fsNativePlanSelection(plan,rows){
  const viable=t=>{const row=t&&rows.get(Number(t.id));return row?.status==='ready'&&row.match?.recommended===true&&row.reservation?.blocked!==true;};
  const available=[plan?.primary,...(plan?.backups||[])].filter(viable),primary=available[0]||null;
  return {primary,backups:available.slice(1,3),promoted:Boolean(primary&&Number(primary.id)!==Number(plan?.primary?.id)),blocked:!!plan?.primary&&!viable(plan.primary)};
 }
 function fsLiveTargetConfirmed(self,target,status){
  if(status!=='ready'||self?.status!=='ready'||target?.status!=='ready')return false;
  const own=fsNativePlace(self),other=fsNativePlace(target);
  return own.phase==='present'&&other.phase==='present'&&own.country!=='Unknown'&&own.country===other.country;
 }
 function fsNativePersonalTarget(id,status,history,advice,now,order,liveConfirmed=false){
  const fresh=advice&&Number.isFinite(advice.enemyAt)&&now>=advice.enemyAt&&now-advice.enemyAt<=(liveConfirmed?360000:120000);
  const t=fresh?[...(advice.targets||[]),...(advice.upcoming||[])].find(x=>Number(x.id)===id):null;
  const losses=Math.max(history?.losses??0,Number.isFinite(t?.losses)?t.losses:0);
  if(losses>=3||history?.lossStreak>=2)return {label:'Avoid - losses',tone:'avoid',recommended:false,target:t};
  if(losses>0)return {label:'Review - prior loss',tone:'review',recommended:false,target:t};
  if(t&&history?.last?.win&&Number.isFinite(history.last.at)&&history.last.at>advice.enemyAt&&history.last.at<=now&&now-history.last.at<=120000)return {label:'Recent win - recheck status',tone:'review',recommended:false,target:t};
  if(t&&['proven','possible','estimated'].includes(t.classification)){
   const label={proven:'Proven',possible:'Observed win',estimated:'Estimated'}[t.classification],plan=fsPersonalAllocationRole(id,advice,now);
   if(status==='ready'&&order==='attack'&&(advice.targets||[]).some(x=>Number(x.id)===id)){
    if(plan?.role)return {label:plan.role+' - '+label,tone:'good',recommended:true,target:t,role:plan.role};
    if(plan)return {label:label+' - unallocated',tone:'review',recommended:false,target:t};
    if(advice.allocation)return {label:label+' - refresh plan',tone:'review',recommended:false,target:t};
    return {label:label+' target',tone:'good',recommended:true,target:t};
   }
   if(status==='hospital'&&(advice.upcoming||[]).some(x=>Number(x.id)===id))return {label:label+' - release',tone:'upcoming',recommended:false,target:t};
   return {label:label+' at scan',tone:'review',recommended:false,target:t};
  }
  if(history?.wins>0)return {label:'Previously defeated',tone:'history',recommended:false,target:null};
  return {label:'',tone:'',recommended:false,target:null};
 }
 function fsPersonalFightError(error){
  if(error?.apiCode===16)return 'Attack history blocked: Torn PDA key needs Limited access or the custom user/attacksfull permission.';
  if(error?.apiCode===5||error?.apiCode===14||error?.cooldownActive||/API budget temporarily reserved/i.test(String(error?.message||'')))return 'Torn API temporarily rate-limited; retrying automatically.';
  if(error?.apiCode===2||error?.apiCode===12||error?.apiCode===13||error?.apiCode===18)return 'Torn API key is unavailable or inactive; review the key configured in Torn PDA.';
  return 'Unable to load personal fights from Torn; retrying automatically.';
 }
 function fsPersonalFightStatus(cache,live){
  if(live?.scope)return 'War-wide personal history: '+live.count+' records across all opponents'+(live.partial?' (incomplete coverage)':'')+'. '+(live.at?'Last sync: '+fsFFAge(live.at):'Awaiting sync')+(live.error?' | '+live.error:'')+(live.localSaved?' | Stored on this device':' | Device storage unavailable')+'. Collected only while this war is open.';
  if(live)return live.count+' recent personal records checked (not lifetime; older fights may be outside this window)';
  if(cache?.busy)return 'Loading personal fight history from Torn...';
  if(cache?.error&&cache.key===fsPersonalFightKey())return cache.error;
  return 'Personal fight history has not loaded yet.';
 }
 function fsPersonalHistoryText(history,cache){
  if(!cache)return 'Personal history not available yet.';
  if(!history||!(history.wins+history.losses+history.draws+history.other+history.incoming))return 'No matching fights in '+cache.count+' recent personal records.';
  const parts=[history.wins+'W / '+history.losses+'L / '+history.draws+'S'];
  if(history.other)parts.push(history.other+' other outgoing');if(history.incoming)parts.push(history.incoming+' incoming encounters');
  if(history.last)parts.push('Last outgoing: '+history.last.result+' / '+new Date(history.last.at).toISOString().slice(0,16).replace('T',' ')+' TCT');
  if(history.average!==null)parts.push('Avg respect (wins): '+history.average.toFixed(2));
  parts.push('Recent personal records checked: '+cache.count+' (not lifetime)');
  return parts.join(' | ');
 }
