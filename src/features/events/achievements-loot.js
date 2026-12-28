// BEGIN CHRISTMAS ACHIEVEMENTS AND LOOT
function fsChristmasSnowEnabled(){
 try{return localStorage.getItem('factionstaxx-christmas-snow-on')!=='0'}catch{return false}
}
function fsChristmasAchievements(m,review){
 const fullDays=review?.daily?.filter(d=>d.done===8).length??0;
 const j=review?.sessions??m.journal;
 return [
 ['Ready for Christmas','Complete every preparation task',m.prep.done,m.prep.total],
 ['Globe collector','Record five owned snow globes (all years)',m.globes.owned,5],
 ['Globe master','Record every historical snow globe (all years)',m.globes.owned,m.globes.total],
 ['Speed demon','Record all five speed ornaments (all years)',m.ornaments.speed.filter(o=>o.owned).length,5],
 ['Daily champion','Record all eight daily rewards on one day',fullDays,1],
 ['Christmas regular','Record seven complete reward days',fullDays,7],
 ['Present hunter','Record 25 presents this season',j.presents,25],
 ['Chest explorer','Record 10 opened chests this season',j.chests,10],
 ['Loot millionaire','Record $10m in estimated loot this season',j.valued?j.value:0,10000000],
 ['Dedicated explorer','Log 300 minutes this season',j.minutes,300]
 ].map(([title,description,value,target])=>({title,description,value,target,earned:target>0&&value>=target}));
}
function renderChristmasAchievements(parent,m,member,year){
 const prefix='factionstaxx-christmas-sessions-v1:'+member+':'+year;
 const read=fsSeasonalReadJson;
 const review=fsCtSeasonReview(read(prefix+':sessions',[]),read(prefix+':daily',{}),year);
 const badges=fsChristmasAchievements(m,review);
 const card=make('details',null,parent,'sx-card fs-ct-achievements');
 make('summary','Christmas achievements | '+badges.filter(b=>b.earned).length+'/'+badges.length,card);
 make('p','Personal badges based on your local records, not verified competition results or faction prizes.',card,'sx-caption');
 const grid=make('div',null,card,'sx-grid');
 for(const b of badges){const tile=make('div',null,grid,'fs-ct-achievement');tile.dataset.earned=String(b.earned);
  make('strong',(b.earned?'\u2605 ':'\u2606 ')+b.title,tile);make('div',b.description,tile,'sx-caption');
  const p=fsProgressBar(tile);p.max=Math.max(1,b.target);p.value=Math.min(b.target,b.value);p.style.cssText='width:100%;accent-color:#d4af37';p.setAttribute('aria-label',b.title+' progress');
  make('small',b.earned?'Earned':b.value.toLocaleString('en-GB')+' / '+b.target.toLocaleString('en-GB'),tile,'sx-caption');
 }
}
function fsChristmasPrizeDraft(raw,year){
 if(!raw||raw.year!==year||!Number.isInteger(raw.day)||raw.day<1||raw.day>25)return null;
 const title=typeof raw.title==='string'?raw.title.trim().slice(0,100):'',reward=typeof raw.reward==='string'?raw.reward.trim().slice(0,160):'';
 if(!title||!reward)return null;
 return {year,day:raw.day,title,reward,status:'draft'};
}
function renderChristmasPrizeDraft(parent,year,member,fresh){
 const canManage=()=>fresh()&&verified?.id===member&&(innerCircleMember(verified)||verified?.groups?.includes('leadership'))&&allowedFeature('manage_faction');
 if(!canManage())return;
 const key='factionstaxx-christmas-advent-drafts-v1:'+member+':'+year,read=()=>{try{const rows=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(rows)?rows.map(r=>fsChristmasPrizeDraft(r,year)).filter(Boolean).slice(0,25):[]}catch{return []}};
 const card=fsDetailPanel(parent,'Leadership: advent prize drafts','sx-card');
 make('p','Private planning only. Drafts are not published to members, do not reserve faction funds and do not award prizes.',card,'sx-caption');
 const field=(label,type)=>{const l=make('label',label,card,'sx-field'),input=make('input',null,l);input.type=type;return input};
 const day=field('December door (1-25)','number');day.min='1';day.max='25';day.value=String(Math.max(1,fsChristmasAdventDay(Date.now(),year)));
 const title=field('Challenge or gift','text'),reward=field('Proposed cash or item prize','text');title.maxLength=100;reward.maxLength=160;
 const note=make('p','',card,'sx-caption'),list=make('div',null,card);
 function draw(){list.replaceChildren();for(const row of read().sort((a,b)=>a.day-b.day)){const line=make('div',null,list,'sx-row');make('span','Dec '+row.day+' | '+row.title+' | '+row.reward,line);button('Edit',line,()=>{if(canManage()){day.value=String(row.day);title.value=row.title;reward.value=row.reward}});button('Remove',line,()=>{if(!canManage())return;try{localStorage.setItem(key,JSON.stringify(read().filter(x=>x.day!==row.day)));draw()}catch{note.textContent='Unable to save draft.'}})}}
 button('Save local draft',card,()=>{if(!canManage())return;const row=fsChristmasPrizeDraft({year,day:Number(day.value),title:title.value,reward:reward.value},year);if(!row){note.textContent='Enter a valid day, challenge and proposed prize.';return}try{localStorage.setItem(key,JSON.stringify([...read().filter(x=>x.day!==row.day),row]));note.textContent='Saved locally; not published.';draw()}catch{note.textContent='Unable to save draft.'}});
 draw();
}
function fsChristmasMarketCatalog(raw){
 const items=raw?.items;if(!items||typeof items!=='object'||Array.isArray(items))return [];
 return Object.entries(items).filter(([id,r])=>/^[1-9][0-9]{0,8}$/.test(id)&&typeof r?.name==='string'&&r.name.trim()).map(([id,r])=>({id:Number(id),name:r.name.trim(),price:Number.isSafeInteger(r.market_value)&&r.market_value>0?r.market_value:null}));
}
function fsChristmasLootEstimate(lines,catalog){
 const byName=new Map(),byId=new Map(catalog.map(x=>[String(x.id),x]));
 for(const i of catalog){const k=i.name.toLowerCase();byName.set(k,byName.has(k)?null:i)}
 let total=0,priced=0,unknown=0;const rows=[];
 for(const line of String(lines??'').split('\n').map(x=>x.trim()).filter(Boolean).slice(0,100)){
  const match=line.match(/^(\d{1,5})\s*[xX]\s*(.{1,120})$/);if(!match){unknown++;continue}
  const quantity=Number(match[1]),name=match[2].trim(),item=byId.get(name)||byName.get(name.toLowerCase());
  if(!quantity||!item||item.price===null||!Number.isSafeInteger(quantity*item.price)||!Number.isSafeInteger(total+quantity*item.price)){unknown++;rows.push({name,quantity,subtotal:null});continue}
  const subtotal=quantity*item.price;total+=subtotal;priced++;rows.push({name:item.name,quantity,subtotal});
 }
 return {total,priced,unknown,rows,complete:priced>0&&unknown===0&&String(lines??'').split('\n').filter(x=>x.trim()).length<=100};
}
function fsChristmasSharedPrices(raw,now){
 if(raw?.version!==1||raw.source!=='Torn market value'||raw.status!=='fresh'||!Number.isSafeInteger(raw.observedAt)||raw.observedAt<=0||raw.observedAt>now||now-raw.observedAt>=86400000||!Array.isArray(raw.items)||!raw.items.length||raw.items.length>3000||!Array.isArray(raw.missing)||raw.missing.length)return null;
 const seen=new Set(),items=[];
 for(const r of raw.items){
  if(!validId(r?.id)||seen.has(r.id)||typeof r.name!=='string'||!r.name.trim()||r.name.length>100||!Number.isSafeInteger(r.price)||r.price<=0)return null;
  seen.add(r.id);items.push({id:r.id,name:r.name.trim(),price:r.price});
 }
 return {at:raw.observedAt,items,source:'CoreStaxx'};
}
let fsChristmasPriceCache=null,fsChristmasPricePending=null;
async function fsChristmasLoadPrices(){
 const auth=session?.token,scope=fsDashboardReadScope(auth),revision=featureCacheRevision;
 const current=()=>revision===featureCacheRevision&&auth===session?.token&&scope===fsDashboardReadScope(auth);
 if(!auth||!scope)throw Error('Market price context changed');
 const now=Date.now(),old=fsChristmasPriceCache;
 if(old&&old.scope===scope&&old.auth===auth&&old.revision===revision&&now>=old.checkedAt&&now-old.checkedAt<60000&&now>=old.value.at&&now-old.value.at<86400000)return old.value;
 if(fsChristmasPricePending&&fsChristmasPricePending.scope===scope&&fsChristmasPricePending.auth===auth&&fsChristmasPricePending.revision===revision)return fsChristmasPricePending.task;
 const pending={scope,auth,revision,task:null};
 pending.task=(async()=>{
  let value=null;
  try{value=fsChristmasSharedPrices(await v3('item-prices','GET',auth),Date.now());}
  catch(error){
   // Denied or expired authority must never trigger a second provider read.
   if(error?.status===401||error?.status===403)throw error;
   // Older Workers or unavailable prices retain the existing manual fallback.
  }
  if(!current())throw Error('Market price context changed');
  if(!value){
   const raw=await fsReadTornUrl('https://api.torn.com/torn/?selections=items'),items=fsChristmasMarketCatalog(raw);
   if(!items.length)throw Error('Item market values unavailable');
   value={at:Date.now(),items,source:'Torn API'};
  }
  if(!current())throw Error('Market price context changed');
  fsChristmasPriceCache={scope,auth,revision,checkedAt:Date.now(),value};return value;
 })().finally(()=>{if(fsChristmasPricePending===pending)fsChristmasPricePending=null});
 fsChristmasPricePending=pending;return pending.task;
}
function renderChristmasLootValuation(parent,value,fresh,onApply=()=>{}){
 const card=fsDetailPanel(parent,'Estimate loot from Torn market values','sx-card');
 make('p','Enter only items collected in this session. One line per item: quantity x exact item name (or item ID). Fetches official market-value estimates; does not read inventory, buy or sell items.',card,'sx-caption');
 const label=make('label','Collected items',card,'sx-field'),input=make('textarea',null,label);input.rows=4;input.maxLength=12000;input.placeholder='2 x Energy Drink Name\n1 x Item ID';input.style.cssText='width:100%;box-sizing:border-box';
 const note=make('p','',card,'sx-caption'),result=make('div',null,card);
 let estimate=null,snapshot=null,generation=0;
 function draw(){result.replaceChildren();estimate=snapshot?fsChristmasLootEstimate(input.value,snapshot.items):null;apply.disabled=!estimate?.complete||estimate.total>100000000000;
  if(!estimate)return;
  note.textContent='Market estimate: '+estimate.priced+' priced lines, '+estimate.unknown+' unknown or invalid. Source: '+(snapshot.source||'Torn API')+'. Observed '+new Date(snapshot.at).toISOString().slice(0,16).replace('T',' ')+' TCT.';
  for(const row of estimate.rows){const l=make('div',null,result,'sx-row');make('span',row.quantity+' x '+row.name,l);make('strong',row.subtotal===null?'Unknown':'$'+row.subtotal.toLocaleString('en-GB'),l)}
  make('strong','Priced total: $'+estimate.total.toLocaleString('en-GB'),result);
 }
 const load=button('Calculate from Torn prices',card,async()=>{if(!fresh()||load.disabled)return;const request=++generation;load.disabled=true;note.textContent='Reading official item prices...';try{const prices=await fsChristmasLoadPrices();if(fresh()&&request===generation){snapshot=prices;draw()}}catch{if(fresh()&&request===generation)note.textContent='Prices unavailable. Check API access or enter a manual estimate.'}finally{if(request===generation&&card.isConnected)load.disabled=false}});
 const apply=button('Use complete estimate for session',card,()=>{if(fresh()&&estimate?.complete&&estimate.total<=100000000000){value.value=String(estimate.total);onApply();note.textContent='Estimate copied into the session. Save the session to record it.'}});apply.disabled=true;
 input.addEventListener('input',()=>{if(fresh()&&snapshot)draw()});
 return ()=>{generation++;load.disabled=false;input.value='';estimate=null;snapshot=null;result.replaceChildren();note.textContent='';apply.disabled=true;card.open=false;};
}
// END CHRISTMAS ACHIEVEMENTS AND LOOT
