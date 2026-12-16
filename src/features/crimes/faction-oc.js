function renderOCIntel(parent,data,fresh){
 if(data?.version!==1||!Array.isArray(data.crimes)){fsUiStatus(parent,'error','OC reporting unavailable','This feature requires the updated Worker.');return}
 const summary=data.summary||{},people=new Map((data.members||[]).map(m=>[m.id,m])),when=n=>Number.isFinite(n)?stamp(n*1000):'Unknown';
 const overview=make('details',null,parent,'sx-card fs-ui-workspace-summary'),overviewSummary=make('summary','OC summary',overview),grid=make('div',null,overview,'fs-operation-metrics fs-oc-overview'),snapshot=make('p','',parent,'sx-caption fs-operation-status');
 if(data.health!=='ok')make('p',data.health==='permission_required'?'Collector key needs faction crimes access.':'OC collector status: '+data.health,parent,'sx-warn');
 if(data.partial)make('p','Active crime list may be incomplete. Missing entries are not proof of availability.',parent,'sx-caption');
 const tabs=fsSubnav(parent,'Organised crime views','sx-tabs fs-operation-tabs fs-oc-nav'),body=make('div',null,parent,'fs-oc-body');parent.insertBefore(tabs,overview);
 const prefs=fsUiOcPreferences();
 const go=key=>{if(!fresh()||ocView===key)return;if(fsUiRoute?.key==='circle_oc')fsUiRecord({key:'circle_oc',tab:key},false);ocView=key;search.value='';draw()};
 const syncPicker=fsUiWorkspacePicker(tabs,'More organised crime views',[['readiness','Next actions'],['active','Active crimes']],[['Planning',[['optimise','Optimise'],['planning','Planning'],['bottlenecks','Bottlenecks']]],['Crime status',[['ready','Ready'],['open','Open positions'],['blocked','Review']]],['Members and history',[['members','Members'],['history','History'],['roles','Role history']]]],go);
 const tiles=new Map();for(const [label,color,mode] of [['Recruiting','#38bdf8','active'],['Planning','#38bdf8','active'],['Ready to review','#4ade80','ready'],['Open slots','#fbbf24','open'],['Missing items','#fbbf24','blocked'],['Not in OC','#a78bfa','members']]){const t=operationMetric(grid,label,'--',color,()=>go(mode));tiles.set(label,{...t,mode});}
 const ocChart=make('section',null,overview,'fs-oc-charts');const chartBody=make('div',null,ocChart);
 const search=make('input',null,parent);search.type='search';search.placeholder='Crime, role or member';search.autocomplete='off';search.setAttribute('aria-label','Find OC crime, role or member');search.style.width='100%';
 // Keep the search above the results, not below a long list.
 parent.insertBefore(search,body);
 const memberFilter=caseSelect(parent,'Participation',[['all','Everyone'],['in','In OC'],['out','Not in OC'],['unknown','Unknown']],'all');parent.insertBefore(memberFilter.parentElement,body);
 const count=make('p','',parent,'sx-caption');count.setAttribute('role','status');parent.insertBefore(count,body);
 const filters=make('div',null,parent,'fs-oc-filter-bar');filters.setAttribute('role','group');filters.setAttribute('aria-label','Organised crime filters');parent.insertBefore(filters,body);filters.append(search,memberFilter.parentElement,count);
 search.value=prefs.query;fsRestoreSelect(memberFilter,prefs.participation);
 let {historySort,roleSort,historyReverse,roleReverse}=prefs;const openCrimes=new Set();
 const name=id=>people.get(id)?.name||'#'+id;
 function draw(){
  if(!fresh())return;
  Object.assign(prefs,{query:search.value,participation:memberFilter.value,historySort,roleSort,historyReverse,roleReverse});
  for(const card of body.querySelectorAll('details[data-crime-id]')){if(card.open)openCrimes.add(card.dataset.crimeId);else openCrimes.delete(card.dataset.crimeId);}body.replaceChildren();syncPicker(ocView);
  const at=Date.now()/1000,liveSnapshot=ocSnapshotFresh(data,at),models=new Map(data.crimes.map(c=>[c,ocReadiness(c,data,at)]));
  snapshot.textContent=data.activeAt?'OC snapshot '+when(data.activeAt)+(liveSnapshot?'':' / stale'):'Awaiting first OC scan';snapshot.className='fs-operation-status fs-oc-snapshot '+(liveSnapshot?'sx-caption':'sx-warn');snapshot.dataset.state=liveSnapshot?'fresh':'unknown';
  const valid=data.crimes.filter(c=>models.get(c).state!=='expired');const values={'Recruiting':summary.recruiting,'Planning':summary.planning,'Ready to review':valid.filter(c=>models.get(c).ready).length,'Open slots':valid.reduce((n,c)=>n+models.get(c).open,0),'Missing items':valid.reduce((n,c)=>n+models.get(c).missing,0),'Not in OC':summary.unassigned};
  overviewSummary.textContent=liveSnapshot?'OC summary / '+fmt(values['Ready to review'])+' ready / '+fmt(values['Open slots'])+' open slots':'OC summary / Current scan unavailable';
  for(const [label,t] of tiles){const value=liveSnapshot||label==='Not in OC'?values[label]:null;t.value.textContent=fmt(value);t.card.dataset.unknown=String(!Number.isFinite(value));t.card.setAttribute('aria-pressed',String(t.mode===ocView));}
  chartBody.replaceChildren();
  const chart=make('section',null,chartBody,'fs-visual-board fs-oc-distribution');make('h3','OC participation & readiness',chart);const pair=make('div',null,chart,'fs-responsive-chart-pair');
  const peopleRows=Array.isArray(data.members)?data.members:null;
  if(peopleRows){const inOC=peopleRows.filter(m=>m.oc===true).length,outOC=peopleRows.filter(m=>m.oc===false).length,unknown=peopleRows.length-inOC-outOC;
   fsOCDistribution(pair,'Recorded member participation',[['In OC',inOC,'#4ade80'],['Not in OC',outOC,'#fbbf24'],['Unknown',unknown,'#94a3b8']],peopleRows.length);
  }else make('p','Member participation unavailable',pair,'sx-caption');
  const slots=valid.reduce((n,c)=>n+models.get(c).slots,0),filled=valid.reduce((n,c)=>n+models.get(c).occupied,0),open=values['Open slots'],unknownSlots=valid.reduce((n,c)=>n+models.get(c).unknown,0);
  if(liveSnapshot)fsOCDistribution(pair,'Captured crime positions',[['Filled',filled,'#38bdf8'],['Open',open,'#fbbf24'],['Unknown',unknownSlots,'#94a3b8']],slots);
  else make('p','Crime positions unavailable until a fresh scan. Recorded member participation may be stale.',pair,'sx-warn');
  make('small','Ready crimes may also be counted as planning. Participation does not establish eligibility or suitable CPR.',chart,'sx-caption');
  memberFilter.parentElement.hidden=ocView!=='members';count.textContent='';
  const q=search.value.trim().toLowerCase(),matches=(...v)=>v.some(x=>String(x??'').toLowerCase().includes(q));
  if(ocView==='readiness'){
   make('h3','OC next actions',body);
   const queue=data.planning?.opportunities?.queue;
   if(!liveSnapshot||!ocPlanFresh(data,at)||!Array.isArray(queue)||queue.some(c=>!Array.isArray(c.actions))){
    make('p','Refresh for the latest readiness plan. A server update is required.',body,'sx-warn');
    link('Open Torn organised crimes','/factions.php?step=your#/tab=crimes',body);return;
   }
   const crimeById=new Map(data.crimes.map(c=>[c.id,c])),priority={'ready-review':0,fillable:1,blocked:2,waiting:3};
   const active=queue.filter(c=>!c.expires||c.expires>at).map(c=>{
    if(c.state!=='waiting'||!Number.isFinite(c.ready)||c.ready>at)return c;
    const status=String(crimeById.get(c.crime)?.status||'').toLowerCase();
    return ['planning','ready'].includes(status)?{...c,state:'ready-review'}:{...c,state:'blocked',actions:[...c.actions,{reason:'status-review'}]};
   }).sort((a,b)=>(priority[a.state]??9)-(priority[b.state]??9)||(a.expires??Infinity)-(b.expires??Infinity)||(a.ready??Infinity)-(b.ready??Infinity)||a.crime-b.crime);
   const labels={'ready-review':'Ready to review',fillable:'Fill the team',blocked:'Needs attention',waiting:'Waiting for timer'};
   const colors={'ready-review':'#4ade80',fillable:'#38bdf8',blocked:'#fbbf24',waiting:'#94a3b8'};
   const grid=make('div',null,body,'fs-member-grid fs-oc-action-summary');grid.setAttribute('role','group');grid.setAttribute('aria-label','Current crime priorities');
   for(const k of Object.keys(labels))memberTile(grid,labels[k],fmt(active.filter(c=>c.state===k).length),colors[k]);
   const reasons={'invite-member':'Invite / ask member to join','item-verification':'Verify required item and CPR in Torn','no-eligible-cpr':'Find a free member with verified CPR at least 60%','member-allocated-elsewhere':'Suitable members allocated elsewhere','member-unavailable':'Check when member is available','member-unknown':'Verify member status','cpr-low':'Review role CPR below 60% with leadership','cpr-unknown':'Verify current role CPR','item-missing':'Source required item','item-unknown':'Verify item availability','occupancy-unknown':'Verify role occupancy','duplicate-member':'Verify duplicate assignment','timer-unknown':'Check scheduled ready time','timing-conflict':'Ready time is at or after expiry; review urgently','status-review':'Verify crime status in Torn'};
   const shown=active.filter(c=>matches(c.name,c.level,c.crime,labels[c.state],...c.actions.flatMap(x=>[x.role,x.player?name(x.player):'',reasons[x.reason]])));
   count.textContent=shown.length+' / '+active.length+' active crimes';
   for(const c of shown){
    const card=make('section',null,body,'sx-card fs-oc-action-card');card.dataset.priority=c.state;const head=make('div',null,card,'sx-row'),left=make('div',null,head);
    make('strong',c.name+' / Level '+c.level,left);make('p','Crime #'+c.crime+' / '+c.proposed+' of '+c.remaining+' vacancies matched',left,'sx-caption');
    make('strong',labels[c.state]||'Review',head,c.state==='ready-review'?'sx-good':c.state==='blocked'?'sx-warn':'sx-caption');
    make('p','Ready: '+when(c.ready)+' / Expires: '+when(c.expires),card,'sx-caption');
    if(Number.isFinite(c.expires)&&c.expires-at<=86400)make('p','Expires within 24 hours',card,'sx-warn');
    if(c.state==='ready-review')make('p','Verify all conditions in Torn before execution.',card,'sx-good');
    if(c.state==='waiting')make('p','No recorded blockers. Wait for the planning timer.',card,'sx-caption');
    for(const x of c.actions){
     const row=make('div',null,card,'sx-row fs-scan-flat'),info=make('div',null,row);
     make('strong',reasons[x.reason]||'Review in Torn',info);
     if(x.role)make('p',x.role,info,'sx-caption');
     if(Number.isSafeInteger(x.player)&&x.player>0)link(name(x.player),'/profiles.php?XID='+x.player,info);
     if(Number.isSafeInteger(x.item)&&x.item>0)make('p','Item #'+x.item,info,'sx-caption');
     if(Number.isFinite(x.cpr))make('span',x.cpr+'% CPR',row,x.cpr>=60?'sx-good':'sx-warn');
    }
   }
   if(!shown.length)fsUiStatus(body,'empty','No matching current crimes','Try changing the search or selected crime view.');
   make('p','Faction allocation first. All actions are advisory; verify availability, items and CPR in Torn. No automatic joining, leaving or execution.',body,'sx-caption');
   link('Open Torn organised crimes','/factions.php?step=your#/tab=crimes',body);
   return;
  }
  if(ocView==='bottlenecks'){
   make('h3','OC bottlenecks',body);
   const intel=data.planning?.opportunities?.bottlenecks;
   if(!liveSnapshot||!ocPlanFresh(data,at)||!intel||!Array.isArray(intel.roles)||!Array.isArray(intel.types)||!Array.isArray(intel.risks)){
    make('p','Refresh to check current bottlenecks. A server update is required.',body,'sx-warn');return;
   }
   const duration=n=>Number.isFinite(n)&&n>=0?(n>=86400?(n/86400).toFixed(1)+'d':(n/3600).toFixed(1)+'h'):'Not enough data';
   const risks=intel.risks.filter(c=>c.expires>at),roles=intel.roles;
   const grid=make('div',null,body,'fs-member-grid');
   memberTile(grid,'Expiry warnings',fmt(risks.length),'#fbbf24');
   memberTile(grid,'Vacancies without eligible CPR',fmt(roles.reduce((n,r)=>n+r.noEligible,0)),'#fbbf24');
   memberTile(grid,'Allocation competition',fmt(roles.reduce((n,r)=>n+r.allocatedElsewhere,0)),'#38bdf8');
   memberTile(grid,'Item checks',fmt(roles.reduce((n,r)=>n+r.itemChecks,0)),'#a78bfa');
   make('p',intel.days+'-day captured history. '+(intel.historyPartial?'History may be incomplete. ':'')+'At least '+intel.minimumSamples+' valid completed-crime samples are needed for historical timing estimates.',body,'sx-caption');
   const riskLabels={'timer-conflict':'Scheduled ready time conflicts with expiry','blocked-within-24h':'Unresolved blockers and expiry within 24 hours','shorter-than-typical-assembly':'Remaining time shorter than historical full assembly median'};
   make('h4','Expiry warnings',body);
   const shown=risks.filter(c=>matches(c.name,c.level,c.crime,...c.reasons.map(r=>riskLabels[r])));
   for(const c of shown){
    const card=make('section',null,body,'sx-card');
    make('strong',c.name+' / Level '+c.level,card);
    make('p','Crime #'+c.crime+' / Expires '+when(c.expires),card,'sx-caption');
    for(const r of c.reasons)make('p',riskLabels[r]||'Review in Torn',card,'sx-warn');
    if(Number.isFinite(c.typicalAssembly))make('p','Historical full assembly median: '+duration(c.typicalAssembly)+' ('+c.samples+' records)',card,'sx-caption');
   }
   if(!shown.length)make('p','No matching expiry warnings in the current snapshot.',body,'sx-caption');
   make('p','Warnings are comparisons, not predicted failure probabilities or estimated remaining recruitment time.',body,'sx-caption');
   make('h4','Role development priorities',body);
   const roleRows=roles.filter(r=>matches(r.name,r.level,r.role));
   for(const r of roleRows){
    const card=make('section',null,body,'sx-card');
    make('strong',r.name+' / Level '+r.level+' / '+r.role,card);
    if(r.open)make('p',r.open+' open / '+r.noEligible+' without eligible CPR / '+r.allocatedElsewhere+' allocated elsewhere / '+r.itemChecks+' item checks',card,r.noEligible?'sx-warn':'sx-caption');
    if(r.noEligible)make('p','Prioritise developing or collecting current CPR for this role. Do not join below 60%.',card,'sx-warn');
    make('p','Historical median joining delay: '+duration(r.medianJoinDelay)+' / '+r.samples+' valid records',card,'sx-caption');
    if(Number.isInteger(r.lastJoins))make('p','Last joining role in '+r.lastJoins+' of '+r.samples+' observed crimes (ties included)',card,'sx-caption');
   }
   if(!roleRows.length)make('p','No matching role evidence.',body,'sx-caption');
   make('h4','Crime assembly times',body);
   for(const t of intel.types.filter(t=>matches(t.name,t.level))){
    const row=make('div',null,body,'sx-row fs-scan-flat'),left=make('div',null,row);
    make('strong',t.name+' / Level '+t.level,left);make('p',t.samples+' / '+t.observed+' captured records with valid joining times',left,'sx-caption');
    make('strong',duration(t.medianAssembly),row);
   }
   make('p','Assembly uses creation to last recorded join. Replacements and missing records may affect timing; this is not a vacancy history. Faction allocation remains first.',body,'sx-caption');
   link('Open Torn organised crimes','/factions.php?step=your#/tab=crimes',body);return;
  }
  if(ocView==='planning'){
   make('h3','OC income & progression planning',body);
   const p=data.planning;
   if(!p||!Array.isArray(p.types)){make('p','Planning requires a server update.',body,'sx-warn');return;}
   const cash=n=>Number.isFinite(n)?'$'+fmt(Math.round(n)):'--';
   const g=make('div',null,body,'fs-member-grid');
   memberTile(g,'Captured daily gross',cash(p.dailyGross),'#4ade80');memberTile(g,'7-day pace scenario',cash(p.sevenDayScenario),'#38bdf8');
   memberTile(g,'Captured gross rewards',cash(p.observedGross),'#a78bfa');memberTile(g,'Recorded attempts',fmt(p.attempts),'#38bdf8');
   make('p',p.windowDays+' completed calendar days, excluding today. Captured records only; missing history is not confirmed zero. Gross before payouts and item costs. Seven-day scenario assumes the same recorded pace, not guaranteed earnings.',body,'sx-caption');
   if(p.historyPartial)make('p','Completed-crime history may be incomplete.',body,'sx-warn');
   if(p.dailyGross===null)make('p','Income estimates require at least '+p.minimumSamples+' attempts with known rewards for every captured attempt.',body,'sx-caption');
   make('h4','Crime type comparison',body);
   const types=p.types.filter(t=>matches(t.name,t.level));
   const wrap=mobileTableWrap(body,'OC planning crime comparison'),table=make('table',null,wrap,'fs-roster-table fs-wide-table fs-roster-compare'),head=make('tr',null,make('thead',null,table));
   for(const label of ['Crime / level','Attempts','Success','Avg gross / attempt','Gross / slot-day','Avg respect'])make('th',label,head);
   const tbody=make('tbody',null,table);
   for(const t of types){const row=make('tr',null,tbody);for(const v of [t.name+' / '+t.level,fmt(t.attempts),Number.isFinite(t.successRate)?Math.round(t.successRate*100)+'%':'--',cash(t.averageGross),cash(t.grossPerSlotDay),Number.isFinite(t.averageRespect)?fmt(Math.round(t.averageRespect)):'--'])make('td',v,row);}
   if(!types.length)make('p','No matching captured crime outcomes.',body,'sx-caption');
   fsUiExplain(body,'How OC profitability is calculated','Ranked by recorded gross rewards per slot-day when enough data exists.',['Slot-days = time from crime creation to execution multiplied by filled positions.','This estimates capacity, not actual member time.','Past success rates are not current CPR.']);
   const o=p.opportunities;
   if(!ocPlanFresh(data,at)||!o){make('p','Refresh for current crime priorities and member progression recommendations.',body,'sx-warn');return;}
   make('h4','Next 24 hours \u2014 conditional gross',body);
   const forecast=make('div',null,body,'fs-member-grid');
   memberTile(forecast,'Currently filled & due',fmt(o.next24h.due),'#38bdf8');memberTile(forecast,'Historical gross scenario',cash(o.next24h.gross),'#4ade80');
   make('p',fmt(o.next24h.valued)+' / '+fmt(o.next24h.due)+' due crimes have sufficient historical reward evidence. Assumes execution within 24 hours; verify conditions in Torn.',body,'sx-caption');
   make('h4','Current crime priorities',body);
   for(const c of o.queue.filter(c=>(!c.expires||c.expires>at)&&matches(c.name,c.level,c.crime))){
    const row=make('div',null,body,'sx-row fs-scan-flat'),left=make('div',null,row);
    make('strong',c.name+' / Level '+c.level,left);make('p','Crime #'+c.crime+' / '+c.proposed+' of '+c.remaining+' vacancies matched / '+c.review+' checks required',left,'sx-caption');
    make('p','Gross per slot-day: '+cash(c.grossPerSlotDay)+' / '+c.attempts+' captured attempts',left,'sx-caption');
    make('strong',c.canFill?'Fillable plan':'Needs review',row,c.canFill?'sx-good':'sx-warn');
   }
   make('p','Fillable plan means current recommended placements and recorded checks cover the crime; it is not an instruction to initiate.',body,'sx-caption');
   make('h4','Higher-level development opportunities',body);
   const progression=o.progression.filter(a=>(!a.expires||a.expires>at)&&matches(a.name,a.role,name(a.player),a.player));
   for(const a of progression){const row=make('div',null,body,'sx-row fs-scan-flat'),left=make('div',null,row);link(name(a.player),'/profiles.php?XID='+a.player,left);make('strong','Level '+a.previousLevel+' \u2192 '+a.level+' / '+a.name+' / '+a.role,left);make('span',a.cpr+'%',row,'sx-good');}
   if(!progression.length)make('p','No current higher-level placements with a captured successful lower-level baseline and suitable shared CPR.',body,'sx-caption');
   make('p','Development suggestions use the selected report period and the shared placement plan. They are not a complete record of member experience.',body,'sx-caption');
   return;
  }
  if(ocView==='optimise'){
   make('h3','Faction-wide OC placement plan',body);
   const plan=data.optimisation;
   if(!ocPlanFresh(data,at)){
    make('p',!plan?'Optimisation requires the updated Worker.':plan.status==='capacity'?'Allocation exceeds the current safe processing limit.':plan.status==='unavailable'?'CPR data unavailable.': 'Refresh the OC report for a current complete allocation.',body,'sx-warn');return;
   }
   const g=make('div',null,body,'fs-member-grid');
   memberTile(g,'Recommended placements',fmt(plan.covered),'#4ade80');memberTile(g,'Free members',fmt(plan.free),'#38bdf8');memberTile(g,'Open positions',fmt(plan.open),'#fbbf24');memberTile(g,'CPR coverage',fmt(plan.reported)+' / '+fmt(plan.free),'#a78bfa');
   make('p','One role per member. Maximise positions filled first, then safe final vacancies, then combined role CPR. Minimum 60%. Member-reported rates; verify in Torn before joining.',body,'sx-caption');
   make('h4','Recommended placements',body);
   const assignments=(plan.assignments||[]).filter(a=>(!a.expires||a.expires>at)&&matches(a.name,a.role,name(a.player),a.player,a.crime));
   count.textContent=assignments.length+' recommended placement(s)';
   for(const a of assignments){
    const row=make('div',null,body,'sx-row fs-scan-flat');row.style.setProperty('--fs-scan-colour','#4ade80');
    const left=make('div',null,row);link(name(a.player),'/profiles.php?XID='+a.player,left);
    make('strong',a.name+' / '+a.role,left);make('p','Level '+a.level+' / Crime #'+a.crime+' / Slot '+(a.slot+1),left,'sx-caption');
    make('strong',a.cpr+'%',row,'sx-good');
   }
   if(!assignments.length)make('p','No matching recommended placements. Unreported CPR is not evidence of eligibility.',body,'sx-caption');
   const reasons={'item-verification':'Verify required item in Torn','no-eligible-cpr':'No free member with known suitable CPR','member-allocated-elsewhere':'Suitable members allocated to other roles'};
   const gaps=(plan.unmatched||[]).filter(a=>(!a.expires||a.expires>at)&&matches(a.name,a.role,a.crime));
   make('h4','Unfilled positions to review',body);
   for(const a of gaps){const row=make('div',null,body,'sx-row fs-scan-flat'),left=make('div',null,row);make('strong',a.name+' / '+a.role,left);make('p','Level '+a.level+' / Crime #'+a.crime+' / Slot '+(a.slot+1),left,'sx-caption');make('span',reasons[a.reason]||'Review',row,'sx-warn');}
   if(!gaps.length)make('p','No matching unresolved positions.',body,'sx-caption');
   link('Open Torn organised crimes','/factions.php?step=your#/tab=crimes',body);
   return;
  }
  if(ocView==='members'){
   make('h3','Member OC status',body);
   const shown=(data.members||[]).filter(m=>matches(m.name,m.id)&&(memberFilter.value==='all'||(memberFilter.value==='in'?m.oc===true:memberFilter.value==='out'?m.oc===false:m.oc!==true&&m.oc!==false))).sort((a,b)=>Number(b.oc===false)-Number(a.oc===false)||a.name.localeCompare(b.name));
   count.textContent=shown.length+' / '+(data.members||[]).length+' members';if(!shown.length)make('p','No matching members.',body,'sx-caption');
   for(const m of shown){
    const row=make('div',null,body,'sx-row fs-oc-member fs-scan-flat');row.style.setProperty('--fs-scan-colour',m.oc===true?'#4ade80':m.oc===false?'#fbbf24':'#94a3b8');const left=make('div',null,row);link(m.name,'/profiles.php?XID='+m.id,left);circleMemberButton(left,m.id,'circle_oc',fresh,'Intel');
    make('p',[m.status,m.actionStatus].filter(Boolean).join(' / '),left,'sx-caption');
    const status=make('strong',m.oc===true?'In OC':m.oc===false?'Not in OC':'Unknown',row,'fs-oc-participation');status.dataset.tone=m.oc===true?'good':m.oc===false?'warn':'unknown';
   }
   make('p','Not in OC does not guarantee eligibility, availability or suitable CPR.',body,'sx-caption');return;
  }
  if(ocView==='history'||ocView==='roles'){
   make('p','Historical outcomes / '+data.days+' days / '+(data.historyAt?'last scan '+when(data.historyAt):'not collected'),body,'sx-caption');
   make('p','Captured records only; latest completed-crime page is bounded and earlier history may be incomplete.',body,'sx-caption');
   if(ocView==='history'){
    const g=make('div',null,body,'fs-member-grid');memberTile(g,'Completed',data.historyAt?fmt(summary.completed):'--','#38bdf8');memberTile(g,'Successful',data.historyAt?fmt(summary.success):'--','#4ade80');memberTile(g,'Gross rewards',Number.isFinite(summary.money)?'$'+fmt(summary.money):'--','#a78bfa','Before payouts');memberTile(g,'Respect',fmt(summary.respect),'#38bdf8');
    const rows=(data.history||[]).filter(c=>matches(c.name,c.level)).sort((a,b)=>ocHistoryCompare(a,b,historySort,historyReverse));count.textContent=rows.length+' crime types';
    if(data.historyAt){const outcome=make('div',null,body,'fs-visual-ring-grid');const known=Number.isFinite(summary.completed)&&Number.isFinite(summary.success)&&summary.completed>0&&summary.success>=0&&summary.success<=summary.completed;warVisualMeasure(outcome,'Captured success rate',known?summary.success:null,known?summary.completed:null,known?Math.round(100*summary.success/summary.completed)+'%':'Unknown','#4ade80');const top=rows.filter(c=>Number.isFinite(c.money)&&c.money>=0).sort((a,b)=>b.money-a.money).slice(0,5);if(top.length)fsVisualBars(body,'Top gross rewards by crime type',top.map(c=>[c.name,c.money,'#38bdf8']),v=>String.fromCharCode(36)+fmt(v));}
    const wrap=mobileTableWrap(body,'Organised crime historical outcomes'),table=make('table',null,wrap,'fs-roster-table fs-wide-table fs-roster-compare'),head=make('tr',null,make('thead',null,table));
    for(const [key,label] of [['name','Crime'],['level','Level'],['completed','Completed'],['success','Successes'],['rate','Success rate'],['money','Gross reward']]){const th=make('th',null,head);if(key==='name'){th.textContent=label;continue}button(label+(historySort===key?' *':''),th,()=>{if(fresh()){historyReverse=historySort===key?!historyReverse:false;historySort=key;draw()}});}
    const tbody=make('tbody',null,table);for(const c of rows){const row=make('tr',null,tbody),rate=ocSuccessRate(c);for(const value of [c.name,fmt(c.level),fmt(c.completed),fmt(c.success),rate===null?'--':(rate*100).toFixed(1)+'%',Number.isFinite(c.money)?'$'+fmt(c.money):'--'])make('td',value,row);}
    if(!rows.length)fsUiStatus(body,'empty','No matching historical crimes','Only captured crime evidence is included.');
   }else{
    const rows=(data.memberHistory||[]).filter(r=>matches(name(r.player),r.player,r.name,r.role)).sort((a,b)=>ocHistoryCompare(a,b,roleSort,roleReverse));count.textContent=rows.length+' member-role records';
    const wrap=mobileTableWrap(body,'Historical member role outcomes'),table=make('table',null,wrap,'fs-roster-table fs-wide-table fs-roster-compare'),head=make('tr',null,make('thead',null,table));
    for(const [key,label] of [['player','Member'],['role','Crime / role'],['completed','Completed'],['rate','Success rate'],['lastCPR','Past CPR'],['lastAt','Observed']]){const th=make('th',null,head);if(key==='player'||key==='role'){th.textContent=label;continue}button(label+(roleSort===key?' *':''),th,()=>{if(fresh()){roleReverse=roleSort===key?!roleReverse:false;roleSort=key;draw()}});}
    const tbody=make('tbody',null,table);for(const r of rows){const row=make('tr',null,tbody),member=make('td',null,row),rate=ocSuccessRate(r);link(name(r.player),'/profiles.php?XID='+r.player,member);if(people.has(r.player))circleMemberButton(member,r.player,'circle_oc',fresh,'Intel');for(const value of [r.name+' / '+r.role,fmt(r.completed),rate===null?'--':(rate*100).toFixed(1)+'%',Number.isFinite(r.lastCPR)?r.lastCPR+'%':'--',when(r.lastAt)])make('td',value,row);}
    if(!rows.length)fsUiStatus(body,'empty','No matching role records','Only captured role evidence is included.');
    make('p','Past role CPR is evidence of a previous assignment, not a current success probability or recommendation for an empty slot.',body,'sx-caption');
   }return;
  }
  const crimes=data.crimes.filter(c=>{const v=models.get(c);return matches(c.name,c.id,...c.slots.map(s=>s.role),...c.slots.filter(s=>s.player).map(s=>name(s.player)))&&(ocView==='ready'?v.ready:ocView==='open'?liveSnapshot&&v.state!=='expired'&&v.open>0:ocView==='blocked'?v.blocked:true)}).sort((a,b)=>Number(models.get(b).ready)-Number(models.get(a).ready)||(a.ready??Infinity)-(b.ready??Infinity)||b.level-a.level);
  count.textContent=crimes.length+' / '+data.crimes.length+' captured crimes';if(!liveSnapshot&&ocView!=='active')make('p','Refresh for a current readiness or open-slot assessment.',body,'sx-warn');
  const states={ready:'Ready to review',open:'Open positions',missing:'Missing items',unknown:'Evidence incomplete',waiting:'Planning timer',review:'Review status',expired:'Expired',stale:'Stale snapshot'};
  for(const c of crimes){
   const card=make('details',null,body,'sx-card fs-member-detail fs-oc-card'),h=make('summary',null,card),line=make('div',null,h,'fs-oc-title');make('strong',c.name,line);const v=models.get(c);card.dataset.state=v.state;make('span',states[v.state],line,'fs-oc-state '+(v.ready?'sx-good':['open','missing','unknown','expired','stale'].includes(v.state)?'sx-warn':'sx-caption'));
   card.dataset.crimeId=String(c.id);card.open=openCrimes.has(card.dataset.crimeId);const overview=make('div',null,h,'fs-oc-card-metrics');for(const [label,value,tone] of [['Level',fmt(c.level),'normal'],['Filled',v.occupied+' / '+v.slots,'normal'],['Open',fmt(v.open),v.open?'warn':'normal'],['Missing items',fmt(v.missing),v.missing?'warn':'normal']]){const cell=make('div',null,overview);make('span',label,cell,'sx-caption');const number=make('strong',value,cell);number.dataset.tone=tone;}if(v.unknown+v.unknownItems)make('p',fmt(v.unknown+v.unknownItems)+' unknown checks',h,'sx-warn');
   if(v.slots>0){const bar=make('div',null,h,'fs-oc-slotbar');bar.setAttribute('aria-label',v.occupied+' filled, '+v.open+' open, '+v.unknown+' unknown');bar.setAttribute('role','img');for(const [n,color] of [[v.occupied,'#38bdf8'],[v.open,'#fbbf24'],[v.unknown,'#526176']]){const seg=make('span',null,bar);seg.style.width=(100*n/v.slots)+'%';seg.style.background=color;}}
   const timing=make('div',null,h,'fs-oc-timing');make('span','Scheduled ready',timing,'sx-caption');make('strong',when(c.ready),timing);
   card.ontoggle=()=>{if(!card.open||!fresh()||card.childElementCount>1)return;const content=make('div',null,card);
    for(const s of c.slots){const row=make('div',null,content,'sx-row fs-oc-role'),left=make('div',null,row);row.dataset.occupancy=s.player?'filled':s.occupied===false?'open':'unknown';make('strong',s.role,left);if(s.player){link(name(s.player),'/profiles.php?XID='+s.player,left);if(people.has(s.player))circleMemberButton(left,s.player,'circle_oc',fresh,'Intel');}else make('p',s.occupied===false?'Open slot':'Occupancy unknown',left,'sx-caption');if(s.item){const item=make('div',null,left,'fs-oc-item-check');make('small','Item #'+s.item,item,'sx-caption');make('strong',s.available===true?'Available':s.available===false?'Missing':'Unknown',item,s.available===true?'sx-good':s.available===false?'sx-warn':'sx-caption');}const cpr=make('div',null,row,'fs-oc-cpr');const number=make('strong',Number.isFinite(s.cpr)?s.cpr+'%':'--',cpr);number.dataset.tone=Number.isFinite(s.cpr)?'normal':'unknown';make('span','Recorded CPR',cpr,'sx-caption')}
    make('p','Expiry: '+when(c.expires),content,'sx-caption');
   };if(card.open)card.ontoggle();
  }
  if(!crimes.length)emptyState(body,'No matching captured crimes','Try a different view or search. Missing records are not confirmed zero.');
  fsReadableNotes(body,'Ready to review',['Planning timer has passed.','All slots are filled.','Required items are reported available.','Torn remains authoritative; no automatic join or execution.']);
 }
 search.oninput=draw;memberFilter.onchange=draw;draw();
 let lastSignature=ocReadinessSignature(data);
 ocReadinessView={tick:()=>{if(!fresh()||!parent.isConnected)return false;const next=ocReadinessSignature(data);if(next!==lastSignature){lastSignature=next;draw()}return true}};
}
