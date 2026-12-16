function fsSkullWorkload(rows,hitters){
 const byId=new Map(hitters.map(h=>[h.id,{id:h.id,name:h.name,primary:0,backup:0,proposed:0,review:0}]));
 for(const p of rows){if(p.assignment){const x=byId.get(p.assignment.primary);if(x)x.primary++;for(const id of new Set(p.assignment.backups||[])){if(id===p.assignment.primary)continue;const b=byId.get(id);if(b)b.backup++;}}else if(p.candidate){const x=byId.get(p.proposal?.primary);if(x)x.proposed++;const y=byId.get(p.reviewProposal?.primary);if(y)y.review++;}}
 return [...byId.values()].sort((a,b)=>b.primary-a.primary||b.proposed-a.proposed||a.name.localeCompare(b.name));
}
function renderSkullPlanning(parent,targetId=null){
 const box=make('section',null,parent,'sx-card fs-skull-planning');
 const {bar:head,refresh}=fsToolbar(box,'Black Skull planning',()=>void load(true));
 const meta=make('p','Loading shared assignments...',box,'sx-caption');
 const summary=make('div',null,box,'sx-grid'),workload=make('div',null,box,'fs-skull-workload'),policy=make('div',null,box);
 const search=make('input',null,box);search.type='search';search.placeholder='Find enemy target';search.style.width='100%';search.setAttribute('aria-label','Search Black Skull targets');
 const filter=make('select',null,box);filter.setAttribute('aria-label','Black Skull coverage filter');filter.style.width='100%';
 for(const [v,t] of [['targets','Specialist targets'],['unassigned','Unassigned targets'],['gap','No favourable Skull'],['review','Close matchup review'],['assigned','Assigned'],['locked','Locked'],['all','All enemies / manual additions']]){const o=make('option',t,filter);o.value=v;}
 const status=make('small','',box,'sx-caption'),list=make('div',null,box,'fs-scan-list'),audit=make('details',null,box,'sx-card'),sources=make('details',null,box,'sx-card');make('summary','Data sources & limitations',sources);const note=make('p','',sources,'sx-caption');
 make('summary','Assignment audit history',audit);const events=make('div',null,audit);
 const auth=session.token,id=verified.id,warId=verified.war.warId,epoch=featureEpoch;
 const prefs=fsViewState('war-skulls',()=>({query:'',filter:'targets',limit:15,expanded:new Set()}));let data=null,canManage=false,busy=false,mutating=false,serial=0,last=0,limit=prefs.limit,expanded=prefs.expanded;
 search.value=prefs.query;fsBindSelects(prefs,{filter});if(Number.isSafeInteger(targetId)&&targetId>0){search.value=String(targetId);filter.value='all';limit=15;}fsSearchControl(search);const quickHost=make('div',null,box);box.insertBefore(quickHost,status);const updateQuick=fsWarQuickFilters(quickHost,filter,[['targets','Targets'],['unassigned','Unassigned'],['gap','Coverage gap'],['review','Review'],['assigned','Assigned'],['locked','Locked'],['all','All']],()=>changeFilters());const resultCount=make('small','',box,'sx-caption fs-war-result-count');box.insertBefore(resultCount,list);loadingState(list,'Reading shared assignments',true);
 const live=()=>box.isConnected&&!panel.hidden&&!document.hidden&&!usualWarView&&session?.token===auth&&session.expires>Date.now()&&verified?.id===id&&verified?.war?.warId===warId&&featureEpoch===epoch&&canViewWarReadiness(verified)&&['preparing','stacking','war'].includes(warMode(verified.war));
 const num=n=>Number.isFinite(n)?new Intl.NumberFormat('en-GB',{notation:'compact',maximumFractionDigits:2}).format(n):'Unknown';
 const time=n=>Number.isFinite(n)?stamp(n):'Unknown';
 const hitter=id=>data?.hitters.find(p=>p.id===id)?.name||'#'+id;
 const editable=()=>canManage&&data?.rosterComplete&&!busy&&!mutating;
 const input=(host,label,type,value)=>{const l=make('label',label,host,'sx-caption');const e=make('input',null,l);e.type=type;e.value=value??'';e.style.width='100%';return e;};
 function confirmed(host,label,action){
  const l=make('label',null,host,'sx-caption');const c=make('input',null,l);c.type='checkbox';make('span',' Confirm shared plan change',l);
  const b=button(label,host,()=>{if(!c.checked){status.textContent='Confirm before publishing.';return;}if(editable())void action();});b.disabled=!editable();return b;
 }
 function matchesSkull(p,f){return f==='all'||f==='targets'&&p.candidate||f==='unassigned'&&p.candidate&&!p.assignment||f==='gap'&&p.candidate&&!p.viable||f==='review'&&p.candidate&&!!p.reviewProposal||f==='assigned'&&p.assignment||f==='locked'&&p.assignment?.lock;}
 function draw(){
  if(!live())return;fsCaptureRows(list,expanded);summary.replaceChildren();workload.replaceChildren();policy.replaceChildren();list.replaceChildren();updateQuick(data?.rows||null,!!data?.enemyFresh,matchesSkull);resultCount.textContent='';if(!data)return;
  for(const [label,n,color] of [['Specialist targets',data.summary.targets,null],['Assigned',data.summary.assigned,'#38bdf8'],['Unassigned',data.summary.unassigned,'#fbbf24'],['No favourable Skull',data.summary.withoutViable,'#f87171']])fsMetricCard(summary,label,data.enemyFresh?num(n):'Unknown',{color,labelTag:'small'});
  const meter=make('div',null,summary,'sx-card');meter.style.gridColumn='1/-1';make('small','Assignment coverage',meter,'sx-caption');fsVisualTrack(meter,data.enemyFresh?data.summary.assigned:null,data.summary.targets,'#38bdf8');make('small',data.summary.locked+' locked | '+data.hitters.length+' eligible Skulls',meter,'sx-caption');const chart=fsVisualBars(summary,'Specialist target coverage',[['Assigned',data.enemyFresh?data.summary.assigned:null,'#38bdf8'],['Unassigned',data.enemyFresh?data.summary.unassigned:null,'#fbbf24'],['No favourable Skull',data.enemyFresh?data.summary.withoutViable:null,'#f87171']],num,data.enemyFresh?data.summary.targets:null);chart.style.gridColumn='1/-1';make('small','Coverage indicators can overlap.',chart,'sx-caption');
  const loads=fsSkullWorkload(data.rows,data.hitters);
  const board=make('section',null,workload,'fs-visual-board fs-skull-load-board');make('h3','Black Skull workload',board);make('small',data.rosterComplete?'Shared assignments vs unpublished suggestions':'Incomplete roster - counts reflect captured targets only',board,'sx-caption');
  const peak=Math.max(1,...loads.map(h=>h.primary+h.proposed+h.review));
  for(const h of loads){const line=make('div',null,board,'fs-skull-load-row');make('strong',h.name,line);make('small',h.primary+' primary / '+h.backup+' backup',line,'sx-caption');const bar=make('div',null,line,'fs-skull-load-track');bar.setAttribute('aria-hidden','true');for(const [n,col] of [[h.primary,'#38bdf8'],[h.proposed,'#4ade80'],[h.review,'#fbbf24']]){if(n){const seg=make('span',null,bar);seg.style.width=(100*n/peak)+'%';seg.style.background=col;}}make('small',h.proposed+' suggested / '+h.review+' review',line,'sx-caption');}
  if(!loads.length)make('small','No eligible Black Skulls reported.',board,'sx-caption');
  else chartKey(board,[['Assigned primary','#38bdf8'],['Suggested','#4ade80'],['Close review','#fbbf24']]);
  make('small',canManage?(data.rosterComplete?'Shared editing enabled':'Editing paused - incomplete roster'):'Read-only planning',policy,'sx-caption');
  if(data.orphanAssignments.length)make('small',data.orphanAssignments.length+' retained assignments outside roster',policy,'sx-caption');
  const policyBox=make('details',null,policy,'sx-card fs-skull-editor');make('summary','Shared policy and manual targets',policyBox);
  make('small','Revision '+data.revision+' | '+(data.metric==='legacy'?'Relative BSS':'Relative BSE'),policyBox,'sx-caption');make('small',data.strongest?'Strongest known regular: '+data.strongest.name+' ('+num(data.strongest.value)+')':'Strongest regular unknown',policyBox,'sx-caption');make('small',data.missingRegular+' regulars missing strength',policyBox,'sx-caption');
  make('p','Return hold: '+data.holdMinutes+' minutes | Manual targets: '+(data.manual.join(', ')||'None'),policyBox,'sx-caption');
  if(canManage){
   const metric=make('select',null,policyBox);for(const [v,t] of [['bse','Relative BSE'],['legacy','Relative BSS']]){const o=make('option',t,metric);o.value=v;}metric.value=data.metric;
   const hold=input(policyBox,'Return hold (5-120 minutes)','number',data.holdMinutes);hold.min=5;hold.max=120;
   const manual=input(policyBox,'Manual enemy IDs, comma-separated','text',data.manual.join(', '));
   confirmed(policyBox,'Save shared policy',()=>{const ids=manual.value.trim()?manual.value.split(',').map(x=>Number(x.trim())):[];if(ids.some(n=>!validId(n))){status.textContent='Invalid manual IDs.';return;}return mutate({type:'policy',metric:metric.value,holdMinutes:Number(hold.value),manual:ids});});
  }
  const q=search.value.trim().toLowerCase(),f=filter.value;
  const rows=data.rows.filter(p=>(!q||p.name.toLowerCase().includes(q)||String(p.id).includes(q))&&matchesSkull(p,f));prefs.query=search.value;prefs.filter=filter.value;prefs.limit=limit;resultCount.textContent='Showing '+Math.min(limit,rows.length)+' of '+rows.length+' matching targets';
  for(const p of rows.slice(0,limit)){
   const item=make('details',null,list,'sx-card fs-player-card fs-scan-player');item.style.setProperty('--fs-scan-colour',p.claim||p.assignment?.lock?'#c084fc':p.assignment?'#4ade80':p.candidate&&!p.viable?'#f87171':p.candidate?'#fbbf24':'#94a3b8');fsRememberRow(item,p.id,expanded);
   const title=fsPlayerSummary(item,p.name,p.assignment?(p.assignment.lock?'Locked':'Assigned'):p.reviewProposal?'Needs matchup review':p.candidate?'Unassigned':'Not classified',num(p.value)+(data.metric==='legacy'?' BSS':' BSE'),!data.enemyFresh?'Stale intel':p.viable+' favourable',p.assignment?'good':p.candidate?'warn':'unknown');
   const who=title.querySelector('.fs-war-roster-identity');if(p.assignment)make('small','Primary: '+hitter(p.assignment.primary),who,'sx-caption');else if(p.proposal)make('small','Suggested: '+hitter(p.proposal.primary),who,'sx-caption');if(p.reviewProposal)make('small','Close priority review: '+hitter(p.reviewProposal.primary),who,'sx-warn');
   if(p.assignment)make('small',p.assignment.backups.length+' backups | '+String(p.state||'UNKNOWN_STATUS').replaceAll('_',' ').toLowerCase(),who,'sx-caption');
   if(p.claim)make('small','Claimed: '+hitter(p.claim.hitter)+' until '+time(p.claim.expires),who,'sx-caption');
   fsLazyDetails(item,live,()=>{
   link('Torn profile ['+p.id+']','profiles.php?XID='+p.id,item);
   make('small','Priority '+p.priority+' | '+(p.enemyState||'Unknown')+' | '+(p.country||'Unknown'),item,'sx-caption');
   const why=make('details',null,item,'fs-visual-section');make('summary','Target classification',why);for(const reason of p.reasons)make('small',reason,why,'sx-caption');if(!p.reasons.length)make('small','No specialist classification established',why,'sx-caption');
   if(p.assignment){
    const x=p.assignment;
    const assign=make('div',null,item,'sx-grid');fsMetricCard(assign,'Primary',hitter(x.primary),{labelTag:'small',valueClass:''});fsMetricCard(assign,'Backups',String(x.backups.length),{labelTag:'small'});
    const details=make('details',null,item,'fs-visual-section');make('summary','Backups & assignment state',details);for(const [i,backup] of x.backups.entries())make('small',(i+1)+'. '+hitter(backup),details,'sx-caption');make('small','State '+(p.state||'UNKNOWN_STATUS')+(p.stateReason?' | '+p.stateReason:'')+' | Verified '+time(p.verifiedAt),details,'sx-caption');
    if(x.lock)make('p','Locked: '+(x.lock.reason||'Manual lock'),item,'sx-caption');
   }
   if(p.claim)make('p','Active claim: '+hitter(p.claim.hitter)+' until '+time(p.claim.expires),item,'sx-caption');
   const choices=make('details',null,item);make('summary','Candidate Black Skulls ('+p.viable+' favourable)',choices);
   for(const c of p.candidates){
    const line=make('div',null,choices,'fs-skull-candidate');const main=make('div',null,line,'fs-skull-candidate-main');make('strong',c.name,main);make('small',c.classification+' | '+c.availability,main,'sx-caption');if(c.priority){const fit=make('small',c.priority.tier==='priority'?'Priority strength band':c.priority.tier==='backup'?'Lower-strength backup':c.priority.tier==='above'?'Above strength band':'Band unknown',main,'fs-target-fit');fit.dataset.tier=c.priority.tier==='priority'?'P':c.priority.tier==='backup'?'B':'U';}
    const metrics=make('div',null,line,'fs-skull-candidate-metrics');make('strong','Est. FF '+(Number.isFinite(c.estimatedFF)?c.estimatedFF.toFixed(2):'?'),metrics);make('small',c.wins+'W / '+c.losses+'L',metrics,'sx-caption');make('small',c.country||'Location unknown',metrics,'sx-caption');
   }
   if(p.proposal){const proposal=make('details',null,item,'fs-visual-section');make('summary','Suggested assignment',proposal);make('strong',hitter(p.proposal.primary),proposal);for(const [i,backup] of p.proposal.backups.entries())make('small',(i+1)+'. '+hitter(backup),proposal,'sx-caption');}
   else make('small','No known favourable Skull',item,'sx-caption');
   if(p.reviewProposal){make('p','Review '+hitter(p.reviewProposal.primary)+': '+p.reviewProposal.reason,item,'sx-warn');if(p.reviewProposal.backups?.length)make('small','Favourable backup options: '+p.reviewProposal.backups.map(hitter).join(', '),item,'sx-caption');}
   if(canManage){
    if(!p.manual)button('Add to manual targets',item,()=>{if(editable()&&window.confirm('Add '+p.name+' to shared manual targets?'))void mutate({type:'policy',metric:data.metric,holdMinutes:data.holdMinutes,manual:[...new Set([...data.manual,p.id])]});}).disabled=!editable();
    else button('Remove manual designation',item,()=>{if(editable()&&window.confirm('Remove manual designation for '+p.name+'? Existing assignment is retained.'))void mutate({type:'policy',metric:data.metric,holdMinutes:data.holdMinutes,manual:data.manual.filter(x=>x!==p.id)});}).disabled=!editable();
    if(!p.assignment?.lock&&!p.claim){
     const editor=make('details',null,item,'fs-skull-editor');make('summary','Edit / publish assignment',editor);
     const primary=make('select',null,editor);primary.setAttribute('aria-label','Primary Skull');
     for(const [v,t] of [['','Select primary'],...data.hitters.map(h=>[String(h.id),h.name])]){const o=make('option',t,primary);o.value=v;}
     primary.value=String(p.assignment?.primary??p.proposal?.primary??'');
     const backups=input(editor,'Ordered backup IDs (comma-separated)','text',(p.assignment?.backups??p.proposal?.backups??[]).join(', '));
     const names=make('div',null,editor,'fs-skull-backup-names');make('small','Tap a name to add or remove a backup. Order is preserved.',names,'sx-caption');const picks=make('div',null,names,'fs-skull-backup-picks');const pickButtons=new Map();const readBackups=()=>backups.value.trim()?backups.value.split(',').map(x=>Number(x.trim())):[];
     function syncPicks(){const selected=readBackups();for(const [id,b] of pickButtons){const i=selected.indexOf(id);b.textContent=(i>=0?(i+1)+'. ':'')+hitter(id);b.setAttribute('aria-pressed',String(i>=0));b.disabled=!editable()||String(id)===primary.value;}}
     for(const h of data.hitters){const b=button(h.name,picks,()=>{if(!editable()||String(h.id)===primary.value)return;const current=readBackups();if(current.some(id=>!validId(id))){status.textContent='Correct invalid backup IDs first.';return;}backups.value=(current.includes(h.id)?current.filter(id=>id!==h.id):[...current,h.id]).join(', ');syncPicks();});pickButtons.set(h.id,b);}
     backups.addEventListener('input',syncPicks);primary.addEventListener('change',()=>{const current=readBackups();if(current.every(validId))backups.value=current.filter(id=>String(id)!==primary.value).join(', ');syncPicks();});syncPicks();
     if(p.reviewProposal&&!p.assignment)button('Load close-match review draft',editor,()=>{if(!editable())return;primary.value=String(p.reviewProposal.primary);backups.value=(p.reviewProposal.backups||[]).filter(id=>id!==p.reviewProposal.primary).join(', ');syncPicks();status.textContent='Review draft loaded; confirm only after checking combat evidence.';}).disabled=!editable();
     const priority=input(editor,'Priority 0-100','number',p.priority);priority.min=0;priority.max=100;
     const ids=make('details',null,editor,'fs-visual-section');make('summary','Candidate IDs',ids);for(const h of data.hitters){const line=make('div',null,ids,'sx-row');make('span',h.name,line);make('small',String(h.id),line,'sx-caption');}
     confirmed(editor,'Publish shared assignment',()=>{const b=readBackups(),chosen=Number(primary.value),eligible=new Set(data.hitters.map(h=>h.id));if(!eligible.has(chosen)||b.length>20||b.some(id=>!eligible.has(id)||id===chosen)||new Set(b).size!==b.length){status.textContent='Select an eligible primary and distinct eligible backups (maximum 20).';return;}return mutate({type:'assign',target:p.id,primary:chosen,backups:b,priority:Number(priority.value)});});
    }
    if(p.assignment){
     const lock=make('details',null,item,'fs-skull-editor');make('summary',p.assignment.lock?'Unlock assignment':'Lock assignment',lock);const reason=input(lock,'Reason','text','');reason.maxLength=120;
     confirmed(lock,p.assignment.lock?'Unlock assignment':'Lock assignment',()=>mutate({type:p.assignment.lock?'unlock':'lock',target:p.id,reason:reason.value.trim()}));
    }
   }
   });
  }
  if(!rows.length)make('p','No matching targets. Review roster and intelligence coverage.',list,'sx-caption');
  if(rows.length>limit)button('Show more ('+(rows.length-limit)+')',list,()=>{limit+=15;draw();});
  note.textContent=data.method+(!data.historyAvailable?' Combat archive unavailable.':data.historyTruncated?' Combat archive capped.':'');
 }
 async function load(force=false){
  if(!live()||!parent.open||mutating||busy&&!force)return;const token=++serial;busy=true;last=Date.now();refresh.disabled=true;
  try{
   const r=await v3('war-skulls','GET',auth);if(!live()||!parent.open||token!==serial)return;
   if(r?.phase?.warId!==warId||!r.planning||!Array.isArray(r.planning.rows))throw Error('Planning unavailable');
   data=r.planning;canManage=r.canManage===true;busy=false;draw();events.replaceChildren();
   for(const e of r.events||[]){const x=e.event||{};make('p','Rev '+e.revision+' | '+time(e.at)+' | '+String(x.type||'Unknown')+' | Actor '+String(x.actor??'Unknown')+(x.target?' | Target '+x.target:'')+(x.primary?' | Primary '+hitter(x.primary):'')+(x.changes?.length?' | '+x.changes.length+' state change(s)':''),events,'sx-caption');}
   meta.textContent='Shared plan updated '+time(data.planUpdated)+' | Intel refreshed '+time(r.asOf);
  }catch(e){if(live()&&token===serial){data=null;canManage=false;draw();events.replaceChildren();emptyState(list,'Shared assignments unavailable','Refresh to retry.');meta.textContent=warLoadError(e);}}
  finally{if(token===serial){busy=false;refresh.disabled=false;}}
 }
 async function mutate(command){
  if(!live()||!editable())return;mutating=true;status.textContent='Publishing shared revision '+data.revision+'...';
  try{await v3('war-skulls','PUT',auth,{warId,revision:data.revision,command});if(live())status.textContent='Shared plan saved.';}
  catch(e){if(live())status.textContent=e.status===409?'Plan changed or unavailable. Refresh before editing.':e.message||'Plan not saved.';}
  finally{mutating=false;if(live()&&parent.open)void load(true);}
 }
 function changeFilters(){if(!live())return;limit=15;prefs.query=search.value;prefs.filter=filter.value;prefs.limit=limit;draw();}
 fsDebouncedSearch(search,changeFilters,live);filter.onchange=changeFilters;
 parent.ontoggle=()=>{if(parent.open)void load(true);else{serial++;busy=false;data=null;canManage=false;expanded.clear();summary.replaceChildren();workload.replaceChildren();policy.replaceChildren();list.replaceChildren();updateQuick(null,false,matchesSkull);resultCount.textContent='';events.replaceChildren();note.textContent='';status.textContent='';}};
 return {tick:()=>{if(live()&&parent.open&&Date.now()-last>=60000&&!mutating&&!box.querySelector('.fs-skull-editor[open],details[open] input:focus,details[open] select:focus'))void load();}};
}
// Visual readiness measure. Unknown is not a measured zero.
function warVisualMeasure(parent,label,value,total,display,colour,action){
 const tile=make(action?'button':'div',null,parent,'fs-war-measure');
 if(action){tile.type='button';tile.onclick=action;tile.setAttribute('aria-label',label+': '+display+'; open details');}
 const known=Number.isFinite(value)&&Number.isFinite(total)&&total>0;
 const ring=make('span',null,tile,'fs-war-ring');ring.style.setProperty('--ring-colour',colour);ring.style.setProperty('--ring-fill',(known?Math.max(0,Math.min(100,value/total*100)):0)+'%');ring.dataset.known=String(known);
 make('strong',display,ring);make('span',label,tile,'fs-war-measure-label');
 if(action)make('span','View details >',tile,'sx-caption');
 return tile;
}
