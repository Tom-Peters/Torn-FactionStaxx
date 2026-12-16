// Compare identical current-roster members on two completed TCT days, per metric.
function fsUiDailyActivityComparison(sheets,memberIds,end,today){
 const latest=Math.min(end,today-86400),previous=latest-86400;
 const result={latest,previous,metrics:[]};
 const ids=new Set(memberIds);
 for(const [key,label] of [['gym','Gym energy'],['trains','Gym trains'],['attacks','Attacks'],['rankedHits','War hits']]){
  const a=sheets.get(latest),b=sheets.get(previous),values=(sheet)=>{
   const rows=new Map();if(!sheet||sheet.hasData===false||!Array.isArray(sheet.players))return rows;
   // Partial combat totals cannot support a like-for-like attack comparison.
   if((key==='attacks'||key==='rankedHits')&&sheet.attacksComplete!==true)return rows;
   for(const p of sheet.players)if(ids.has(p.id)&&Number.isFinite(p[key])&&p[key]>=0)rows.set(p.id,p[key]);
   return rows;
  };
  const x=values(a),y=values(b),paired=[...x.keys()].filter(id=>y.has(id));
  const before=paired.length?paired.reduce((n,id)=>n+y.get(id),0):null,after=paired.length?paired.reduce((n,id)=>n+x.get(id),0):null;
  result.metrics.push({key,label,before,after,delta:paired.length?after-before:null,percent:before>0?(after-before)/before*100:null,known:paired.length,total:ids.size});
 }
 return result;
}
// Shared read-only comparison layout; preserve explicit unknowns and neutral descriptive deltas.
function fsUiComparisonValues(parent,beforeLabel,before,afterLabel,after,change,tone='sx-caption'){
 const grid=make('dl',null,parent,'fs-ui-comparison-values');
 for(const [label,value,cls] of [[beforeLabel,before,''],[afterLabel,after,''],['Change',change,tone]]){
  const cell=make('div',null,grid);make('dt',label,cell);make('dd',value,cell,cls);
 }
 return grid;
}
function fsUiDrawDailyActivityComparison(host,comparison){
 const group=make('section',null,host,'fs-history-war-list fs-ui-comparison');
 make('h3','Daily activity comparison',group);
 const date=day=>new Date(day*1000).toISOString().slice(0,10);
 make('p',date(comparison.previous)+' to '+date(comparison.latest)+' TCT / completed days only',group,'sx-caption');
 for(const m of comparison.metrics){
  const row=make('div',null,group,'fs-history-war-row fs-ui-comparison-row'),top=make('div',null,row,'fs-history-war-head');
  make('strong',m.label,top);make('small',m.known+'/'+m.total+' paired members',top,'sx-caption');
  if(!m.known){make('p','Comparable evidence unavailable',row,'sx-caption');continue;}
  const delta=(m.delta>0?'+':'')+fmt(m.delta),pct=m.percent===null?'': ' ('+(m.percent>0?'+':'')+m.percent.toFixed(1)+'%)';
  fsUiComparisonValues(row,'Previous day',fmt(m.before),'Latest day',fmt(m.after),delta+pct);
 }
 make('p','Only members with known values on both days are compared. Changes are descriptive, not performance ratings; incomplete combat feeds are excluded.',group,'sx-caption');
}
