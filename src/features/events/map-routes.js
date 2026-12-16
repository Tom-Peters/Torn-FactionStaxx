// BEGIN CHRISTMAS MANUAL COORDINATE GUIDE
function fsCtCoordinate(raw){
 if(typeof raw!=='string'||raw.length>30)return null;
 const match=raw.trim().match(/^(-?\d{1,6})\s*,\s*(-?\d{1,6})$/);
 return match?{x:Number(match[1]),y:Number(match[2])}:null;
}
function fsCtCoordinateDirection(from,to,axis,sameMap){
 if(sameMap!==true||!['down','up'].includes(axis)||!from||!to||![from.x,from.y,to.x,to.y].every(n=>Number.isSafeInteger(n)&&Math.abs(n)<=999999))return null;
 const dx=to.x-from.x,dy=to.y-from.y;
 const screenY=axis==='down'?dy:-dy;
 const horizontal=dx>0?'Right':dx<0?'Left':'',vertical=screenY>0?'Down':screenY<0?'Up':'';
 const direction=[vertical,horizontal].filter(Boolean).join(' + ')||'Same coordinates';
 return {dx,dy,direction,horizontal:Math.abs(dx),vertical:Math.abs(dy),gridDistance:Math.abs(dx)+Math.abs(dy)};
}
function fsCtCoordinateTargets(text,from,axis,sameMap){
 if(typeof text!=='string'||text.length>2000)return null;
 const lines=text.split('\n').map(s=>s.trim()).filter(Boolean);
 if(!lines.length||lines.length>20)return null;
 const rows=[],seen=new Set();
 for(const line of lines){
  const parts=line.split('|');
  if(parts.length!==2||!parts[0].trim()||parts[0].trim().length>60)return null;
  const label=parts[0].trim(),target=fsCtCoordinate(parts[1]),d=fsCtCoordinateDirection(from,target,axis,sameMap);
  if(!d)return null;
  const key=target.x+','+target.y;
  if(seen.has(key))return null;
  seen.add(key);rows.push({label,target,...d});
 }
 return rows.sort((a,b)=>a.gridDistance-b.gridDistance||a.label.localeCompare(b.label));
}
function renderChristmasCoordinateGuide(parent,active){
 const card=make('details',null,parent,'sx-card fs-christmas-coordinate-guide');make('summary','Coordinate direction calculator',card);
 make('p','Manually enter coordinates shown by Torn or confirmed on your current map. Nothing is read from hidden game data. Directions and grid distances are arithmetic, not walkable routes or live loot positions.',card,'sx-caption');
 const l=make('label','Your current coordinates (x, y)',card,'sx-field'),from=make('input',null,l);from.type='text';from.maxLength=30;from.placeholder='70, 20';
 const t=make('label','Targets (name | x, y; one per line)',card,'sx-field'),targets=make('textarea',null,t);targets.rows=4;targets.maxLength=2000;targets.placeholder='Gift | 73, 24\nChest | 68, 20';targets.style.cssText='width:100%;box-sizing:border-box';
 const axisLabel=make('label','Confirmed map Y-axis direction',card,'sx-field'),axis=make('select',null,axisLabel);
 for(const [value,label] of [['','Choose the map convention'],['down','Increasing Y moves down'],['up','Increasing Y moves up']]){const option=make('option',label,axis);option.value=value;}
 const confirmLabel=make('label',null,card,'sx-row'),sameMap=make('input',null,confirmLabel);sameMap.type='checkbox';make('span','All coordinates are on the same current map',confirmLabel);
 const result=make('div',null,card,'sx-card');result.setAttribute('role','status');
 const clear=()=>{result.replaceChildren();make('p','Enter and confirm coordinates to calculate. Recalculate after moving.',result,'sx-caption');};
 for(const input of [from,targets,axis,sameMap]){input.addEventListener('input',clear);input.addEventListener('change',clear);}
 button('Calculate directions',card,e=>{
  if(!e.isTrusted||!active())return;
  clear();const rows=fsCtCoordinateTargets(targets.value,fsCtCoordinate(from.value),axis.value,sameMap.checked);
  if(!rows){result.textContent='Check coordinate pairs, duplicate target positions, same-map confirmation and axis direction.';return;}
  result.replaceChildren();make('strong','Closest by grid distance (not route length)',result);
  for(const row of rows){
   const line=make('div',null,result,'sx-card');make('strong',row.label+' | '+row.target.x+', '+row.target.y,line);
   make('p',row.direction+' | '+row.horizontal+' horizontal, '+row.vertical+' vertical',line,'sx-caption');
   make('small',row.gridDistance+' grid units; obstacles and paths unknown',line,'sx-caption');
  }
 }).style.minHeight='44px';
 button('Reset coordinates',card,()=>{if(active()){from.value=targets.value=axis.value='';sameMap.checked=false;clear();}}).style.minHeight='44px';
 clear();
}
// END CHRISTMAS MANUAL COORDINATE GUIDE
// BEGIN CHRISTMAS SAVED MAP ROUTES
function fsCtRouteName(raw){
 if(typeof raw!=='string'||raw.length>80||/[\x00-\x1f\x7f]/.test(raw))return null;
 return raw.trim().replace(/ +/g,' ')||null;
}
function fsCtCheckpointKey(row){return row.target.x+','+row.target.y;}
function fsCtRoutePlans(raw,year){
 if(!Number.isInteger(year)||raw?.year!==year||!Array.isArray(raw.maps)||raw.maps.length>20)return null;
 const maps=[],seen=new Set();
 for(const entry of raw.maps){
  const map=fsCtRouteName(entry?.map),axis=entry?.axis,targets=entry?.targets;
  if(!map||!['up','down'].includes(axis)||typeof targets!=='string'||/[\r\x00-\x08\x0b-\x1f\x7f]/.test(targets)||!fsCtCoordinateTargets(targets,{x:0,y:0},axis,true)||seen.has(map.toLowerCase()))return null;
  seen.add(map.toLowerCase());
  const points=fsCtCoordinateTargets(targets,{x:0,y:0},axis,true),ids=new Set(points.map(fsCtCheckpointKey)),completed=entry.completed===undefined?[]:entry.completed;
  if(!Array.isArray(completed)||completed.length>points.length||new Set(completed).size!==completed.length||completed.some(id=>!ids.has(id)))return null;
  maps.push({map,axis,targets:targets.split('\n').map(l=>l.trim()).filter(Boolean).join('\n'),completed:[...completed].sort(),source:'manual'});
 }
 return {year,maps:maps.sort((a,b)=>a.map.localeCompare(b.map))};
}
function fsCtRouteKeepProgress(previous,next){
 if(!previous||!next||previous.axis!==next.axis||previous.map.toLowerCase()!==next.map.toLowerCase())return [];
 const old=fsCtCoordinateTargets(previous.targets,{x:0,y:0},previous.axis,true),points=fsCtCoordinateTargets(next.targets,{x:0,y:0},next.axis,true);
 if(!old||!points)return [];
 const names=new Map(old.map(row=>[fsCtCheckpointKey(row),row.label]));
 return (previous.completed||[]).filter(id=>points.some(row=>fsCtCheckpointKey(row)===id&&names.get(id)===row.label));
}
function fsCtRouteOrder(plan,from,axis,sameMap){
 if(!plan||plan.axis!==axis||sameMap!==true)return null;
 let left=fsCtCoordinateTargets(plan.targets,from,axis,true);
 if(!left)return null;
 const completed=plan.completed??[];
 if(!Array.isArray(completed)||new Set(completed).size!==completed.length||completed.some(id=>!left.some(row=>fsCtCheckpointKey(row)===id)))return null;
 left=left.filter(row=>!completed.includes(fsCtCheckpointKey(row)));
 const steps=[];let total=0,current=from;
 while(left.length){
  const ranked=left.map(row=>({label:row.label,target:row.target,...fsCtCoordinateDirection(current,row.target,axis,true)})).sort((a,b)=>a.gridDistance-b.gridDistance||a.label.localeCompare(b.label)||a.target.x-b.target.x||a.target.y-b.target.y);
  const next=ranked[0];total+=next.gridDistance;steps.push({...next,total});
  current=next.target;left=ranked.slice(1);
 }
 return {steps,total};
}
function fsCtRouteProgressView(plan,filter='all'){
 if(!plan)return null;
 const points=fsCtCoordinateTargets(plan.targets,{x:0,y:0},plan.axis,true);
 if(!points)return null;
 const completed=plan.completed??[];
 if(!Array.isArray(completed)||new Set(completed).size!==completed.length||completed.some(id=>!points.some(point=>fsCtCheckpointKey(point)===id)))return null;
 const mode=['all','remaining','completed'].includes(filter)?filter:'all';
 const rows=points.map(point=>({...point,id:fsCtCheckpointKey(point),done:completed.includes(fsCtCheckpointKey(point))}));
 return {total:rows.length,done:completed.length,remaining:rows.length-completed.length,rows:rows.filter(row=>mode==='all'||(mode==='completed'?row.done:!row.done)).sort((a,b)=>Number(a.done)-Number(b.done)||a.label.localeCompare(b.label))};
}
function renderChristmasSavedRoutes(parent,active,member,year){
 const key='factionstaxx-christmas-map-routes-v1:'+member+':'+year;
 const card=make('details',null,parent,'sx-card');card.classList.add('fs-ct-saved-route');make('summary','Saved map route planner',card);
 make('p','Save up to 20 maps with 20 manually entered checkpoints each. Historical coordinates must be rechecked. This is a nearest-next geometric estimate, not an optimal route, live position or obstacle-aware path. No game movement or collection.',card,'sx-caption');
 const picker=make('select',null,card);picker.setAttribute('aria-label','Saved map routes');picker.style.cssText='width:100%;min-width:0;min-height:44px';
 const field=(title,tag,max)=>{const l=make('label',title,card,'sx-field'),i=make(tag,null,l);i.maxLength=max;i.style.cssText='width:100%;box-sizing:border-box';return i;};
 const map=field('Map name','input',80),targets=field('Checkpoints (name | x, y)','textarea',2000),from=field('Current coordinates (not saved)','input',30);
 targets.rows=4;targets.placeholder='Checkpoint | 73, 24';
 const axisRow=make('label','Map Y-axis direction',card,'sx-field'),axis=make('select',null,axisRow);
 for(const [id,label] of [['','Choose convention'],['down','Increasing Y moves down'],['up','Increasing Y moves up']]){const o=make('option',label,axis);o.value=id;}
 const cl=make('label',null,card,'sx-row'),confirm=make('input',null,cl);confirm.type='checkbox';make('span','I checked the map, coordinates and axis for this route',cl);
 const note=make('p',null,card,'sx-caption');note.setAttribute('role','status');const result=make('div',null,card);
 const progress=make('section',null,card,'sx-card');make('strong','Saved checkpoint progress (manual)',progress);
 const progressFilter=make('select',null,progress);progressFilter.setAttribute('aria-label','Filter saved checkpoints');progressFilter.style.cssText='width:100%;min-height:44px';
 for(const [id,label] of [['remaining','Remaining checkpoints'],['all','All checkpoints'],['completed','Completed checkpoints']]){const option=make('option',label,progressFilter);option.value=id;}
 const progressRows=make('div',null,progress);
 const current=()=>active()&&verified?.id===member&&fsSeasonalContext().event.year===year;
 const read=()=>{try{const raw=localStorage.getItem(key);return raw===null?{year,maps:[]}:fsCtRoutePlans(JSON.parse(raw),year)}catch{return null}};
 function invalidate(){confirm.checked=false;result.replaceChildren();}
 function paintProgress(data){
  progressRows.replaceChildren();
  const p=data?.maps.find(p=>p.map===picker.value);
  if(!p){make('p',data?'Select a saved map to mark checkpoints.':'Saved maps unavailable.',progressRows,'sx-caption');return;}
  const view=fsCtRouteProgressView(p,progressFilter.value);
  if(!view){make('p','Invalid saved checkpoint progress.',progressRows,'sx-caption');return;}
  make('p',p.map+' | '+view.done+' / '+view.total+' manually completed | '+view.remaining+' remaining',progressRows,'sx-caption');
  const bar=make('progress',null,progressRows);bar.max=view.total;bar.value=view.done;bar.setAttribute('aria-label',p.map+' completed checkpoints');bar.style.width='100%';
  if(!view.rows.length)make('p',view.remaining===0&&progressFilter.value==='remaining'?'All saved checkpoints marked complete.':'No checkpoints match this filter.',progressRows,'sx-caption');
  for(const point of view.rows){
   const {id,done}=point,line=make('div',null,progressRows,'sx-card');
   line.style.cssText='display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px;align-items:center';
   const info=make('div',null,line);make('strong',point.label,info);make('div',id+' | '+(done?'Completed':'Remaining'),info,'sx-caption');
   const b=button(done?'Mark incomplete':'Mark completed',line,e=>{
    if(!e.isTrusted||!current()||picker.value!==p.map)return;
    const latest=read(),stored=latest?.maps.find(x=>x.map===p.map);
    if(!stored||JSON.stringify(stored)!==JSON.stringify(p)){note.textContent='Saved checkpoints changed. Reload before editing.';list(p.map);return;}
    const completed=done?p.completed.filter(x=>x!==id):[...p.completed,id];
    const next=fsCtRoutePlans({year,maps:latest.maps.map(x=>x.map===p.map?{...x,completed}:x)},year);
    if(!next)return;
    try{localStorage.setItem(key,JSON.stringify(next));invalidate();list(p.map);note.textContent='Manual checkpoint progress saved.';}catch{note.textContent='Unable to save progress.';}
   });b.style.cssText='min-height:44px;max-width:120px;white-space:normal;padding:4px';b.setAttribute('aria-pressed',String(done));
  }
 }
 function list(selected=''){const data=read();picker.replaceChildren();const opt=make('option','Choose a saved map',picker);opt.value='';for(const p of data?.maps||[]){const v=fsCtRouteProgressView(p),o=make('option',p.map+(v?' | '+v.remaining+' remaining':''),picker);o.value=p.map;}picker.value=selected;paintProgress(data);return data;}
 function load(){if(!current())return;const p=read()?.maps.find(p=>p.map===picker.value);map.value=p?.map??'';axis.value=p?.axis??'';targets.value=p?.targets??'';from.value='';invalidate();note.textContent=p?'Loaded manual checkpoints. Recheck before calculating.':'';}
 picker.onchange=()=>{load();paintProgress(read());};progressFilter.onchange=()=>{if(current())paintProgress(read());};card.addEventListener('toggle',()=>{if(card.open&&current())list(picker.value)});
 for(const input of [map,targets,from,axis])input.addEventListener('input',invalidate);
 confirm.addEventListener('change',()=>result.replaceChildren());
 button('Save map checkpoints',card,e=>{
  if(!e.isTrusted||!current())return;
  const data=read(),name=fsCtRouteName(map.value);
  if(!data||!name){note.textContent='Check map name or saved data.';return;}
  const old=data.maps.find(p=>p.map.toLowerCase()===name.toLowerCase()),draft={map:name,axis:axis.value,targets:targets.value};
  const next=fsCtRoutePlans({year,maps:[...data.maps.filter(p=>p!==old),{...draft,completed:fsCtRouteKeepProgress(old,draft)}]},year);
  if(!next){note.textContent='Check the coordinate format, duplicate positions, axis and map limit.';return;}
  const before=JSON.stringify(data);
  if(old&&!window.confirm('Replace saved checkpoints for '+old.map+'?'))return;
  if(!current()||JSON.stringify(read())!==before){note.textContent='Saved routes changed. Reload and retry.';return;}
  try{localStorage.setItem(key,JSON.stringify(next));list(name);invalidate();note.textContent='Manual checkpoints saved locally.';}catch{note.textContent='Unable to save map checkpoints.';}
 }).style.minHeight='44px';
 button('Remove selected map',card,e=>{
  if(!e.isTrusted||!current()||!picker.value)return;
  const data=read(),name=picker.value;if(!data||!data.maps.some(p=>p.map===name)||!window.confirm('Remove saved checkpoints for '+name+'?'))return;
  if(!current()||JSON.stringify(read())!==JSON.stringify(data))return;
  try{localStorage.setItem(key,JSON.stringify({year,maps:data.maps.filter(p=>p.map!==name)}));list();load();note.textContent='Saved map removed.';}catch{note.textContent='Unable to remove map.';}
 }).style.minHeight='44px';
 button('Plan manual checkpoint order',card,e=>{
  if(!e.isTrusted||!current())return;
  result.replaceChildren();const name=fsCtRouteName(map.value),plan=name?fsCtRoutePlans({year,maps:[{map:name,axis:axis.value,targets:targets.value}]},year)?.maps[0]:null;
  const stored=plan&&read()?.maps.find(p=>p.map.toLowerCase()===plan.map.toLowerCase()&&p.axis===plan.axis&&p.targets===plan.targets);
  const route=fsCtRouteOrder(stored||plan,fsCtCoordinate(from.value),axis.value,confirm.checked);
  if(!route){note.textContent='Enter current coordinates and confirm all checkpoints are on the same map.';return;}
  note.textContent='Manual geometric plan for '+name+'. '+(stored?stored.completed.length+' completed checkpoints excluded. ':'Unsaved or changed plan; all checkpoints included. ')+'Recalculate after moving.';
  if(!route.steps.length){make('p','All saved checkpoints marked complete.',result,'sx-caption');return;}
  make('strong',route.total+' grid units (not walkable distance)',result);
  for(const [i,step] of route.steps.entries()){
   const line=make('div',null,result,'sx-card');make('strong',(i+1)+'. '+step.label+' | '+step.target.x+', '+step.target.y,line);
   make('small',step.direction+' | '+step.gridDistance+' grid units from previous point',line,'sx-caption');
  }
 }).style.minHeight='44px';
 list();
}
// END CHRISTMAS SAVED MAP ROUTES
