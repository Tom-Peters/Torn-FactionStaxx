function renderCases(parent,data,auth,fresh){
 if(!Array.isArray(data?.members))throw Error('Invalid leadership case list');
 const members=data.members.filter(m=>validId(m.id)&&typeof m.name==='string');
 const today=Math.floor(Date.now()/86400000)*86400000;
 const due=c=>c&&c.state!=='resolved'&&Number.isFinite(c.due)&&c.due<=today;
 const heading=make('div',null,parent,'fs-visual-ring-grid');
 const openCount=members.filter(m=>m.case&&m.case.state!=='resolved').length,dueCount=members.filter(m=>due(m.case)).length;
 warVisualMeasure(heading,'Open cases',openCount,members.length,String(openCount),'#38bdf8',()=>{if(fresh()){caseFilter='open';drawList()}});
 warVisualMeasure(heading,'Due / overdue',dueCount,openCount,String(dueCount),'#fbbf24',()=>{if(fresh()){caseFilter='due';drawList()}});
 make('p','Shared leadership records. Notes are visible only to members with case-management access. Use factual game-related observations only.',parent,'sx-caption');
 const list=make('div',null,parent);
 let viewEpoch=0;
 function drawList(){
  viewEpoch++;casePlayer=null;list.replaceChildren();
  const search=make('input',null,list);search.type='search';search.placeholder='Find member or ID';search.value=caseQuery;search.style.width='100%';
  const filter=caseSelect(list,'Case queue',[['open','Open / monitoring / follow-up'],['due','Due / overdue'],['recruits','Recruits \u226430 days'],['resolved','Resolved'],['all','All current members']],caseFilter);
  const rows=make('div',null,list);
  function drawRows(){
   rows.replaceChildren();
   const q=caseQuery.trim().toLowerCase();
   const shown=members.filter(m=>(!q||m.name.toLowerCase().includes(q)||String(m.id).includes(q))&&(caseFilter==='all'||caseFilter==='open'&&m.case&&m.case.state!=='resolved'||caseFilter==='due'&&due(m.case)||caseFilter==='resolved'&&m.case?.state==='resolved'||caseFilter==='recruits'&&Number.isSafeInteger(m.days)&&m.days>=0&&m.days<=30));
   shown.sort((a,b)=>Number(!!due(b.case))-Number(!!due(a.case))||(b.case?.at||0)-(a.case?.at||0)||a.name.localeCompare(b.name));
   make('p',shown.length+' members \u00b7 use All current members to open a new case.',rows,'sx-caption');
   for(const m of shown){
    const card=make('div',null,rows,'sx-card');card.style.margin='6px 0';
    const b=button(m.name+' ['+m.id+']',card,()=>void showCase(m));b.style.width='100%';b.style.textAlign='left';
    make('p',m.case?caseLabel(caseStates,m.case.state)+' \u00b7 '+caseLabel(caseKinds,m.case.kind):'No recorded case',card,'sx-caption');
    if(Number.isFinite(m.case?.due))make('p','Follow-up '+tctDate(m.case.due)+(due(m.case)?' \u00b7 Due / overdue':''),card,due(m.case)?'sx-warn':'sx-caption');
   }
  }
  search.oninput=()=>{if(!fresh())return;caseQuery=search.value;fsUiRefreshRelated();drawRows()};filter.onchange=()=>{caseFilter=filter.value;drawRows()};drawRows();
 }
 async function showCase(m){
  if(!fresh())return;
  casePlayer=m.id;const turn=++viewEpoch;
  const live=()=>fresh()&&viewEpoch===turn&&casePlayer===m.id;
  list.replaceChildren();button('\u2190 Case queue',list,drawList);make('h3',m.name+' ['+m.id+']',list);
  link('Open Torn profile','profiles.php?XID='+m.id,list);circleMemberButton(list,m.id,'case_management',live);
  const area=make('div',null,list);make('p','Loading verified case history\u2026',area,'sx-caption');
  try{
   const result=await v3('cases?player='+m.id,'GET',auth);
   if(!live())return;
   if(result?.player!==m.id||!Array.isArray(result.events))throw Error('Invalid case history');
   area.replaceChildren();
   const latest=result.events[0],revision=latest?.revision??0;
   m.case=latest||null;
   const editor=make('div',null,area,'sx-card');
   make('strong',latest?'Add case update':'Open leadership case',editor);
   const state=caseSelect(editor,'Status',caseStates,latest?.state||'open');
   const kind=caseSelect(editor,'Category',caseKinds,latest?.kind||'general');
   const dueLabel=make('label','Follow-up date (TCT, optional)',editor);dueLabel.style.display='block';
   const date=make('input',null,dueLabel);date.type='date';date.min=tctDate(today);date.max=tctDate(today+365*86400000);date.style.width='100%';
   if(Number.isFinite(latest?.due)&&latest.due>=today)date.value=tctDate(latest.due);
   const note=make('textarea',null,editor);note.maxLength=1000;note.placeholder='Evidence, development target, decision or follow-up\u2026';note.style.cssText='width:100%;min-height:95px;margin:8px 0;background:#10263e;color:#e8f6ff;border:1px solid #396e93;border-radius:8px;padding:8px;font:inherit';
   const feedback=make('p','Every update creates an attributed, dated revision.',editor,'sx-caption');feedback.setAttribute('role','status');
   const save=button('Save shared case entry',editor,async()=>{
    if(!live()||save.disabled)return;
    const text=note.value.trim(),follow=date.value?Date.parse(date.value+'T00:00:00Z'):null;
    if(!text||text.length>1000||follow!==null&&(!Number.isFinite(follow)||follow<today||follow>today+365*86400000)){feedback.textContent='Enter a note and a valid future follow-up date.';return}
    save.disabled=true;feedback.textContent='Saving\u2026';
    try{
     const response=await v3('cases','PUT',auth,{player:m.id,expectedRevision:revision,state:state.value,kind:kind.value,due:follow,note:text});
     if(!live())return;
     if(response?.saved!==true||response.revision!==revision+1)throw Error('Save not confirmed');
     note.value='';await showCase(m);
    }catch(e){
     if(!live())return;
     if(e.status===401||e.status===403){invalidateConnection();drawIdentity();return}
     feedback.textContent=e.status===409?'Another leader updated this case. Copy your draft, then refresh history before retrying.':'Save not verified. Check the current history before retrying.';
     button('Reload case history',editor,()=>void showCase(m));
    }
   },'sx-primary');save.style.width='100%';
   make('h3','Revision history',area);
   const history=make('div',null,area);
   const authors=new Map(members.map(p=>[p.id,p.name]));
   function appendEvents(events){
    for(const e of events){
     const card=make('div',null,history,'sx-card');card.style.margin='6px 0';
     make('strong','#'+e.revision+' \u00b7 '+caseLabel(caseStates,e.state)+' \u00b7 '+caseLabel(caseKinds,e.kind),card);
     make('p',stamp(e.at)+' \u00b7 '+(authors.get(e.actor)||'Player '+e.actor),card,'sx-caption');
     const p=make('p',String(e.note||''),card);p.style.whiteSpace='pre-wrap';p.style.overflowWrap='anywhere';
     if(Number.isFinite(e.due))make('p','Follow-up: '+tctDate(e.due),card,'sx-caption');
    }
   }
   appendEvents(result.events);
   if(!result.events.length)make('p','No case entries yet.',history,'sx-caption');
   let cursor=result.nextBefore;
   if(Number.isSafeInteger(cursor)){
    const more=button('Load older entries',area,async()=>{
     if(!live()||more.disabled)return;more.disabled=true;
     try{
      const old=await v3('cases?player='+m.id+'&before='+cursor,'GET',auth);
      if(!live())return;
      if(old?.player!==m.id||!Array.isArray(old.events))throw Error('Invalid history');
      appendEvents(old.events);cursor=old.nextBefore;more.hidden=!Number.isSafeInteger(cursor);more.disabled=false;
     }catch(e){if(!live())return;if(e.status===401||e.status===403){invalidateConnection();drawIdentity();return}more.textContent='Older entries unavailable \u00b7 retry';more.disabled=false}
    });
   }
  }catch(e){
   if(!live())return;
   if(e.status===401||e.status===403){invalidateConnection();drawIdentity();return}
   area.replaceChildren();make('p',e.message||'Case unavailable',area,'sx-warn');
  }
 }
 drawList();
}
