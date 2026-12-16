 function fsPatchNativeChip(chip,value,variant='',title=''){
  if(!chip)return;
  const cls='fsnw-chip '+variant;
  if(chip.className!==cls)chip.className=cls;
  if(chip.textContent!==value)chip.textContent=value;
  if(chip.title!==title)chip.title=title;
 }
 function fsClearNativeRow(row){fsNativeClockRows.delete(row);delete row.dataset.fsTargetTone;delete row.dataset.fsEvidenceTone;row.classList.remove('fsnw-pan-columns','fs-native-hidden','fsnw-enhanced','fsnw-expanded','fsnw-friendly','fsnw-skull','fsnw-heavy-target','fsnw-scorer','fsnw-arriving','fsnw-skull-online','fsnw-skull-protected');row.querySelector('.fsnw-skull-mark')?.remove();row.style.removeProperty('--fsnw-expanded-height');row.style.removeProperty('--fsnw-expanded-inset');row.querySelector(':scope > .fsnw-intel')?.remove();row.querySelector(':scope > .fs-native-intel')?.remove();}
 function fsClearNativeCombat(){
  document.getElementById('fsnw-chain-bubble')?.remove();
  for(const [list,original] of fsNativeOrders){list.querySelector(':scope > .fsnw-friendly-legend')?.remove();list.querySelector(':scope > .fsnw-friendly-summary')?.remove();list.querySelector(':scope > .fsnw-enemy-legend')?.remove();fsClearCountryHeadings(list);if(list.isConnected&&list.getAttribute('data-ffscouter-active-filter')!=='true'&&list.getAttribute('data-twse-active-sort')!=='true'&&!document.getElementById('wsnw-toolbar'))fsRestoreNativeOrder(list,original);}for(const list of fsNativeOrders.keys())fsNativeSortStates.delete(list);fsNativeOrders.clear();
  for(const row of fsCombatRows.keys())fsClearNativeRow(row);fsCombatRows.clear();fsHospitalNativeCache.clear();fsHospitalDeadlineMemory.clear();fsNativeClockRows.clear();fsNativeReleaseClock=null;fsNativePaintAt=0;fsNativeBar?.remove();fsNativeBar=null;fsLocalWarDecision=null;
 }
 function fsExpandedCombatSummary({enemy,history,personal,historyStatus,previous=[],impact,earned,net,share,outgoing,incoming,place,p,status,flight,arrivalDetail,last,data,stale,reservation,match,intel}){
   const num=n=>Number.isFinite(n)?fsNativeImpactNumber(n):'Unknown',n=history&&personal?history:null;
   const metrics=enemy?[
    ['Wins',num(n?.wins),'good'],['Losses',num(n?.losses),n?.losses>0?'danger':''],['Stalemates',num(n?.draws),''],['Avg respect',num(n?.average),'']
   ]:[['Earned',num(earned),'good'],['Given',num(impact?.conceded?.respect),'danger'],['Net',num(net?.value)+(net?.assumed?'*':''),net?.value>0?'good':net?.value<0?'danger':''],['Attacks out',num(outgoing),'']];
   const extra=[['Location',place.country+(place.phase==='flight'?' (destination)':'')],['Status',p?.description||status],['Last seen',last===null?'Unknown':last+'m ago']];
   if(enemy){
    extra.push(['Incoming encounters',num(n?.incoming)],['Other outgoing',num(n?.other)],['Last outgoing',n?.last&&Number.isFinite(n.last.at)?n.last.result+' / '+new Date(n.last.at).toISOString().slice(0,16).replace('T',' ')+' TCT':'Unknown'],['Estimated battle stats',num(data?.total)+(stale&&Number.isFinite(data?.total)?' (stale)':'')],['Personal FF',Number.isFinite(data?.ff)?data.ff.toFixed(2)+(stale?' (stale)':''):'Unknown'],['Captured hits / 5m',num(intel?.recentHits)]);
    if(arrivalDetail||flight)extra.push(['Estimated arrival',arrivalDetail||flight]);
    if(reservation?.detail)extra.push(['Assignment',reservation.detail]);
    if(match?.label)extra.push(['Match evidence',match.label]);
   }else{
    extra.push(['Incoming hits',num(incoming)],['Share of enemy score',Number.isFinite(share)?num(share)+'%':'Unknown'],['Evidence',impact?'Captured encounters only':'Contribution unavailable or permission restricted']);
    if(net?.assumed)extra.push(['Net calculation','Provisional; assumes no given points']);
   }
   const note=enemy?(historyStatus??(personal?num(personal.count)+' recent personal records checked (not lifetime)':'Personal history unavailable')):net?.assumed?'* Provisional net; incomplete given data':'Captured contribution; not necessarily complete';
   return {metrics,extra,note,enemy,previous};
  }
  function fsExpandedRightInset(row,list,box){
   const rect=row.getBoundingClientRect(),scale=row.offsetWidth>0?rect.width/row.offsetWidth:1;
   if(!Number.isFinite(scale)||scale<=0)return 6;
   const right=Math.min(rect.right,list.getBoundingClientRect().right,box.getBoundingClientRect().right);
   return Math.max(6,Math.ceil((rect.right-right)/scale)+6);
  }
  function fsRenderExpandedCombat(detail,model){
   const grid=detail.querySelector('.fsnw-detail-metrics'),facts=detail.querySelector('.fsnw-facts'),note=detail.querySelector('.fsnw-detail-note'),past=detail.querySelector('.fsnw-previous-wars');
   const signature=JSON.stringify(model);
   if(detail.dataset.combatSummary===signature)return;
   detail.dataset.combatSummary=signature;grid.replaceChildren();facts.replaceChildren();
   for(const [label,value,tone] of model.metrics){const cell=make('div',null,grid,'fsnw-detail-metric');make('small',label,cell);const number=make('strong',value,cell);number.dataset.tone=tone;}
   for(const [label,value] of model.extra){const line=make('div',null,facts,'fsnw-detail-pair');make('small',label,line);make('span',value,line);}
   note.textContent=model.note;
   if(past){
    past.hidden=!model.enemy;
    const old=model.previous||[],label=past.querySelector('summary'),list=past.querySelector('.fsnw-previous-list');
    label.textContent='Previous wars'+(old.length?' ('+old.length+')':'');
    list.replaceChildren();
    if(!old.length)make('small','No previous ranked-war fights saved on this device yet.',list);
    for(const war of old){
     const line=make('div',null,list,'fsnw-previous-war-row');
     const date=new Date(war.at).toISOString().slice(0,10),part=war.partial?' (partial)':'';
     make('strong','War #'+war.warId+' | '+date,line);
     make('span',war.wins+'W / '+war.losses+'L / '+war.draws+'S'+part,line);
    }
   }
  }
