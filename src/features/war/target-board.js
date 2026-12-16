function fsSuggestedTargetPlan(data,readiness=[],attendance=[]){
 const people=new Map(data.people.map(p=>[p.id,p])),energy=new Map(readiness.map(p=>[p.id,p])),roll=new Map(attendance.map(p=>[p.id,p]));
 const load=new Map(data.people.map(p=>[p.id,{primary:0,backup:0}]));
 for(const p of data.targets){const a=p.assignment;if(!a||a.blocked||p.blocked)continue;if(load.has(a.primary))load.get(a.primary).primary++;for(const id of a.backups||[])if(load.has(id))load.get(id).backup++;}
 const attendanceRank=id=>{const r=roll.get(id);return r?.choice==='unavailable'||r?.expired?4:r?.atStart?0:r?.choice==='later'?3:1;};
 const readinessRank=id=>({ready:0,stacked:1,on_track:1,unknown:2,tight:3,at_risk:4})[energy.get(id)?.status]??2;
 const favourable=m=>people.has(m.id)&&['P','F','E'].includes(m.code)&&m.band!=='R'&&attendanceRank(m.id)<4;
 const quality=m=>({P:0,F:1,E:2})[m.code]??9;
 const rank=(a,b,backup=false)=>Number(a.band!=='P')-Number(b.band!=='P')||attendanceRank(a.id)-attendanceRank(b.id)||readinessRank(a.id)-readinessRank(b.id)||Number(people.get(a.id).skull)-Number(people.get(b.id).skull)||(backup?load.get(a.id).backup-load.get(b.id).backup:load.get(a.id).primary-load.get(b.id).primary)||quality(a)-quality(b)||a.id-b.id;
 const open=data.targets.filter(p=>!p.blocked&&!p.assignment);
 const options=p=>(p.matches||[]).filter(favourable);
 open.sort((a,b)=>options(a).length-options(b).length||(b.bse??-1)-(a.bse??-1)||a.id-b.id);
 const drafts=[],review=[];
 for(const p of open){
  const candidates=options(p).sort((a,b)=>rank(a,b));
  if(!candidates.length){review.push({target:p.id,reason:'No favourable available candidate from current evidence'});continue;}
  const best=candidates[0],closePriority=(p.matches||[]).some(m=>m.code==='C'&&m.band==='P'&&people.has(m.id)&&attendanceRank(m.id)<4);
  if(best.band!=='P'&&closePriority){review.push({target:p.id,reason:'Close priority-band matchup needs review before using a lower-band hitter'});continue;}
  const backups=candidates.filter(m=>m.id!==best.id).sort((a,b)=>rank(a,b,true)).slice(0,2).map(m=>m.id);
  load.get(best.id).primary++;for(const id of backups)load.get(id).backup++;
  drafts.push({target:p.id,revision:p.revision,primary:best.id,backups,selected:true,status:'draft'});
 }
 return {drafts,review,preserved:data.targets.filter(p=>p.assignment).length,reserved:data.targets.filter(p=>p.blocked).length};
}
// Compact enemy-first assignment index. Workload counts active advisory assignments only.
function fsTargetMatrix(data){
 const loads=new Map(data.people.map(p=>[p.id,{id:p.id,primary:0,backup:0}]));
 const rows=data.targets.map(p=>{
  const a=p.assignment,blocked=!!(p.blocked||a?.blocked),active=!!a&&!blocked;
  const favourable=(p.matches||[]).filter(m=>['P','F','E'].includes(m.code)&&m.band!=='R');
  const primaryMatch=a?(p.matches||[]).find(m=>m.id===a.primary):null;
  const backupReview=!!a&&(a.backups||[]).some(id=>!favourable.some(m=>m.id===id));
  const state=a?(blocked?'suspended':'assigned'):p.blocked?'reserved':'unassigned';
  const review=state==='suspended'||state==='unassigned'||active&&(!a.backups?.length||!favourable.some(m=>m.id===a.primary)||backupReview);
  if(active){if(loads.has(a.primary))loads.get(a.primary).primary++;for(const id of a.backups||[])if(loads.has(id))loads.get(id).backup++;}
  return {p,state,active,review,favourable:favourable.length,primaryMatch,backupReview};
 });
 return {rows,loads};
}
function fsTargetMatrixFilter(row,filter,member,loads,threshold){
 const {p,state,active,review,favourable}=row,a=p.assignment;
 if(member&&(!a||a.primary!==member&&!a.backups?.includes(member)))return false;
 return filter==='all'||filter==='attention'&&review||filter==='unassigned'&&state==='unassigned'||filter==='noMatch'&&state==='unassigned'&&!favourable||filter==='assigned'&&active||filter==='noBackup'&&active&&!a.backups?.length||filter==='suspended'&&state==='suspended'||filter==='reserved'&&state==='reserved'||filter==='highLoad'&&active&&(loads.get(a.primary)?.primary??0)>=threshold;
}
function renderFactionTargetBoard(parent,navigate){
 const box=make('section',null,parent,'fs-prep-dashboard fs-faction-target-board');const {refresh}=fsToolbar(box,'Faction target assignments',()=>void load());
 const summary=make('div',null,box,'fs-prep-dash-metrics'),list=make('section',null,box,'sx-card fs-target-matrix'),listBody=make('div',null,list);
 const workload=make('details',null,box,'sx-card fs-target-workload');make('summary','Member workload',workload);const workBody=make('div',null,workload);
 const generator=make('section',null,box,'sx-card fs-target-generator'),form=make('details',null,box,'sx-card fs-target-manual'),message=make('p','',box,'sx-caption');message.setAttribute('role','status');
 make('small','Advisory assignments only. Black Skull reservations take precedence. No attacks or claims are triggered.',box,'sx-caption');
 const auth=session.token,id=verified.id,warId=verified.war.warId,epoch=featureEpoch;
 let data=null,busy=false,saving=false,dirty=false,last=0,selectedId=null,planning=false,plan=null,planAt=0;
 const matrixPrefs=fsViewState('faction-target-matrix',()=>({filter:'all',member:0,query:'',sort:'attention',threshold:3,limit:25}));
 let manualDirty=false;
 const live=()=>box.isConnected&&!panel.hidden&&!document.hidden&&!usualWarView&&session?.token===auth&&session.expires>Date.now()&&verified?.id===id&&verified?.war?.warId===warId&&featureEpoch===epoch&&canViewWarReadiness(verified);
 const label=p=>({P:'Proven favourable',F:'Possible favourable',E:'Estimated favourable',C:'Close matchup',A:'Avoid / reassess',U:'Insufficient evidence',R:'Reserved'})[p?.code]||'Evidence unavailable';
 const band=p=>({P:'Priority strength band',B:'Lower-strength backup',A:'Above strength band',U:'Strength band unknown',R:'Reserved'})[p?.band]||'Strength band unknown';
 const name=id=>data?.people.find(p=>p.id===id)?.name||'#'+id;
 const editable=()=>live()&&data?.available&&data?.canManage&&!busy&&!saving&&!planning;
 const matches=p=>p.matches||[];
 function ordered(p){const score=m=>({P:0,F:1,E:2,C:3,U:4,A:5,R:6})[m.code]??7;return matches(p).slice().sort((a,b)=>Number(!['P','F','E'].includes(a.code))-Number(!['P','F','E'].includes(b.code))||Number(a.band!=='P')-Number(b.band!=='P')||score(a)-score(b)||String(name(a.id)).localeCompare(name(b.id)));}
 function drawGenerator(){
  generator.replaceChildren();make('h3','Suggested battle plan',generator);
  const status=make('p','',generator,'sx-caption');status.setAttribute('role','status');
  if(!data?.available||!data?.canManage){status.textContent='Available when the target plan is verified and editable.';return;}
  const generate=button(plan?'Regenerate draft':'Generate suggested assignments',generator,()=>void generatePlan(),'sx-primary');generate.disabled=!editable();
  make('small','Fills unassigned targets only. Uses favourable matchups, strength bands, attendance, readiness and workload. Existing assignments and specialist reservations remain unchanged.',generator,'sx-caption');
  if(!plan)return;
  const currentTargets=new Map(data.targets.map(p=>[p.id,p])),ready=new Map(plan.readiness.map(p=>[p.id,p])),attendance=new Map(plan.attendance.map(p=>[p.id,p]));
  const attendanceText=id=>{const a=attendance.get(id);return a?.choice==='unavailable'||a?.expired?'Unavailable':a?.atStart?'At war start':a?.choice==='later'?'Joining later':'Attendance unknown';};
  const readinessText=id=>({ready:'Ready',stacked:'Stacked / cooldown',on_track:'On track',tight:'Tight cooldown',at_risk:'At risk',unknown:'Unknown readiness'})[ready.get(id)?.status]||'Unknown readiness';
  const eligible=(p,m)=>['P','F','E'].includes(m.code)&&m.band!=='R'&&data.people.some(x=>x.id===m.id)&&attendance.get(m.id)?.choice!=='unavailable'&&!attendance.get(m.id)?.expired;
  const counts=fsReadableMetrics(generator,[['Suggested',String(plan.drafts.length)],['Needs manual review',String(plan.review.length)],['Existing retained',String(plan.preserved)],['Reserved / blocked',String(plan.reserved)]]);
  make('small',(plan.readinessKnown?'Readiness feed received':'Readiness unavailable')+' / '+(plan.attendanceKnown?'Attendance feed received':'Attendance unavailable'),generator,'sx-caption');
  const controls=make('div',null,generator,'fs-prep-dash-shortcuts'),selectAll=button('Select all drafts',controls,()=>{for(const d of plan.drafts)if(d.status==='draft')d.selected=true;drawGenerator()}),selectNone=button('Deselect all',controls,()=>{for(const d of plan.drafts)if(d.status==='draft')d.selected=false;drawGenerator()});
  const rows=make('div',null,generator,'fs-target-draft-list'),rowUpdates=[];
  const publish=button('Publish selected',generator,()=>void publishPlan(),'sx-primary');
  const discard=button('Discard draft',generator,()=>{if(!saving){plan=null;dirty=false;drawGenerator()}});
  const manual=make('details',null,generator,'sx-card');make('summary','Manual review ('+plan.review.length+')',manual);
  for(const x of plan.review){const p=currentTargets.get(x.target),r=make('div',null,manual,'fs-faction-target-row');make('strong',p?.name||'#'+x.target,r);make('small',x.reason,r,'sx-caption');}
  function sync(){const n=plan.drafts.filter(d=>d.selected&&d.status==='draft').length;publish.textContent='Publish selected ('+n+')';publish.disabled=!editable()||!n||Date.now()-planAt>300000;generate.disabled=!editable();selectAll.disabled=selectNone.disabled=discard.disabled=saving||planning;}
  function option(sel,id,t){const o=make('option',t,sel);o.value=String(id);}
  for(const d of plan.drafts){
   const p=currentTargets.get(d.target);if(!p)continue;
   const row=make('article',null,rows,'fs-faction-target-row fs-target-draft-row'),head=make('div',null,row,'sx-row'),checkLabel=make('label',null,head),check=make('input',null,checkLabel);check.type='checkbox';check.checked=d.selected;check.disabled=saving||planning||d.status!=='draft';make('strong',p.name,checkLabel);make('small',d.status==='saved'?'Published':d.status==='failed'?'Review / retry':'Draft',head,d.status==='saved'?'sx-good':d.status==='failed'?'sx-warn':'sx-caption');
   check.onchange=()=>{d.selected=check.checked;sync()};
   const select=make('select',null,row);select.setAttribute('aria-label','Primary for '+p.name);const candidates=ordered(p).filter(m=>eligible(p,m));for(const m of candidates)option(select,m.id,name(m.id)+' - '+label(m)+(m.band==='P'?' / priority':''));select.value=String(d.primary);select.disabled=saving||planning||d.status!=='draft';
   const fit=make('small','',row,'sx-caption');
   const backups=make('div',null,row,'fs-target-draft-backups');
   function drawBackups(){backups.replaceChildren();const chosen=p.matches.find(m=>m.id===d.primary);fit.textContent=band(chosen)+' / '+attendanceText(d.primary)+' / '+readinessText(d.primary);
    const picks=make('details',null,backups);make('summary','Backups ('+d.backups.length+')'+(d.backups.length?' - '+d.backups.map(name).join(', '):''),picks);
    for(let i=0;i<2;i++){const sel=make('select',null,picks);sel.setAttribute('aria-label','Backup '+(i+1)+' for '+p.name);option(sel,'','No backup');for(const m of candidates.filter(m=>m.id!==d.primary&&(d.backups[i]===m.id||!d.backups.includes(m.id))))option(sel,m.id,name(m.id)+' - '+label(m));sel.value=String(d.backups[i]??'');sel.disabled=saving||planning||d.status!=='draft';sel.onchange=()=>{const next=d.backups.slice();next[i]=Number(sel.value)||null;d.backups=next.filter(x=>x!==null);drawBackups();};}
   }
   select.onchange=()=>{d.primary=Number(select.value);d.backups=d.backups.filter(x=>x!==d.primary);drawBackups();};drawBackups();
  }
  if(!plan.drafts.length)make('p','No new favourable assignments available. Check manual review.',rows,'sx-caption');
  if(Date.now()-planAt>300000)status.textContent='Draft older than five minutes. Regenerate before publishing.';
  else status.textContent='Review and select the drafts you want to publish. Nothing is saved until confirmed.';
  sync();
  async function publishPlan(){
   if(!editable()||Date.now()-planAt>300000)return;
   const selected=plan.drafts.filter(d=>d.selected&&d.status==='draft');if(!selected.length)return;
   if(!window.confirm('Publish '+selected.length+' new advisory assignments? Existing assignments and specialist reservations will not be replaced. Publishing stops if any target fails.'))return;
   saving=true;refresh.disabled=true;let saved=0,failed=null;drawGenerator();
   for(const d of selected){
    if(!live()||Date.now()-planAt>300000){failed='Draft expired or view changed';break;}
    const p=currentTargets.get(d.target);if(!p||p.assignment||p.blocked||!eligible(p,p.matches.find(m=>m.id===d.primary)||{})||d.backups.some(id=>!eligible(p,p.matches.find(m=>m.id===id)||{}))){d.status='failed';failed='Draft no longer eligible';break;}
    message.textContent='Publishing '+(saved+1)+' / '+selected.length+' - '+p.name;
    try{await v3('war-targets','PUT',auth,{warId,target:d.target,revision:d.revision,type:'assign',primary:d.primary,backups:d.backups});d.status='saved';d.selected=false;saved++;}
    catch(e){d.status='failed';failed=e.status===409?'Target changed or reserved':e.message||'Assignment not saved';break;}
   }
   saving=false;refresh.disabled=false;if(!live())return;
   message.textContent=saved+' / '+selected.length+' published'+(failed?' / stopped: '+failed+'. Remaining drafts were not published.':' successfully.')+' Refreshing the shared board.';
   plan=null;dirty=false;void load();
  }
 }
 async function generatePlan(){
  if(!editable())return;if((plan||manualDirty)&&!window.confirm('Replace the current unpublished changes with a generated draft?'))return;
  planning=true;refresh.disabled=true;dirty=true;drawGenerator();message.textContent='Checking fresh matchups, readiness and attendance...';
  try{
   const [a,b,c]=await Promise.allSettled([v3('war-targets','GET',auth),v3('war-stacking','GET',auth),v3('war-roll-call?scope=all','GET',auth)]);
   if(!live())return;const current=x=>x.status==='fulfilled'&&x.value?.phase?.warId===warId?x.value:null;
   const fresh=current(a),stack=current(b),roll=current(c);
   if(!fresh?.available||!fresh.canManage||!Array.isArray(fresh.people)||!Array.isArray(fresh.targets))throw Error('Fresh editable target plan required');
   data=fresh;last=Date.now();const readiness=Array.isArray(stack?.members)?stack.members:[],attendance=Array.isArray(roll?.report?.rows)?roll.report.rows:[];
   plan={...fsSuggestedTargetPlan(data,readiness,attendance),readiness,attendance,readinessKnown:Array.isArray(stack?.members),attendanceKnown:Array.isArray(roll?.report?.rows)};planAt=Date.now();
   message.textContent='Draft generated. Review before publishing.';
  }catch(e){if(live()){plan=null;message.textContent=e.message||'Draft unavailable';}}
  finally{planning=false;refresh.disabled=false;if(live()){dirty=!!plan;draw();}}
 }
 function draw(){
  summary.replaceChildren();form.replaceChildren();workBody.replaceChildren();listBody.replaceChildren();dirty=!!plan;manualDirty=false;
  make('summary','Manual assignment editor',form);
  drawGenerator();
  if(!data){make('h3','Battle assignment matrix',listBody);make('p','Target board unavailable. The shared Worker may need updating.',listBody,'sx-warn');return;}
  const targets=data.targets,assigned=targets.filter(p=>p.assignment),open=targets.filter(p=>!p.blocked&&!p.assignment);
  for(const [label,value] of [['Assigned',assigned.filter(p=>!p.assignment.blocked).length],['Unassigned',open.length],['Reserved / blocked',targets.filter(p=>p.blocked||p.assignment?.blocked).length]]){const c=make('div',null,summary,'fs-prep-dash-tile');make('span',label,c,'sx-caption');make('strong',data.available?String(value):'Unknown',c);}
  if(!data.available)make('p','Editing paused: fresh complete roster and command room required.',form,'sx-warn');
  else if(!data.canManage)make('p','Read-only: leadership target and order permissions required.',form,'sx-caption');
  const targetTitle=make('h3','Assign or reassign a target',form);
  const query=make('input',null,form);query.type='search';query.placeholder='Find enemy by name or ID';query.setAttribute('aria-label','Find enemy');
  const fields=make('div',null,form,'fs-prep-dash-fields'),targetWrap=make('label','Enemy target',fields),target=make('select',null,targetWrap),primaryWrap=make('label','Primary attacker',fields),primary=make('select',null,primaryWrap);
  const info=make('div',null,form,'fs-prep-dash-assignment-info');
  const backupDetails=make('details',null,form,'sx-card fs-faction-target-backups'),backupTitle=make('summary','Ordered backups (0)',backupDetails),backupBody=make('div',null,backupDetails);
  const backupSearch=make('input',null,backupDetails);backupSearch.type='search';backupSearch.placeholder='Find backup member';backupSearch.setAttribute('aria-label','Find backup member');
  const actions=make('div',null,form,'fs-prep-dash-shortcuts'),publish=button('Publish assignment',actions,()=>void save(false),'sx-primary'),clear=button('Remove assignment',actions,()=>void save(true));
  let backups=[];function option(sel,v,t){const o=make('option',t,sel);o.value=String(v);}
  const selected=()=>targets.find(p=>String(p.id)===target.value);
  function fillTargets(){
   const q=query.value.toLowerCase().trim();target.replaceChildren();option(target,'','Choose enemy');
   const rows=targets.filter(p=>(!p.blocked||p.assignment)&&(!q||p.name.toLowerCase().includes(q)||String(p.id).includes(q))).sort((a,b)=>Number(!!a.assignment)-Number(!!b.assignment)||(b.bse??-1)-(a.bse??-1));
   for(const p of rows)option(target,p.id,p.name+(p.assignment?' - assigned':'')+(p.blocked?' - blocked':''));
   target.value=rows.some(p=>p.id===selectedId)?String(selectedId):'';fillPrimary();
  }
  function fillPrimary(){
   const p=selected();primary.replaceChildren();option(primary,'','Choose member');backups=p?.assignment?.backups?.slice()||[];
   if(p){const candidates=ordered(p);for(const m of candidates)option(primary,m.id,name(m.id)+' - '+label(m)+(m.band==='P'?' / priority':''));
    const best=candidates.find(m=>['P','F','E'].includes(m.code)&&m.band==='P')||candidates.find(m=>['P','F','E'].includes(m.code));primary.value=String(p.assignment?.primary??best?.id??'');}
   primary.disabled=!p||p.blocked||!editable();drawInfo();
  }
  function drawBackups(){
   backupBody.replaceChildren();const p=selected(),q=backupSearch.value.toLowerCase().trim();backupTitle.textContent='Ordered backups ('+backups.length+')';
   if(!p)return;
   if(backups.length){const chosen=make('div',null,backupBody,'fs-faction-target-picks');for(const [i,id] of backups.entries()){const b=button((i+1)+'. '+name(id)+' - remove',chosen,()=>{dirty=manualDirty=true;backups=backups.filter(x=>x!==id);drawInfo()});b.disabled=!editable()||p.blocked;}}
   const choices=make('div',null,backupBody,'fs-faction-target-picks');for(const m of ordered(p).filter(m=>m.id!==Number(primary.value)&&!backups.includes(m.id)&&(!q||name(m.id).toLowerCase().includes(q)))){const b=button(name(m.id)+' / '+label(m),choices,()=>{if(backups.length<20){dirty=manualDirty=true;backups.push(m.id);drawInfo()}});b.disabled=!editable()||p.blocked||backups.length>=20;}
  }
  function drawInfo(){const p=selected(),m=p?.matches.find(m=>m.id===Number(primary.value));info.replaceChildren();publish.disabled=!editable()||!p||p.blocked||!m||m.code==='R';clear.disabled=!editable()||!p?.assignment;
   if(p){fsReadableMetrics(info,[['Enemy BSE',Number.isFinite(p.bse)?fmt(p.bse):'Unknown'],['Current primary',p.assignment?name(p.assignment.primary):'Unassigned'],['Selected matchup',label(m)],['Strength fit',band(m)]]);if(p.blocked)make('small','Reserved or unavailable target. Existing advisory assignment is suspended.',info,'sx-warn');}
   drawBackups();
  }
  query.oninput=()=>{dirty=manualDirty=true;fillTargets()};target.onchange=()=>{dirty=manualDirty=true;selectedId=Number(target.value)||null;fillPrimary()};primary.onchange=()=>{dirty=manualDirty=true;backups=backups.filter(x=>x!==Number(primary.value));drawInfo()};backupSearch.oninput=drawBackups;
  fillTargets();
  const matrix=fsTargetMatrix(data),{loads}=matrix;
  const title=make('h3','Battle assignment matrix',listBody);
  if(!data.available)make('p','Roster or command-room evidence is stale. Counts and matchups are unverified; editing disabled.',listBody,'sx-warn');
  const filters=make('div',null,listBody,'fs-target-matrix-filters');
  const search=make('input',null,filters);search.type='search';search.placeholder='Find enemy or assigned member';search.setAttribute('aria-label','Search assignment matrix');search.value=matrixPrefs.query;
  const filter=make('select',null,filters);filter.setAttribute('aria-label','Assignment status');
  const states=[['all','All targets'],['attention','Needs attention'],['unassigned','Unassigned'],['noMatch','No favourable match'],['assigned','Assigned'],['noBackup','No backup'],['suspended','Suspended'],['reserved','Reserved / blocked'],['highLoad','High primary workload']];
  const sort=make('select',null,filters);sort.setAttribute('aria-label','Sort targets');
  for(const [v,t] of [['attention','Attention first'],['strength','Highest BSE first'],['name','Enemy name'],['primary','Primary name'],['load','Highest primary workload']])option(sort,v,t);
  sort.value=matrixPrefs.sort;
  const member=make('select',null,filters);member.setAttribute('aria-label','Filter assigned member');option(member,0,'All faction members');for(const p of data.people.slice().sort((a,b)=>a.name.localeCompare(b.name)))option(member,p.id,p.name);
  if(!loads.has(matrixPrefs.member))matrixPrefs.member=0;member.value=String(matrixPrefs.member);
  const threshold=make('select',null,filters);threshold.setAttribute('aria-label','High workload threshold');for(const n of [2,3,4,5,6,8,10])option(threshold,n,n+'+ primary targets');threshold.value=String(matrixPrefs.threshold);
  const quick=make('div',null,listBody,'fs-target-matrix-chips'),count=make('small','',listBody,'sx-caption'),rowsHost=make('div',null,listBody,'fs-target-matrix-rows');
  const showAll=button('Reset filters',listBody,()=>{Object.assign(matrixPrefs,{filter:'all',member:0,query:'',sort:'attention',limit:25});search.value='';member.value='0';sort.value='attention';renderRows();});
  function chooseFilter(v){matrixPrefs.filter=v;matrixPrefs.limit=25;renderRows();}
  function openTarget(p){
   if(!live()||saving||planning||busy)return;
   if(manualDirty&&selectedId!==p.id&&!window.confirm('Switch target and discard unsaved manual changes?'))return;
   if(p.blocked&&!p.assignment){if(navigate)navigate('skulls','skulls',true,p.id);return;}
   selectedId=p.id;query.value='';manualDirty=false;dirty=true;fillTargets();form.open=true;form.scrollIntoView({block:'nearest'});
  }
  function renderRows(){
   if(!live())return;
   filter.replaceChildren();quick.replaceChildren();rowsHost.replaceChildren();
   for(const [v,t] of states){const n=matrix.rows.filter(r=>fsTargetMatrixFilter(r,v,0,loads,matrixPrefs.threshold)).length;option(filter,v,t+(data.available?' ('+n+')':''));if(['all','attention','unassigned','reserved','highLoad'].includes(v)){const b=button(t+(data.available?' '+n:''),quick,()=>chooseFilter(v));b.setAttribute('aria-pressed',String(matrixPrefs.filter===v));}}
   filter.value=matrixPrefs.filter;
   const q=matrixPrefs.query.trim().toLowerCase(),matched=matrix.rows.filter(r=>fsTargetMatrixFilter(r,matrixPrefs.filter,matrixPrefs.member,loads,matrixPrefs.threshold)&&(!q||r.p.name.toLowerCase().includes(q)||String(r.p.id).includes(q)||(r.p.assignment?[r.p.assignment.primary,...r.p.assignment.backups].some(id=>name(id).toLowerCase().includes(q)||String(id).includes(q)):false)));
   const order={suspended:0,unassigned:1,assigned:2,reserved:3};
   matched.sort((a,b)=>matrixPrefs.sort==='name'?a.p.name.localeCompare(b.p.name):matrixPrefs.sort==='strength'?(b.p.bse??-1)-(a.p.bse??-1):matrixPrefs.sort==='primary'?(a.p.assignment?name(a.p.assignment.primary):'~').localeCompare(b.p.assignment?name(b.p.assignment.primary):'~'):matrixPrefs.sort==='load'?(loads.get(b.p.assignment?.primary)?.primary??0)-(loads.get(a.p.assignment?.primary)?.primary??0):Number(b.review)-Number(a.review)||order[a.state]-order[b.state]||(a.state==='unassigned'&&b.state==='unassigned'?a.favourable-b.favourable:0)||(b.p.bse??-1)-(a.p.bse??-1));
   count.textContent='Showing '+Math.min(matrixPrefs.limit,matched.length)+' of '+matched.length+' targets'+(!data.available?' / unverified':'');
   for(const r of matched.slice(0,matrixPrefs.limit)){
    const p=r.p,a=p.assignment,l=loads.get(a?.primary),item=make('article',null,rowsHost,'fs-target-matrix-row');item.dataset.state=r.state;
    const enemy=make('div',null,item,'fs-target-matrix-enemy');link(p.name,'profiles.php?XID='+p.id,enemy);make('small',Number.isFinite(p.bse)?fmt(p.bse)+' BSE':'BSE unknown',enemy,'sx-caption');
    const state=make('div',null,item,'fs-target-matrix-state');make('strong',!data.available?'Unverified':({assigned:'Assigned',unassigned:'Unassigned',reserved:'Reserved / blocked',suspended:'Suspended'})[r.state],state,r.state==='assigned'?'sx-good':r.state==='reserved'?'sx-caption':'sx-warn');
    make('small',data.available?r.favourable+' favourable': 'Matchups unverified',state,'sx-caption');
    const attacker=make('div',null,item,'fs-target-matrix-attacker');make('small','Primary',attacker,'sx-caption');make('strong',a?name(a.primary):r.state==='reserved'?'Specialist plan':'Not assigned',attacker);if(a){make('small',label(r.primaryMatch),attacker,['P','F','E'].includes(r.primaryMatch?.code)?'sx-good':'sx-warn');if(r.active&&l?.primary>=matrixPrefs.threshold)make('small',l.primary+' primary targets',attacker,'sx-warn');}
    const backup=make('div',null,item,'fs-target-matrix-backup');make('small','Backups',backup,'sx-caption');if(a?.backups?.length){make('strong',String(a.backups.length),backup);const names=make('details',null,backup);make('summary','Names',names);for(const [i,id] of a.backups.entries())make('small',(i+1)+'. '+name(id),names);if(r.backupReview)make('small','Review fit',backup,'sx-warn');}else make('strong',a?'None':'--',backup,a?'sx-warn':'sx-caption');
    const action=button(r.state==='reserved'?'Specialist plan':!data.canManage||!data.available?'View':a?'Reassign':'Assign',item,()=>openTarget(p),'fs-target-matrix-action');action.disabled=saving||planning||busy||r.state==='reserved'&&!navigate;
   }
   if(!matched.length)make('p','No targets match these filters.',rowsHost,'sx-caption');
   fsMoreRows(rowsHost,matched.length,matrixPrefs.limit,()=>{matrixPrefs.limit+=25;renderRows()});
  }
  filter.onchange=()=>chooseFilter(filter.value);sort.onchange=()=>{matrixPrefs.sort=sort.value;matrixPrefs.limit=25;renderRows()};member.onchange=()=>{matrixPrefs.member=Number(member.value);matrixPrefs.limit=25;renderRows()};threshold.onchange=()=>{matrixPrefs.threshold=Number(threshold.value);matrixPrefs.limit=25;renderRows()};search.oninput=()=>{matrixPrefs.query=search.value;matrixPrefs.limit=25;renderRows()};
  renderRows();
  make('small','Active advisory primary and backup counts. A high count is a review cue, not proof of overload.',workBody,'sx-caption');
  const peak=Math.max(1,...[...loads.values()].map(l=>l.primary));
  for(const l of [...loads.values()].sort((a,b)=>b.primary-a.primary||b.backup-a.backup||name(a.id).localeCompare(name(b.id)))){
   const row=button(null,workBody,()=>{matrixPrefs.member=l.id;matrixPrefs.filter='all';matrixPrefs.query='';matrixPrefs.limit=25;member.value=String(l.id);search.value='';renderRows();list.scrollIntoView({block:'nearest'});},'fs-target-workload-row');make('strong',name(l.id),row);make('span',data.available?l.primary+' primary / '+l.backup+' backup':'Unverified',row,'sx-caption');fsVisualTrack(row,data.available?l.primary:null,peak,'#38bdf8');
  }
  async function save(remove){const p=selected();if(!editable()||!p||(!remove&&publish.disabled)||(remove&&clear.disabled))return;
   if(Date.now()-last>120000){message.textContent='Refresh before publishing an older draft.';return;}
   const chosen=Number(primary.value),m=p.matches.find(m=>m.id===chosen);
   if(!window.confirm((remove?'Remove advisory assignment for '+p.name+'?':'Assign '+name(chosen)+' to '+p.name+'? '+label(m)+'. '+backups.length+' ordered backups.')+(plan?' The unpublished generated draft will be discarded.':'')))return;
   plan=null;manualDirty=false;saving=true;publish.disabled=clear.disabled=refresh.disabled=true;message.textContent='Saving assignment...';
   try{await v3('war-targets','PUT',auth,{warId,target:p.id,revision:p.revision,type:remove?'clear':'assign',primary:chosen,backups});if(live())message.textContent=remove?'Assignment removed.':'Assignment published.';}
   catch(e){if(live())message.textContent=e.status===409?'Plan changed; reloaded. Review before retrying.':e.message||'Assignment not saved.';}
   finally{saving=false;dirty=false;if(live())void load();}
  }
 }
 async function load(){if(!live()||busy||saving||planning)return;if((plan||manualDirty)&&!window.confirm('Refresh the shared board and discard unpublished changes?'))return;plan=null;manualDirty=false;busy=true;last=Date.now();refresh.disabled=true;
  try{const r=await v3('war-targets','GET',auth);if(!live())return;if(r?.phase?.warId!==warId||!Array.isArray(r.targets)||!Array.isArray(r.people))throw Error('Invalid target plan');data=r;last=Date.now();busy=false;draw();}
  catch(e){if(live()){data=null;busy=false;draw();message.textContent=warLoadError(e);}}
  finally{busy=false;refresh.disabled=false;}
 }
 loadingState(form,'Reading target assignments',true);void load();
 return {tick:()=>{if(live()&&!dirty&&!saving&&!planning&&Date.now()-last>=120000)void load();}};
}
function renderMyFactionTargets(parent){
 const box=make('section',null,parent,'sx-card fs-my-faction-targets'),{refresh}=fsToolbar(box,'My assigned targets',()=>void load()),body=make('div',null,box);
 const auth=session.token,id=verified.id,warId=verified.war.warId,epoch=featureEpoch;let busy=false,last=0;
 const live=()=>box.isConnected&&!panel.hidden&&!document.hidden&&!usualWarView&&session?.token===auth&&session.expires>Date.now()&&verified?.id===id&&verified?.war?.warId===warId&&featureEpoch===epoch&&verified.permissions.includes('war');
 async function load(){if(!live()||busy)return;busy=true;last=Date.now();refresh.disabled=true;
  try{const r=await v3('war-targets?scope=mine','GET',auth);if(!live())return;body.replaceChildren();
   if(r?.phase?.warId!==warId||!r.available||!Array.isArray(r.targets)){make('p','Assignment evidence unavailable. Refresh when roster data is current.',body,'sx-caption');return;}
   if(!r.targets.length)make('p','No faction targets assigned to you.',body,'sx-caption');
   for(const p of r.targets){const row=make('div',null,body,'fs-faction-target-row sx-row');link(p.name||'#'+p.id,'profiles.php?XID='+p.id,row);make('strong',p.role,row,p.role==='Primary'?'sx-accent':'sx-caption');}
   if(r.targets.length)make('small',warMode(verified.war)==='war'?'Advisory targets. Follow live orders and check target availability.':'Prepare only. Do not attack before war or against faction orders.',body,'sx-caption');
  }catch(e){if(live()){body.replaceChildren();make('p','Target plan unavailable. Worker update may be required.',body,'sx-caption');}}finally{busy=false;refresh.disabled=false;}
 }
 loadingState(body,'Checking your assignments',true);void load();return {tick:()=>{if(live()&&Date.now()-last>=60000)void load();}};
}
