function renderApiHealth(parent,auth,valid){
 const permitted=()=>verified?.groups?.some(g=>g==='inner_circle'||g==='leadership')&&['stats_all','activity_all','reports','review'].every(p=>verified.permissions?.includes(p));
 if(!permitted())return;
 const card=make('details',null,parent,'sx-card fs-home-evidence fs-api-health');make('summary','API health & caching',card);
 const live=()=>card.isConnected&&valid()&&session?.token===auth&&session.expires>Date.now()&&permitted();
 const status=make('p','Open to check request usage and provider cooldowns.',card,'sx-caption');status.setAttribute('role','status');
 const actions=make('div',null,card,'sx-row'),refresh=button('Refresh API health',actions,()=>void load(true));
 const local=make('div',null,card,'sx-card'),output=make('div',null,card);let last=0,busy=false,report=null;
 const number=v=>Number.isSafeInteger(v)&&v>=0?v.toLocaleString('en-GB'):'\u2014';
 const cooldown=until=>Number.isFinite(until)&&until>Date.now()?warTime(until):'None recorded';
 function paintLocal(){
  local.replaceChildren();make('h4','This browser',local);
  const now=Date.now();let hits=staxxTornLocalHits,shared=false;
  for(const getStorage of [()=>localStorage,()=>sessionStorage])try{const raw=JSON.parse(getStorage().getItem(staxxTornSlots.budget)||'[]');if(Array.isArray(raw)){hits=raw;shared=true;break;}}catch{}
  const used=hits.filter(t=>Number.isFinite(t)&&t>now-60000&&t<=now).length,scope=fsFFRequestScope(fsFFKey()),ff=scope?fsFFReadCooldown(scope):null;
  fsVisualBars(local,'Torn reserved requests / 60s',[['Recorded',used,'#38bdf8']],String,Math.max(30,used));
  make('p','Local background / maximum: '+fsTornBudgetLimit(warMode(verified?.war))+' / 30 ('+warMode(verified?.war)+'). '+(shared?'Browser storage budget':'Page-local budget')+'; not your entire Torn account.',local,'sx-caption');
  make('p','Torn cooldown: '+cooldown(Math.max(fsTornCooldownUntil(),staxxTornUntil()))+' \u00b7 FFScouter: '+(scope?cooldown(ff):'Unavailable'),local,'sx-caption');
 }
 function paint(){
  if(!live())return;paintLocal();const reuse=make('div',null,local,'sx-card');fsPaintApiMetrics(reuse);output.replaceChildren();if(!report)return;
  if(report.sharedBudgetEnabled===true){
   const b=report.sharedBudget,c=make('section',null,output,'sx-card');
   make('h4','Shared server collector budget',c);
   if(b&&Number.isSafeInteger(b.used)&&Number.isSafeInteger(b.totalLimit)&&b.totalLimit>0){
    fsVisualBars(c,'Reserved requests / rolling minute',[['Used',b.used,'#38bdf8']],String,b.totalLimit);
    make('p',b.used+' / '+b.totalLimit+' reserved \u00b7 '+b.backgroundLimit+' background limit \u00b7 '+Math.max(0,b.totalLimit-Math.max(b.backgroundLimit,b.used))+' priority slots remaining',c,'sx-caption');
    make('p','Shared Torn cooldown: '+cooldown(b.cooldownUntil),c,'sx-caption');
    make('p','Collector and Discord jobs share this allowance across Worker executions. Browser and other keys are not included.',c,'sx-caption');
   }else make('p','Shared budget status unavailable; no zero usage assumed.',c,'sx-warn');
  }else if(report.sharedBudgetEnabled===false)make('p','Shared collector budget is disabled.',output,'sx-warn');
  const u=report.usage,observed=Number.isFinite(u?.windowStart)&&Number.isFinite(u?.observedAt)?Math.max(0,Math.round((u.observedAt-u.windowStart)/60000)):null;
  make('h4','CoreStaxx observed traffic',output);make('p','Worker isolate / instrumented transport only \u00b7 '+(observed===null?'window unavailable':observed+' minutes observed')+' \u00b7 not account-wide totals.',output,'sx-caption');
  const grid=make('div',null,output,'sx-grid');
  for(const [id,label] of [['torn','Torn API'],['ffscouter','FFScouter']]){
   const p=u?.providers?.[id],c=make('section',null,grid,'sx-card');make('h4',label,c);
   const saved=Number.isSafeInteger(p?.cacheHits)&&Number.isSafeInteger(p?.deduplicated)?p.cacheHits+p.deduplicated:null;
   const metrics=[['Requests (observed window)',p?.attempted],['Current minute (partial)',p?.currentMinuteAttempts],['Previous minute',p?.previousMinuteAttempts],['Cache hits',p?.cacheHits],['Joined requests',p?.deduplicated],['Provider limited',p?.providerLimited],['Local blocks',p?.locallyThrottled],['Failed',p?.failed]];
   for(const [name,value] of metrics){const row=make('div',null,c,'sx-row');make('span',name,row,'sx-caption');const n=make('strong',number(value),row);if((name==='Provider limited'||name==='Failed')&&value>0)n.style.color='#fbbf24';}
   if(id==='torn')make('p','Worker budget: '+(u?.limits?.torn?.backgroundPerMinute??'\u2014')+' background / '+(u?.limits?.torn?.totalPerMinute??'\u2014')+' max per credential per isolate.',c,'sx-caption');
   else make('p','Provider quota: unknown. Shared cooldown: '+(report.ffscouterCooldown?.known?cooldown(report.ffscouterCooldown.until):'Unavailable'),c,'sx-caption');
  }
  const scouter=fsScouterCollectionView(report.overview?.ffscouter?.collection);
  {
   const c=make('section',null,output,'sx-card');make('h4','Shared FFScouter collection',c);
   make('p','Last collection attempt only. Not live roster coverage or measured API savings.',c,'sx-caption');
   if(scouter.status!=='available')make('p',scouter.status==='unsupported'?'Collection diagnostics not supplied by this CoreStaxx version.':scouter.status==='disabled'?'Shared estimate collector disabled.':'Collection diagnostics unavailable.',c,'sx-caption');
   else for(const r of scouter.rows){
    const row=make('div',null,c,'sx-row');make('span',r.label,row);
    const labels={success:'Complete attempt',partial:'Partial attempt',pending:'Pending',failed:'Failed',unavailable:'Unknown'};
    make('strong',labels[r.status],row,r.status==='success'?'sx-good':r.status==='partial'||r.status==='failed'?'sx-warn':'sx-caption');
    if(r.percent!==null)fsVisualBars(c,r.covered+' / '+r.total+' estimates',[['Covered',r.covered,'#5bd9b2']],String,r.total);
    else if(r.covered!==null)make('p',number(r.covered)+' estimates recorded; total unknown.',c,'sx-caption');
    make('p',(r.percent===null?'Coverage unknown':r.percent+'% covered')+(r.missing===null?'':' | '+number(r.missing)+' missing')+' | '+(r.at===null?'Attempt time unknown':stamp(r.at)),c,'sx-caption');
   }
  }
  if(report.feedUsage?.rows){
   const c=make('section',null,output,'sx-card');make('h4','Unified feeds / response times',c);
   make('p','Last 60 minutes observed in this Worker isolate; not a fleet-wide baseline.',c,'sx-caption');
   for(const [id,label] of [['live','Live'],['operational','Operational'],['background','Background'],['legacyRoster','Individual roster / telemetry'],['legacyCombat','Individual combat'],['legacyContribution','Individual contribution']]){
    const p=report.feedUsage.rows[id],row=make('div',null,c,'sx-row');
    make('span',label,row);make('strong',number(p?.requests)+' requests',row);
    make('small',number(p?.meanMs)+' ms mean | '+number(p?.maxMs)+' ms max | '+number(p?.failed)+' failed',row,'sx-caption');
   }
  }
  if(report.feedFreshness){
   const c=make('section',null,output,'sx-card');make('h4','Central data freshness',c);
   const now=Date.now();
   for(const [id,label] of [['roster','Live roster'],['chain','Chain'],['score','Ranked score'],['combatTail','Recent combat collection'],['medical','Medical stock'],['armoury','Pan armoury'],['oc','Organised crimes'],['estimates','Friendly stat estimates']]){
    const p=report.feedFreshness[id],age=Number.isSafeInteger(p?.at)&&p.at>0&&p.at<=now?now-p.at:null;
    const state=p?.status==='not-applicable'?'Not applicable':age===null||!Number.isFinite(p?.maxAgeMs)?'Unknown':age>=p.maxAgeMs?'Stale':'Fresh';
    const row=make('div',null,c,'sx-row');make('span',label,row);make('strong',state+(age===null?'':' \u00b7 '+(age<60000?Math.floor(age/1000)+'s':Math.floor(age/60000)+'m')+' old'),row,state==='Fresh'?'sx-good':state==='Stale'?'sx-warn':'sx-caption');
   }
   make('p','Observation age is not proof of full historical coverage. Combat-tail freshness indicates collection, not the last attack.',c,'sx-caption');
  }
  const collector=report.collector;make('p','Collector: '+(collector?(collector.ok?'Last run successful':'Last run incomplete')+' \u00b7 '+stamp(collector.at):'No status available'),output,'sx-caption');
  make('p','Zero observed calls means no calls were recorded here; other isolates, devices and tools may still be using the API.',output,'sx-caption');
 }
 async function load(force=false){
  if(!live()||busy||!force&&last&&Date.now()-last<60000)return;
  if(force&&last&&Date.now()-last<15000){paintLocal();return;}
  busy=true;last=Date.now();refresh.disabled=true;paintLocal();status.textContent='Reading cached API diagnostics\u2026';
  try{const r=await v3('api-health','GET',auth);if(!live())return;if(!r?.usage?.providers||!Number.isFinite(r.asOf))throw Error('API health unavailable');report=r;paint();status.textContent='Observed '+stamp(r.asOf)+' \u00b7 no provider calls triggered.';}
  catch(e){if(live()){paint();status.textContent=report?'Refresh unavailable \u00b7 showing previous diagnostics':'Worker diagnostics unavailable \u00b7 check CoreStaxx deployment. Browser readings are shown above.';}}
  finally{busy=false;refresh.disabled=false;}
 }
 card.ontoggle=()=>{if(card.open&&live())void load();};
}
