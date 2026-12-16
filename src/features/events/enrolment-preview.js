function renderChristmasEnrolmentPreview(parent,me,fresh,canManage=false){
 if(!fresh()||!me?.id||warWorkspaceActive())return;
 const year=fsSeasonalContext().event.year;
 const current=()=>fresh()&&verified?.id===me.id&&fsSeasonalContext().event.year===year&&!warWorkspaceActive();
 const card=make('section',null,parent,'sx-card fs-christmas-enrolment');
 card.style.cssText='display:grid;gap:8px;border:1px solid #477e70;padding:12px';
 make('h3','Christmas competitions',card).style.margin='0';
 make('strong','Preview only - enrolment closed',card,'sx-warn');
 renderChristmasEarningsPreview(card);
 make('p','No competition is being joined or scheduled. These sample controls do not save or transmit consent.',card,'sx-caption');
 const personal=fsChristmasPersonalRead(me.id,year);
 make('div',personal?fsChristmasPersonalText(personal):'Your personal event times have not been entered.',card,'sx-caption');
 const choices=make('div',null,card);choices.style.cssText='display:grid;gap:6px';
 let state=fsChristmasConsentPreview({});
 function choice(label,description,change){
  const host=make('label',null,choices,'sx-card');host.style.cssText='display:grid;grid-template-columns:24px minmax(0,1fr);align-items:center;gap:8px;min-height:44px';
  const input=make('input',null,host);input.type='checkbox';
  const info=make('div',null,host);make('strong',label,info);make('div',description,info,'sx-caption');
  input.onchange=()=>{if(current())change(input.checked);drawChoices()};return input;
 }
 const scoring=choice('Scoring consent (demo)','Count verified reward events in a future challenge.',value=>{state=fsChristmasConsentPreview({...state,scoring:value})});
 const publication=choice('Discord visibility (demo)','Separately permit your name and score on Discord.',value=>{state=fsChristmasConsentPreview({...state,publication:value})});
 const note=make('p','',card,'sx-caption');note.setAttribute('role','status');
 function drawChoices(){scoring.checked=state.scoring;publication.checked=state.publication;publication.disabled=!state.scoring;note.textContent='Example: '+(state.scoring?'scoring allowed':'not participating')+' | '+(state.publication?'Discord allowed':'Discord private')+'. No consent recorded.';}
 drawChoices();
 button('Reset example',card,()=>{if(current()){state=fsChristmasConsentPreview({});drawChoices()}}).style.minHeight='44px';
 let draft=null;
 if(canManage){try{draft=fsChristmasDraft(JSON.parse(localStorage.getItem('factionstaxx-christmas-comp-draft-v1:'+me.id+':'+year)||'null'),year)}catch{}}
 const review=fsChristmasEnrolmentPreview({personal,draft,manage:canManage});
 if(canManage){
  const management=make('section',null,parent,'sx-card fs-christmas-management');make('h3','Leadership readiness',management).style.margin='0';
  const grid=make('div',null,management,'sx-grid');
  for(const label of ['Enrolled','Scoring consent','Discord consent','Verified slots']){const tile=make('div',null,grid,'sx-card');make('small',label,tile,'sx-caption');make('strong','Unavailable',tile,'sx-number');}
  if(draft){make('h4',draft.title,management);fsCompetitionChallenge(management,fsChristmasChallenges.find(x=>x.id===draft.metric).label,'Draft - no scoring');competitionPrizeBreakdown(management,{prizes:draft.prizes,itemPrizes:draft.itemPrizes,practice:false});}
  for(const item of review.rows){const line=make('div',null,management);line.style.cssText='display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;border-top:1px solid var(--sx-border);padding:7px 0';make('span',item.label,line);make('small',item.detail,line,'sx-caption');}
  make('p','Roster locking, real enrolment, data erasure and publishing require the authenticated service. No live counts or audit records are available.',management,'sx-caption');
 }else{
  make('p','You will be able to review the actual challenge, rules, prize pool and privacy controls once enrolment is enabled.',card,'sx-caption');
 }
}
