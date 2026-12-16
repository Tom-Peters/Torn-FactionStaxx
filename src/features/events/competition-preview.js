// BEGIN CHRISTMAS COMPETITION PLANNER
const fsChristmasChallenges=Object.freeze([
 {id:'christmas_presents',label:'Presents found',rule:'One point per verified map present collected.'},
 {id:'christmas_chests',label:'Chests opened',rule:'One point per verified successful chest opening.'},
 {id:'christmas_coupons',label:'Prize coupons earned',rule:'One point per verified coupon earned, not redeemed.'},
 {id:'christmas_bucks',label:'Christmas Bucks earned',rule:'One point per verified Buck earned, excluding existing balance.'},
 {id:'christmas_earnings',label:'Christmas loot earnings',rule:'Verified newly received tradeable items valued using one fixed shared price catalogue. No purchases, manual claims, or unpriced items treated as zero.'}
]);
function fsChristmasSplit(total){
 if(!Number.isSafeInteger(total)||total<0)return null;
 const tens=Math.floor(total/10),rest=total%10;
 const second=tens*3+Math.floor(rest*3/10),third=tens;
 return [total-second-third,second,third];
}
function fsChristmasDraftItems(raw){
 if(!Array.isArray(raw)||raw.length>20)return null;
 const items=[];
 for(const p of raw){
  if(p===null){items.push(null);continue;}
  if(!p||typeof p.name!=='string'||!/^[A-Za-z0-9][A-Za-z0-9 .&'()+/-]{0,79}$/.test(p.name.trim())||!Number.isSafeInteger(p.quantity)||p.quantity<1||p.quantity>1000000)return null;
  items.push({name:p.name.trim(),quantity:p.quantity});
 }
 while(items.length&&items.at(-1)===null)items.pop();
 return items;
}
function fsChristmasDraft(raw,year){
 if(!Number.isInteger(year)||year<2000||year>9998||!raw||!fsChristmasChallenges.some(x=>x.id===raw.metric)||typeof raw.title!=='string'||!raw.title.trim()||raw.title.trim().length>100)return null;
 const validTime=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.000)?Z$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(Date.parse(s)).toISOString().replace('.000Z','Z')===s.replace('.000Z','Z');
 if(!validTime(raw.start)||!validTime(raw.end))return null;
 const startAt=Date.parse(raw.start),endAt=Date.parse(raw.end);
 if(!Number.isFinite(startAt)||!Number.isFinite(endAt)||startAt<Date.UTC(year,11,1)||endAt>Date.UTC(year+1,0,1)||endAt<=startAt)return null;
 if(!Array.isArray(raw.prizes)||raw.prizes.length>20||raw.prizes.some(x=>!Number.isSafeInteger(x)||x<0)||!Number.isSafeInteger(raw.prizes.reduce((s,x)=>s+x,0)))return null;
 const itemPrizes=fsChristmasDraftItems(raw.itemPrizes===undefined?[]:raw.itemPrizes);
 if(itemPrizes===null||itemPrizes.length&&raw.prizes.some(n=>n>0))return null;
 return {title:raw.title.trim(),metric:raw.metric,start:new Date(startAt).toISOString(),end:new Date(endAt).toISOString(),prizes:raw.prizes.slice(),itemPrizes,pauseForWar:true,mode:'standard'};
}
function fsChristmasDraftAnnouncement(data){
 const challenge=fsChristmasChallenges.find(x=>x.id===data.metric);
 const ordinal=['1st','2nd','3rd'],place=i=>ordinal[i]||'#'+(i+1);
 const money=n=>String.fromCharCode(36)+n.toLocaleString('en-GB');
 const items=data.itemPrizes||[],cash=data.prizes||[];
 const prizeRows=items.length?items.flatMap((p,i)=>p?[place(i)+': '+p.quantity+' x '+p.name]:[]):cash.flatMap((n,i)=>n?[place(i)+': '+money(n)]:[]);
 return ['DRAFT ONLY - NOT SCHEDULED',data.title,'Challenge: '+challenge.label,challenge.rule,
  'Proposed start: '+data.start.slice(0,16).replace('T',' ')+' TCT','Proposed finish: '+data.end.slice(0,16).replace('T',' ')+' TCT',
  'Prize pool: '+(items.length?'Proposed items':money(cash.reduce((a,b)=>a+b,0))),...prizeRows,
  'Ranked war pauses scoring. Event cutoff applies. Verified scoring and reward settlement not enabled.'].join('\n');
}
function renderChristmasCompetitionPlanner(parent,me,fresh,canManage){
 if(!canManage||!fresh())return;
 const {event}=fsSeasonalContext(),year=event.year,key='factionstaxx-christmas-comp-draft-v1:'+me.id+':'+year;
 let saved=null;try{saved=fsChristmasDraft(JSON.parse(localStorage.getItem(key)||'null'),year)}catch{}
 const card=make('details',null,parent,'sx-card fs-christmas-planner');card.style.cssText='border:1px solid #477e70;margin:8px 0;padding:12px';
 make('summary','Christmas challenge planner (draft only)',card);
 make('p','Plan a Christmas challenge before the event. Verified log collection and scoring are not connected; drafts do not schedule a competition, post to Discord or create prize obligations.',card,'sx-caption');
 const metric=caseSelect(card,'Challenge',fsChristmasChallenges.map(x=>[x.id,x.label]),saved?.metric||fsChristmasChallenges[0].id);
 const rule=make('p','',card,'sx-caption');
 const field=(label,type,value)=>{const l=make('label',label,card,'sx-field'),n=make('input',null,l);n.type=type;n.value=value;return n};
 const title=field('Competition title','text',saved?.title||'Christmas Town Challenge');title.maxLength=100;
 const start=field('Proposed start (TCT)','datetime-local',saved?.start.slice(0,16)||year+'-12-19T00:00');
 const end=field('Proposed finish (TCT)','datetime-local',saved?.end.slice(0,16)||(year+1)+'-01-01T00:00');
 const prizeType=caseSelect(card,'Prize type',[['cash','Cash'],['items','Items'],['none','No prizes']],saved?.itemPrizes?.length?'items':saved?.prizes?.some(n=>n>0)?'cash':'none');
 const cashFields=make('div',null,card),itemFields=make('div',null,card);
 const poolLabel=make('label','Total cash pool for 60/30/10 split',cashFields,'sx-field'),pool=make('input',null,poolLabel);pool.type='text';pool.inputMode='numeric';pool.placeholder='1000000';
 const l=make('label','Proposed cash prizes, one per place (whole dollars)',cashFields,'sx-field'),prizes=make('textarea',null,l);prizes.rows=3;prizes.value=saved?saved.prizes.join('\n'):'';
 prizes.placeholder='600000\n300000\n100000';prizes.style.cssText='width:100%;background:var(--sx-card);color:inherit;padding:8px;border:1px solid var(--sx-border);border-radius:8px';
 const itemLabel=make('label','Item prizes, one per place (quantity x item name; - for no prize)',itemFields,'sx-field'),itemText=make('textarea',null,itemLabel);itemText.rows=3;itemText.value=(saved?.itemPrizes||[]).map(p=>p?p.quantity+' x '+p.name:'-').join('\n');itemText.placeholder='10 x Xanax\n5 x Xanax\n2 x Xanax';itemText.style.cssText=prizes.style.cssText;
 const preview=make('div',null,card),notice=make('p','',card,'sx-caption');notice.setAttribute('role','status');
 button('Apply 60/30/10 split',cashFields,()=>{if(!fresh()||!canManage)return;const split=/^\d+$/.test(pool.value.trim())?fsChristmasSplit(Number(pool.value)):null;if(!split){notice.textContent='Enter a valid whole-dollar pool.';return;}prizes.value=split.join('\n');notice.textContent='Cash split applied to draft.';draw();});
 const announcement=make('details',null,card,'sx-card');make('summary','Discord announcement preview (not sent)',announcement);const message=make('pre',null,announcement);message.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;font:inherit';
 function draft(){
  const raw=prizeType.value==='cash'&&prizes.value.trim()?prizes.value.trim().split(/[\n,]/).map(x=>x.trim()):[];
  if(raw.some(x=>!/^\d+$/.test(x)))return null;
  let itemPrizes=[];try{if(prizeType.value==='items')itemPrizes=parseCompetitionItemPrizes(itemText.value);}catch{return null;}
  return fsChristmasDraft({title:title.value,metric:metric.value,start:start.value+':00Z',end:end.value+':00Z',prizes:raw.map(Number),itemPrizes},year);
 }
 function draw(){
  rule.textContent=fsChristmasChallenges.find(x=>x.id===metric.value)?.rule||'';
  cashFields.hidden=prizeType.value!=='cash';itemFields.hidden=prizeType.value!=='items';
  preview.replaceChildren();const data=draft();message.textContent=data?fsChristmasDraftAnnouncement(data):'Complete valid draft fields to preview.';
  if(data){fsCompetitionChallenge(preview,fsChristmasChallenges.find(x=>x.id===data.metric).label,'Raw verified events only (not enabled)');make('p',competitionDuration(Date.parse(data.end)-Date.parse(data.start))+' proposed duration | War pause required',preview,'sx-caption');competitionPrizeBreakdown(preview,{prizes:data.prizes,itemPrizes:data.itemPrizes,practice:false});}
  else make('p','Enter a valid December window, title and up to 20 valid prize positions.',preview,'sx-warn');
 }
 for(const n of [metric,title,start,end,prizes,prizeType,itemText]){n.addEventListener('input',draw);n.addEventListener('change',draw)}
 button('Save private draft',card,()=>{
  if(!fresh()||!canManage)return;
  const data=draft();if(!data){notice.textContent='Check draft fields.';return}
  try{localStorage.setItem(key,JSON.stringify(data));notice.textContent='Draft saved on this device. Nothing scheduled or shared.'}catch{notice.textContent='Could not save the draft.'}
 },'sx-primary');
 make('p','Raw scoring only. War pauses and confirmed event cutoff will apply. Dates are provisional. Cash and item prizes are previews only; server integration and leaderboard activation remain disabled.',card,'sx-caption');
 draw();
}
// END CHRISTMAS COMPETITION PLANNER
// BEGIN CHRISTMAS EARNINGS PREVIEW
// Pure demonstration model. Not connected to live evidence, enrolment, or payouts.
function fsCtEarningsPreview(input){
 if(!input||!Array.isArray(input.roster)||input.roster.length>100||!Array.isArray(input.events)||input.events.length>10000||!Array.isArray(input.prices)||input.prices.length>3000||!Number.isSafeInteger(input.from)||!Number.isSafeInteger(input.to)||input.from>=input.to||typeof input.priceVersion!=='string'||!/^[A-Za-z0-9_-]{1,80}$/.test(input.priceVersion))return null;
 const roster=new Map(),prices=new Map(),events=new Map();
 for(const member of input.roster){
  if(!Number.isSafeInteger(member?.id)||member.id<=0||roster.has(member.id)||typeof member.eligible!=='boolean'||typeof member.consent!=='boolean'||typeof member.complete!=='boolean')return null;
  roster.set(member.id,{id:member.id,eligible:member.eligible,consent:member.consent,complete:member.complete,value:0,unknown:0,events:0});
 }
 for(const p of input.prices){
  if(!Number.isSafeInteger(p?.id)||p.id<=0||prices.has(p.id)||!Number.isSafeInteger(p.price)||p.price<=0)return null;
  prices.set(p.id,p.price);
 }
 for(const event of input.events){
  if(typeof event?.id!=='string'||!/^[A-Za-z0-9_-]{1,128}$/.test(event.id)||!roster.has(event.member)||!Number.isSafeInteger(event.at)||event.at<input.from||event.at>=input.to||event.source!=='fixture'||!['reward','excluded'].includes(event.kind)||!Array.isArray(event.items)||event.items.length>50)return null;
  const items=[],seen=new Set();
  for(const item of event.items){
   if(!Number.isSafeInteger(item?.id)||item.id<=0||seen.has(item.id)||!Number.isSafeInteger(item.quantity)||item.quantity<=0||item.quantity>100000)return null;
   seen.add(item.id);items.push({id:item.id,quantity:item.quantity});
  }
  items.sort((a,b)=>a.id-b.id);
  const row={id:event.id,member:event.member,at:event.at,kind:event.kind,items};
  const old=events.get(row.id);
  if(old&&JSON.stringify(old)!==JSON.stringify(row))return null;
  events.set(row.id,row);
 }
 for(const e of events.values()){
  const m=roster.get(e.member);
  if(!m.eligible||!m.consent||e.kind!=='reward')continue;
  m.events++;
  if(!e.items.length)m.unknown++;
  for(const item of e.items){
   const price=prices.get(item.id),subtotal=price*item.quantity;
   if(!Number.isSafeInteger(subtotal)||!Number.isSafeInteger(m.value+subtotal)){m.unknown++;continue;}
   m.value+=subtotal;
  }
 }
 const rows=[...roster.values()].map(m=>{
  const status=!m.eligible?'ineligible':!m.consent?'not-enrolled':!m.complete||m.unknown?'incomplete':'complete';
  return {id:m.id,status,value:status==='complete'?m.value:status==='incomplete'&&m.value>0?m.value:null,unknown:status==='incomplete'?m.unknown:null,events:m.eligible&&m.consent?m.events:null,rank:null};
 });
 const ranked=rows.filter(r=>r.status==='complete').sort((a,b)=>b.value-a.value||a.id-b.id);
 for(let i=0;i<ranked.length;i++)ranked[i].rank=i&&ranked[i].value===ranked[i-1].value?ranked[i-1].rank:i+1;
 return {priceVersion:input.priceVersion,rows:[...ranked,...rows.filter(r=>r.status!=='complete').sort((a,b)=>a.id-b.id)]};
}
function renderChristmasEarningsPreview(parent){
 const card=make('details',null,parent,'sx-card fs-christmas-earnings-preview');make('summary','Loot earnings leaderboard (example only)',card);
 make('p','Fictional examples, not faction members or actual earnings. A fixed common item price version is used for all entrants; no live scoring, enrolment or payments.',card,'sx-caption');
 const base={from:1,to:100,priceVersion:'example-v1',prices:[{id:1,price:500000},{id:2,price:100000}],roster:[{id:1,eligible:true,consent:true,complete:true},{id:2,eligible:true,consent:true,complete:true},{id:3,eligible:true,consent:true,complete:false},{id:4,eligible:true,consent:false,complete:false}],events:[{id:'demo-1',member:1,at:10,source:'fixture',kind:'reward',items:[{id:1,quantity:3}]},{id:'demo-2',member:2,at:20,source:'fixture',kind:'reward',items:[{id:1,quantity:2},{id:2,quantity:1}]},{id:'demo-3',member:3,at:30,source:'fixture',kind:'reward',items:[{id:1,quantity:2},{id:3,quantity:1}]}]};
 const result=fsCtEarningsPreview(base);
 if(!result)return;
 for(const row of result.rows){
  const line=make('div',null,card,'sx-card'),top=make('div',null,line,'sx-row');
  make('strong',(row.rank===null?'Unranked':'#'+row.rank)+' | Example '+String.fromCharCode(64+row.id),top);
  make('strong',row.value===null?'Unknown':'$'+row.value.toLocaleString('en-GB'),top);
  make('small',row.status==='complete'?'Complete example evidence':row.status==='incomplete'?'Partial example - not ranked':'Not enrolled - no score',line,'sx-caption');
 }
 make('p','Before activation: authenticated server enrolment, official reward-type evidence, verified event and war windows, fixed valuation version, complete coverage, deduplication and settlement review. Personal manual annotations never qualify.',card,'sx-caption');
}
// END CHRISTMAS EARNINGS PREVIEW
// BEGIN CHRISTMAS ENROLMENT PREVIEW
function fsChristmasConsentPreview(raw){
 const scoring=raw?.scoring===true;
 return {scoring,publication:scoring&&raw?.publication===true,live:false};
}
function fsChristmasEnrolmentPreview({personal,draft,manage=false}={}){
 const personalEntered=personal?.source==='manual'&&personal.confirmed===false;
 const rows=[{label:'Official calendar',detail:'Awaiting confirmation'},{label:'Official reward evidence',detail:'Not connected'},{label:'Authenticated enrolment',detail:'Not connected'},{label:'Individual eligibility',detail:'Not verified'}];
 if(manage)rows.push({label:'Private challenge draft',detail:draft?'Saved on this device':'Not saved'},{label:'Roster lock',detail:'Unavailable'},{label:'Prize-free pilot',detail:'Not started'},{label:'Discord publication',detail:'Disabled'});
 return {personalEntered,rows,canEnrol:false,canLock:false,canPublish:false};
}
// END CHRISTMAS ENROLMENT PREVIEW
