function renderPreparationDashboard(parent,navigate){
 const box=make('section',null,parent,'fs-prep-dashboard');
 const {refresh}=fsToolbar(box,'Preparation dashboard',()=>void load());
 const headline=make('section',null,box,'sx-card fs-prep-dash-hero');
 make('small','WAR START',headline,'sx-caption');const countdown=make('strong','--',headline,'sx-number');make('span','vs '+(verified.war.opponentName||'Ranked war #'+verified.war.warId),headline,'sx-caption');
 const metrics=make('div',null,box,'fs-prep-dash-metrics');
 const alerts=make('section',null,box,'sx-card fs-prep-dash-alerts');make('h3','Needs attention',alerts);const alertBody=make('div',null,alerts);loadingState(alertBody,'Checking preparation',true);
 const assignment=make('section',null,box,'sx-card fs-prep-dash-assign');make('h3','Quick target assignment',assignment);button('Assign any faction member',assignment,()=>{if(live())navigate('skulls','factionTargets')},'sx-primary');make('small','Specialist Black Skull assignments',assignment,'sx-caption');const assignmentBody=make('div',null,assignment);loadingState(assignmentBody,'Checking shared assignments',true);
 const notice=make('p','',assignment,'sx-caption');notice.setAttribute('role','status');
 const detail=make('section',null,box,'fs-prep-dash-links');make('h3','Detailed intelligence',detail);
 const shortcuts=make('div',null,detail,'fs-prep-dash-shortcuts');
 for(const [label,section,view] of [['Stacking roster','command','stacking'],['Attendance','command','attendance'],['Opening strategy','command','opening'],['Matchups','enemy','matchups'],['Enemy roster','enemy','enemies'],['Opponent scouting','enemy','scouting'],['Full target planning','skulls','skulls'],['Activity','enemy','activity'],['Tactical windows','command','tactical']])button(label,shortcuts,()=>{if(live())navigate(section,view)});
 const meta=make('small','',box,'sx-caption');
 const auth=session.token,id=verified.id,warId=verified.war.warId,epoch=featureEpoch;
 let busy=false,mutating=false,dirty=false,last=0,plan=null,canManage=false;
 const live=()=>box.isConnected&&!panel.hidden&&!document.hidden&&!usualWarView&&session?.token===auth&&session.expires>Date.now()&&verified?.id===id&&verified?.war?.warId===warId&&featureEpoch===epoch&&canViewWarReadiness(verified)&&['preparing','stacking'].includes(warMode(verified.war));
 const ratio=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&b>0?a+' / '+b:'Unknown';
 const current=r=>r?.phase?.warId===warId?r:null;
 const editable=()=>live()&&canManage&&plan?.rosterComplete&&plan?.enemyFresh&&!busy&&!mutating;
 function metric(label,value,tone,section,view){const tile=button(null,metrics,()=>{if(live())navigate(section,view)},'fs-prep-dash-tile');make('span',label,tile,'sx-caption');const v=make('strong',value,tile);v.dataset.tone=tone;make('small','View >',tile,'sx-caption');}
 function alert(label,value,section,view,tone='warn'){const b=button(null,alertBody,()=>{if(live())navigate(section,view)},'fs-prep-dash-alert');b.dataset.tone=tone;make('span',label,b);make('strong',String(value),b);make('span','>',b,'sx-caption');}
 function draw(stacking,opening,skulls){
  metrics.replaceChildren();alertBody.replaceChildren();
  const t=stacking?.summary,d=opening?.strategy,c=d?.coverage,roll=d?.roll;
  const p=skulls?.planning;const validPlan=p?.enemyFresh&&p?.rosterComplete;
  metric('Ready for war',ratio(t?.ready,t?.members),Number.isFinite(t?.ready)&&t.members>0&&t.ready===t.members?'good':'neutral','command','stacking');
  metric('At war start',ratio(roll?.confirmed,c?.friendly),'neutral','command','attendance');
  metric('Assigned specialist targets',validPlan?ratio(p.summary?.assigned,p.summary?.targets):'Unknown','neutral','skulls','skulls');
  if(Number.isFinite(t?.atRisk)&&t.atRisk>0)alert('Stacking / cooldown at risk',t.atRisk,'command','stacking');
  if(Number.isFinite(t?.unknown)&&t.unknown>0)alert('Missing readiness data',t.unknown,'command','stacking');
  if(Number.isFinite(roll?.unknown)&&roll.unknown>0)alert('Attendance not reported',roll.unknown,'command','attendance');
  if(validPlan&&p.summary?.unassigned>0)alert('Unassigned specialist targets',p.summary.unassigned,'skulls','skulls');
  if(validPlan&&p.summary?.withoutViable>0)alert('No favourable Skull',p.summary.withoutViable,'skulls','skulls','danger');
  if(Number.isFinite(c?.limited)&&c.limited>0)alert('Limited target opportunities',c.limited,'enemy','matchups');
  if(!t)alert('Stacking data unavailable','Review','command','stacking','unknown');
  if(!d)alert('Opening assessment unavailable','Review','command','opening','unknown');
  if(!validPlan)alert('Assignment coverage unavailable / stale','Review','skulls','skulls','unknown');
  if(canViewWarMedical(verified)){alert('War supplies readiness','Checking','command','medical','neutral');const tile=alertBody.lastElementChild;void v3('medical-readiness','GET',auth).then(r=>{if(!live()||!tile?.isConnected)return;const m=r.summary;tile.querySelector('strong').textContent=!m?'Stock unknown':m.missing.length?m.missing.length+' shortages':m.incomplete?m.incomplete+' profiles missing':'Targets met';tile.dataset.tone=!m?'unknown':m.missing.length||m.incomplete?'warn':'good';}).catch(()=>{if(live()&&tile?.isConnected){tile.querySelector('strong').textContent='Unavailable';tile.dataset.tone='unknown';}});}
 if(!alertBody.childElementCount)make('p','No quick alerts from current evidence. Review detailed intel before war.',alertBody,'sx-good');
  if(d?.label){const b=button(null,alertBody,()=>{if(live())navigate('command','opening')},'fs-prep-dash-posture');make('small','Opening posture',b,'sx-caption');make('strong',d.label,b);make('small','Confidence: '+(d.confidence||'Unknown'),b,'sx-caption');}
 }
 function drawAssignment(){
  assignmentBody.replaceChildren();dirty=false;
  if(!plan){make('p','Shared target plan unavailable.',assignmentBody,'sx-caption');return;}
  if(!canManage){make('p','Read-only: assignment publishing requires verified leadership or delegated Skull permissions.',assignmentBody,'sx-caption');button('View target planning',assignmentBody,()=>navigate('skulls','skulls'));return;}
  if(!plan.rosterComplete||!plan.enemyFresh){make('p','Editing paused until the enemy roster is complete and fresh.',assignmentBody,'sx-warn');button('Review target planning',assignmentBody,()=>navigate('skulls','skulls'));return;}
  const rows=plan.rows.filter(p=>!p.assignment?.lock&&!p.claim);
  if(!rows.length||!plan.hitters.length){make('p','No editable targets or eligible Black Skulls in the current plan.',assignmentBody,'sx-caption');return;}
  const search=make('input',null,assignmentBody);search.type='search';search.placeholder='Find enemy by name or ID';search.setAttribute('aria-label','Find enemy to assign');
  const fields=make('div',null,assignmentBody,'fs-prep-dash-fields');
  const label1=make('label','Enemy target',fields),target=make('select',null,label1);target.setAttribute('aria-label','Enemy target');
  const label2=make('label','Assign Black Skull',fields),primary=make('select',null,label2);primary.setAttribute('aria-label','Assign Black Skull');
  const info=make('div',null,assignmentBody,'fs-prep-dash-assignment-info');
  const publish=button('Publish assignment',assignmentBody,()=>void save(),'sx-primary');
  function option(sel,value,label){const o=make('option',label,sel);o.value=String(value);}
  function selected(){return rows.find(p=>String(p.id)===target.value);}
  function hitter(id){return plan.hitters.find(h=>h.id===id)?.name||'#'+id;}
  const fitLabel=c=>({proven:'Proven favourable',possible:'Possible favourable',estimated:'Estimated favourable',close:'Close matchup',unknown:'Insufficient evidence',avoid:'Avoid / reassess'})[c?.classification]||'Evidence unavailable';
  function populateTargets(){
   const previous=target.value,q=search.value.trim().toLowerCase();target.replaceChildren();option(target,'','Choose enemy');
   const candidates=rows.filter(p=>!q||String(p.name).toLowerCase().includes(q)||String(p.id).includes(q)).sort((a,b)=>Number(!!a.assignment)-Number(!!b.assignment)||Number(!!b.candidate)-Number(!!a.candidate)||((b.value??-1)-(a.value??-1)));
   for(const p of candidates)option(target,p.id,p.name+(p.assignment?' - assigned':p.candidate?' - unassigned':''));
   target.value=candidates.some(p=>String(p.id)===previous)?previous:'';populateHitters();
  }
  function populateHitters(){
   const p=selected(),previous=primary.value;primary.replaceChildren();option(primary,'','Choose member');primary.disabled=!p;
   if(p){const fav=new Set((p.candidates||[]).filter(c=>['proven','possible','estimated'].includes(c.classification)).map(c=>c.id));const proposed=p.proposal?.primary;const ordered=plan.hitters.slice().sort((a,b)=>Number(b.id===proposed)-Number(a.id===proposed)||Number(fav.has(b.id))-Number(fav.has(a.id))||String(a.name).localeCompare(String(b.name)));
    for(const h of ordered){const candidate=(p.candidates||[]).find(c=>c.id===h.id);option(primary,h.id,h.name+(h.id===proposed?' - suggested':candidate?' - '+fitLabel(candidate):''));}
    primary.value=ordered.some(h=>String(h.id)===previous)?previous:String(p.assignment?.primary??p.proposal?.primary??'');
   }updateInfo();
  }
  function draft(){const p=selected(),chosen=Number(primary.value);if(!p||!plan.hitters.some(h=>h.id===chosen))return null;const backups=(p.assignment?.backups??(p.proposal?.primary===chosen?p.proposal.backups:[])??[]).filter(x=>x!==chosen);return {p,chosen,backups,priority:p.priority};}
  function updateInfo(){info.replaceChildren();const p=selected(),d=draft();publish.disabled=!d||!editable()||p.assignment?.primary===d.chosen;
   if(!p){make('small','Choose a target to see the current and suggested assignments.',info,'sx-caption');return;}
   fsReadableMetrics(info,[['Current primary',p.assignment?hitter(p.assignment.primary):'Unassigned'],['Suggested primary',p.proposal?hitter(p.proposal.primary):'No favourable suggestion'],['Backups after save',d?String(d.backups.length):'--']]);
   if(d){const candidate=(p.candidates||[]).find(c=>c.id===d.chosen);make('small','Selected matchup: '+fitLabel(candidate)+' / Est. FF '+(Number.isFinite(candidate?.estimatedFF)?candidate.estimatedFF.toFixed(2):'Unknown'),info,'sx-caption');}
   button('Full assignment controls',info,()=>{if(live())navigate('skulls','skulls')});
  }
  search.oninput=()=>{dirty=true;populateTargets()};target.onchange=()=>{dirty=true;primary.value='';populateHitters()};primary.onchange=()=>{dirty=true;updateInfo()};populateTargets();
  async function save(){const d=draft();if(!editable()||!d||d.p.assignment?.lock||d.p.claim||d.p.assignment?.primary===d.chosen)return;
   if(Date.now()-last>120000){notice.textContent='Plan snapshot is older than two minutes. Refresh before publishing.';return;}
   if(!Number.isInteger(d.priority)||d.priority<0||d.priority>100||d.backups.length>20||new Set(d.backups).size!==d.backups.length||d.backups.some(x=>!plan.hitters.some(h=>h.id===x))){notice.textContent='Review priority or backups in full target planning.';return;}
   if(!window.confirm('Assign '+hitter(d.chosen)+' to '+d.p.name+'? '+fitLabel((d.p.candidates||[]).find(c=>c.id===d.chosen))+'. '+d.backups.length+' ordered backups in the published plan. Continue?'))return;
   mutating=true;publish.disabled=true;refresh.disabled=true;notice.textContent='Publishing shared assignment...';
   try{await v3('war-skulls','PUT',auth,{warId,revision:plan.revision,command:{type:'assign',target:d.p.id,primary:d.chosen,backups:d.backups,priority:d.priority}});if(live())notice.textContent='Shared assignment saved: '+hitter(d.chosen)+' -> '+d.p.name;}
   catch(e){if(live())notice.textContent=e.status===409?'Plan changed. Reloaded; review before retrying.':e.message||'Assignment not saved.';}
   finally{mutating=false;refresh.disabled=false;if(live()){dirty=false;void load();}}
  }
 }
 async function load(){if(!live()||busy||mutating)return;busy=true;refresh.disabled=true;last=Date.now();
  try{const [a,b,c]=await Promise.allSettled([v3('war-stacking','GET',auth),v3('war-opening','GET',auth),v3('war-skulls','GET',auth)]);if(!live())return;
   const get=x=>x.status==='fulfilled'?current(x.value):null;const stacking=get(a),opening=get(b),skulls=get(c);
   plan=skulls?.planning&&Array.isArray(skulls.planning.rows)&&Array.isArray(skulls.planning.hitters)?skulls.planning:null;canManage=skulls?.canManage===true;
   busy=false;draw(stacking,opening,skulls);drawAssignment();meta.textContent='Checked '+stamp(Date.now())+' / source freshness varies';
  }catch(e){if(live()){plan=null;canManage=false;busy=false;draw(null,null,null);drawAssignment();meta.textContent='Preparation data unavailable. Refresh to retry.';}}
  finally{busy=false;refresh.disabled=false;}
 }
 countdown.textContent=warTime(verified.war.startAt);void load();
 return {tick:()=>{if(!live())return;countdown.textContent=warTime(verified.war.startAt);if(!dirty&&!mutating&&Date.now()-last>=120000)void load();}};
}
function renderWarCompetitionWorkspace(parent){
 const shell=make('section',null,parent,'fs-war-competition-workspace');
 const bar=make('div',null,shell,'sx-row');
 make('h3','War competitions',bar);
 const status=make('p','Loading ranked-war competitions...',shell,'sx-caption');status.setAttribute('role','status');
 const host=make('div',null,shell);
 const auth=session?.token,player=verified?.id,warId=verified?.war?.warId,epoch=featureEpoch;
 let loading=false;
 const fresh=()=>shell.isConnected&&!panel.hidden&&!document.hidden&&!usualWarView&&featureEpoch===epoch&&session?.token===auth&&session.expires>Date.now()&&verified?.id===player&&verified?.war?.warId===warId&&warMode(verified.war)==='war'&&warWorkspaceActive()&&allowedFeature('competitions')&&verified.groups?.some(g=>g==='leadership'||g==='inner_circle');
 const refresh=button('Refresh',bar,()=>void load());
 async function load(){
  if(!fresh()||loading)return;
  loading=true;refresh.disabled=true;status.hidden=false;status.textContent='Loading verified war competitions...';status.className='sx-caption';
  try{
   const {data,me}=await loadFeatureRead('competitions',auth);
   if(!fresh())return;
   if(me?.id!==player||accessSignature(me)!==accessSignature(verified))throw Error('Faction access changed. Reopen war mode to refresh permissions.');
   host.replaceChildren();renderCompetitions(host,data,me,auth,fresh,{warOnly:true,onSaved:()=>void load(),onReload:()=>void load()});status.hidden=true;
  }catch(e){if(fresh()){status.hidden=false;status.textContent=e.message||'Unable to load war competitions';status.className='sx-warn';}}
  finally{loading=false;if(refresh.isConnected)refresh.disabled=false;}
 }
 void load();
 return {refresh:load};
}
