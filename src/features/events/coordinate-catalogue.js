// BEGIN CHRISTMAS LOCATION DIRECTORY
function fsCtLocationDirectory(rows,query='',category='all'){
 const q=typeof query==='string'?query.trim().toLowerCase().slice(0,80):'';
 return rows.map(([name,x,y])=>({name,x,y,category:['Present Pick','Spin the Wheel'].includes(name)?'daily':['Gingerbread Men'].includes(name)?'other':'game',status:'historical'}))
 .filter(row=>(category==='all'||row.category===category)&&(!q||(row.name+' '+row.x+', '+row.y).toLowerCase().includes(q)))
 .sort((a,b)=>a.name.localeCompare(b.name));
}
function renderChristmasLocationDirectory(parent,active){
 const host=make('section',null,parent,'sx-card');host.classList.add('fs-ct-location-directory');
 make('strong','Historical location directory',host);
 make('p','Official map references only; source year not verified. None of these locations is confirmed for 2026. Search or use as a reference, then independently check Torn before entering a saved checkpoint.',host,'sx-caption');
 const search=make('input',null,host);search.type='search';search.maxLength=80;search.placeholder='Search name or coordinates';search.setAttribute('aria-label','Search historical locations');
 const filter=make('select',null,host);filter.setAttribute('aria-label','Location category');
 for(const [key,label] of [['all','All locations'],['game','Mini-games'],['daily','Daily reward locations'],['other','Other references']]){const opt=make('option',label,filter);opt.value=key;}
 const results=make('div',null,host);results.setAttribute('aria-live','polite');
 function draw(){
  const rows=fsCtLocationDirectory(fsChristmasLocations,search.value,filter.value);
  results.replaceChildren();make('small',rows.length+' historical references | 0 verified for 2026',results,'sx-caption');
  for(const row of rows){const line=make('div',null,results,'sx-card');make('strong',row.name,line);make('p',row.x+', '+row.y+' | Historical - unverified',line,'sx-caption');}
 }
 search.oninput=filter.onchange=()=>{if(active())draw();};draw();
}
// END CHRISTMAS LOCATION DIRECTORY
// BEGIN CHRISTMAS COORDINATE CATALOGUE
const fsCtCatalogueCategories=Object.freeze(['game','daily','npc','landmark','other']);
function fsCtCatalogueText(raw,max){
 if(typeof raw!=='string'||raw.length>max||/[\x00-\x1f\x7f]/.test(raw))return null;
 return raw.trim().replace(/ +/g,' ')||null;
}
function fsCtCatalogueIdentity(row){return JSON.stringify([row.map.toLowerCase(),row.name.toLowerCase()]);}
function fsCtCatalogue(raw,year,now,keepReview=false){
 if(!Number.isInteger(year)||year<2000||year>9998||!Number.isFinite(now)||raw?.version!==1||raw.year!==year||!Array.isArray(raw.locations)||raw.locations.length>200)return null;
 const locations=[],ids=new Set();
 for(const entry of raw.locations){
  const map=fsCtCatalogueText(entry?.map,80),name=fsCtCatalogueText(entry?.name,80),source=fsCtCatalogueText(entry?.source,160),observed=entry?.observed;
  if(!map||!name||!source||!fsCtCatalogueCategories.includes(entry.category)||!['up','down'].includes(entry.axis)||![entry.x,entry.y].every(n=>Number.isSafeInteger(n)&&Math.abs(n)<=999999)||typeof observed!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(observed))return null;
  const at=Date.parse(observed+'T00:00:00Z');
  if(!Number.isFinite(at)||new Date(at).toISOString().slice(0,10)!==observed||at<Date.UTC(year,11,1)||at>=Date.UTC(year+1,0,15)||at>now)return null;
  const row={map,name,category:entry.category,x:entry.x,y:entry.y,axis:entry.axis,source,observed,status:'imported-unverified'};
  if(keepReview&&entry.review!==undefined){
   const review=entry.review,day=review?.day;
   if(!['checked','mismatch'].includes(review?.decision)||typeof day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(day))return null;
   const checked=Date.parse(day+'T00:00:00Z');
   if(!Number.isFinite(checked)||new Date(checked).toISOString().slice(0,10)!==day||checked<at||checked>now||checked>=Date.UTC(year+1,0,15))return null;
   row.review={decision:review.decision,day,source:'personal'};
  }
  const id=fsCtCatalogueIdentity(row);if(ids.has(id))return null;ids.add(id);locations.push(row);
 }
 return {version:1,year,locations:locations.sort((a,b)=>fsCtCatalogueIdentity(a).localeCompare(fsCtCatalogueIdentity(b)))};
}
function fsCtCatalogueParse(text,year,now,keepReview=false){
 if(typeof text!=='string'||text.length>150000)return null;
 try{return fsCtCatalogue(JSON.parse(text),year,now,keepReview)}catch{return null;}
}
function fsCtCatalogueMerge(existing,incoming,year,now){
 const a=fsCtCatalogue(existing,year,now,true),b=fsCtCatalogue(incoming,year,now);
 if(!a||!b)return null;
 const rows=new Map(a.locations.map(row=>[fsCtCatalogueIdentity(row),row])),added=[],same=[],conflicts=[];
 for(const row of b.locations){
  const id=fsCtCatalogueIdentity(row),old=rows.get(id);
  if(!old){rows.set(id,row);added.push(row);}
  else if(JSON.stringify({...old,review:undefined})===JSON.stringify(row))same.push(row);
  else conflicts.push(row);
 }
 const merged=fsCtCatalogue({version:1,year,locations:[...rows.values()]},year,now,true);
 return merged?{merged,added,same,conflicts}:null;
}
function fsCtCatalogueReviewStatus(row,now){
 if(!row?.review)return 'unchecked';
 if(row.review.decision==='mismatch')return 'mismatch';
 const checked=Date.parse(row.review.day+'T00:00:00Z'),today=Date.parse(new Date(now).toISOString().slice(0,10)+'T00:00:00Z');
 return Number.isFinite(checked)&&checked<=today&&today-checked<7*86400000?'checked':'outdated';
}
function fsCtCatalogueReviewAllowed(event,year,now){
 return event?.year===year&&event.confirmed===true&&Number.isFinite(event.startMs)&&Number.isFinite(event.endMs)&&now>=event.startMs&&now<event.endMs;
}
function fsCtCatalogueAddRoute(raw,row,year,now){
 const data=fsCtRoutePlans(raw,year);
 if(!data||fsCtCatalogueReviewStatus(row,now)!=='checked'||!row.name||row.name.length>60||row.name.includes('|'))return null;
 const old=data.maps.find(p=>p.map.toLowerCase()===row.map.toLowerCase()),target=row.name+' | '+row.x+', '+row.y;
 if(old&&old.axis!==row.axis)return null;
 const points=old?fsCtCoordinateTargets(old.targets,{x:0,y:0},old.axis,true):[];
 if(points.some(p=>p.label.toLowerCase()===row.name.toLowerCase()||p.target.x===row.x&&p.target.y===row.y))return null;
 const draft={map:old?.map??row.map,axis:row.axis,targets:old?old.targets+'\n'+target:target,completed:old?.completed??[]};
 return fsCtRoutePlans({year,maps:[...data.maps.filter(p=>p!==old),draft]},year);
}
function fsCtCatalogueReviewView(data,now,query='',filter='all'){
 if(!data||!Array.isArray(data.locations)||!Number.isFinite(now)||Math.abs(now)>8640000000000000)return null;
 const q=typeof query==='string'?query.trim().toLowerCase().slice(0,80):'';
 const modes=['unchecked','checked','outdated','mismatch'],mode=['all','needs-review',...modes].includes(filter)?filter:'all';
 const counts={unchecked:0,checked:0,outdated:0,mismatch:0},rows=[];
 for(const row of data.locations){
  const state=fsCtCatalogueReviewStatus(row,now);counts[state]++;
  if((!q||[row.map,row.name,row.x+', '+row.y,row.source,row.category].join(' ').toLowerCase().includes(q))&&(mode==='all'||mode==='needs-review'&&state!=='checked'||mode===state))rows.push({row,state});
 }
 const order=['outdated','mismatch','unchecked','checked'];
 rows.sort((a,b)=>order.indexOf(a.state)-order.indexOf(b.state)||fsCtCatalogueIdentity(a.row).localeCompare(fsCtCatalogueIdentity(b.row)));
 return {total:data.locations.length,counts,rows};
}
function renderChristmasCoordinateCatalogue(parent,active,member,year){
 const key='factionstaxx-christmas-coordinate-catalogue-v1:'+member+':'+year;
 const card=make('details',null,parent,'sx-card');card.classList.add('fs-ct-coordinate-catalogue');make('summary','Coordinate catalogue import (preview)',card);
 make('p','Paste structured location references from a source you are allowed to use. All imported records remain unverified, even if their input claims verification. No automatic source fetch, map lookup, route import or game movement. Source labels are self-reported, not authenticated.',card,'sx-caption');
 const input=make('textarea',null,card);input.rows=5;input.maxLength=150000;input.setAttribute('aria-label','Coordinate catalogue JSON');input.style.cssText='width:100%;box-sizing:border-box';
 const note=make('p',null,card,'sx-caption');note.setAttribute('role','status');
 const preview=make('div',null,card);
 const search=make('input',null,card);search.type='search';search.maxLength=80;search.placeholder='Find map, location or source';search.setAttribute('aria-label','Search imported coordinates');search.style.cssText='width:100%;min-height:44px';
 const filter=make('select',null,card);filter.setAttribute('aria-label','Personal coordinate review status');filter.style.cssText='width:100%;min-height:44px';
 for(const [id,label] of [['all','All references'],['needs-review','Needs personal review'],['outdated','Outdated personal checks'],['mismatch','Reported mismatches'],['unchecked','Not personally checked'],['checked','Recently checked (personal)']]){const option=make('option',label,filter);option.value=id;}
 const saved=make('div',null,card);
 let limit=30;
 const current=()=>active()&&verified?.id===member&&fsSeasonalContext().event.year===year;
 const canReview=()=>current()&&fsCtCatalogueReviewAllowed(fsSeasonalContext().event,year,Date.now());
 const routeKey='factionstaxx-christmas-map-routes-v1:'+member+':'+year;
 const readRoutes=()=>{try{const raw=localStorage.getItem(routeKey);return raw===null?{year,maps:[]}:fsCtRoutePlans(JSON.parse(raw),year)}catch{return null}};
 make('p','Personal checks are self-reported, expire after seven TCT dates, and are available only during the confirmed event. A checked reference may be manually added to a route; existing route points and completion marks are preserved.',card,'sx-caption');
 const empty=()=>({version:1,year,locations:[]});
 const read=()=>{try{const raw=localStorage.getItem(key);return raw===null?empty():fsCtCatalogueParse(raw,year,Date.now(),true)}catch{return null}};
 let pending=null;
 function invalidate(){pending=null;preview.replaceChildren();apply.disabled=true;}
 function draw(){
  const data=read(),view=fsCtCatalogueReviewView(data,Date.now(),search.value,filter.value);saved.replaceChildren();
  make('strong',view?view.total+' imported references | All unverified':'Saved catalogue unavailable',saved);
  if(!view)return;
  const counts=view.counts;
  make('p',counts.checked+' recently checked | '+counts.outdated+' outdated | '+counts.mismatch+' mismatches | '+counts.unchecked+' unchecked (personal reports)',saved,'sx-caption');
  make('p','Showing '+Math.min(limit,view.rows.length)+' of '+view.rows.length+' matching references.',saved,'sx-caption');
  if(!view.rows.length)make('p','No references match these filters.',saved,'sx-caption');
  for(const {row,state} of view.rows.slice(0,limit)){
   const line=make('div',null,saved,'sx-card');make('strong',row.map+' | '+row.name,line);
   make('p',row.x+', '+row.y+' | Y '+row.axis+' | '+row.category,line,'sx-caption');
   make('small','Unverified | '+row.observed+' | Source: '+row.source,line,'sx-caption');
   const reviewLabel=make('p',({unchecked:'Not personally checked',checked:'Personally checked (self-reported)',outdated:'Personal check outdated',mismatch:'Personal mismatch reported'})[state]+(row.review?' | '+row.review.day+' TCT':''),line,'sx-caption');
   reviewLabel.style.cssText='border-left:3px solid '+({unchecked:'#94a3b8',checked:'#86efac',outdated:'#fcd34d',mismatch:'#fca5a5'})[state]+';padding-left:6px';
   const reviewActions=make('div',null,line);reviewActions.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px';
   for(const [decision,label] of [['checked','Mark personally checked'],['mismatch','Report mismatch']]){
    const b=button(label,reviewActions,e=>{
     if(!e.isTrusted||!canReview())return;
     const before=read(),stored=before?.locations.find(x=>fsCtCatalogueIdentity(x)===fsCtCatalogueIdentity(row));
     if(!stored||JSON.stringify(stored)!==JSON.stringify(row)){invalidate();draw();note.textContent='Reference changed. Review again.';return;}
     if(!window.confirm(decision==='checked'?'Have you personally checked this exact map, name, coordinates and Y-axis in Torn?':'Mark this reference as not matching your observation?'))return;
     if(!canReview()||JSON.stringify(read())!==JSON.stringify(before))return;
     const day=new Date().toISOString().slice(0,10),next=fsCtCatalogue({version:1,year,locations:before.locations.map(x=>fsCtCatalogueIdentity(x)===fsCtCatalogueIdentity(row)?{...x,review:{decision,day}}:x)},year,Date.now(),true);
     if(!next)return;
     try{localStorage.setItem(key,JSON.stringify(next));invalidate();draw();note.textContent='Personal review saved locally; source remains unverified.';}catch{note.textContent='Unable to save review.';}
    });b.style.cssText='min-height:44px;min-width:0;white-space:normal;padding:4px';b.disabled=!canReview();
   }
   const add=button('Add checked point to saved route',line,e=>{
    if(!e.isTrusted||!canReview())return;
    const before=read(),stored=before?.locations.find(x=>fsCtCatalogueIdentity(x)===fsCtCatalogueIdentity(row)),routes=readRoutes();
    if(!stored||JSON.stringify(stored)!==JSON.stringify(row))return;
    const next=fsCtCatalogueAddRoute(routes,stored,year,Date.now());
    if(!next){note.textContent='Cannot add: check review freshness, axis, duplicate names or coordinates, and route limits.';return;}
    if(!window.confirm('Add this personally checked reference to '+row.map+' saved checkpoints?'))return;
    if(!canReview()||JSON.stringify(read())!==JSON.stringify(before)||JSON.stringify(readRoutes())!==JSON.stringify(routes)||!fsCtCatalogueAddRoute(routes,stored,year,Date.now()))return;
    try{localStorage.setItem(routeKey,JSON.stringify(next));note.textContent='Checkpoint added. Reopen the saved route planner to review it.';}catch{note.textContent='Unable to add checkpoint.';}
   });add.style.minHeight='44px';add.disabled=!canReview()||state!=='checked';
  }
  if(view.rows.length>limit)button('Show more references',saved,()=>{if(current()){limit=Math.min(200,limit+30);draw();}}).style.minHeight='44px';
 }
 button('Show JSON template',card,e=>{
  if(!e.isTrusted||!current())return;
  input.value=JSON.stringify({version:1,year,locations:[{map:'Example map',name:'Example checkpoint',category:'landmark',x:0,y:0,axis:'down',source:'Replace with source attribution',observed:year+'-12-19'}]},null,2);
  invalidate();note.textContent='Example only. Replace every example value with observed data before importing.';
 }).style.minHeight='44px';
 button('Preview import',card,e=>{
  if(!e.isTrusted||!current())return;
  invalidate();const now=Date.now(),before=read(),incoming=fsCtCatalogueParse(input.value,year,now),plan=fsCtCatalogueMerge(before,incoming,year,now);
  if(!plan){note.textContent='Invalid catalogue, wrong season, duplicate map/location, future observation, invalid coordinates or limit exceeded.';return;}
  pending={before:JSON.stringify(before),text:input.value,plan};
  note.textContent=plan.added.length+' new | '+plan.same.length+' unchanged | '+plan.conflicts.length+' conflicting (existing references kept).';
  for(const row of [...plan.added,...plan.conflicts].slice(0,30)){
   const conflict=plan.conflicts.includes(row),old=conflict?before.locations.find(x=>fsCtCatalogueIdentity(x)===fsCtCatalogueIdentity(row)):null;
   make('p',(conflict?'Conflicting report: ':'New: ')+row.map+' | '+row.name+' | '+row.x+', '+row.y+' | Y '+row.axis+' | '+row.observed+' | '+row.source,preview,'sx-caption');
   if(old)make('small','Existing reference kept: '+old.x+', '+old.y+' | Y '+old.axis+' | '+old.observed+' | '+old.source,preview,'sx-caption');
  }
  if(plan.added.length+plan.conflicts.length>30)make('small','Preview shows first 30 new/conflicting references.',preview,'sx-caption');
  apply.disabled=!plan.added.length;
 }).style.minHeight='44px';
 const apply=button('Save new unverified references',card,e=>{
  if(!e.isTrusted||!current()||!pending||pending.text!==input.value)return;
  const now=Date.now(),before=read(),incoming=fsCtCatalogueParse(input.value,year,now);
  if(JSON.stringify(before)!==pending.before){invalidate();note.textContent='Saved references changed. Preview again.';return;}
  const plan=fsCtCatalogueMerge(before,incoming,year,now);
  if(!plan||!plan.added.length)return;
  try{localStorage.setItem(key,JSON.stringify(plan.merged));invalidate();draw();note.textContent=plan.added.length+' unverified references saved. Existing references preserved.';}catch{note.textContent='Unable to save catalogue.';}
 });apply.style.minHeight='44px';apply.disabled=true;
 input.addEventListener('input',invalidate);const refilter=()=>{if(current()){limit=30;draw();}};search.oninput=refilter;filter.onchange=refilter;card.addEventListener('toggle',()=>{if(current()&&card.open){invalidate();draw();}});draw();
}
// END CHRISTMAS COORDINATE CATALOGUE
