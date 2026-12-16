// BEGIN CHRISTMAS ORNAMENT OPTIMISER
// Named, quantified ornaments from Torn Wiki Christmas Town; unidentified entries excluded.
const fsSpawnOrnaments=Object.freeze([{"id":"handgun","name":"Handgun","bonus":1},{"id":"smg","name":"SMG","bonus":2},{"id":"shotgun","name":"Shotgun","bonus":3},{"id":"rifle","name":"Rifle","bonus":4},{"id":"grenade","name":"Grenade","bonus":1},{"id":"dagger","name":"Dagger","bonus":1},{"id":"axe","name":"Axe","bonus":1},{"id":"chainsaw","name":"Chainsaw","bonus":2},{"id":"crowbar","name":"Crowbar","bonus":1},{"id":"taser","name":"Taser","bonus":2},{"id":"sword","name":"Sword","bonus":2},{"id":"shrooms","name":"Shrooms","bonus":1},{"id":"cannabis","name":"Cannabis","bonus":1},{"id":"ninja-star","name":"Ninja Star","bonus":2},{"id":"brick","name":"Brick","bonus":1},{"id":"rope","name":"Rope","bonus":3},{"id":"wreath","name":"Wreath","bonus":3},{"id":"present","name":"Present","bonus":3},{"id":"snowball","name":"Snowball","bonus":3},{"id":"cat","name":"Cat","bonus":3},{"id":"gingerbread","name":"Gingerbread","bonus":3},{"id":"word","name":"Word","bonus":3},{"id":"t","name":"T","bonus":5},{"id":"o","name":"O","bonus":5},{"id":"r","name":"R","bonus":5},{"id":"n","name":"N","bonus":5},{"id":"garland","name":"Garland","bonus":3},{"id":"typing","name":"Typing","bonus":3}]);
const fsSpeedOrnaments=Object.freeze([{"id":"snowshoes","name":"Snowshoes","cost":30,"bonus":5},{"id":"skis","name":"Skis","cost":85,"bonus":5},{"id":"snowboard","name":"Snowboard","cost":120,"bonus":5},{"id":"sleigh","name":"Sleigh","cost":270,"bonus":5},{"id":"snowmobile","name":"Snowmobile","cost":495,"bonus":5}]);
function fsChristmasBudgetValue(v){
 if(v===null||v===undefined||v==='')return null;
 if(typeof v!=='number'&&typeof v!=='string')return null;
 if(typeof v==='string'&&!/^\d{1,7}$/.test(v))return null;
 const n=Number(v);return Number.isSafeInteger(n)&&n>=0&&n<=1000000?n:null;
}
function fsOrnamentPlan(raw,globeBonus=0){
 const state=raw&&typeof raw==='object'?raw:{};
 const ids=new Set(Array.isArray(state.owned)?state.owned:[]);
 const spawn=fsSpawnOrnaments.map(o=>({...o,owned:ids.has(o.id)}));
 const speed=fsSpeedOrnaments.map(o=>({...o,owned:ids.has(o.id)}));
 const owned=[...spawn,...speed].filter(o=>o.owned).map(o=>o.id);
 const bucks=fsChristmasBudgetValue(state.bucks),reserve=fsChristmasBudgetValue(state.reserve)??0;
 const spendable=bucks===null?null:Math.max(0,bucks-reserve);
 const missing=speed.filter(o=>!o.owned).sort((a,b)=>a.cost-b.cost);
 let left=spendable;const plan=[];
 if(left!==null)for(const o of missing){if(o.cost>left)break;plan.push(o);left-=o.cost;}
 return {owned,spawn,speed,bucks,reserve,spendable,plan,left,next:missing[0]||null,
  gap:spendable===null||!missing.length?null:Math.max(0,missing[0].cost-spendable),
  remainingCost:missing.reduce((n,o)=>n+o.cost,0),
  spawnBonus:spawn.filter(o=>o.owned).reduce((n,o)=>n+o.bonus,0),
  globeBonus:Number.isInteger(globeBonus)&&globeBonus>=0&&globeBonus<=17?globeBonus:0,
  speedBonus:speed.filter(o=>o.owned).length*5};
}
function fsChristmasBudgetSummary(state){
 const spent=state.plan.reduce((n,o)=>n+o.cost,0),missing=state.speed.filter(o=>!o.owned).length;
 return {spent,missing,affordable:state.plan.length,projectedSpeed:state.speedBonus+state.plan.length*5,
  balanceAfter:state.bucks===null?null:state.bucks-spent,remainingGap:state.spendable===null?null:Math.max(0,state.remainingCost-state.spendable)};
}
function fsChristmasCollectionRoadmap(state,globes,targets={}){
 const target=(key,maximum)=>Number.isSafeInteger(targets?.[key])&&targets[key]>0&&targets[key]<=maximum?targets[key]:null;
 const speedOwned=state.speed.filter(o=>o.owned).length,spawnOwned=state.spawn.filter(o=>o.owned).length;
 const speedTarget=target('speed',state.speed.length),spawnTarget=target('ornaments',state.spawn.length),globeTarget=target('globes',globes.total);
 const missingSpeed=state.speed.filter(o=>!o.owned).slice().sort((a,b)=>a.cost-b.cost||a.name.localeCompare(b.name));
 const speedNeeded=speedTarget===null?missingSpeed.length:Math.max(0,speedTarget-speedOwned);
 const wanted=missingSpeed.slice(0,speedNeeded),cost=wanted.reduce((n,o)=>n+o.cost,0);
 let remaining=state.spendable;const affordable=[];
 if(remaining!==null)for(const o of wanted){if(o.cost>remaining)break;affordable.push(o);remaining-=o.cost;}
 const missingSpawn=state.spawn.filter(o=>!o.owned).slice().sort((a,b)=>b.bonus-a.bonus||a.name.localeCompare(b.name));
 const spawnNeeded=spawnTarget===null?missingSpawn.length:Math.max(0,spawnTarget-spawnOwned);
 const wantedSpawn=missingSpawn.slice(0,spawnNeeded);
 const globeNeeded=globeTarget===null?Math.max(0,globes.total-globes.owned):Math.max(0,globeTarget-globes.owned);
 const accessible=globes.rows.filter(g=>!g.owned&&!g.reportedUnavailable);
 const suggestedGlobes=accessible.slice(0,globeNeeded);
 return {speedTarget,spawnTarget,globeTarget,speedNeeded,spawnNeeded,globeNeeded,cost,affordable,wanted,remaining,
  gap:state.spendable===null?null:Math.max(0,cost-state.spendable),projectedSpeed:state.speedBonus+affordable.length*5,
  wantedSpawn,spawnPotential:wantedSpawn.reduce((n,o)=>n+o.bonus,0),suggestedGlobes,globeShortfall:Math.max(0,globeNeeded-accessible.length)};
}
// END CHRISTMAS ORNAMENT OPTIMISER
function renderSeasonalOrnaments(parent,fresh){
 const key='factionstaxx-christmas-ornaments-v1:'+verified.id,globeKey='factionstaxx-christmas-globes-v1:'+verified.id;
 function read(){try{return JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{return {}}}
 function globes(){try{return fsGlobeSummary(JSON.parse(localStorage.getItem(globeKey)||'[]')).bonus}catch{return 0}}
 let state=fsOrnamentPlan(read(),globes());
 const card=make('details',null,parent,'sx-card fs-seasonal-ornaments');
 card.style.cssText='border:1px solid #477e70;border-radius:12px;padding:12px;margin:8px 0';
 make('summary','Ornaments & Christmas Bucks',card).style.cssText='font-weight:750;font-size:17px';
 const metrics=make('div',null,card,'sx-grid');metrics.classList.add('fs-ct-collection-metrics');
 const tiles=['Tracked spawn bonus','Walking speed','Christmas Bucks','Remaining speed upgrades'].map(label=>{
  const tile=make('div',null,metrics,'sx-card');make('small',label,tile,'sx-caption');return make('strong',null,tile,'sx-number');
 });
 const note=make('p','Manual ownership and balance. Wiki catalog may not include every reward; totals are tracked subtotals, not live game stats.',card,'sx-caption');
 const inputs=make('div',null,card,'sx-grid');
 function field(label,val){
  const l=make('label',label,inputs,'sx-field'),i=make('input',null,l);i.type='number';i.min='0';i.max='1000000';i.step='1';i.inputMode='numeric';i.value=val??'';return i;
 }
 const bucks=field('Current Bucks',state.bucks),reserve=field('Keep in reserve',state.reserve);
 const result=make('p',null,card,'sx-status');
 const plan=make('div',null,card);plan.classList.add('fs-ct-budget-plan');plan.style.cssText='display:grid;gap:5px';
 const roadmap=make('section',null,card,'sx-card');roadmap.classList.add('fs-ct-collection-roadmap');make('h4','Your collection roadmap',roadmap).style.margin='0';const roadmapBody=make('div',null,roadmap);roadmapBody.style.cssText='display:grid;gap:5px';
 const status=make('p',null,card,'sx-caption');status.setAttribute('role','status');
 function save(next){
  if(!fresh())return false;
  try{localStorage.setItem(key,JSON.stringify({owned:next.owned,bucks:next.bucks,reserve:next.reserve}));state=next;status.textContent='Saved on this device.';return true}catch{status.textContent='Could not save on this device.';return false}
 }
 button('Save budget',card,()=>{
  const b=fsChristmasBudgetValue(bucks.value),r=fsChristmasBudgetValue(reserve.value);
  if((bucks.value!==''&&b===null)||(reserve.value!==''&&r===null)){status.textContent='Enter whole, non-negative Bucks amounts.';return}
  if(save(fsOrnamentPlan({owned:state.owned,bucks:b,reserve:r??0},globes())))draw();
 });
 make('h3','Speed upgrades',card);
 const speedList=make('div',null,card);
 const spawnDetails=make('details',null,card);make('summary','Spawn ornament collection',spawnDetails);
 const search=make('input',null,spawnDetails);search.type='search';search.placeholder='Find ornament';search.setAttribute('aria-label','Find spawn ornament');
 const filter=make('select',null,spawnDetails);filter.setAttribute('aria-label','Filter spawn ornaments');
 for(const [v,l] of [['all','All named ornaments'],['missing','Not marked owned'],['owned','Owned']]){const o=make('option',l,filter);o.value=v;}
 const spawnList=make('div',null,spawnDetails);
 function toggle(id){
  const next=new Set(state.owned);if(next.has(id))next.delete(id);else next.add(id);
  if(save(fsOrnamentPlan({owned:[...next],bucks:state.bucks,reserve:state.reserve},globes())))draw(id);
 }
 function row(o,host,type){
  const b=button((o.owned?'Owned: ':'Not marked: ')+o.name+' | '+(type==='speed'?o.cost+' Bucks | +5% speed':'+'+o.bonus+'% spawn'),host,()=>toggle(o.id));
  b.dataset.ornamentId=o.id;b.setAttribute('aria-pressed',String(o.owned));b.style.cssText='display:block;text-align:left;width:100%;margin:4px 0;min-height:44px;'+(o.owned?'border-color:#4ade80;background:#193e36;':'');return b;
 }
 function drawSpawn(){
  spawnList.replaceChildren();const q=search.value.trim().toLowerCase();
  const rows=state.spawn.filter(o=>o.name.toLowerCase().includes(q)&&(filter.value==='all'||(filter.value==='owned'?o.owned:!o.owned))).sort((a,b)=>Number(a.owned)-Number(b.owned)||b.bonus-a.bonus||a.name.localeCompare(b.name));
  for(const o of rows)row(o,spawnList,'spawn');
  if(!rows.length)make('p','No matching ornaments.',spawnList,'sx-caption');
 }
 function draw(focusId){
  state=fsOrnamentPlan(state,globes());
  tiles[0].textContent='+'+(state.spawnBonus+state.globeBonus)+'%';
  tiles[1].textContent='+'+state.speedBonus+'%';
  tiles[2].textContent=state.bucks===null?'Unknown':String(state.bucks);
  tiles[3].textContent=state.remainingCost+' Bucks';
  note.textContent='Tracked spawn subtotal: '+state.spawnBonus+'% ornaments + '+state.globeBonus+'% globes. Manual data; not verified in-game.';
  result.textContent=!state.next?'All documented speed upgrades marked owned.':state.bucks===null?'Enter your Bucks balance to plan upgrades.':state.gap>0?'Save '+state.gap+' more Bucks for '+state.next.name+' while keeping your reserve.':'Optional next speed upgrade: '+state.next.name+' ('+state.next.cost+' Bucks).';
  plan.replaceChildren();
  const budget=fsChristmasBudgetSummary(state);
  if(state.bucks!==null){
   const metrics=make('div',null,plan,'sx-grid');
   for(const [label,value] of [['Spendable Bucks',state.spendable],['Planned spend',budget.spent],['Balance after plan',budget.balanceAfter],['Projected speed','+'+budget.projectedSpeed+'%']]){
    const tile=make('div',null,metrics,'sx-card');make('small',label,tile,'sx-caption');make('strong',String(value),tile);
   }
   const track=make('progress',null,plan);track.max=Math.max(1,budget.missing);track.value=budget.affordable;track.style.cssText='width:100%;accent-color:#4ade80';track.setAttribute('aria-label','Affordable missing speed upgrades');
   make('small',budget.affordable+'/'+budget.missing+' missing speed upgrades affordable | '+budget.remainingGap+' additional Bucks for all missing upgrades',plan,'sx-caption');
   for(const o of state.plan){const line=make('div',null,plan,'sx-row');make('span',o.name,line);make('strong',o.cost+' Bucks',line);}
  }
  make('p','Confirm shop prices and availability; marking ownership does not deduct Bucks. Speed does not guarantee equivalent loot growth.',plan,'sx-caption');
  const year=fsSeasonalContext().event.year;let goals={targets:{}},ownedGlobes=[];
  try{goals=fsChristmasGoals(JSON.parse(localStorage.getItem('factionstaxx-christmas-goals-v1:'+verified.id+':'+year)||'null'),year)}catch{}
  try{ownedGlobes=JSON.parse(localStorage.getItem(globeKey)||'[]')}catch{}
  const route=fsChristmasCollectionRoadmap(state,fsGlobeSummary(ownedGlobes),goals.targets);
  roadmapBody.replaceChildren();
  make('small','Uses your saved personal targets, or all tracked missing items when no target is set.',roadmapBody,'sx-caption');
  const tiles=make('div',null,roadmapBody,'sx-grid');
  for(const [label,value] of [['Speed target cost',route.cost+' Bucks'],['Additional Bucks',route.gap===null?'Unknown':route.gap+' Bucks'],['Affordable now',route.affordable.length+'/'+route.speedNeeded],['Projected speed','+'+route.projectedSpeed+'%']]){
   const tile=make('div',null,tiles,'sx-card');make('small',label,tile,'sx-caption');make('strong',String(value),tile);
  }
  if(route.speedNeeded){
   for(const o of route.wanted){const line=make('div',null,roadmapBody,'sx-row');make('span',o.name,line);make('strong',o.cost+' Bucks',line);make('small',state.spendable===null?'Unknown':route.affordable.some(a=>a.id===o.id)?'In budget':'Save for later',line,'sx-caption')}
  }else make('p','Speed target reached.',roadmapBody,'sx-caption');
  const spawn=make('details',null,roadmapBody);make('summary','Missing spawn rewards | '+route.spawnNeeded+' | +'+route.spawnPotential+'% tracked potential',spawn);
  for(const o of route.wantedSpawn.slice(0,5)){const line=make('div',null,spawn,'sx-row');make('span',o.name,line);make('strong','+'+o.bonus+'%',line)}
  make('small','Sorted by documented bonus, not drop probability or availability.',spawn,'sx-caption');
  const globe=make('details',null,roadmapBody);make('summary','Snow globe target | '+route.globeNeeded+' remaining',globe);
  for(const g of route.suggestedGlobes.slice(0,3)){const a=make('a',g.map,globe);a.href=g.guide;a.target='_blank';a.rel='noopener noreferrer';a.style.display='block'}
  if(route.globeShortfall)make('p',route.globeShortfall+' target items beyond historically accessible maps. Check current availability and alternate rewards.',globe,'sx-caption');
  make('small','Historical catalog only. No verified route, spawn location or acquisition forecast.',globe,'sx-caption');
  speedList.replaceChildren();for(const o of state.speed)row(o,speedList,'speed');drawSpawn();
  if(focusId)[...card.querySelectorAll('[data-ornament-id]')].find(b=>b.dataset.ornamentId===focusId)?.focus({preventScroll:true});
 }
 search.oninput=drawSpawn;filter.onchange=drawSpawn;
 // Refresh the combined subtotal after a globe change, without replacing editable inputs.
 card.addEventListener('toggle',()=>{if(card.open&&fresh())draw()});
 parent.addEventListener('fs:christmas-globes-changed',()=>{if(card.isConnected&&fresh())draw()});
 draw();
}
