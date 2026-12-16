// Consecutive completed TCT weeks, using only fully verified eligible-day outcomes.
function fsUiWeeklyProgress(trends,now=Date.now()){
 const day=86400000,week=7*day,today=Math.floor(now/day)*day;
 const rows=Array.isArray(trends)?trends.filter(w=>Number.isSafeInteger(w?.start)&&w.start%day===0&&w.start+week<=today).sort((a,b)=>b.start-a.start):[];
 const recent=rows[0],prior=rows[1];
 const rate=w=>w&&Number.isInteger(w.eligible)&&w.eligible>0&&w.eligible<=7&&Number.isInteger(w.met)&&w.met>=0&&Number.isInteger(w.missed)&&w.missed>=0&&w.met+w.missed===w.eligible&&w.unknown===0&&w.unverified===0?100*w.met/w.eligible:null;
 const consecutive=!!(recent&&prior&&recent.start-prior.start===week);
 const before=consecutive?rate(prior):null,after=consecutive?rate(recent):null;
 return {prior,recent,before,after,delta:before!==null&&after!==null?after-before:null};
}
function fsUiDrawWeeklyProgress(parent,model){
 const row=make('div',null,parent,'fs-history-war-row fs-ui-comparison-row');
 const top=make('div',null,row,'fs-history-war-head');make('strong','Completed-week comparison',top);
 if(model.delta===null){make('p','Two consecutive fully verified weeks required.',row,'sx-caption');return row;}
 const delta=Math.round(model.delta*10)/10;
 fsUiComparisonValues(row,'Previous week',Math.round(model.before)+'%','Latest week',Math.round(model.after)+'%',(delta>0?'+':'')+delta+' pp',delta>0?'sx-good':delta<0?'sx-warn':'sx-caption');
 make('small',tctDate(model.prior.start)+': '+model.prior.met+'/'+model.prior.eligible+' days; '+tctDate(model.recent.start)+': '+model.recent.met+'/'+model.recent.eligible+' days',row,'sx-caption');
 return row;
}
function renderTrendWeeks(parent,trends){
 if(!Array.isArray(trends)||!trends.length)return;
 const card=make('section',null,parent,'sx-card fs-week-trends');make('h3','Four-week performance trend',card);
 fsUiDrawWeeklyProgress(card,fsUiWeeklyProgress(trends));
 chartKey(card,[['Met','#4ade80'],['Missed','#fbbf24'],['Unverified / other','#526176']]);
 for(const w of trends){
  const row=make('section',null,card,'fs-trend-week-row'),top=make('div',null,row,'fs-trend-week-head');make('strong',tctDate(w.start),top);
  const total=w.eligible,known=Number.isFinite(w.met)&&Number.isFinite(w.missed)?w.met+w.missed:null;
  const comparable=Number.isFinite(total)&&total>0&&Number.isFinite(known)&&known===total&&w.met>=0&&w.missed>=0;
  make('strong',comparable?Math.round(100*w.met/total)+'% met':'Not comparable',top,comparable?'sx-accent':'sx-caption');
  const counts=make('div',null,row,'fs-trend-counts');for(const [label,value,tone] of [['Met',w.met,'good'],['Missed',w.missed,'warn'],['Insufficient',w.unknown,'neutral'],['Unknown phase',w.unverified,'neutral'],['Excluded',w.excluded,'neutral']]){const cell=make('div',null,counts);cell.dataset.tone=tone;make('strong',Number.isFinite(value)?fmt(value):'?',cell);make('small',label,cell,'sx-caption');}
  if(Number.isFinite(total)&&total>0&&Number.isFinite(known)&&known<=total&&w.met>=0&&w.missed>=0){const bar=make('div',null,row,'fs-trend-week-bar');bar.setAttribute('role','img');bar.setAttribute('aria-label',w.met+' met, '+w.missed+' missed, '+(total-known)+' without verified outcome');for(const [n,color] of [[w.met,'#4ade80'],[w.missed,'#fbbf24']]){const seg=make('span',null,bar);seg.style.background=color;seg.style.width=(100*n/total)+'%';}make('p',known+' / '+total+' days with a verified outcome',row,'sx-caption')}else make('p','Eligible-day outcome coverage unavailable',row,'sx-caption');
 }
}
