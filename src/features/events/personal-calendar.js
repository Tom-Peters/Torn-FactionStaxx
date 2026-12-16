// BEGIN PERSONAL TORN CALENDAR MODEL
function fsPersonalCalendarMinutes(raw){
 if(typeof raw!=='string')return null;
 const m=/^([01]\d|2[0-3]):([0-5]\d)(?: TCT)?$/.exec(raw.trim());
 return m?Number(m[1])*60+Number(m[2]):null;
}
function fsPersonalCalendarRows(body,now){
 const c=body?.calendar;
 if(!Array.isArray(c?.events)||c.competitions!==undefined&&!Array.isArray(c.competitions))return null;
 const source=[...c.events.map(row=>({row,kind:'event'})),...(c.competitions??[]).map(row=>({row,kind:'competition'}))];
 if(source.length>500)return null;
 const rows=[],seen=new Set();
 for(const {row,kind} of source){
  if(typeof row?.title!=='string'||!row.title.trim()||row.title.length>120||!Number.isSafeInteger(row.start)||!Number.isSafeInteger(row.end)||row.start<=0||row.end<=row.start)continue;
  const start=row.start*1000,end=row.end*1000;
  if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||end<now-366*86400000||start>now+730*86400000)continue;
  const fixed=typeof row.fixed_start_time==='boolean'?row.fixed_start_time:null;
  const id=kind+'|'+row.title+'|'+start+'|'+end;
  if(seen.has(id))continue;seen.add(id);
  rows.push({kind,title:row.title,start,end,fixed});
 }
 return rows.sort((a,b)=>a.start-b.start||a.title.localeCompare(b.title));
}
function fsPersonalCalendarProject(row,minutes){
 if(!row||!Number.isSafeInteger(row.start)||!Number.isSafeInteger(row.end)||row.end<=row.start)return null;
 if(row.fixed===true)return {...row,opens:row.start,closes:row.end,basis:'fixed'};
 if(row.fixed!==false||!Number.isInteger(minutes)||minutes<0||minutes>=1440)return {...row,opens:null,closes:null,basis:'unknown'};
 const day=86400000,at=n=>Math.floor(n/day)*day+minutes*60000;
 const short=row.end-row.start<day;
 const opens=at(row.start)-(short?day:0),closes=at(row.end)+(short?day:0);
 if(closes<=opens)return {...row,opens:null,closes:null,basis:'unknown'};
 return {...row,opens,closes,basis:short?'short-estimate':'personal-estimate'};
}
function fsPersonalCalendarRecord(raw,member,now){
 if(!raw||raw.v!==1||raw.member!==member||!Number.isSafeInteger(raw.at)||raw.at>now||now-raw.at>7*86400000||!Number.isInteger(raw.minutes)||raw.minutes<0||raw.minutes>=1440||!Array.isArray(raw.rows)||raw.rows.length>500)return null;
 const rows=[];
 for(const r of raw.rows){
  if(!r||!['event','competition'].includes(r.kind)||typeof r.title!=='string'||!r.title.trim()||r.title.length>120||!Number.isSafeInteger(r.start)||!Number.isSafeInteger(r.end)||r.end<=r.start||![true,false,null].includes(r.fixed))return null;
  if(r.start<now-366*86400000||r.end>now+732*86400000)continue;
  rows.push({kind:r.kind,title:r.title,start:r.start,end:r.end,fixed:r.fixed});
 }
 return {v:1,member,at:raw.at,minutes:raw.minutes,rows};
}
function fsPersonalCalendarClock(at){return new Date(at).toISOString().slice(0,16).replace('T',' ')+' TCT';}
function fsPersonalCalendarLocalClock(at,timeZone){
 if(!Number.isFinite(at)||!Number.isFinite(new Date(at).getTime()))return 'Local time unavailable';
 try{
  const options={year:'numeric',month:'short',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZoneName:'short'};
  if(timeZone!==undefined)options.timeZone=timeZone;
  return 'Local: '+new Intl.DateTimeFormat('en-GB',options).format(new Date(at));
 }catch{return 'Local time unavailable'}
}
function fsPersonalCalendarChristmas(record,event,now){
 if(!record||now-record.at>=86400000||!event||!Number.isInteger(event.year))return null;
 const rows=record.rows.filter(r=>r.kind==='event'||r.kind==='competition').filter(r=>/^christmas town$/i.test(r.title.trim())&&r.start>=Date.UTC(event.year,11,1)&&r.start<Date.UTC(event.year+1,0,1));
 if(rows.length!==1)return null;
 const p=fsPersonalCalendarProject(rows[0],record.minutes);
 if(!p||p.opens===null||p.basis==='short-estimate')return null;
 if(event.confirmed===true&&Math.floor(event.startMs/86400000)!==Math.floor(rows[0].start/86400000))return null;
 return {at:p.opens,closes:p.closes,label:p.basis==='fixed'?'fixed opening':'estimated personal opening',basis:p.basis};
}
// END PERSONAL TORN CALENDAR MODEL
let fsPersonalCalendarMemo=null,fsPersonalCalendarPending=null,fsPersonalCalendarLastAttempt=null;
function fsPersonalCalendarKey(member){return 'factionstaxx-personal-calendar-v1:'+member;}
function fsPersonalCalendarRead(now=Date.now()){
 const member=identity?.id;
 if(!fsCombatAllowed()||!allowedFeature('personal')||!Number.isSafeInteger(member))return null;
 if(fsPersonalCalendarMemo?.member!==member){let raw=null;try{raw=JSON.parse(localStorage.getItem(fsPersonalCalendarKey(member))||'null')}catch{}fsPersonalCalendarMemo={member,record:fsPersonalCalendarRecord(raw,member,now)};}
 const record=fsPersonalCalendarMemo.record;
 return record&&record.at<=now&&now-record.at<=7*86400000?record:null;
}
function fsPersonalChristmasOpening(now,event){return fsPersonalCalendarChristmas(fsPersonalCalendarRead(now),event,now);}
function fsPersonalEventTiming(e,now=Date.now()){
 const record=fsPersonalCalendarRead(now);
 if(!record||now-record.at>=86400000)return fsEventDateLabel(e);
 const day=86400000,rows=record.rows.filter(r=>r.title.trim().toLowerCase()===e.name.trim().toLowerCase()&&Math.abs(r.start-e.startAt)<=day);
 if(rows.length!==1)return fsEventDateLabel(e);
 const p=fsPersonalCalendarProject(rows[0],record.minutes);
 if(!p||p.opens===null)return fsEventDateLabel(e);
 const prefix=p.basis==='fixed'?'':'Est. personal ';
 return now<p.opens?prefix+'opens in '+warTime(p.opens,now):now<p.closes?prefix+'closes in '+warTime(p.closes,now):prefix+'window ended';
}
function fsChristmasPersonalCountdown(context){
 return fsPersonalChristmasOpening(context.now,context.event)||fsChristmasPersonalRead(verified?.id,context.event.year)?fsChristmasIndividualTiming(context):fsSeasonalTiming(context);
}
function fsPersonalCalendarCanRead(){
 return fsCombatAllowed()&&allowedFeature('personal')&&validApiKey(PDA_KEY)&&!warWorkspaceActive()&&!document.hidden&&document.hasFocus();
}
async function fsRefreshPersonalCalendar(manual=false){
 if(!fsPersonalCalendarCanRead())return null;
 const member=identity.id,now=Date.now(),old=fsPersonalCalendarRead(now),auth=session.token,epoch=connectionEpoch,key=PDA_KEY;
 if(!manual&&old&&now-old.at<86400000)return old;
 if(fsPersonalCalendarPending)return fsPersonalCalendarPending.member===member?fsPersonalCalendarPending.task:null;
 const throttle=manual?60000:900000;
 let last=fsPersonalCalendarLastAttempt?.member===member?fsPersonalCalendarLastAttempt.at:0;
 if(last&&now-last<throttle)return old;
 try{const stored=Number(localStorage.getItem(fsPersonalCalendarKey(member)+':attempt'));if(Number.isFinite(stored)&&stored<=now)last=Math.max(last,stored);}catch{}
 if(last&&now-last<throttle){fsPersonalCalendarLastAttempt={member,at:last};return old;}
 fsPersonalCalendarLastAttempt={member,at:now};try{localStorage.setItem(fsPersonalCalendarKey(member)+':attempt',String(now))}catch{}
 const live=()=>fsPersonalCalendarCanRead()&&identity?.id===member&&session?.token===auth&&connectionEpoch===epoch&&PDA_KEY===key;
 const task=(async()=>{
  try{
   const owner=await fsReadTornUrl('https://api.torn.com/v2/user/basic',key);
   if(!live()||owner?.profile?.id!==member)return null;
   const personal=await fsReadTornUrl('https://api.torn.com/v2/user/calendar',key,true);
   if(!live())return null;
   const minutes=fsPersonalCalendarMinutes(personal?.calendar?.start_time);
   if(minutes===null)return null;
   const calendar=await fsReadTornUrl('https://api.torn.com/v2/torn/calendar',key,true);
   if(!live())return null;
   const at=Date.now(),rows=fsPersonalCalendarRows(calendar,at);
   if(!rows)return null;
   const record=fsPersonalCalendarRecord({v:1,member,at,minutes,rows},member,at);
   if(!record)return null;
   fsPersonalCalendarMemo={member,record};
   try{localStorage.setItem(fsPersonalCalendarKey(member),JSON.stringify(record))}catch{}
   syncChristmasFestive();
   return record;
  }catch{return null;}
 })();
 fsPersonalCalendarPending={member,task};
 try{return await task;}finally{if(fsPersonalCalendarPending?.task===task)fsPersonalCalendarPending=null;}
}
function renderPersonalTornCalendar(parent,fresh){
 if(!allowedFeature('personal'))return;
 const member=identity?.id,box=make('details',null,parent,'sx-card fs-personal-calendar');
 make('summary','My Torn event calendar',box);
 const status=make('p',null,box,'sx-caption fs-personal-calendar-status');status.setAttribute('role','status');
 const list=make('div',null,box,'fs-personal-calendar-list');
 const current=()=>fresh()&&identity?.id===member&&box.isConnected&&allowedFeature('personal');
 function draw(){
  if(!current())return;
  const now=Date.now(),record=fsPersonalCalendarRead(now);
  list.replaceChildren();
  if(!record){status.textContent='Personal calendar not loaded. Uses your existing Torn key.';return;}
  const stale=now-record.at>=86400000,slot=String(Math.floor(record.minutes/60)).padStart(2,'0')+':'+String(record.minutes%60).padStart(2,'0');
  status.textContent='Your start time: '+slot+' TCT | '+(stale?'Stale - ':'')+'Read '+fsPersonalCalendarClock(record.at);
  const rows=record.rows.map(r=>fsPersonalCalendarProject(r,record.minutes)).filter(r=>r&&(r.closes??r.end)>now).sort((a,b)=>(a.opens??a.start)-(b.opens??b.start));
  if(!rows.length)make('p','No upcoming calendar entries in this reading.',list,'sx-caption');
  for(const row of rows){
   const line=make('div',null,list,'sx-card fs-personal-calendar-row');
   const heading=make('div',null,line,'fs-personal-calendar-heading');make('strong',row.title,heading);make('span',row.kind==='competition'?'Competition':'Event',heading,'fs-personal-calendar-kind');
   const times=make('div',null,line,'fs-personal-calendar-times');
   const timing=(label,at)=>{const cell=make('div',null,times);make('small',label,cell,'sx-caption');make('span',fsPersonalCalendarClock(at),cell);make('small',fsPersonalCalendarLocalClock(at),cell,'sx-caption');};
   if(row.opens===null)timing('Calendar date',row.start);else{timing('Opens',row.opens);timing('Closes',row.closes);}
   make('small',row.basis==='fixed'?'Fixed calendar time':row.basis==='short-estimate'?'Estimated short event window - verify in Torn':row.basis==='personal-estimate'?'Calculated personal time - verify in Torn':'Personal timing unavailable - start-time rule unknown',line,'sx-caption fs-personal-calendar-basis');
  }
 }
 const refresh=button('Refresh my calendar',box,async e=>{if(!e.isTrusted||!current())return;refresh.disabled=true;status.textContent='Reading your calendar...';try{const r=await fsRefreshPersonalCalendar(true);if(current()){draw();if(!r)status.textContent+=' | Refresh unavailable or throttled.';}}finally{if(current())refresh.disabled=false;}});
 refresh.classList.add('fs-personal-calendar-refresh');
 box.addEventListener('toggle',()=>{if(box.open&&current()){draw();void fsRefreshPersonalCalendar().then(()=>{if(current())draw()});}});
 draw();if(current()&&fsPersonalCalendarCanRead())void fsRefreshPersonalCalendar().then(()=>{if(current()&&box.open)draw()});
}
