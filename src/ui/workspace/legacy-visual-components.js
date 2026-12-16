// Shared visual primitives: unknown values remain unknown, and bars compare like units.
function fsVisualTrack(parent,value,max,color){
 const known=Number.isFinite(value)&&value>=0&&Number.isFinite(max)&&max>=0&&(max>0||value===0);
 const track=make('div',null,parent,'fs-visual-track');track.dataset.known=String(known);track.setAttribute('aria-hidden','true');
 if(known){const fill=make('span',null,track);fill.style.background=color;fill.style.width=(max>0?Math.max(0,Math.min(100,100*value/max)):0)+'%';}
 return track;
}
function fsVisualBars(parent,title,rows,formatter=fmt,maximum=null){
 const board=make('section',null,parent,'fs-visual-board');make('h3',title,board);
 const valid=rows.filter(r=>Number.isFinite(r[1])&&r[1]>=0);
 const max=maximum===null?(valid.length?Math.max(...valid.map(r=>r[1])):null):maximum;
 for(const [label,value,color] of rows){
  const line=make('div',null,board,'fs-visual-line');make('span',label,line);make('strong',Number.isFinite(value)&&value>=0?formatter(value):'Unknown',line);fsVisualTrack(line,value,max,color);
 }
 return board;
}
// A day without evidence is a gap, not a zero or an interpolated observation.
function fsDailyTrend(rows){
 const byDay=new Map();
 for(const r of rows){if(!Number.isFinite(r?.day)||!Number.isFinite(r?.value)||r.value<0)continue;byDay.set(r.day,r.value);}
 const points=[...byDay].sort((a,b)=>a[0]-b[0]).map(([day,value])=>({day,value}));
 const segments=[];for(const p of points){const previous=segments.at(-1)?.at(-1);if(!previous||p.day-previous.day>86400000)segments.push([p]);else segments.at(-1).push(p);}
 return {points,segments};
}
function fsDailyLine(parent,title,rows,formatter=fmt,colour='#38bdf8'){
 const {points,segments}=fsDailyTrend(rows),card=make('section',null,parent,'fs-visual-board fs-daily-line');
 make('h3',title,card);
 if(!points.length){make('small','No captured readings',card,'sx-caption');return card;}
 const first=points[0],last=points.at(-1),lo=Math.min(...points.map(p=>p.value)),hi=Math.max(...points.map(p=>p.value));
 const domain=rows.filter(r=>Number.isFinite(r?.day)).map(r=>r.day),start=Math.min(first.day,...domain),end=Math.max(last.day,...domain);
 const min=lo===hi?Math.max(0,lo-Math.max(1,lo*.01)):lo,max=lo===hi?hi+Math.max(1,hi*.01):hi;
 const x=p=>14+(end===start?0.5:(p.day-start)/(end-start))*272,y=p=>98-(p.value-min)/(max-min)*84;
 const header=make('div',null,card,'fs-chart-topline');const latest=make('div',null,header,'fs-chart-latest');make('small','Latest reading',latest,'sx-caption');make('strong',formatter(last.value),latest);make('small',points.length+' observed day(s)',header,'sx-caption');
 const axis=make('div',null,card,'fs-chart-topline fs-chart-range');make('small','Axis max '+formatter(max),axis,'sx-caption');make('small','Axis min '+formatter(min),axis,'sx-caption');
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 300 112');svg.setAttribute('role','img');svg.setAttribute('aria-label',title+'; '+formatter(first.value)+' to '+formatter(last.value)+'; gaps indicate missing readings; vertical range '+formatter(min)+' to '+formatter(max));card.append(svg);
 function node(tag,attrs){const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));svg.append(n);return n;}
 for(const py of [14,56,98])node('line',{x1:14,x2:286,y1:py,y2:py,stroke:'currentColor','stroke-opacity':'.18','stroke-width':1});
 for(const segment of segments){if(segment.length>1)node('polyline',{points:segment.map(p=>x(p)+','+y(p)).join(' '),fill:'none',stroke:colour,'stroke-width':2.5,'stroke-linecap':'round','stroke-linejoin':'round'});for(const p of segment){const c=node('circle',{cx:x(p),cy:y(p),r:2.6,fill:colour});const t=document.createElementNS('http://www.w3.org/2000/svg','title');t.textContent=tctDate(p.day)+': '+formatter(p.value);c.append(t);}}
 chartDates(card,tctDate(start),tctDate(end));make('small','Observed range | gaps = no reading',card,'sx-caption');
 const readings=make('details',null,card,'fs-chart-readings');make('summary','Exact readings ('+points.length+')',readings);
 const list=make('dl',null,readings,'fs-chart-readings-list');
 for(const point of points){const row=make('div',null,list);make('dt',tctDate(point.day),row);make('dd',formatter(point.value),row);}
 return card;
}
function fsSignedBars(parent,title,rows,formatter=fmt){
 const board=make('section',null,parent,'fs-visual-board fs-signed-board');make('h3',title,board);
 const known=rows.filter(r=>Number.isFinite(r[1])),max=Math.max(1,...known.map(r=>Math.abs(r[1])));
 for(const [label,value,colour] of rows){const line=make('div',null,board,'fs-visual-line');make('span',label,line);make('strong',Number.isFinite(value)?(value>0?'+':'')+formatter(value):'Unknown',line);const track=make('div',null,line,'fs-signed-track');track.dataset.known=String(Number.isFinite(value));track.setAttribute('aria-hidden','true');if(Number.isFinite(value)){const fill=make('span',null,track);fill.style.background=colour;fill.style.width=(Math.abs(value)/max*50)+'%';fill.style.left=value<0?(50-Math.abs(value)/max*50)+'%':'50%';}}
 return board;
}
function fsVisualDetails(parent,label){const d=make('details',null,parent,'sx-card fs-visual-section');make('summary',label,d);return d;}
// Group secondary controls without recreating inputs, handlers, or selected values.
function fsCompactDetails(parent,label,nodes,before=null){
 const d=fsVisualDetails(parent,label);d.classList.add('fs-compact-details');
 if(before)parent.insertBefore(d,before);
 for(const node of nodes)d.append(node);
 return d;
}
// Shared player row; native details keep all supporting evidence accessible.
function fsPlayerSummary(parent,name,status,value,secondary,tone='neutral'){
 const head=make('summary',null,parent,'fs-war-roster-summary fs-player-summary');head.dataset.tone=tone;
 // Shared scan styling; explicit roster colours still take priority.
 const who=make('span',null,head,'fs-war-roster-identity');make('strong',name,who);
 if(status)make('small',status,who,'sx-caption fs-player-status');
 const metric=make('span',null,head,'fs-war-roster-stat');make('strong',value,metric);
 if(secondary)make('small',secondary,metric,'sx-caption');
 return head;
}
