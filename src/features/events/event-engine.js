// BEGIN SEASONAL ENGINE
function createSeasonalEngine(){
  const DAY=86400000;
  const phases=Object.freeze(["off-season","preparation","awaiting-confirmation","active","ending","review"]);
  function parseUtc(value){
    if(typeof value!=="string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(value)) throw new TypeError("Expected UTC timestamp");
    const n=Date.parse(value);
    if(!Number.isFinite(n)||new Date(n).toISOString().slice(0,19)!==value.slice(0,19))throw new RangeError("Invalid UTC timestamp");
    return n;
  }
  function eventWindow({id,year,start,end,confirmed=false,prepareDays=21,endingHours=24,reviewDays=31}){
    if(typeof id!=="string"||!/^[a-z][a-z0-9-]*$/.test(id)||!Number.isInteger(year)||year<2000||year>9998||typeof confirmed!=="boolean")throw new TypeError("Invalid event identity");
    for(const n of [prepareDays,endingHours,reviewDays])if(!Number.isFinite(n)||n<0)throw new RangeError("Invalid phase duration");
    const startMs=parseUtc(start),endMs=parseUtc(end);
    if(endMs<=startMs||endingHours*3600000>endMs-startMs)throw new RangeError("Invalid event window");
    return Object.freeze({id,year,startMs,endMs,confirmed,prepareMs:prepareDays*DAY,endingMs:endingHours*3600000,reviewMs:reviewDays*DAY});
  }
  function christmasTown(year,officialWindow){
    if(officialWindow && (!officialWindow.start||!officialWindow.end))throw new TypeError("Both official boundaries required");
    return eventWindow({id:"christmas-town",year,start:officialWindow?.start??`${year}-12-19T00:00:00Z`,end:officialWindow?.end??`${year+1}-01-01T00:00:00Z`,confirmed:!!officialWindow});
  }
  function phase(event,now){
    if(!Number.isFinite(now))throw new TypeError("Explicit clock required");
    const {startMs:s,endMs:e,prepareMs:p,endingMs:d,reviewMs:r,confirmed}=event;
    if(now<s-p||now>=e+r)return "off-season";
    if(now<s)return "preparation";
    if(now>=e)return confirmed?"review":"awaiting-confirmation";
    if(!confirmed)return "awaiting-confirmation";
    return now>=e-d?"ending":"active";
  }
  function eventKey(event){return `${event.id}:${event.year}`;}
  function dailyKey(event,now){
    if(!Number.isFinite(now))throw new TypeError("Explicit clock required");
    return `${eventKey(event)}:${new Date(now).toISOString().slice(0,10)}`;
  }
  function summarizeObjectives(definitions,completed){
    const done=new Set(Array.isArray(completed)?completed:[]);
    const seen=new Set();
    const rows=definitions.map(d=>{
      if(typeof d.id!=="string"||!d.id||seen.has(d.id))throw new TypeError("Invalid or duplicate objective");
      seen.add(d.id);return {...d,done:done.has(d.id)};
    });
    return {rows,done:rows.filter(d=>d.done).length,total:rows.length,next:rows.find(d=>!d.done)?.id??null};
  }
  function sharingAllowed({policyVerified=false,consent=false,source,containsIdentity=true}={}){
    return policyVerified===true&&consent===true&&containsIdentity===false&&source==="official-api";
  }
  return Object.freeze({phases,eventWindow,christmasTown,phase,eventKey,dailyKey,summarizeObjectives,sharingAllowed});
}
// END SEASONAL ENGINE
const fsSeasonalEngine=createSeasonalEngine();
const fsConfirmedChristmasWindows=Object.freeze({});
function fsOfficialChristmasWindow(year){
 const rows=Array.isArray(verified?.eventCalendar)?verified.eventCalendar:[];
 const w=rows.find(w=>w?.id==='christmas'&&w.confirmed===true&&Number.isSafeInteger(w.startAt)&&Number.isSafeInteger(w.endAt)&&w.startAt>=Date.UTC(year,11,1)&&w.startAt<Date.UTC(year+1,0,1)&&w.endAt<=Date.UTC(year+1,0,15)&&w.endAt-w.startAt>=86400000);
 if(!w)return fsConfirmedChristmasWindows[year];
 return {start:new Date(w.startAt).toISOString().replace('.000Z','Z'),end:new Date(w.endAt).toISOString().replace('.000Z','Z')};
}
function fsOtherActiveEvent(now=Date.now(),w=verified?.war){
 if(!fsCombatAllowed()||!['training','peace','recovery'].includes(w?.phase)||['preparing','stacking','war'].includes(warMode(w,now)))return null;
 const rows=Array.isArray(verified?.eventCalendar)?verified.eventCalendar:[];
 return rows.find(e=>e?.id!=='christmas'&&e.confirmed===true&&typeof e.name==='string'&&e.name.length<=60&&Number.isSafeInteger(e.startAt)&&Number.isSafeInteger(e.endAt)&&e.startAt<=now&&now<e.endAt)||null;
}
function fsEventDateLabel(e){
 return new Date(e.startAt).toISOString().slice(0,10)+' to '+new Date(e.endAt-1).toISOString().slice(0,10)+' TCT';
}
function fsChristmasIndividualTiming(context){
 const api=fsPersonalChristmasOpening(context.now,context.event);
 if(api)return context.now<api.at?warTime(api.at,context.now)+' to '+api.label+' | '+fsPersonalCalendarClock(api.at):context.now<api.closes?warTime(api.closes,context.now)+' to '+(api.basis==='fixed'?'fixed closing':'estimated personal closing'):'Personal calendar window has ended';
 const personal=fsChristmasPersonalRead(verified.id,context.event.year);
 return personal?fsChristmasPersonalText(personal,context.now):'Check your personal event times in Torn';
}
const fsSeasonalObjectives=Object.freeze([
 {id:'review-guide',label:'Review Christmas Town rules and guide'},
 {id:'review-globes',label:'Review missing snow globes'},
 {id:'review-ornaments',label:'Review owned ornaments and speed upgrades'},
 {id:'plan-sessions',label:'Plan daily Christmas Town sessions'}
]);
