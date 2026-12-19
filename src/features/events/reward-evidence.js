// BEGIN CHRISTMAS REWARD EVIDENCE LEDGER
// Official category metadata only. Dynamic reward fields require verified fixtures before scoring.
const fsCtEvidenceLimit=3000;
function fsCtEvidenceCategory(body){
 const rows=body?.logcategories;
 if(!Array.isArray(rows)||rows.length>1000)return null;
 const matches=rows.filter(r=>typeof r?.title==='string'&&r.title.trim().toLowerCase()==='christmas town');
 return matches.length===1&&Number.isSafeInteger(matches[0].id)&&matches[0].id>0?matches[0].id:null;
}
function fsCtEvidenceWindow(event,now){
 if(event?.confirmed!==true||!Number.isSafeInteger(event.year)||!Number.isSafeInteger(event.startMs)||!Number.isSafeInteger(event.endMs)||!Number.isSafeInteger(now)||event.startMs>=event.endMs||now<event.startMs||event.startMs<Date.UTC(event.year,11,1)||event.endMs>Date.UTC(event.year+1,0,15))return null;
 return {year:event.year,from:Math.ceil(event.startMs/1000),to:Math.min(Math.floor(now/1000),Math.ceil(event.endMs/1000)-1)};
}
function fsCtEvidenceRow(row,window){
 if(!window||typeof row?.id!=='string'||!/^[A-Za-z0-9_-]{1,128}$/.test(row.id)||!Number.isSafeInteger(row.timestamp)||row.timestamp<window.from||row.timestamp>window.to||typeof row.details?.category!=='string'||row.details.category.trim().toLowerCase()!=='christmas town'||!Number.isSafeInteger(row.details.id)||row.details.id<=0||typeof row.details.title!=='string'||!row.details.title.trim()||row.details.title.length>160)return null;
 return {id:row.id,timestamp:row.timestamp,details:{id:row.details.id,title:row.details.title.trim(),category:'Christmas town'}};
}
function fsCtEvidenceMerge(existing,incoming,window){
 if(!Array.isArray(existing)||existing.length>fsCtEvidenceLimit||!Array.isArray(incoming)||incoming.length>100||!window)return null;
 const records=new Map();
 for(const raw of [...existing,...incoming]){
  const row=fsCtEvidenceRow(raw,window);
  if(!row)return null;
  const old=records.get(row.id);
  if(old&&JSON.stringify(old)!==JSON.stringify(row))return null;
  records.set(row.id,row);
  if(records.size>fsCtEvidenceLimit)return null;
 }
 return [...records.values()].sort((a,b)=>b.timestamp-a.timestamp||a.id.localeCompare(b.id));
}
function fsCtEvidenceCursor(body){
 const value=body?._metadata?.nanostamp;
 return Array.isArray(body?.log)&&body.log.length===100&&typeof value==='string'&&/^\d{1,30}$/.test(value)?value:null;
}
function fsCtEvidenceUrl(cat,window,cursor=null){
 if(!Number.isSafeInteger(cat)||cat<=0||!window||!Number.isSafeInteger(window.from)||!Number.isSafeInteger(window.to)||window.from>window.to||cursor!==null&&(typeof cursor!=='string'||!/^\d{1,30}$/.test(cursor)))return null;
 return 'https://api.torn.com/v2/user/log?cat='+cat+'&limit=100&from='+window.from+(cursor===null?'&to='+window.to:'&nanostamp='+cursor);
}
function renderChristmasRewardEvidence(parent,fresh){
 const member=verified.id,year=fsSeasonalContext().event.year,storageKey='factionstaxx-christmas-evidence-v1:'+member+':'+year;
 const card=make('details',null,parent,'sx-card');card.classList.add('fs-ct-reward-ledger');make('summary','Torn activity ledger - preview',card);
 make('p','Import your Christmas Town activity using your own authorised API key. Imported log IDs, dates and activity types stay on this device. Optional manual reward annotations are kept separately. Automatic reward quantities and maps are not yet validated. These records are not competition scores or session totals.',card,'sx-caption');
 const status=fsStatusNotice(card,null);
 const summary=make('p',null,card),list=make('div',null,card);let pending=false,cursor=null,category=null,page=0;
 const annotationKey=storageKey+':annotations';
 const filter=make('select',null,card);filter.setAttribute('aria-label','Filter activity category');
 for(const [key,label] of [['all','All activity categories'],['unannotated','Needs manual review'],['annotated','Manually reviewed'],...fsCtRewardKinds]){const option=make('option',label,filter);option.value=key;}
 const estimates=make('section',null,card,'sx-card');make('strong','Personal reward estimates (manual)',estimates);
 const totals=make('p',null,estimates,'sx-caption'),coverage=make('p',null,estimates,'sx-caption'),priceStatus=make('p',null,estimates,'sx-caption');
 const breakdown=make('details',null,estimates);make('summary','Rewards by activity type (manual)',breakdown);
 make('p','Categories are suggested until reviewed. Only annotated items with fresh shared prices contribute to estimated item value. Never add these totals to the session journal: the same loot may appear in both. Coupons and Bucks are separate from item value.',breakdown,'sx-caption');
 const breakdownRows=make('div',null,breakdown);
 let snapshot=null,pricePending=false,editing=null;
 const editor=make('details',null,card);editor.hidden=true;make('summary','Record item rewards for selected activity',editor);
 const selected=make('p',null,editor,'sx-caption');
 const type=make('select',null,editor);type.setAttribute('aria-label','Manual reward category');
 for(const [key,label] of fsCtRewardKinds){const option=make('option',label,type);option.value=key;}
 const label=make('label','Items (quantity x item ID, one per line)',editor,'sx-field'),itemText=make('textarea',null,label);itemText.rows=3;itemText.maxLength=4000;itemText.placeholder='2 x 206';itemText.style.cssText='width:100%;box-sizing:border-box';
 const field=name=>{const l=make('label',name,editor,'sx-field'),i=make('input',null,l);i.type='number';i.min='0';i.max='100000';i.step='1';i.inputMode='numeric';return i;};
 const coupons=field('Coupons received (blank if unknown)'),bucks=field('Christmas Bucks received (blank if unknown)');
 make('p','Record only newly received rewards, never inventory or spending. Entries are self-reported and excluded from competition scores. Purchase, key, collection and unclassified entries are excluded from earnings estimates.',editor,'sx-caption');
 const annotationStatus=fsStatusNotice(editor,null);
 function annotations(rows){try{return fsCtRewardAnnotations(JSON.parse(localStorage.getItem(annotationKey)||'{}'),rows)}catch{return null;}}
 function openAnnotation(row,current){
  if(!fresh())return;
  editing=row.id;selected.textContent=row.details.title+' | '+new Date(row.timestamp*1000).toISOString().slice(0,10);
  type.value=current?.kind??fsCtActivityKind(row.details.title);
  itemText.value=current?.items.map(i=>i.quantity+' x '+i.id).join('\n')??'';
  coupons.value=current?.coupons??'';bucks.value=current?.bucks??'';annotationStatus.textContent='';
  removeAnnotation.hidden=!current;editor.hidden=false;editor.open=true;editor.scrollIntoView({block:'nearest'});
 }
 function closeAnnotation(){editing=null;editor.open=false;editor.hidden=true;}
 const saveAnnotation=fsTouchButton('Save manual reward',editor,e=>{
  if(!e.isTrusted||!fresh()||verified?.id!==member||fsSeasonalContext().event.year!==year||!editing)return;
  const rows=read(windowNow()),current=annotations(rows),entry=fsCtRewardAnnotation({kind:type.value,items:fsCtRewardItems(itemText.value),coupons:coupons.value===''?null:fsCtInt(coupons.value,100000),bucks:bucks.value===''?null:fsCtInt(bucks.value,100000)});
  if(!current||!entry||!rows.some(r=>r.id===editing)||coupons.validity.badInput||bucks.validity.badInput||coupons.value!==''&&entry.coupons===null||bucks.value!==''&&entry.bucks===null){annotationStatus.textContent='Check item IDs, quantities and the selected activity.';return;}
  try{current[editing]=entry;localStorage.setItem(annotationKey,JSON.stringify(current));closeAnnotation();draw();}
  catch{annotationStatus.textContent='Unable to save on this device.';}
 });
 const removeAnnotation=fsTouchButton('Remove manual annotation',editor,e=>{
  const active=()=>fsSeasonalOwnerCurrent(fresh,member,year)&&!!editing;
  if(!e.isTrusted||!active())return;
  const id=editing,rows=read(windowNow()),current=annotations(rows);
  if(!current||!Object.hasOwn(current,id))return;
  if(!window.confirm('Remove this manual annotation? The imported activity will be retained.')||!active()||editing!==id)return;
  const latest=annotations(read(windowNow()));
  if(!latest||!Object.hasOwn(latest,id)||JSON.stringify(latest[id])!==JSON.stringify(current[id])){annotationStatus.textContent='Annotation changed. Reopen the activity and retry.';return;}
  try{delete latest[id];localStorage.setItem(annotationKey,JSON.stringify(latest));closeAnnotation();draw();}
  catch{annotationStatus.textContent='Unable to remove annotation on this device.';}
 });removeAnnotation.hidden=true;
 fsTouchButton('Cancel',editor,closeAnnotation);
 const priceButton=fsTouchButton('Load shared market values',estimates,async e=>{
  if(!e.isTrusted||pricePending||!canRead())return;
  const auth=session?.token,scope=fsDashboardReadScope(auth,'item-prices'),revision=featureCacheRevision;
  const live=()=>canRead()&&auth===session?.token&&scope===fsDashboardReadScope(auth,'item-prices')&&revision===featureCacheRevision;
  if(!auth||!scope)return;
  pricePending=true;snapshot=null;draw();priceStatus.textContent='Reading CoreStaxx market catalogue...';
  try{const value=fsChristmasSharedPrices(await v3('item-prices','GET',auth),Date.now());if(!live())return;snapshot=value;priceStatus.textContent=value?'Shared market catalogue loaded.':'Fresh shared prices unavailable. No direct fallback.';}
  catch{if(live())priceStatus.textContent='Shared prices unavailable. No direct fallback.';}
  finally{pricePending=false;if(fresh())draw();}
 });
 filter.onchange=()=>{if(fresh()){page=0;draw();}};
 const windowNow=()=>fsCtEvidenceWindow(fsSeasonalContext().event,Date.now());
 function read(window){
  try{return fsCtEvidenceMerge(JSON.parse(localStorage.getItem(storageKey)||'[]'),[],window)}catch{return null;}
 }
 function canRead(){
  const c=fsSeasonalContext();
  return fresh()&&verified?.id===member&&identity?.id===member&&c.event.year===year&&!!windowNow()&&['active','ending','review'].includes(c.phase)&&!warWorkspaceActive()&&!document.hidden&&document.hasFocus()&&validApiKey(PDA_KEY);
 }
 function draw(){
  const window=windowNow(),rows=window?read(window):null;
  list.replaceChildren();summary.textContent=!window?'Awaiting confirmed event dates.':rows===null?'Saved evidence unavailable or invalid.':rows.length+' unique activity records stored. Reward totals unknown.';
  const manual=rows?annotations(rows):null;
  const e=fsCtRewardEstimate(manual,snapshot,Date.now());
  totals.textContent=manual===null?'Manual annotations unavailable.':(e.value===null?'Item value unknown':'Estimated item value: $'+e.value.toLocaleString('en-GB'))+' | '+e.priced+' priced / '+e.unknown+' unpriced item lines | Coupons: '+(e.coupons??'Unknown')+' | Bucks: '+(e.bucks??'Unknown')+' | '+e.records+' annotated reward activities | '+e.excluded+' excluded';
  if(e.at)make('span',' | Price observation: '+new Date(e.at).toISOString().replace('T',' ').slice(0,19)+' TCT',totals);
  const c=fsCtRewardCoverage(rows,manual);
  coverage.textContent=c?c.annotated+' / '+c.activities+' imported activities manually reviewed | '+c.remaining+' awaiting review. Item lines recorded: '+c.items+' / '+c.eligible+' eligible annotations | Coupon counts known: '+c.coupons+' / '+c.eligible+' | Bucks counts known: '+c.bucks+' / '+c.eligible+'. Partial self-reported totals only; blank item lists do not establish zero rewards or complete event coverage.':'Manual coverage unavailable.';
  const groups=fsCtRewardBreakdown(rows,manual,snapshot,Date.now());
  breakdownRows.replaceChildren();
  if(!groups?.length)make('p',groups?'No imported activities.':'Activity breakdown unavailable.',breakdownRows,'sx-caption');
  const max=Math.max(1,...(groups||[]).map(g=>g.value??0));
  for(const g of groups||[]){
   const line=make('div',null,breakdownRows,'sx-card');make('strong',g.label,line);
   make('p',g.reviewed+' / '+g.activities+' activities reviewed'+(g.reviewed<g.activities?' | Partial review':''),line,'sx-caption');
   if(g.excluded)make('small','Excluded from earnings estimates',line);
   else{
    const label=g.value===null?'Estimated item value unknown':'Partial estimated item value: $'+g.value.toLocaleString('en-GB');
    make('strong',label,line);
    if(g.value!==null){
     const track=make('div',null,line);track.style.cssText='height:8px;border-radius:6px;overflow:hidden;background:var(--sx-action);margin:4px 0';track.setAttribute('role','img');track.setAttribute('aria-label',g.label+' | '+label);
     make('div',null,track).style.cssText='height:100%;border-radius:6px;background:#4ade80;width:'+Math.min(100,g.value/max*100)+'%';
    }
    make('p',g.priced+' priced / '+g.unknown+' unpriced item lines',line,'sx-caption');
    make('small','Coupons: '+(g.coupons??'Unknown')+' ('+g.couponRecords+'/'+g.eligible+' known) | Bucks: '+(g.bucks??'Unknown')+' ('+g.buckRecords+'/'+g.eligible+' known)',line,'sx-caption');
   }
   button('View '+g.label+' activities',line,()=>{if(fresh()){filter.value=g.kind;page=0;draw();list.scrollIntoView({block:'nearest'});}}).style.cssText='min-height:44px;white-space:normal';
  }
  const shown=(rows||[]).filter(r=>filter.value==='all'||(filter.value==='unannotated'?manual!==null&&!Object.hasOwn(manual,r.id):filter.value==='annotated'?manual!==null&&Object.hasOwn(manual,r.id):(manual?.[r.id]?.kind??fsCtActivityKind(r.details.title))===filter.value));
  if(!shown.length)make('p',manual===null&&['annotated','unannotated'].includes(filter.value)?'Manual review status unavailable.':'No activities match this filter.',list,'sx-caption');
  if(shown.length){
   const pages=Math.ceil(shown.length/12);page=Math.min(page,pages-1);
   for(const row of shown.slice(page*12,page*12+12)){
    const line=make('div',null,list,'sx-card');
    make('strong',row.details.title,line);
    make('small',new Date(row.timestamp*1000).toISOString().replace('T',' ').slice(0,19)+' TCT',line,'sx-caption');
    const annotation=manual?.[row.id],kind=annotation?.kind??fsCtActivityKind(row.details.title);
    make('p',(annotation?'Manual category: ':'Suggested category: ')+fsCtRewardKinds.find(([id])=>id===kind)[1],line,'sx-caption');
    if(annotation)make('small',annotation.items.length+' item lines | Coupons: '+(annotation.coupons??'Unknown')+' | Bucks: '+(annotation.bucks??'Unknown'),line,'sx-caption');
    if(manual!==null)fsTouchButton(annotation?'Edit manual rewards':'Record manual rewards',line,()=>openAnnotation(row,annotation));
   }
   if(pages>1){
    const controls=make('div',null,list,'sx-row');
    const prev=button('Previous',controls,()=>{if(fresh()){page--;draw()}});prev.disabled=page===0;
    make('small',(page+1)+' / '+pages,controls);
    const next=button('Next',controls,()=>{if(fresh()){page++;draw()}});next.disabled=page>=pages-1;
   }
  }
  latest.disabled=pending||!canRead();older.disabled=pending||!canRead()||!cursor||!category;priceButton.disabled=pricePending||!canRead();
 }
 async function load(e,backfill){
  if(!e.isTrusted||pending||!canRead()||backfill&&(!cursor||!category))return;
  const apiKey=PDA_KEY,auth=session?.token,epoch=connectionEpoch,revision=featureCacheRevision,window=windowNow();
  const live=()=>canRead()&&PDA_KEY===apiKey&&session?.token===auth&&connectionEpoch===epoch&&featureCacheRevision===revision;
  if(!auth)return;
  pending=true;draw();status.textContent='Reading your authorised activity logs...';
  try{
   const owner=await fsReadTornUrl('https://api.torn.com/v2/user/basic',apiKey);
   if(!live())return;
   if(owner?.profile?.id!==member)throw Error('API key owner mismatch');
   let cat=category;
   if(!cat){cat=fsCtEvidenceCategory(await fsReadTornUrl('https://api.torn.com/v2/torn/logcategories',apiKey));if(!live())return;}
   if(!cat)throw Error('Christmas Town log category unavailable');
   const url=fsCtEvidenceUrl(cat,window,backfill?cursor:null);
   if(!url)throw Error('Invalid log request');
   const body=await fsReadTornUrl(url,apiKey);
   if(!live())return;
   const current=read(windowNow()),next=fsCtEvidenceMerge(current,body?.log,window);
   if(!next)throw Error('Invalid or conflicting activity records, or ledger limit reached');
   // Re-read before writing, and never discard a later valid page or cross-account data.
   const merged=fsCtEvidenceMerge(read(windowNow()),body.log,windowNow());
   if(!merged)throw Error('Saved evidence changed or ledger limit reached');
   localStorage.setItem(storageKey,JSON.stringify(merged));
   const previous=backfill?cursor:null;category=cat;cursor=fsCtEvidenceCursor(body);
   if(cursor===previous)cursor=null;
   page=0;status.textContent=(merged.length-current.length)+' new unique records. '+(cursor?'More pages may be available.':'No further page offered; full event coverage not established.');
  }catch{if(live())status.textContent='Import unavailable: check key permissions, event dates and connection. Existing records retained.';}
  finally{pending=false;if(fresh())draw();}
 }
 const latest=fsTouchButton('Import latest activity',card,e=>void load(e,false));
 const older=fsTouchButton('Import older page',card,e=>void load(e,true));
 const imports=make('div',null,card,'sx-grid');imports.classList.add('fs-ct-ledger-imports');imports.append(latest,older);card.insertBefore(imports,list);card.insertBefore(filter,list);
 card.addEventListener('toggle',()=>{if(card.open&&fresh())draw()});
 parent.addEventListener('fs:ct-day-change',()=>{if(fresh())draw()});
 draw();
}
// END CHRISTMAS REWARD EVIDENCE LEDGER

