// BEGIN CHRISTMAS BACKUP
function fsChristmasBackupKeys(member,year){
 const base='factionstaxx-christmas-',suffix=member+':'+year,prefix=base+'sessions-v1:'+suffix;
 return {globes:base+'globes-v1:'+member,ornaments:base+'ornaments-v1:'+member,bookmarks:base+'route-bookmarks-v1:'+suffix,personal:base+'personal-window-v1:'+suffix,goals:base+'goals-v1:'+suffix,sessions:prefix+':sessions',daily:prefix+':daily',evidence:base+'evidence-v1:'+suffix,annotations:base+'evidence-v1:'+suffix+':annotations',radar:base+'radar-prefs-v1:'+suffix,games:base+'game-prefs-v1:'+suffix,mapRoutes:base+'map-routes-v1:'+suffix,coordinateCatalogue:base+'coordinate-catalogue-v1:'+suffix};
}
const fsChristmasBackupLimit=2000000;
function fsChristmasBackupData(data,year,now,event=null){
 if(data&&typeof data==='object'&&!Array.isArray(data)&&Object.hasOwn(data,'annotations')&&!Object.hasOwn(data,'evidence'))return null;
 if(!data||typeof data!=='object'||Array.isArray(data))return null;
 const result={};
 for(const [key,raw] of Object.entries(data)){
  if(key==='globes'){
   if(!Array.isArray(raw)||raw.some(x=>typeof x!=='string'||!fsGlobeCatalog.some(g=>g.id===x)))return null;
   result.globes=fsGlobeSummary(raw).rows.filter(g=>g.owned).map(g=>g.id);
  }else if(key==='ornaments'){
   if(!raw||!Array.isArray(raw.owned)||raw.owned.some(x=>![...fsSpawnOrnaments,...fsSpeedOrnaments].some(o=>o.id===x))||raw.bucks!=null&&fsChristmasBudgetValue(raw.bucks)===null||fsChristmasBudgetValue(raw.reserve??0)===null)return null;
   const plan=fsOrnamentPlan(raw);result.ornaments={owned:plan.owned,bucks:plan.bucks,reserve:plan.reserve};
  }else if(key==='bookmarks'){
   if(raw?.year!==year||!raw.maps||typeof raw.maps!=='object'||Array.isArray(raw.maps))return null;
   result.bookmarks={year,maps:fsGlobeBookmarks(raw,year)};
  }else if(key==='personal'){
   const w=fsChristmasPersonalWindow(raw,year);if(!w)return null;result.personal=w;
  }else if(key==='goals'){
   if(raw?.year!==year||!raw.targets||typeof raw.targets!=='object'||Array.isArray(raw.targets))return null;
   const g=fsChristmasGoals(raw,year);if(Object.keys(raw.targets).some(k=>!Object.hasOwn(g.targets,k)))return null;result.goals=g;
  }else if(key==='sessions'){
   if(!Array.isArray(raw)||raw.length>500||raw.some(x=>!fsCtSession(x)||x.at>now)||new Set(raw.map(x=>x.id)).size!==raw.length)return null;
   result.sessions=fsCtSessions(raw);
  }else if(key==='daily'){
   if(!fsCtSeasonDay(raw?.day,year,now)||raw.history&&(typeof raw.history!=='object'||Array.isArray(raw.history)||Object.entries(raw.history).some(([day,x])=>!fsCtSeasonDay(day,year,now)||x?.day!==day)))return null;
   const history=Object.fromEntries(fsCtRewardHistory(raw,year,now).map(x=>[x.day,x]));
   result.daily={...fsCtDaily(raw,raw.day),history};
  }else if(key==='evidence'){
   const w=event?.year===year?fsCtEvidenceWindow(event,now):null;
   if(!w||!Array.isArray(raw)||raw.length>fsCtEvidenceLimit)return null;
   const rows=fsCtEvidenceMerge(raw,[],w);
   if(!rows||rows.length!==raw.length)return null;
   result.evidence=rows;
  }else if(key==='annotations'){
   // Validate against the canonical evidence below, regardless of field order.
   continue;
  }else if(key==='radar'){
   if(!raw||typeof raw!=='object'||Array.isArray(raw)||!raw.groups||typeof raw.groups!=='object'||Array.isArray(raw.groups)||Object.keys(raw).some(k=>!['groups','priority','notice'].includes(k))||Object.keys(raw.groups).some(k=>!fsCtRadarGroups.some(([id])=>id===k)||typeof raw.groups[k]!=='boolean')||typeof raw.notice!=='boolean'||!['none',...fsCtRadarGroups.map(([id])=>id)].includes(raw.priority))return null;
   result.radar=fsCtRadarPrefs(raw);
  }else if(key==='games'){
   if(!raw||typeof raw!=='object'||Array.isArray(raw)||Object.keys(raw).some(k=>!fsChristmasGameDefs.some(([id])=>id===k)||typeof raw[k]!=='boolean'))return null;
   result.games=fsChristmasGamePrefs(raw);
  }else if(key==='mapRoutes'){
   const plans=fsCtRoutePlans(raw,year);if(!plans)return null;result.mapRoutes=plans;
  }else if(key==='coordinateCatalogue'){
   const catalogue=fsCtCatalogue(raw,year,now,true);if(!catalogue)return null;result.coordinateCatalogue=catalogue;
  }else return null;
 }
 if(Object.hasOwn(data,'annotations')){
  const annotations=fsCtRewardAnnotations(data.annotations,result.evidence);
  if(!annotations)return null;
  result.annotations=annotations;
 }
 return result;
}
function fsChristmasBackupParse(text,member,year,now=Date.now(),event=null){
 if(typeof text!=='string'||text.length>fsChristmasBackupLimit||!Number.isSafeInteger(member)||member<=0||!Number.isInteger(year))return null;
 try{
  const raw=JSON.parse(text);
  if(raw?.format!=='FactionStaxx Christmas backup'||![1,2].includes(raw.version)||raw.member!==member||raw.year!==year)return null;
  if(raw.version===1&&Object.keys(raw.data||{}).some(k=>['evidence','annotations','radar','games','mapRoutes','coordinateCatalogue'].includes(k)))return null;
  return fsChristmasBackupData(raw.data,year,now,event);
 }catch{return null}
}
function fsChristmasRestorePlan(data,keys,storage){
 const missing=[],conflicts=[],same=[];
 const hasEvidence=Object.hasOwn(data,'evidence'),hasAnnotations=Object.hasOwn(data,'annotations');
 if(hasAnnotations&&!hasEvidence)return null;
 // Keep the ledger and annotations together. Restore only into an empty pair,
 // or restore missing annotations against byte-equivalent canonical evidence.
 const evidenceBefore=hasEvidence?storage.getItem(keys.evidence):null,annotationsBefore=hasEvidence?storage.getItem(keys.annotations):null;
 const matches=(stored,value)=>{try{return stored!==null&&JSON.stringify(JSON.parse(stored))===JSON.stringify(value)}catch{return false}};
 const blockLedger=hasEvidence&&((evidenceBefore!==null&&!matches(evidenceBefore,data.evidence))||(annotationsBefore!==null&&(!hasAnnotations||!matches(annotationsBefore,data.annotations)))||(evidenceBefore===null&&annotationsBefore!==null));
 for(const [field,value] of Object.entries(data)){
  const key=Object.hasOwn(keys,field)?keys[field]:null;if(!key)return null;
  if(blockLedger&&['evidence','annotations'].includes(field)){conflicts.push(field);continue;}
  const existing=storage.getItem(key),serialized=JSON.stringify(value);
  if(existing===null)missing.push({field,key,value:serialized});
  else{let match=false;try{match=JSON.stringify(JSON.parse(existing))===serialized}catch{}(match?same:conflicts).push(field);}
 }
 const ledgerGuard=hasEvidence&&!blockLedger&&missing.some(x=>['evidence','annotations'].includes(x.field))?[[keys.evidence,evidenceBefore],[keys.annotations,annotationsBefore]]:null;
 return {missing,conflicts,same,...(ledgerGuard?{ledgerGuard}:{})};
}
function fsChristmasRestoreMissing(plan,storage){
 const written=[];
 try{
  if(plan.ledgerGuard?.some(([key,before])=>storage.getItem(key)!==before))throw Error('Ledger changed');
  for(const x of plan.missing){
   if(storage.getItem(x.key)!==null)throw Error('Storage changed');
   storage.setItem(x.key,x.value);written.push(x);
  }
  return {ok:true,count:written.length};
 }catch{
  let rollback=true;
  for(const x of written.reverse())try{if(storage.getItem(x.key)===x.value)storage.removeItem(x.key);else rollback=false}catch{rollback=false}
  return {ok:false,rollback};
 }
}
// END CHRISTMAS BACKUP
function renderChristmasBackup(parent,member,year,fresh,onRestore){
 const d=make('details',null,parent,'sx-card');make('summary','Personal backup & restore',d);
 make('p','Copy this account and season backup somewhere private. Includes collection, goals, dates, bookmarks, manual journal, activity IDs/dates/types, manual reward annotations, saved map checkpoints, unverified imported coordinate references and radar/game preferences. No API keys, raw reward payloads, prices or faction records. Ledger recovery requires confirmed season dates. Restore fills missing sections only, never overwrites existing data, and restores saved helper opt-ins.',d,'sx-caption');
 const label=make('label','Backup JSON',d,'sx-field'),input=make('textarea',null,label);input.rows=5;input.maxLength=fsChristmasBackupLimit;input.style.cssText='width:100%;font-family:monospace';
 const note=make('p','',d,'sx-caption');note.setAttribute('role','status');
 const keys=fsChristmasBackupKeys(member,year);
 const event=()=>fsSeasonalEngine.christmasTown(year,fsOfficialChristmasWindow(year));
 const current=()=>fresh()&&verified?.id===member&&fsSeasonalContext().event.year===year;
 button('Generate backup',d,()=>{
  if(!current())return;
  try{
   const data={};for(const [field,key] of Object.entries(keys)){const raw=localStorage.getItem(key);if(raw!==null)data[field]=JSON.parse(raw)}
   const clean=fsChristmasBackupData(data,year,Date.now(),event());if(!clean)throw Error('Invalid saved data');
   const serialized=JSON.stringify({format:'FactionStaxx Christmas backup',version:2,member,year,data:clean});
   if(serialized.length>fsChristmasBackupLimit){input.value='';note.textContent='Backup exceeds the supported size. Existing records retained; no partial backup generated.';return;}
   input.value=serialized;input.focus();input.select();note.textContent='Backup ready. Copy the selected text to your own private storage.';
  }catch{input.value='';note.textContent='Backup unavailable: saved records or confirmed ledger dates could not be validated.'}
 });
 function plan(){
  const data=fsChristmasBackupParse(input.value,member,year,Date.now(),event());return data?fsChristmasRestorePlan(data,keys,localStorage):null;
 }
 const describe=p=>p.missing.length+' missing sections can be restored | '+p.same.length+' unchanged | '+p.conflicts.length+' existing sections kept.';
 button('Check backup',d,()=>{if(!current())return;try{const p=plan();note.textContent=p?describe(p):'Invalid backup, wrong account or wrong season.'}catch{note.textContent='Could not inspect local storage.'}});
 button('Restore missing sections',d,()=>{
  if(!current())return;
  try{
   const p=plan();if(!p){note.textContent='Invalid backup, wrong account or wrong season.';return}
   if(!p.missing.length){note.textContent=describe(p);return}
   if(!window.confirm(describe(p)+' Restore missing sections only (including any saved helper preferences)?')||!current())return;
   const result=fsChristmasRestoreMissing(p,localStorage);
   note.textContent=result.ok?result.count+' sections restored locally. Existing records kept.':result.rollback?'Restore failed; new writes rolled back.':'Restore incomplete; check saved sections before retrying.';
   if(result.ok)onRestore();
  }catch{note.textContent='Restore unavailable.'}
 },'sx-primary');
}
function renderChristmasGoals(parent,member,year,fresh,onRestore=()=>{}){
 const key='factionstaxx-christmas-goals-v1:'+member+':'+year,prefix='factionstaxx-christmas-sessions-v1:'+member+':'+year;
 const read=(k,fallback)=>{try{return JSON.parse(localStorage.getItem(k)||'null')??fallback}catch{return fallback}};
 const card=make('section',null,parent,'sx-card');card.classList.add('fs-ct-personal-goals');make('h3','Personal Christmas goals',card).style.margin='0';
 make('p','Optional private targets. Collection totals include earlier years; journal totals cover this season only.',card,'sx-caption');
 const progress=make('div',null,card);progress.style.cssText='display:grid;gap:6px';
 const editor=make('details',null,card,'sx-card');make('summary','Set or change targets',editor);
 const fields=make('div',null,editor,'sx-grid'),inputs=new Map(),saved=fsChristmasGoals(read(key,{}),year);
 for(const [id,label,max] of fsChristmasGoalDefs){const l=make('label',label,fields,'sx-field'),input=make('input',null,l);input.type='number';input.min='0';input.max=String(max);input.step='1';input.inputMode='numeric';input.value=saved.targets[id]??'';input.placeholder='No target';inputs.set(id,input)}
 const note=make('p','',editor,'sx-caption');note.setAttribute('role','status');
 button('Save targets',editor,()=>{
  if(!fresh())return;const raw={year,targets:{}};
  for(const [id,,max] of fsChristmasGoalDefs){const v=inputs.get(id).value;if(v==='')continue;const n=fsCtInt(v,max);if(n===null){note.textContent='Use whole numbers within the field limits.';return}if(n>0)raw.targets[id]=n}
  try{localStorage.setItem(key,JSON.stringify(fsChristmasGoals(raw,year)));note.textContent='Targets saved locally.';editor.open=false;draw()}catch{note.textContent='Unable to save targets.'}
 },'sx-primary');
 const review=make('section',null,parent,'sx-card');review.classList.add('fs-ct-season-review');make('h3','Season review',review).style.margin='0';
 const totals=make('div',null,review,'sx-grid'),history=make('details',null,review);const historyTitle=make('summary','Daily reward history',history),days=make('div',null,history);
 make('p','Only manually recorded days and completed sessions are shown. Missing days are unknown, not failed. Loot values are estimates, not realised profits.',review,'sx-caption');
 function draw(){
  if(!fresh())return;
  const m=fsChristmasOverviewData(member,year),summary=fsCtSeasonReview(read(prefix+':sessions',[]),read(prefix+':daily',{}),year);
  m.journal=summary.sessions;const goals=fsChristmasGoals(read(key,{}),year),rows=fsChristmasGoalRows(goals,m);
  progress.replaceChildren();
  for(const r of rows){const line=make('div',null,progress,'sx-row');make('span',r.label,line);make('strong',r.target===null?r.done+' | No target':r.done+'/'+r.target+(r.met?' | Reached':''),line,r.met?'sx-accent':'');if(r.target!==null){const bar=make('progress',null,progress);bar.max=100;bar.value=r.percent;bar.setAttribute('aria-label',r.label+' goal progress');bar.style.cssText='width:100%;height:9px;accent-color:#4ade80'}}
  totals.replaceChildren();const s=summary.sessions;
  for(const [label,value] of [['Completed personal targets',rows.filter(r=>r.met).length+'/'+rows.filter(r=>r.target!==null).length],['Days with sessions',summary.sessionDays],['Full recorded reward days',summary.fullDays+'/'+summary.recordedDays],['Playtime',s.minutes+' min'],['Presents',s.presents],['Chests',s.chests],['Estimated loot',s.valued?'$'+s.value.toLocaleString('en-GB'):'Unknown'],['Estimated net',s.netCount?(s.net<0?'-$':'$')+Math.abs(s.net).toLocaleString('en-GB'):'Unknown']]){const tile=make('div',null,totals,'sx-card');make('small',label,tile,'sx-caption');make('strong',String(value),tile,'sx-number')}
  historyTitle.textContent='Daily reward history ('+summary.recordedDays+' recorded days)';days.replaceChildren();
  for(const r of summary.daily.slice().reverse()){const line=make('div',null,days,'sx-row');make('span',r.day,line);make('strong',r.done+'/8',line,r.done===8?'sx-accent':'');const bar=make('progress',null,days);bar.max=8;bar.value=r.done;bar.setAttribute('aria-label',r.day+' recorded rewards');bar.style.cssText='width:100%;height:8px;accent-color:#4ade80'}
  if(!summary.daily.length)make('p','No saved daily reward records.',days,'sx-caption');
  make('p',s.valued+'/'+s.rows.length+' sessions valued | '+s.netCount+' with recorded value and cost',totals,'sx-caption');
 }
 draw();
 const compare=make('details',null,parent,'sx-card');compare.classList.add('fs-ct-season-comparison');make('summary','Previous season comparison',compare);
 const lastPrefix='factionstaxx-christmas-sessions-v1:'+member+':'+(year-1);
 const previous=fsCtSeasonReview(read(lastPrefix+':sessions',[]),read(lastPrefix+':daily',{}),year-1),current=fsCtSeasonReview(read(prefix+':sessions',[]),read(prefix+':daily',{}),year);
 if(!previous.sessions.rows.length&&!previous.recordedDays)make('p','No saved previous-season journal or daily reward history.',compare,'sx-caption');
 else{
  const values=r=>[r.sessions.rows.length?r.sessions.minutes+' min':'Unknown',r.sessions.rows.length?r.sessions.presents:'Unknown',r.sessions.rows.length?r.sessions.chests:'Unknown',r.sessions.valued?'$'+r.sessions.value.toLocaleString('en-GB'):'Unknown',r.recordedDays?r.fullDays+'/'+r.recordedDays:'Unknown'];
  const a=values(current),b=values(previous),labels=['Playtime','Presents','Chests','Estimated loot','Full recorded reward days'];
  const grid=make('div',null,compare,'sx-grid');make('strong',String(year-1),grid);make('strong',String(year),grid);
  for(let i=0;i<labels.length;i++){for(const value of [b[i],a[i]]){const tile=make('div',null,grid,'sx-card');make('small',labels[i],tile,'sx-caption');make('strong',String(value),tile)}}
  make('p','Recorded data only; partial seasons are not directly comparable. Collection ownership is not historical.',compare,'sx-caption');
 }
 renderChristmasBackup(parent,member,year,fresh,onRestore);
}
