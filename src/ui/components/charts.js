// Evidence-aware charts; caller owns order, units, evidence, and all data access.
// Isolated candidate, no remote dependencies or runtime requests.
function fsCreateChartComponents(doc){
 const evidence=new Set(['verified','stale','missing']),ns='http://www.w3.org/2000/svg';
 function node(tag,cls,text){
  const el=doc.createElement(tag);if(cls)el.className=cls;
  if(text!=null)el.textContent=String(text);return el;
 }
 function svgNode(tag,attrs={}){
  const el=doc.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));return el;
 }
 function mount(host){
  if(!host.closest('#factionstaxx-root .sx-panel'))throw Error('Charts require a FactionStaxx panel');
  host.classList.add('fs-ds-charts');return host;
 }
 function reading(item){
  if(!item||typeof item.label!=='string'||!item.label.trim()||!evidence.has(item.state))throw Error('Invalid chart reading');
  if(item.state==='missing'?item.value!==null:!Number.isFinite(item.value)||Math.abs(item.value)>Number.MAX_SAFE_INTEGER)throw Error('Invalid chart evidence value');
  return {label:item.label,value:item.value,state:item.state};
 }
 function readings(items){
  if(!Array.isArray(items)||items.length>250)throw Error('Expected at most 250 chart readings');
  return items.map(reading);
 }
 function label(item,unit){
  return item.state==='missing'?'No data':String(item.value)+(unit?' '+unit:'')+(item.state==='stale'?' \u00b7 Stale data':' \u00b7 Verified');
 }
 function shell(title,description){
  if(typeof title!=='string'||!title.trim())throw Error('Chart title required');
  const el=node('figure','fs-ds-chart'),caption=node('figcaption','fs-ds-chart-title',title);
  el.append(caption);if(description)el.append(node('p','fs-ds-chart-description',description));return el;
 }
 function exactValues(el,items,unit){
  const details=node('details','fs-ds-chart-values'),list=node('dl','fs-ds-chart-values-list');
  details.append(node('summary','','Exact values'));
  for(const item of items){
   const row=node('div','fs-ds-chart-value-row');row.append(node('dt','',item.label),node('dd','',label(item,unit)));list.append(row);
  }
  if(!items.length)details.append(node('p','fs-ds-chart-description','No readings'));
  else details.append(list);
  el.append(details);
 }
 function trend(title,items,{unit='',compact=false}={}){
  const rows=readings(items),known=rows.filter(x=>x.state!=='missing');
  const el=shell(title,'Ordered readings \u00b7 gaps indicate missing or stale evidence');
  if(!known.length){
   el.append(node('p','fs-ds-chart-empty','No chart data'));exactValues(el,rows,unit);return el;
  }
  const W=320,H=compact?70:160,P=12;
  const low=Math.min(...known.map(x=>x.value)),high=Math.max(...known.map(x=>x.value));
  const x=i=>rows.length===1?W/2:P+(W-2*P)*i/(rows.length-1);
  const y=v=>low===high?H/2:H-P-(H-2*P)*(v-low)/(high-low);
  const svg=svgNode('svg',{viewBox:'0 0 '+W+' '+H,class:'fs-ds-chart-trend','aria-hidden':'true',focusable:'false'});
  svg.append(svgNode('line',{x1:P,y1:H-P,x2:W-P,y2:H-P,class:'fs-ds-chart-axis'}));
  let previous=null;
  rows.forEach((item,i)=>{
   if(item.state==='missing'){previous=null;return;}
   const point={x:x(i),y:y(item.value)};
   if(previous&&item.state==='verified')svg.append(svgNode('line',{x1:previous.x,y1:previous.y,x2:point.x,y2:point.y,class:'fs-ds-chart-segment'}));
   svg.append(svgNode('circle',{cx:point.x,cy:point.y,r:item.state==='stale'?4:2.5,class:'fs-ds-chart-point','data-evidence':item.state}));
   previous=item.state==='verified'?point:null;
  });
  el.append(svg);
  const range=node('p','fs-ds-chart-description','Range: '+low+' to '+high+(unit?' '+unit:''));
  el.append(range);exactValues(el,rows,unit);return el;
 }
 function bars(title,items,{unit=''}={}){
  const rows=readings(items),el=shell(title,'Common zero baseline \u00b7 exact values shown');
  const known=rows.filter(x=>x.state!=='missing');
  if(!known.length)el.append(node('p','fs-ds-chart-empty','No chart data'));
  const low=Math.min(0,...known.map(x=>x.value)),high=Math.max(0,...known.map(x=>x.value)),span=high-low;
  const zero=span?(-low/span)*100:0;
  for(const item of rows){
   const row=node('div','fs-ds-chart-bar-row');row.dataset.evidence=item.state;
   const copy=node('div','fs-ds-chart-bar-copy');
   copy.append(node('strong','',item.label),node('span','',label(item,unit)));row.append(copy);
   if(item.state!=='missing'){
    const track=node('div','fs-ds-chart-track');track.setAttribute('aria-hidden','true');
    const baseline=node('span','fs-ds-chart-baseline');baseline.style.left=zero+'%';track.append(baseline);
    const end=span?((item.value-low)/span)*100:zero;
    const fill=node('span','fs-ds-chart-fill');
    fill.style.left=Math.min(zero,end)+'%';fill.style.width=Math.abs(end-zero)+'%';
    track.append(fill);row.append(track);
   }
   el.append(row);
  }
  return el;
 }
 function progress(title,item,{target,unit=''}={}){
  const row=reading(item);
  if(!Number.isFinite(target)||target<=0||target>Number.MAX_SAFE_INTEGER||(row.value!==null&&row.value<0))throw Error('Invalid progress target or value');
  const el=shell(title,'Target: '+target+(unit?' '+unit:''));el.dataset.evidence=row.state;
  el.append(node('p','fs-ds-chart-progress-value',label(row,unit)));
  if(row.state!=='missing'){
   const track=node('div','fs-ds-chart-track');track.setAttribute('aria-hidden','true');
   const fill=node('span','fs-ds-chart-fill');
   fill.style.left='0%';fill.style.width=(Math.min(row.value/target,1)*100)+'%';track.append(fill);el.append(track);
   el.append(node('p','fs-ds-chart-description',row.value>target?'Above target':row.value===target?'Target reached':'Below target'));
  }
  return el;
 }
 return Object.freeze({mount,line:trend,sparkline:(title,items,options={})=>trend(title,items,{...options,compact:true}),bars,comparison:bars,progress});
}