// Owner-only live activity feed. Date scope is explicitly today's TCT logs,
// independent of the officially confirmed scoring window. No game-state requests.
function fsCtLiveActivitySummary(rows){
 // Documented historical find IDs; every row must first pass the official
 // Christmas Town category and unique-log-ID validation. Counts are finds,
 // not quantities. https://www.torn.com/forums.php?p=threads&t=16254633&start=120
 const result={items:0,keys:0,activities:0};
 for(const r of rows){result.activities++;if(r.details.id===8930)result.items++;if(r.details.id===8931)result.keys++;}
 return result;
}
// Explicit item IDs only, from recognised item-find log entries. A find is
// not an item quantity; never substitute one unit for missing quantities.
function fsCtLiveItemIds(raw){
 if(raw?.details?.id!==8930)return [];
 const d=raw.data,fields=[d?.item,d?.item_id,d?.items].filter(v=>v!==undefined&&v!==null);
 if(!fields.length)return [];
 const result=new Set();
 for(const field of fields){
  const values=Array.isArray(field)?field:[field];if(values.length>50)return [];
  for(const value of values){
   const candidate=typeof value==='object'&&value!==null?value.id:value;
   const id=typeof candidate==='string'&&/^[1-9][0-9]{0,8}$/.test(candidate)?Number(candidate):candidate;
   if(!Number.isSafeInteger(id)||id<=0||id>999999999)return [];
   result.add(id);
  }
 }
 return [...result].sort((a,b)=>a-b);
}
function fsCtLiveItemRefs(raw,rows){
 const allowed=new Set(rows.filter(r=>r.details.id===8930).map(r=>r.id)),result=Object.create(null);
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return result;
 for(const [key,ids] of Object.entries(raw)){
  if(!allowed.has(key)||!Array.isArray(ids)||ids.length>50||!ids.every(n=>Number.isSafeInteger(n)&&n>0&&n<=999999999))continue;
  result[key]=[...new Set(ids)].sort((a,b)=>a-b);
 }
 return result;
}
function fsCtLiveActivityWindow(now){
 return {from:Math.floor(now/86400000)*86400,to:Math.floor(now/1000)};
}
let fsCtLiveFeed=null;
function fsCtLiveFeedScope(){
 return Number.isSafeInteger(verified?.id)?verified.id+':'+fsCtDay():null;
}
function fsCtLiveFeedState(){
 const scope=fsCtLiveFeedScope();if(!scope)return null;
 if(fsCtLiveFeed?.scope===scope&&fsCtLiveFeed.epoch===connectionEpoch)return fsCtLiveFeed;
 const member=verified.id,key='factionstaxx-ct-live-v1:'+scope,preference='factionstaxx-ct-live-enabled-v1:'+member,window=fsCtLiveActivityWindow(Date.now());
 let rows=[],enabled=false,at=0,partial=false,refs=Object.create(null);
 try{
  const saved=JSON.parse(localStorage.getItem(key)||'null');
  if(saved&&Number.isSafeInteger(saved.at)&&saved.at<=Date.now()){
   const restored=fsCtEvidenceMerge(saved.rows,[],window);if(restored){rows=restored;at=saved.at;partial=saved.partial===true;refs=fsCtLiveItemRefs(saved.refs,rows);}
  }
  enabled=localStorage.getItem(preference)==='1';
 }catch{}
 return fsCtLiveFeed={scope,epoch:connectionEpoch,member,key,preference,rows,enabled,at,last:0,pending:false,category:null,ownerKey:null,error:'',partial,refs,names:new Map(),catalogAttempt:0,generation:0};
}
function fsCtLiveFeedCanRead(state,interactive=false){
 return !!state&&state===fsCtLiveFeed&&state.scope===fsCtLiveFeedScope()&&state.epoch===connectionEpoch&&state.member===identity?.id&&!!session?.token&&session.expires>Date.now()&&validApiKey(PDA_KEY)&&(interactive?fsChristmasOverlayChromeAllowed():fsChristmasPersonalToolsActive());
}
function fsCtLiveFeedSetEnabled(e,enabled){
 const state=fsCtLiveFeedState();
 if(e?.isTrusted!==true||!state||!fsChristmasOverlayChromeAllowed()||state.scope!==fsCtLiveFeedScope()||state.epoch!==connectionEpoch||enabled&&!fsCtLiveFeedCanRead(state,true))return;
 try{localStorage.setItem(state.preference,enabled?'1':'0');}catch{state.error='Unable to save tracking preference';return;}
 state.enabled=enabled;state.generation++;state.error='';
 if(enabled)void fsCtLiveFeedRefresh(state,true);
}
async function fsCtLiveFeedRefresh(state,manual=false){
 if(!fsCtLiveFeedCanRead(state,manual)||!state.enabled||state.pending||state.last&&Date.now()-state.last<(manual?15000:60000))return;
 const apiKey=PDA_KEY,token=session.token,revision=featureCacheRevision,generation=state.generation,window=fsCtLiveActivityWindow(Date.now());
 const live=()=>fsCtLiveFeedCanRead(state,manual)&&state.enabled&&state.generation===generation&&PDA_KEY===apiKey&&session?.token===token&&featureCacheRevision===revision;
 state.pending=true;state.last=Date.now();state.error='';let stage='API key owner check';
 try{
  if(state.ownerKey!==apiKey){
   const owner=await fsReadTornUrl('https://api.torn.com/v2/user/basic',apiKey,true,null,live);
   if(!live())return;if(owner?.profile?.id!==state.member)throw Error('owner');
   state.ownerKey=apiKey;state.category=null;
  }
  stage='Christmas log category';
  if(!state.category){
   const category=fsCtEvidenceCategory(await fsReadTornUrl('https://api.torn.com/v2/torn/logcategories',apiKey,false,null,live));
   if(!live())return;if(!category)throw Error('category');state.category=category;
  }
  stage='Christmas activity request';
  const url=fsCtEvidenceUrl(state.category,window);
  if(!url)throw Error('window');
  const body=await fsReadTornUrl(url,apiKey,true,null,live);
  if(!live())return;
  // Merge only validated IDs/timestamps/titles, never raw payloads, annotations,
  // inventory counts, or private data outside this Christmas log category.
  stage='activity validation';
  const current=fsCtLiveActivityWindow(Date.now());
  let stored=[],savedRefs=null;try{const saved=JSON.parse(localStorage.getItem(state.key)||'null');stored=saved?.rows??[];savedRefs=saved?.refs;}catch{}
  const previous=fsCtEvidenceMerge(state.rows,[],current),other=fsCtEvidenceMerge(stored,[],current);
  if(!previous||!other)throw Error('saved');
  const combined=new Map(previous.map(r=>[r.id,r]));
  for(const row of other){const old=combined.get(row.id);if(old&&JSON.stringify(old)!==JSON.stringify(row))throw Error('conflict');combined.set(row.id,row);}
  const next=fsCtEvidenceMerge([...combined.values()],body?.log,current);
  if(!next)throw Error('logs');
  const at=Date.now(),partial=body.log.length===100,refs=fsCtLiveItemRefs({...state.refs,...fsCtLiveItemRefs(savedRefs,next)},next);
  for(const raw of body.log){
   const ids=fsCtLiveItemIds(raw);if(ids.length)refs[raw.id]=ids;
  }
  stage='local storage';
  localStorage.setItem(state.key,JSON.stringify({at,rows:next,partial,refs}));
  state.rows=next;state.at=at;state.partial=partial;state.refs=refs;
  if(Object.keys(refs).length&&(!state.catalogAttempt||Date.now()-state.catalogAttempt>=3600000)){
   state.catalogAttempt=Date.now();
   try{
    const catalog=fsChristmasMarketCatalog(await fsReadTornUrl('https://api.torn.com/torn/?selections=items',apiKey,false,null,live));
    if(live())state.names=new Map(catalog.map(item=>[item.id,item.name]));
   }catch{/* Activity remains recorded even when names are unavailable. */}
  }
 }catch{if(live())state.error=stage+' failed. '+(state.at?'Saved pickups retained. ':'')+'Use Refresh.';}
 finally{state.pending=false;if(fsCtLiveFeedCanRead(state,true))fsChristmasPaintOverlayStatus();}
}
function fsCtLiveFeedTick(){
 const state=fsCtLiveFeedState();if(state?.enabled)void fsCtLiveFeedRefresh(state);
}
function renderChristmasLiveFeed(parent){
 const card=make('div',null,parent,'sx-card');card.dataset.ctLiveFeed='1';card.style.cssText='padding:6px;display:grid;gap:4px;min-width:0';
 const heading=make('strong','Today\'s Torn activity',card);heading.dataset.ctLiveFeedHeading='1';
 const status=make('small','',card,'sx-caption');status.dataset.ctLiveFeedStatus='1';status.setAttribute('role','status');
 const controls=make('div',null,card);controls.style.cssText='display:flex;gap:4px;flex-wrap:wrap';
 const activate=button('Start loot tracking',controls,e=>{const s=fsCtLiveFeedState();if(s)fsCtLiveFeedSetEnabled(e,!s.enabled);fsChristmasPaintOverlayStatus();});activate.dataset.ctLiveFeedActivate='1';
 const reload=button('Refresh',controls,e=>{const s=fsCtLiveFeedState();if(e?.isTrusted===true&&s)void fsCtLiveFeedRefresh(s,true);fsChristmasPaintOverlayStatus();});reload.dataset.ctLiveFeedReload='1';
 const list=make('div',null,card);list.dataset.ctLiveFeedList='1';
}
function fsCtLiveFeedPaint(card){
 if(!card)return;
 const state=fsCtLiveFeedState();if(!state)return;
 const summary=fsCtLiveActivitySummary(state.rows),allowed=fsCtLiveFeedCanRead(state,true),automatic=fsCtLiveFeedCanRead(state);
 const heading=card.querySelector('[data-ct-live-feed-heading]'),status=card.querySelector('[data-ct-live-feed-status]'),activate=card.querySelector('[data-ct-live-feed-activate]'),reload=card.querySelector('[data-ct-live-feed-reload]'),list=card.querySelector('[data-ct-live-feed-list]');
 const headingText=state.at?summary.items+' item finds \u00b7 '+summary.keys+' key finds \u00b7 '+summary.activities+' activities':'Today\'s Torn activity';
 if(heading.textContent!==headingText)heading.textContent=headingText;
 const statusText=state.pending?'Reading Torn logs...':state.error||(!allowed?'Open the live map with an authorised Torn key.':!state.enabled?'Start tracking to import your existing pickups. Only your device; refreshes while this page is focused.':state.at?'Updated '+new Date(state.at).toISOString().slice(11,16)+' TCT'+(!automatic?' \u00b7 automatic refresh paused; use Refresh':'')+(state.partial?' \u00b7 latest logs; may be incomplete':'')+' \u00b7 activity counts, item quantities not yet verified.':'Waiting for Torn logs...');
 if(status.textContent!==statusText)status.textContent=statusText;
 const activation=state.enabled?'Pause tracking':'Start loot tracking';if(activate.textContent!==activation)activate.textContent=activation;activate.disabled=!state.enabled&&!allowed;
 reload.disabled=!allowed||!state.enabled||state.pending||!!state.last&&Date.now()-state.last<15000;
 const signature=state.scope+':'+state.at+':'+state.rows.length+':'+state.names.size;
 if(list.dataset.ctLiveFeedSignature!==signature){
  list.dataset.ctLiveFeedSignature=signature;list.replaceChildren();
  const pickups=state.rows.filter(row=>row.details.id===8930||row.details.id===8931);
  if(!pickups.length)make('small',state.at?'No item/key finds in saved activity yet.':'Refresh to load pickups for today.',list,'sx-caption');
  else{
   const identified=pickups.filter(row=>row.details.id===8930&&state.refs[row.id]?.length).length;
   make('small',identified+'/'+summary.items+' item finds include identifiable item IDs.',list,'sx-caption');
   for(const row of pickups.slice(0,30)){
    const name=state.refs[row.id]?.length?state.refs[row.id].map(id=>state.names.get(id)||'Item #'+id).join(', '):row.details.id===8930?'Item find - item ID not supplied or recognised':'Key find';
    const line=make('div',new Date(row.timestamp*1000).toISOString().slice(11,16)+' | '+name,list,'sx-caption');line.style.overflowWrap='anywhere';
   }
   if(pickups.length>30)make('small','Showing 30 latest pickups; counts include all saved pickups.',list,'sx-caption');
  }
 }
}
