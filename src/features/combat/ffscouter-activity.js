function fsFFActivityWindow(type,now=Date.now()){
 const bucket=type==='player'?300:3600;
 return {start:Math.floor(now/86400000)*86400-6*86400,end:Math.floor(now/1000/bucket)*bucket,bucket};
}
function fsFFActivityModel(response,type,id,range){
 const {start,end,bucket}=range,meta=response?.meta;
 const size=(end-start)/bucket;
 if(response?.code!==0||meta?.subject_type!==type||meta.subject_id!==id||meta.start!==start||meta.end!==end||meta.bucket_seconds!==bucket||!Array.isArray(response.buckets)||response.buckets.length>size)throw Error('Invalid FFScouter activity response');
 const byTime=new Map();
 for(const row of response.buckets){
  const ts=row?.ts,value=type==='player'?row?.activity_score:row?.active_players;
  if(!Number.isSafeInteger(ts)||ts<start||ts>=end||(ts-start)%bucket!==0||!Number.isFinite(value)||value<0||(type==='faction'&&!Number.isInteger(value))||byTime.has(ts))continue;
  byTime.set(ts,type==='player'?Number(value>0):value);
 }
 const hours=Array.from({length:24},()=>({days:0,sum:0,known:0}));
 const days=Array.from({length:7},(_,day)=>{
  const dayStart=start+day*86400;
  return {date:new Date(dayStart*1000).toISOString().slice(0,10),hours:hours.map((h,hour)=>{
   const values=Array.from({length:3600/bucket},(_,i)=>{
    const ts=dayStart+hour*3600+i*bucket;
    if(ts>=end)return 'future';
    return byTime.get(ts)??null;
   });
   const returned=values.filter(Number.isFinite),sum=returned.reduce((a,b)=>a+b,0);
   h.days+=Number(sum>0);h.sum+=sum;h.known+=returned.length;
   return {values,sum,known:returned.length};
  })};
 });
 const peak=hours.map((h,i)=>({i,score:type==='player'?h.sum:h.known?h.sum/h.known:0})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.i-b.i)[0];
 return {days,hours,peak,partial:meta.truncated===true||byTime.size<size,returned:byTime.size,start,end,bucket};
}
function renderFFHeatmap(parent,model,type){
 const hourLabel=i=>String(i).padStart(2,'0')+':00';
 const player=type==='player';
 if(!model.returned){make('p',player?'No activity buckets were returned for this period.':'No verified hourly player counts were returned. Activity scores are not player counts.',parent,'sx-caption');return;}
 make('strong',model.peak?'Peak observed hour '+hourLabel(model.peak.i)+' TCT':'No activity sightings returned for this period.',parent);
 make('p',model.days[0].date+' to '+model.days.at(-1).date+' TCT | '+(player?'5-minute sightings':'Hourly observed players')+(model.partial?' | Partial coverage':''),parent,'sx-caption');
 make('p',player?'Each number is the count of five-minute slots with observed activity (0-12), not minutes online.':'Each number is the count of players observed by FFScouter in that hour, not a score. Missing counts are unknown.',parent,'sx-caption');
 make('small','All 24 hours; swipe horizontally on narrow screens. 0 = observed zero; - = no count.',parent,'sx-caption');
 const overview=make('div',null,parent,'fs-activity-block fs-full-day fs-ff-full-day');overview.tabIndex=0;overview.setAttribute('role','region');overview.setAttribute('aria-label','24-hour FFScouter numeric activity');
 const axis=make('div',null,overview,'fs-activity-grid fs-activity-axis');make('small','TCT',axis,'sx-caption');
 for(let i=0;i<24;i++)make('small',String(i).padStart(2,'0'),axis,'sx-caption');
 const detail=make('div',null,parent,'sx-card fs-ff-hour-detail');detail.setAttribute('aria-live','polite');make('small','Select an hour for exact observations.',detail,'sx-caption');
 const maxHourly=player?12:Math.max(1,...model.days.flatMap(d=>d.hours.map(h=>h.sum)));
 for(const day of model.days){
  const row=make('div',null,overview,'fs-activity-grid');make('small',day.date.slice(5),row,'sx-caption');
  day.hours.forEach((hour,i)=>{
   const pending=hour.values.filter(v=>v==='future').length,missing=hour.values.length-hour.known-pending;
   const label=day.date+' '+hourLabel(i)+' TCT | '+(hour.known?(player?hour.sum+' sightings in '+hour.known+' returned slots':hour.sum+' players observed'):'No returned observations')+(missing?' | '+missing+' missing slots':'')+(pending?' | '+pending+' slots outside returned time range':'');
   const b=button(hour.known?String(hour.sum):'-',row,()=>{
    for(const el of overview.querySelectorAll('button'))el.setAttribute('aria-pressed',String(el===b));
    detail.replaceChildren();make('strong',day.date+' '+hourLabel(i)+' TCT',detail);make('p',label,detail,'sx-caption');
    if(player){const band=make('div',null,detail,'fs-scout-heat-band');for(let j=0;j<hour.values.length;j++){const value=hour.values[j],part=make('span',null,band);part.dataset.state=value==='future'?'pending':value===null?'missing':value>0?'seen':'quiet';part.title=hourLabel(i).slice(0,3)+String(j*5).padStart(2,'0')+' TCT: '+part.dataset.state;}}
   });
   b.title=label;b.setAttribute('aria-label',label);b.setAttribute('aria-pressed','false');b.dataset.known=String(hour.known>0);b.dataset.partial=String(missing>0&&hour.known>0);
   if(pending===hour.values.length)b.dataset.state='pending';
   if(hour.known)b.style.backgroundColor='rgba(52,211,153,'+(0.08+0.76*hour.sum/maxHourly)+')';
  });
 }
 const detailed=make('details',null,parent,'fs-ff-detail-table');make('summary',player?'Detailed five-minute observations':'Detailed hourly values',detailed);
 const wrap=mobileTableWrap(detailed,'FFScouter activity heatmap in Torn City Time');
 const table=make('table',null,wrap,'fs-scout-heatmap');
 const heading=make('tr',null,make('thead',null,table));
 make('th','Date (TCT)',heading).scope='col';
 for(let i=0;i<24;i++)make('th',hourLabel(i),heading).scope='col';
 const tbody=make('tbody',null,table);
 const peakCount=Math.max(1,...model.days.flatMap(d=>d.hours.map(h=>h.sum)));
 for(const day of model.days){
  const row=make('tr',null,tbody);make('th',day.date,row).scope='row';
  day.hours.forEach((hour,i)=>{
   const cell=make('td',null,row);
   const pending=hour.values.filter(v=>v==='future').length,missing=hour.values.length-hour.known-pending;
   const label=day.date+' '+hourLabel(i)+' TCT | '+(hour.known?(player?hour.sum+' sightings in '+hour.known+' returned slots':hour.sum+' players observed'):'No returned observations')+(missing?' | '+missing+' missing slots':'')+(pending?' | '+pending+' slots outside returned time range':'');
   cell.title=label;cell.setAttribute('aria-label',label);
   if(player){
    const band=make('div',null,cell,'fs-scout-heat-band');band.setAttribute('aria-hidden','true');
    for(const value of hour.values){const part=make('span',null,band);part.dataset.state=value==='future'?'pending':value===null?'missing':value>0?'seen':'quiet';}
   }else{
    cell.textContent=hour.known?String(hour.sum):pending?'':'?';
    if(hour.sum>0)cell.style.backgroundColor='rgba(52,211,153,'+(0.14+0.56*hour.sum/peakCount)+')';
    else if(pending)cell.dataset.state='pending';
   }
  });
 }
 const footer=make('tr',null,make('tfoot',null,table));make('th','Days with sightings',footer).scope='row';
 for(const h of model.hours)make('td',h.known?String(h.days):'?',footer);
 make('p','Numbers are the primary reading; green shading indicates relative activity. Grey indicates an observed zero or missing evidence as labelled; stripes mark time outside the returned range.',parent,'sx-caption');
}
function renderFFActivity(parent,type,id,name,viewLive){
 const box=make('section',null,parent,'sx-card fs-ff-activity');
 make('h4',type==='faction'?'Faction activity / '+name:name+' activity',box);
 const control=button('Load FFScouter activity',box,()=>void load());
 control.title='Uses your own registered FFScouter key';
 const links=make('p','Source ',box,'sx-caption');
 fsFFExternalLink(links,'FFScouter Activity Tracker','/guides/activity-tracker-storage');
 const output=make('div',null,box),notice=make('p','',output,'sx-caption');notice.setAttribute('role','status');
 const chart=make('div',null,output);
 const live=()=>box.isConnected&&viewLive();
 async function load(){
  if(!validId(id)||!live()||control.disabled)return;
  control.disabled=true;chart.replaceChildren();notice.textContent='Checking your FFScouter access...';
  let access;
  try{
   access=await fsFFPremiumAccess(live);if(!access)return;
   const range=fsFFActivityWindow(type),params=new URLSearchParams({key:access.key,[type==='player'?'target':'faction_id']:String(id),start:String(range.start),end:String(range.end),bucket:String(range.bucket)});
   const response=await fsFFRequest('activity/'+type+'?'+params);
   if(!access.live())return;
   const model=fsFFActivityModel(response,type,id,range);
   renderFFHeatmap(chart,model,type);notice.textContent=access.label+'.';
   control.textContent='Refresh FFScouter activity';
  }catch(e){if(access?access.live():live())fsFFShowNotice(notice,e);}
  finally{control.disabled=false;}
 }
 return control;
}
