function profileStatModel(stats,gym,now=Date.now()){
 const evidence=statEvidence(stats,now),hasSnapshot=evidence.key!=='unknown';
 const metric=n=>Number.isFinite(n)&&n>=0?n:null;
 const rows=[['strength','STR'],['defense','DEF'],['speed','SPD'],['dexterity','DEX']].map(([key,label])=>({label,current:hasSnapshot?metric(stats[key]):null,gain:metric(gym?.gains?.[key])}));
 return {evidence,total:hasSnapshot?metric(stats.total):null,gain:metric(gym?.total),rows};
}
function compactProfileStats(parent,data,daysRange,prefs=null){
 const model=profileStatModel(data.stats,data.gymGains),ev=model.evidence,gym=data.gymGains;
 const heading=make('h3','Battle stats & gym growth',parent);
 const evidence=make('div',null,parent,'fs-profile-evidence');
 const tile=(label,value,note,tone)=>{const c=make('div',null,evidence);make('span',label,c,'sx-caption');const v=make('strong',value,c);v.dataset.tone=tone;make('div',note,c,'sx-caption')};
 tile('Verified total',fmt(model.total),({fresh:'Fresh',delayed:'Delayed',stale:'Stale',unknown:'Unknown'})[ev.key]+' / '+ev.label,ev.key==='fresh'?'good':ev.key==='unknown'?'unknown':'warn');
 const health=gymHealthLabel(gym?.health);
 tile('Logged gains / '+daysRange+'d',model.gain===null?fmt(null):'+'+fmt(model.gain),health.label,model.gain===null?'unknown':'good');
 const table=make('table',null,parent,'fs-profile-compare'),head=make('tr',null,make('thead',null,table));
 for(const label of ['Stat','Verified snapshot','Gym log gain']){const th=make('th',label,head);th.scope='col'}
 const body=make('tbody',null,table);
 for(const row of model.rows){
  const tr=make('tr',null,body),name=make('th',row.label,tr);name.scope='row';
  const current=make('td',fmt(row.current),tr);current.dataset.tone=row.current===null?'unknown':'normal';if(Number.isFinite(row.current)&&Number.isFinite(model.total)&&model.total>0){const track=make('div',null,current,'fs-stat-bar');track.setAttribute('aria-hidden','true');const fill=make('span',null,track);fill.style.width=Math.max(0,Math.min(100,100*row.current/model.total))+'%';track.title='Share of verified total stats';}
  const gain=make('td',row.gain===null?fmt(null):'+'+fmt(row.gain),tr);gain.dataset.tone=row.gain===null?'unknown':row.gain>0?'good':'normal';
 }
 make('p','Stat changes and logged gym gains are separate. Missing values are unknown.',parent,'sx-caption');
 const detail=make('details',null,parent,'fs-profile-fold');if(prefs)fsUiMemberFold(detail,prefs,'gymLogs');make('summary','Gym logs, efficiency & sync details',detail);renderLoggedGains(detail,gym);
}
function fsProfileDailyRows(days,today,range,key){
 const byDay=new Map();
 for(const d of days){if(!d?.recorded||!Number.isSafeInteger(d.day)||d.day%86400!==0||d.day>today||d.day<=today-range*86400||!Number.isFinite(d[key])||d[key]<0)continue;byDay.set(d.day,d[key]);}
 return Array.from({length:range},(_,i)=>{const day=today-(range-1-i)*86400;return {day:day*1000,value:byDay.get(day)??null};});
}
function fsProfileContributionChart(parent,days,today,range){
 const card=make('section',null,parent,'sx-card fs-profile-contribution-chart');make('h3','Daily contribution',card);
 const options=[['gym','Gym energy','#4ade80'],['hitE','Attack energy','#f87171'],['warE','War energy','#38bdf8'],['friendlyE','Friendly attack energy','#a78bfa'],['hits','Hits','#38bdf8'],['xanax','Xanax','#a78bfa'],['refills','Refills','#38bdf8']];
 const controls=make('div',null,card,'fs-profile-chart-controls'),select=make('select',null,controls);select.setAttribute('aria-label','Contribution chart metric');for(const [key,label] of options){const o=make('option',label,select);o.value=key;}
 const chart=make('div',null,card),draw=()=>{chart.replaceChildren();const [key,label,colour]=options.find(o=>o[0]===select.value)||options[0];const rows=fsProfileDailyRows(days,today,range,key),known=rows.filter(d=>Number.isFinite(d.value));const unit=['gym','hitE','warE','friendlyE'].includes(key)?' E':'',format=v=>fmt(v)+unit;
 const totals=make('div',null,chart,'sx-grid');featureCard(totals,'Captured total',known.length?format(known.reduce((n,d)=>n+d.value,0)):'Unknown');featureCard(totals,'Observed days',known.length+' / '+range);
 fsDailyLine(chart,label,rows,format,colour);};select.onchange=draw;draw();
 make('small','Today is partial. Missing days are not zero; energy categories may overlap.',card,'sx-caption');
}
function fsProfileFacts(parent,items){
 const grid=make('dl',null,parent,'fs-profile-facts');
 for(const [label,value,tone] of items){const cell=make('div',null,grid);make('dt',label,cell);make('dd',value,cell,tone||'');}
 return grid;
}
function fsProfileEvidenceNotes(parent,items){
 const section=make('section',null,parent,'fs-profile-evidence-notes');make('h4','Evidence notes',section);
 const list=make('ul',null,section);for(const item of items)make('li',item,list);return section;
}
