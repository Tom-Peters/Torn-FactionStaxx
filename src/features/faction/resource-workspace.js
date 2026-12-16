function renderFactionResources(parent,data,fresh){
 if(data?.version!==1||!Array.isArray(data.members)){fsUiStatus(parent,'error','Resource reporting unavailable','This feature requires the updated Worker.');return}
 const storageKey='factionstaxx-resource-prices-'+identity.id,prices=Object.create(null),overrides=Object.create(null),market=Object.create(null);
 const marketAge=Date.now()-Number(data.market?.at);
 if(Number.isFinite(data.market?.at)&&marketAge>=0&&marketAge<=7*86400000)for(const [k,v] of Object.entries(data.market?.prices||{}))if(Number.isFinite(v)&&v>0)market[k]=v;
 Object.assign(prices,market);
 try{const saved=JSON.parse(localStorage.getItem(storageKey)||'{}');for(const [k,v] of Object.entries(saved))if(Number.isFinite(v)&&v>=0&&v<=1e12){overrides[k]=v;prices[k]=v}}catch{}
 const members=data.members,items=new Map();
 for(const m of members)for(const i of m.items||[]){const a=items.get(i.key)||{key:i.key,label:i.label,personal:0,faction:0,unknown:0};for(const k of ['personal','faction','unknown'])a[k]+=i[k];items.set(i.key,a)}
 const all=[...items.values()].sort((a,b)=>b.faction+b.personal-a.faction-a.personal),money=n=>Number.isFinite(n)?'$'+fmt(n):'--';
 const sumKnown=(key)=>{const known=members.filter(m=>Number.isFinite(m[key]));return known.length?known.reduce((n,m)=>n+m[key],0):null};
 const xanax=make('details',null,parent,'sx-card');make('summary','Faction Xanax tracker',xanax);xanax.ontoggle=()=>{if(xanax.open&&fresh()&&xanax.children.length===1)renderFactionXanax(xanax,fresh);};
 make('h3','Resource & expenditure intelligence',parent);
 make('p',tctDate(data.from)+' to '+tctDate(data.to)+' TCT',parent,'sx-caption');
 const feedCoverage=make('section',null,parent,'fs-visual-board fs-resource-feed');make('h3','Collection coverage',feedCoverage);
 for(const [label,value] of [['Armory days',data.armoryDays],['Combat days',data.combatDays]]){const line=make('div',null,feedCoverage,'fs-visual-line');make('span',label,line);make('strong',Number.isFinite(value)&&Number.isFinite(data.days)?fmt(value)+' / '+fmt(data.days):'Unknown',line);fsVisualTrack(line,value,data.days,'#38bdf8');}
 make('small','Complete feed days, not a measure of individual contribution.',feedCoverage,'sx-caption');
 const summary=make('div',null,parent,'fs-member-grid fs-resource-overview');
 const coverage=make('div',null,parent,'fs-resource-coverage'),costChart=make('div',null,parent);
 const pricing=make('details',null,parent,'sx-card');make('summary','Estimated unit prices (Torn dollars)',pricing);
 fsReadableMetrics(pricing,[['Market price cache',Object.keys(market).length?stamp(data.market.at):'Awaiting catalogue'],['Price age',Object.keys(market).length?(marketAge>86400000?'Older than 24h':'Within 24h'):'Unknown']]);
 fsUiExplain(pricing,'Valuation rules','Historical totals use current cached prices, not purchase prices.',['Manual overrides take priority.']);
 const priceStatus=make('p','',pricing,'sx-caption'),priceList=make('div',null,pricing);priceStatus.setAttribute('role','status');
 pricing.ontoggle=()=>{
  if(!pricing.open||!fresh()||priceList.childElementCount)return;
  for(const i of all){
   const row=make('label',null,priceList,'sx-row');make('span',i.label,row);
   const input=make('input',null,row);input.type='number';input.min='0';input.max='1000000000000';input.step='1';input.placeholder=Number.isFinite(market[i.key])?String(market[i.key]):'Unpriced';input.value=Number.isFinite(overrides[i.key])?String(overrides[i.key]):'';input.style.width='120px';
   input.onchange=()=>{if(!fresh())return;const value=input.value.trim(),n=Number(value);if(value&&(!Number.isFinite(n)||n<0||n>1e12)){input.value=prices[i.key]??'';priceStatus.textContent='Invalid unit price.';return}if(value){overrides[i.key]=n;prices[i.key]=n}else{delete overrides[i.key];if(Number.isFinite(market[i.key]))prices[i.key]=market[i.key];else delete prices[i.key]}try{localStorage.setItem(storageKey,JSON.stringify(overrides));priceStatus.textContent='Saved on this device.'}catch{priceStatus.textContent='Price retained for this page only.'}draw()};
  }
 };
 const prefs=fsViewState('faction-resources',()=>({mode:'items',query:'',itemSort:'units',layout:'table',reverse:false}));const mode={value:prefs.mode},modeTabs=make('div',null,parent,'sx-tabs fs-operation-tabs'),modeButtons=[];modeTabs.setAttribute('role','group');modeTabs.setAttribute('aria-label','Resource views');for(const [key,label] of [['items','Items'],['members','Members'],['trends','Trends'],['former','Former members']])modeButtons.push([key,button(label,modeTabs,()=>{if(fresh()){mode.value=key;search.value='';draw()}})]);
 const search=make('input',null,parent);search.type='search';search.placeholder='Find item or member';search.autocomplete='off';search.setAttribute('aria-label','Find resource item or member');search.style.width='100%';
 const searchUI=fsSearchControl(search);const itemSortBar=make('div',null,parent,'sx-tabs fs-resource-sort'),itemSortButtons=[];let itemSort=prefs.itemSort;for(const [key,label] of [['units','Most used'],['faction','Faction cost'],['personal','Own cost'],['name','Name']])itemSortButtons.push([key,button(label,itemSortBar,()=>{if(fresh()&&itemSort!==key){itemSort=key;draw()}})]);itemSortBar.setAttribute('role','group');itemSortBar.setAttribute('aria-label','Sort resource items');
 const filterGrid=make('div',null,parent,'fs-operation-filters');const sort=caseSelect(filterGrid,'Sort members by',[['faction','Estimated faction cost'],['personal','Estimated personal cost'],['factionUnits','Faction units'],['personalUnits','Personal units'],['unpriced','Unpriced units'],['unknown','Unknown source'],['gym','Captured gym gain'],['hits','Observed hits'],['warHits','War hits'],['name','Name A-Z']],'faction');
 const filter=caseSelect(filterGrid,'Member evidence',[['all','Everyone'],['faction','Faction-funded use'],['personal','Personal use'],['unpriced','Unpriced sourced units'],['unknown','Unknown-source use'],['no-records','No captured item use']],'all');
 const controls=make('div',null,parent,'sx-tabs');let memberLayout=prefs.layout,reverse=prefs.reverse;search.value=prefs.query;searchUI.update();fsBindSelects(prefs,{sort,filter});
 const tableButton=button('Compare table',controls,()=>{if(fresh()){memberLayout='table';draw()}}),cardButton=button('Member cards',controls,()=>{if(fresh()){memberLayout='cards';draw()}}),direction=button('Reverse sort',controls,()=>{if(fresh()){reverse=!reverse;draw()}});
 const reset=button('Clear filters',controls,()=>{if(!fresh())return;search.value='';filter.value='all';sort.value='faction';reverse=false;draw()});
 const memberOptions=fsCompactDetails(parent,'Member filters & layout',[filterGrid,controls]);
 const resourceEvidence=make('section',null,parent,'sx-card fs-resource-evidence');parent.insertBefore(resourceEvidence,modeTabs);make('h3','Resource usage and totals',resourceEvidence);const funding=make('div',null,resourceEvidence,'fs-responsive-chart-pair');funding.append(costChart);const sourceChart=make('div',null,funding);resourceEvidence.append(coverage,summary);
 parent.insertBefore(pricing,modeTabs);
 const count=make('p','',parent,'sx-caption');count.setAttribute('role','status');
 const result=make('div',null,parent);
 function breakdown(host,i){
  const cost=resourceValuation([i],prices),row=make('div',null,host,'fs-resource-item'),left=make('div',null,row);
  make('strong',i.label,left);const sources=make('div',null,left,'fs-resource-sources');for(const [key,label] of [['faction','Faction'],['personal','Own'],['unknown','Unknown']]){const chip=make('span',label+' '+fmt(i[key]),sources);chip.dataset.source=key;}
  const right=make('div',null,row,'fs-resource-costs');for(const [key,label,color] of [['faction','Faction value','#7dd3fc'],['personal','Own value','#c4b5fd']]){const cell=make('div',null,right);make('span',label,cell,'sx-caption');const value=make('strong',money(cost[key]),cell);value.style.color=Number.isFinite(cost[key])?color:'#a6b9cb';}
  if(cost.unpriced)make('p',fmt(cost.unpriced)+' unpriced sourced units',right,'sx-warn');else if(Number.isFinite(overrides[i.key]))make('p','Manual value',right,'sx-caption');else if(Number.isFinite(market[i.key]))make('p','Torn market value',right,'sx-caption');
  const total=i.faction+i.personal;if(Number.isFinite(total)&&total>0&&Number.isFinite(i.faction)&&i.faction>=0&&Number.isFinite(i.personal)&&i.personal>=0){const mix=make('div',null,row,'fs-resource-mix');mix.setAttribute('aria-hidden','true');for(const [n,colour] of [[i.faction,'#38bdf8'],[i.personal,'#a78bfa']]){const seg=make('span',null,mix);seg.style.width=(100*n/total)+'%';seg.style.background=colour;}}
  
 }
 let summarySignature=null;
 function draw(){
  if(!fresh())return;searchUI.update();Object.assign(prefs,{mode:mode.value,query:search.value,itemSort,layout:memberLayout,reverse,sort:sort.value,filter:filter.value});
  const signature=JSON.stringify(prices);
  if(signature!==summarySignature){summarySignature=signature;
  const v=resourceValuation(all,prices);summary.replaceChildren();
  memberTile(summary,'Faction-funded units',fmt(v.factionUnits),'#38bdf8');memberTile(summary,'Personally funded units',fmt(v.personalUnits),'#a78bfa');
  memberTile(summary,'Unpriced sourced units',fmt(v.unpriced),'#fbbf24','Excluded from estimates');
  memberTile(summary,'Unknown-source uses',fmt(v.unknown),'#94a3b8','May overlap; not added to costs');
  memberTile(summary,'Armory points',fmt(sumKnown('armoryPoints')),'#38bdf8','Recorded separately');
  memberTile(summary,'Logged points',fmt(sumKnown('loggedPoints')),'#a78bfa','Funding unknown; may overlap');
  costChart.replaceChildren();const costs=fsVisualBars(costChart,'Estimated item expenditure',[['Faction-funded',v.faction,'#38bdf8'],['Personal',v.personal,'#a78bfa']],money);fsReadableMetrics(costs,[['Faction units priced',fmt(v.factionPriced)+' / '+fmt(v.factionUnits)],['Own units priced',fmt(v.personalPriced)+' / '+fmt(v.personalUnits)]]);
  sourceChart.replaceChildren();const sourceTotal=v.factionUnits+v.personalUnits;const sources=fsVisualBars(sourceChart,'Recorded item use by funding source',[['Faction',v.factionUnits,'#38bdf8'],['Personal',v.personalUnits,'#a78bfa']],fmt,sourceTotal);make('small','Unknown-source uses may overlap and are excluded from this comparison.',sources,'sx-caption');
  coverage.replaceChildren();const total=v.priced+v.unpriced,ratio=total>0?v.priced/total:null;const coverageHead=make('div',null,coverage,'sx-row');make('strong','Price coverage',coverageHead);make('strong',ratio===null?'Unknown':Math.round(ratio*100)+'%',coverageHead,ratio===1?'sx-good':'sx-caption');if(ratio!==null){const track=make('div',null,coverage,'fs-resource-coverage-track');const fill=make('span',null,track);fill.style.width=Math.max(0,Math.min(100,ratio*100))+'%';}make('p',fmt(v.priced)+' / '+fmt(total)+' sourced units priced. Unknown-source uses excluded.',coverage,'sx-caption');}
  itemSortBar.hidden=mode.value!=='items';for(const [key,b] of itemSortButtons)b.setAttribute('aria-pressed',String(itemSort===key));
  result.replaceChildren();for(const [key,b] of modeButtons)b.setAttribute('aria-pressed',String(key===mode.value));const memberMode=mode.value==='members';memberOptions.hidden=!memberMode;filterGrid.hidden=!memberMode;sort.parentElement.hidden=!memberMode;filter.parentElement.hidden=!memberMode;controls.hidden=!memberMode;searchUI.wrap.hidden=mode.value==='trends';count.textContent='';const q=search.value.trim().toLowerCase();
  tableButton.setAttribute('aria-pressed',String(memberLayout==='table'));cardButton.setAttribute('aria-pressed',String(memberLayout==='cards'));direction.setAttribute('aria-pressed',String(reverse));direction.textContent=reverse?'Reversed sort':'Default sort';
  reset.disabled=!q&&filter.value==='all'&&sort.value==='faction'&&!reverse;
  if(mode.value==='items'){const shown=all.filter(i=>i.label.toLowerCase().includes(q)).sort((a,b)=>resourceItemCompare(a,b,itemSort,prices));count.textContent=shown.length+' / '+all.length+' item types';
   const key=itemSort==='name'?'units':itemSort,metric=i=>key==='units'?i.faction+i.personal:resourceValuation([i],prices)[key];
   const top=shown.filter(i=>Number.isFinite(metric(i))).sort((a,b)=>metric(b)-metric(a)).slice(0,5);
   if(top.length)fsVisualBars(result,key==='units'?'Most used sourced items':key==='faction'?'Top estimated faction item values':'Top estimated personal item values',top.map(i=>[i.label,metric(i),key==='personal'?'#a78bfa':'#38bdf8']),key==='units'?fmt:money);
   if(shown.length){const legend=chartKey(result,[['Faction-funded','#38bdf8'],['Personally funded','#a78bfa']]);make('small','Item bars show known-source proportions only.',legend,'sx-caption');}
   for(const i of shown)breakdown(result,i);if(!shown.length)make('p',all.length?'No matching items.':'No captured item uses in this period.',result,'sx-caption');return}
  if(mode.value==='trends'){
   const daily=Array.isArray(data.daily)?data.daily:[];if(!daily.length){make('p','Trends require a server update.',result,'sx-caption');return}
   const vals=daily.map(d=>({...d,value:resourceValuation(d.items||[],prices)})),peak=Math.max(1,...vals.map(d=>d.value.faction||0));
   make('h3','Daily estimated faction item costs',result);
   const spikes=resourceSpikes(daily);const reviews=make('div',null,result,'sx-card');make('strong','Resource usage review',reviews);
   for(const a of spikes){const flag=make('section',null,reviews,'fs-resource-spike');make('h4',a.label,flag);const bars=fsVisualBars(flag,'Armory usage',[['Yesterday',a.qty,'#fbbf24'],['Historical median',a.median,'#38bdf8']]);make('small',a.days+' evidenced comparison days',bars,'sx-caption');}
   if(!spikes.length)make('p','No qualifying usage spike, or insufficient comparable evidence. Use 7d or 30d.',reviews,'sx-caption');
   make('p','Review only: a war or planned activity may explain changes.',reviews,'sx-caption');
   chartScale(result,money(peak),'Daily chart maximum');const chart=make('div',null,result,'fs-circle-gain-chart');chart.setAttribute('role','img');chart.setAttribute('aria-label','Daily estimated faction item costs; exact values listed below.');for(const d of vals){const bar=make('span',null,chart);evidenceBar(bar,d.value.faction,peak,d.armoryComplete?'#38bdf8':'#fbbf24');bar.title=tctDate(d.day)+' / '+money(d.value.faction)+(d.armoryComplete?'':' / partial armory')}
   chartDates(result,tctDate(vals[0].day),tctDate(vals[vals.length-1].day));chartKey(result,[['Complete armory feed','#38bdf8'],['Partial armory feed','#fbbf24'],['No valued evidence','#526176']]);make('p','Personal log coverage may still be incomplete.',result,'sx-caption');
   const dailyDetails=fsVisualDetails(result,'Daily cost values ('+vals.length+' days)');for(const d of vals.slice().reverse()){const row=make('div',null,dailyDetails,'sx-row'),left=make('div',null,row);make('strong',tctDate(d.day),left);make('p','Gym '+fmt(d.gymGain)+' / Hits '+fmt(d.hits)+' / '+d.value.unpriced+' unpriced units',left,'sx-caption');make('strong',money(d.value.faction),row,'sx-accent')}
   const weeks=new Map();for(const d of vals){const date=new Date(d.day),week=d.day-((date.getUTCDay()+6)%7)*86400000,list=weeks.get(week)||[];list.push(d);weeks.set(week,list)}
   const weekRows=[...weeks].sort((a,b)=>a[0]-b[0]).map(([week,ds])=>{const known=ds.filter(d=>Number.isFinite(d.value.faction));return {week,days:ds.length,known:known.length,value:known.length?known.reduce((n,d)=>n+d.value.faction,0):null};});
   const weekly=fsVisualBars(result,'Weekly estimated faction item costs',weekRows.map(w=>[tctDate(w.week)+' / '+w.known+' valued days of '+w.days+' shown',w.value,w.days===7&&w.known===7?'#38bdf8':'#94a3b8']),money);make('small','Monday TCT; grey bars have fewer than seven valued days. Valued days do not establish full log coverage.',weekly,'sx-caption');
   make('p','Partial observed values only; same cached unit prices across the selected period.',result,'sx-caption');return;
  }
  if(mode.value==='former'){
   make('h3','Former-member archive',result);make('p','Only public faction evidence within the selected period. Not included in current-member totals.',result,'sx-caption');
   const former=(data.former||[]).filter(m=>m.name.toLowerCase().includes(q)||String(m.id).includes(q));
   for(const m of former){const v=resourceValuation(m.items||[],prices),card=make('details',null,result,'sx-card fs-member-detail'),h=make('summary',null,card);make('strong',m.name,h);make('p','Last observed '+tctDate(m.lastSeen)+' / '+m.observedDays+' recorded membership days',h,'sx-caption');make('p','Captured faction value '+money(v.faction)+' / Observed hits '+fmt(m.hits)+' / War hits '+fmt(m.warHits),card,'sx-caption');for(const i of m.items||[])breakdown(card,i)}
   if(!former.length)make('p','No matching former members in recorded roster history.',result,'sx-caption');return;
  }
  const list=resourceMemberRows(members,prices).filter(row=>resourceRowMatches(row,filter.value)&&(String(row.member.name).toLowerCase().includes(q)||String(row.member.id).includes(q))).sort((a,b)=>resourceCompareRows(a,b,sort.value,reverse));
  count.textContent=list.length+' / '+members.length+' members shown / totals cover current faction';
  if(!list.length){emptyState(result,'No matching members','Try adjusting the expenditure filters.');return;}
  const valueKey=['faction','personal','factionUnits','personalUnits','unpriced','unknown'].includes(sort.value)?sort.value:'faction';
  const labels={faction:'Estimated faction item value',personal:'Estimated own item value',factionUnits:'Faction-funded units',personalUnits:'Personally funded units',unpriced:'Unpriced units',unknown:'Unknown-source uses'};
  const top=list.filter(r=>Number.isFinite(r.value[valueKey])).sort((a,b)=>b.value[valueKey]-a.value[valueKey]).slice(0,5);
  if(top.length)fsVisualBars(result,'Top '+top.length+' / '+labels[valueKey],top.map(r=>[r.member.name,r.value[valueKey],valueKey==='personal'||valueKey==='personalUnits'?'#a78bfa':'#38bdf8']),['faction','personal'].includes(valueKey)?money:fmt);
  if(memberLayout==='table'){
   make('p','Estimated replacement values, not confirmed spending. Priced units / recorded sourced units shown below each cost; missing prices are excluded.',result,'sx-caption');
   const wrap=mobileTableWrap(result,'Member expenditure and contribution comparison'),table=make('table',null,wrap,'fs-roster-table fs-wide-table fs-roster-compare'),head=make('tr',null,make('thead',null,table));
   for(const [key,label] of [['name','Member'],['faction','Faction value'],['personal','Own value'],['unpriced','Unpriced units'],['unknown','Unknown source'],['gym','Gym gain'],['hits','Hits'],['warHits','War hits']]){const th=make('th',null,head);th.scope='col';button(label+(sort.value===key?' *':''),th,()=>{if(!fresh())return;reverse=sort.value===key?!reverse:false;sort.value=key;draw()});}
   const body=make('tbody',null,table);
   for(const {member:m,value:v} of list){const tr=make('tr',null,body),name=make('td',null,tr);link(m.name,'profiles.php?XID='+m.id,name);circleMemberButton(name,m.id,'circle_resources',fresh,'Intel');
    for(const key of ['faction','personal']){const td=make('td',null,tr),cost=make('strong',money(v[key]),td);cost.style.color=v[key]===null?'#a6b9cb':key==='faction'?'#38bdf8':'#a78bfa';const priced=v[key+'Priced'],units=v[key+'Units'];make('div',fmt(priced)+' / '+fmt(units)+' units',td,'sx-caption');td.dataset.tone=priced<units?'warn':v[key]===null?'unknown':'normal';}
    for(const [n,tone] of [[v.unpriced,v.unpriced?'warn':'normal'],[v.unknown,v.unknown?'warn':'normal'],[m.gymGain,Number.isFinite(m.gymGain)?'good':'unknown'],[m.hits,Number.isFinite(m.hits)?'normal':'unknown'],[m.warHits,Number.isFinite(m.warHits)?'normal':'unknown']]){const td=make('td',fmt(n),tr);td.dataset.tone=tone;}
   }return;
  }
  for(const {member:m,value:v} of list){
   const card=make('details',null,result,'sx-card fs-member-detail fs-circle-member fs-player-card');
   const head=fsPlayerSummary(card,m.name,v.unpriced?v.unpriced+' unpriced units':'Captured item expenditure','Faction '+money(v.faction),'Own '+money(v.personal),v.unpriced?'warn':'neutral');
   const activity=make('span',null,head,'sx-caption fs-player-secondary fs-resource-member-metrics');for(const [label,value] of [['Gym gain',m.gymGain],['Hits',m.hits],['War hits',m.warHits]]){const cell=make('span',null,activity);make('small',label,cell);make('strong',fmt(value),cell);}
   card.ontoggle=()=>{if(!card.open||!fresh()||card.childElementCount>1)return;const body=make('div',null,card);circleMemberButton(body,m.id,'circle_resources',fresh);link('Torn profile','profiles.php?XID='+m.id,body);
    for(const i of m.items||[])breakdown(body,i);
    if(!m.items?.length)make('p','No captured item use; not confirmed zero.',body,'sx-caption');
    fsReadableMetrics(body,[['Armory points',fmt(m.armoryPoints)],['Logged points',fmt(m.loggedPoints)],['Attack wins',fmt(m.wins)],['Captured gym gains',fmt(m.gymGain)]]);
    make('p','Last activity-log sync: '+(m.logSync?.at?stamp(m.logSync.at):'Unknown'),body,'sx-caption');
    
    make('p','Expenditure and contribution are separate measures, not an efficiency or fairness ranking.',body,'sx-caption');
   };
  }
 }
 search.oninput=draw;sort.onchange=()=>{reverse=false;draw()};filter.onchange=draw;draw();
 fsUiExplain(parent,'How costs are calculated','Estimated replacement values for current members; missing or unpriced evidence may affect totals.',['Current-member totals exclude former members.','Unknown sources, unpriced items, withdrawals and points are excluded.','Matching daily faction-item observations use the larger count, not their sum.','Unmatched item names may affect totals.']);
}
