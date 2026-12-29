// Private presentation-only preference binding. Until an approved pilot
// attaches a verified reader, preserve the existing status summary behavior.
let fsGymShellReady=true;
let fsGymSummaryBinding=null,fsGymSummaryPreferenceEpoch=0,fsGymSummaryLastEnabled=true;
function fsBindGymSummaryPreference(readPreference){
 if(typeof readPreference!=='function')throw Error('Gym summary preference reader required');
 const binding={readPreference};
 fsGymSummaryBinding=binding;fsGymSummaryPreferenceEpoch++;
 return ()=>{
  if(fsGymSummaryBinding!==binding)return;
  fsGymSummaryBinding=null;fsGymSummaryPreferenceEpoch++;
 };
}
function fsGymSummaryEnabled(){
 let enabled=true;
 try{enabled=fsGymSummaryBinding?.readPreference()!==false;}catch{}
 if(enabled!==fsGymSummaryLastEnabled){fsGymSummaryLastEnabled=enabled;fsGymSummaryPreferenceEpoch++;}
 return enabled;
}
const fsGymCatalogKey='factionstaxx-gym-catalog-v2',fsGymActiveKey='factionstaxx-active-gym-v1:';
let fsGymReading=null,fsGymRequest=null,fsGymAttempt={owner:null,at:0};
let fsGymCatalogMemo=null,fsGymPaintScope=null;
function fsGymCacheRead(key,store){try{
 const raw=store.getItem(key)||'null';
 if(key===fsGymCatalogKey&&fsGymCatalogMemo?.raw===raw)return fsGymCatalogMemo.value;
 const value=JSON.parse(raw);
 if(key===fsGymCatalogKey)fsGymCatalogMemo={raw,value};
 return value;
}catch{return null}}
function fsGymDisplayEnergy(now){
 const read=()=>fsWarEnergy(now)??(typeof location!=='undefined'&&location.pathname==='/gym.php'?fsGymReadingFor(identity?.id,now)?.nativeEnergy??null:null);
 if(!fsGymPaintScope)return read();
 if(!Object.hasOwn(fsGymPaintScope,'energy'))fsGymPaintScope.energy=read();
 return fsGymPaintScope.energy;
}
function fsGymCacheWrite(key,store,value){try{store.setItem(key,JSON.stringify(value))}catch{}}
function fsGymCost(gym,rows){
 const active=gym?.gym??gym?.active_gym;
 const id=Number(active?.id??active);
 if(!Number.isSafeInteger(id)||id<=0)return null;
 const row=(Array.isArray(rows)?rows:Object.values(rows||{})).find(x=>Number(x?.id)===id);
 const cost=Number(row?.energy_cost);
 return Number.isSafeInteger(cost)&&cost>0?{id,cost,name:String(row.name||active?.name||'Active gym').slice(0,80),dots:fsGymDots(row),unlocked:Array.isArray(active?.unlocked_gyms)?active.unlocked_gyms.filter(g=>Number.isSafeInteger(g?.id)&&g.id>0&&typeof g.available==='boolean').slice(0,200).map(g=>({id:g.id,available:g.available})):null}:null;
}
// Only numeric published gym dots are accepted; absent values are not zero.
function fsGymDots(row){
 const out={};for(const stat of ['strength','defense','speed','dexterity']){
  const value=row?.modifiers?.[stat]??row?.[stat];if(typeof value==='number'&&Number.isFinite(value)&&value>=0&&value<=100)out[stat]=value>10?value/10:value;
 }return out;
}
// TrainingStaxx 0.42.5 calculation model (MIT, IamEEKY; see architecture notes).
// Vladar/JTS V2 mean and post-50m community fit; random outcomes are not predicted.
function fsGymPredict(stat,happy,dots,cost,count,name='strength',multiplier=1,drain=0.5,raw=false){
 const offsets={strength:[1600,1700],defense:[2100,-600],speed:[1600,2000],dexterity:[1800,1500]}[name];
 if(!offsets||!Number.isFinite(stat)||stat<0||!Number.isFinite(happy)||happy<0||!Number.isFinite(dots)||dots<=0||dots>10||!Number.isSafeInteger(cost)||cost<=0||!Number.isSafeInteger(count)||count<0||count>2000||!Number.isFinite(multiplier)||multiplier<=0||!Number.isFinite(drain)||drain<0||drain>1)return null;
 let value=stat,h=Math.min(99999,happy);const round4=n=>Math.round(n*10000)/10000;
 for(let i=0;i<count;i++){
  const effective=value<=50000000?value:50000000+(value-50000000)/(8.77635*Math.log10(value));
  const m=round4(1+0.07*round4(Math.log1p(h/250)));
  const gain=Math.max(0,(effective*m+8*Math.pow(h,1.05)+(1-Math.pow(h/99999,2))*offsets[0]+offsets[1])/200000*dots*cost*multiplier);
  if(!Number.isFinite(gain))return null;value+=gain;h=Math.max(0,h-cost*drain);
 }
 return raw?value-stat:Math.round(value-stat);
}
function fsGymPerkModel(body){
 if(!body?.perks||typeof body.perks!=='object'||Array.isArray(body.perks))return null;
 const multipliers={strength:1,defense:1,speed:1,dexterity:1};let reduction=0;
 for(const entries of Object.values(body.perks)){
  if(!Array.isArray(entries))continue;
  for(const d of entries){
   if(typeof d!=='string')continue;
   const p=Number(d.match(/(\d+(?:\.\d+)?)\s*%/)?.[1]);
   if(!Number.isFinite(p)||p<0)continue;
   const scoped=d.match(/\b(strength|speed|defen[cs]e|dexterity)\b/i)?.[1]?.toLowerCase().replace('defence','defense');
   if(p>0&&p<=200&&/gym.{0,12}gains?|gains?.{0,12}gym/i.test(d)&&!/decreas|reduc|lower|penalty/i.test(d))for(const k of Object.keys(multipliers))if(!scoped||scoped===k)multipliers[k]*=1+p/100;
   if(p<=100&&/happ(?:y|iness)/i.test(d)&&/loss|lost/i.test(d)&&/gym|train/i.test(d)&&/reduc|less|decreas/i.test(d))reduction=Math.max(reduction,p);
  }
 }
 return {multipliers,drain:0.5*(1-reduction/100)};
}
const fsGymPerkSlot='factionstaxx-gym-perks-v1';
let fsGymPerkRequest=null,fsGymPerkAttempt={owner:null,at:0};
function fsGymPerksFor(owner,now){
 if(typeof session==='undefined'||typeof identityKeyProof==='undefined'||!identityKeyProof)return null;
 const r=readSession(fsGymPerkSlot);
 return r?.owner===owner&&r.proof===identityKeyProof&&session?.expires>now&&r.expires>now&&Number.isFinite(r.at)&&r.at<=now&&now-r.at<1800000&&r.model?r.model:null;
}
async function fsRefreshGymPerks(now){
 if(!statusBarAllowed()||!fsGymSummaryEnabled()||warWorkspaceActive()||!verified.permissions.includes('personal')||!['peace','training'].includes(verified.war?.phase)||fsChristmasDisplayMode(now)==='event'||fsOtherActiveEvent(now))return;
 const owner=identity.id,epoch=connectionEpoch,expires=session?.expires,proof=identityKeyProof,preferenceEpoch=fsGymSummaryPreferenceEpoch;
 if(!proof||!expires||fsGymPerksFor(owner,now)||fsGymPerkRequest||fsGymPerkAttempt.owner===owner&&fsGymPerkAttempt.proof===proof&&now-fsGymPerkAttempt.at<120000)return;
 const attempt=readSession(fsGymPerkSlot);
 if(attempt?.owner===owner&&attempt.proof===proof&&attempt.expires===expires&&Number.isFinite(attempt.at)&&attempt.at<=now&&now-attempt.at<(attempt.model?1800000:120000))return;
 fsGymPerkAttempt={owner,proof,at:now};writeSession(fsGymPerkSlot,{owner,proof,expires,at:now,model:null});
 const task=(async()=>{try{
  const body=await tornRead('perks');
  if(!statusBarAllowed()||identity?.id!==owner||connectionEpoch!==epoch||session?.expires!==expires||identityKeyProof!==proof||!verified.permissions.includes('personal')||!fsGymSummaryEnabled()||fsGymSummaryPreferenceEpoch!==preferenceEpoch||warWorkspaceActive()||fsChristmasDisplayMode(Date.now())==='event'||fsOtherActiveEvent(Date.now())||!['peace','training'].includes(verified.war?.phase))return;
  const model=fsGymPerkModel(body);if(model)writeSession(fsGymPerkSlot,{owner,proof,expires,at:Date.now(),model});
  paintStatusBar();
 }catch{}})();fsGymPerkRequest=task;
 try{await task}finally{if(fsGymPerkRequest===task)fsGymPerkRequest=null;}
}
const fsGymStatsSlot='factionstaxx-gym-stats-v1',fsGymGoalPrefix='factionstaxx-gym-goal-v1:';
let fsGymStatsRequest=null,fsGymStatsAttempt={owner:null,at:0},fsGymObservedEnergy=null,fsGymStatsNeedsRefresh=false;
function fsGymStatValues(raw){
 const stats=raw?.battlestats??raw,values={};
 for(const k of ['strength','defense','speed','dexterity']){
  const n=stats?.[k]?.value??stats?.[k];if(Number.isSafeInteger(n)&&n>=0)values[k]=n;
 }
 return Object.keys(values).length===4?values:null;
}
function fsGymStatsFor(owner,now){
 const shared=verified?.stats,sharedValues=fsGymStatValues(shared);
 const common=Number.isFinite(shared?.at)&&shared.at<=now&&now-shared.at<900000&&sharedValues?{values:sharedValues,at:shared.at}:null;
 if(typeof session==='undefined'||typeof identityKeyProof==='undefined'||!identityKeyProof)return common;
 const r=readSession(fsGymStatsSlot);
 const own=r?.owner===owner&&r.proof===identityKeyProof&&session?.expires>now&&r.expires>now&&Number.isFinite(r.at)&&r.at<=now&&now-r.at<900000&&fsGymStatValues(r.values)?r:null;
 return own&&(!common||own.at>=common.at)?own:common;
}
async function fsRefreshGymStats(now){
 if(!statusBarAllowed()||!fsGymSummaryEnabled()||warWorkspaceActive()||!verified.permissions.includes('personal')||!['peace','training'].includes(verified.war?.phase)||fsChristmasDisplayMode(now)==='event'||fsOtherActiveEvent(now))return;
 const owner=identity.id,epoch=connectionEpoch,expires=session?.expires,proof=identityKeyProof,preferenceEpoch=fsGymSummaryPreferenceEpoch;
 if(!proof||!expires)return;
 const onGym=location.pathname==='/gym.php',energy=onGym?fsWarEnergy(now):null;
 if(fsGymObservedEnergy?.owner!==owner||fsGymObservedEnergy.epoch!==epoch){fsGymObservedEnergy=null;fsGymStatsNeedsRefresh=false;}
 if(Number.isSafeInteger(energy)){
  if(fsGymObservedEnergy&&energy<fsGymObservedEnergy.energy)fsGymStatsNeedsRefresh=true;
  fsGymObservedEnergy={owner,epoch,energy};
 }else {fsGymObservedEnergy=null;fsGymStatsNeedsRefresh=false;}
 const force=onGym&&fsGymStatsNeedsRefresh,interval=force?30000:900000;
 if(!force&&fsGymStatsFor(owner,now)||fsGymStatsRequest||fsGymStatsAttempt.owner===owner&&now-fsGymStatsAttempt.at<interval)return;
 const previous=readSession(fsGymStatsSlot),same=previous?.owner===owner&&previous.proof===proof&&previous.expires===expires;
 if(same&&Number.isFinite(previous.attemptAt??previous.at)&&(previous.attemptAt??previous.at)<=now&&now-(previous.attemptAt??previous.at)<interval)return;
 fsGymStatsAttempt={owner,at:now};fsGymStatsNeedsRefresh=false;
 // Keep the last bounded reading while refreshing; an energy decrease is NOT confirmed training.
 writeSession(fsGymStatsSlot,{owner,proof,expires,at:same?previous.at:0,attemptAt:now,values:same?previous.values:null});
 const fresh=()=>statusBarAllowed()&&identity?.id===owner&&connectionEpoch===epoch&&session?.expires===expires&&identityKeyProof===proof&&verified.permissions.includes('personal')&&fsGymSummaryEnabled()&&fsGymSummaryPreferenceEpoch===preferenceEpoch&&!warWorkspaceActive()&&fsChristmasDisplayMode(Date.now())!=='event'&&!fsOtherActiveEvent(Date.now())&&['peace','training'].includes(verified.war?.phase);
 const task=(async()=>{try{
  const body=await tornRead('battlestats');if(!fresh())return;
  const values=fsGymStatValues(body);if(values)writeSession(fsGymStatsSlot,{owner,proof,expires,at:Date.now(),attemptAt:now,values});
  paintStatusBar();
 }catch{}})();fsGymStatsRequest=task;
 try{await task}finally{if(fsGymStatsRequest===task)fsGymStatsRequest=null;}
}
function fsGymReadGoal(owner){
 try{const g=JSON.parse(localStorage.getItem(fsGymGoalPrefix+owner)||'null');return ['strength','defense','speed','dexterity'].includes(g?.stat)&&Number.isSafeInteger(g.target)&&g.target>0?g:null;}catch{return null;}
}
// Ideal natural-regeneration scenario: no drugs, refills, sleep or spending assumed.
function fsGymNaturalForecast(current,stat,dots,cost,energy,maximum,happy,maxHappy,regen,perks,now,hours){
 if(![current,dots,cost,energy,maximum,happy,maxHappy,regen?.interval,regen?.increment,regen?.ticktime,now].every(Number.isFinite)||dots<=0||cost<=0||energy<0||maximum<=0||maxHappy<=0||regen.interval<60||regen.increment<=0||regen.ticktime<0||regen.ticktime>regen.interval||![24,168].includes(hours))return null;
 let v=current,e=energy,h=happy,trained=0,tick=now+regen.ticktime*1000,reset=(Math.floor(now/900000)+1)*900000,end=now+hours*3600000;
 const train=()=>{const n=Math.floor(e/cost);if(!n)return true;const g=fsGymPredict(v,h,dots,cost,n,stat,perks?.multipliers?.[stat]??1,perks?.drain??0.5,true);if(g===null)return false;v+=g;e-=n*cost;trained+=n*cost;h=Math.max(0,h-n*cost*(perks?.drain??0.5));return true;};
 if(!train())return null;
 while(Math.min(tick,reset)<end){
  if(reset<=tick){h=h>maxHappy?maxHappy:Math.min(maxHappy,h+5);reset+=900000;}
  else{e+=Math.min(regen.increment,Math.max(0,maximum-e));tick+=regen.interval*1000;if(e>=maximum&&!train())return null;}
 }
 if(!train())return null;
 return {gain:Math.round(v-current),energy:trained};
}
function fsGymSpecialistRequirements(values){
 if(!values||!['strength','defense','speed','dexterity'].every(k=>Number.isFinite(values[k])&&values[k]>=0))return [];
 const {strength:a,defense:b,speed:c,dexterity:d}=values;
 return [['Frontline Fitness',a+c,1.25*(b+d),'Strength + Speed'],['Balboas Gym',b+d,1.25*(a+c),'Defense + Dexterity'],['Gym 3000',a,1.25*Math.max(b,c,d),'Strength'],['Mr. Isoyamas',b,1.25*Math.max(a,c,d),'Defense'],['Total Rebound',c,1.25*Math.max(a,b,d),'Speed'],['Elites',d,1.25*Math.max(a,b,c),'Dexterity']].map(([name,current,target,focus])=>({name,focus,gap:Math.max(0,Math.ceil(target-current))}));
}
function fsGymRecommendation(rows,goal){
 const trainable=rows.filter(r=>r.dots>0&&Number.isFinite(r.predictedGain)&&r.predictedGain>0);
 if(goal){const row=rows.find(r=>r.stat===goal.stat);if(!Number.isFinite(row?.current))return {stat:null,reason:'Goal progress awaiting battle stats'};
  if(row.current<goal.target)return row.dots>0&&Number.isFinite(row.predictedGain)?{stat:row.stat,reason:'Personal goal'}:{stat:null,reason:'Goal stat needs another gym or more data'};
 }
 const best=trainable.sort((a,b)=>b.predictedGain-a.predictedGain)[0];return best?{stat:best.stat,reason:'Most estimated gain for available energy'}:null;
}
function fsGymCatalogRows(body){
 const rows=Array.isArray(body?.gyms)?body.gyms:Object.values(body?.gyms||{});
 return rows.filter(g=>Number.isSafeInteger(g?.id)&&g.id>0&&typeof g.name==='string'&&Number.isSafeInteger(g.energy_cost)&&g.energy_cost>0).map(g=>({id:g.id,name:g.name.slice(0,80),energy_cost:g.energy_cost,class:g.class??null,note:typeof g.note==='string'?g.note.slice(0,250):null,...fsGymDots(g)}));
}
function fsGymCatalogComplete(rows){
 return Array.isArray(rows)&&rows.length>0&&rows.every(r=>Object.keys(fsGymDots(r)).length===4);
}
function fsGymRecentRates(owner,now){
 const out={};if(typeof ownItemCache==='undefined')return out;
 for(const [key,entry] of ownItemCache){
  if(!key.startsWith(owner+':')||!Number.isFinite(entry.at)||entry.at>now||now-entry.at>86400000)continue;
  for(const e of entry.activity?.timeline||[]){
   if(e.kind!=='gym'||!['strength','defense','speed','dexterity'].includes(e.stat)||!Number.isFinite(e.at)||e.at>now||now-e.at>86400000||!Number.isFinite(e.gain)||e.gain<=0||!Number.isFinite(e.energy)||e.energy<=0)continue;
   if(!out[e.stat]||e.at>out[e.stat].at)out[e.stat]={at:e.at,rate:e.gain/e.energy};
  }
 }return out;
}
function fsAvailableGymTrains(energy,cost){
 return Number.isSafeInteger(energy)&&energy>=0&&Number.isSafeInteger(cost)&&cost>0?Math.floor(energy/cost):null;
}
// Static public reference for immediate estimates only; authenticated API evidence
// continues to own cache writes, unlocked status and competition/calibration.
// Source: https://wiki.torn.com/wiki/Gym (standard and specialist gym tables).
// Columns: energy cost, strength, speed, defense, dexterity. Zero means unavailable.
const fsGymPublishedReference=Object.freeze({
 'Premier Fitness':[5,2,2,2,2],'Average Joes':[5,2.4,2.4,2.8,2.4],
 "Woody's Workout":[5,2.8,3.2,3,2.8],'Beach Bods':[5,3.2,3.2,3.2,0],
 'Silver Gym':[5,3.4,3.6,3.4,3.2],'Pour Femme':[5,3.4,3.6,3.6,3.8],
 'Davies Den':[5,3.7,0,3.7,3.7],'Global Gym':[5,4,4,4,4],
 'Knuckle Heads':[10,4.8,4.4,4,4.2],'Pioneer Fitness':[10,4.4,4.5,4.8,4.4],
 'Anabolic Anomalies':[10,5,4.5,5.2,4.5],'Core':[10,5,5.2,5,5],
 'Racing Fitness':[10,5,5.4,4.8,5.2],'Complete Cardio':[10,5.5,5.8,5.5,5.2],
 'Legs, Bums and Tums':[10,0,5.6,5.6,5.8],'Deep Burn':[10,6,6,6,6],
 'Apollo Gym':[10,6,6.2,6.4,6.2],'Gun Shop':[10,6.6,6.4,6.2,6.2],
 'Force Training':[10,6.4,6.6,6.4,6.8],"Cha Cha's":[10,6.4,6.4,6.8,7],
 'Atlas':[10,7,6.4,6.4,6.6],'Last Round':[10,6.8,6.6,7,6.6],
 'The Edge':[10,6.8,7,7,6.8],"George's":[10,7.3,7.3,7.3,7.3],
 'Balboas Gym':[25,0,0,7.5,7.5],'Frontline Fitness':[25,7.5,7.5,0,0],
 'Gym 3000':[50,8,0,0,0],'Mr. Isoyamas':[50,0,0,8,0],
 'Total Rebound':[50,0,8,0,0],'Elites':[50,0,0,0,8],
 'The Sports Science Lab':[25,9,9,9,9],'Fight Club':[10,10,10,10,10]
});
function fsGymNormalizeName(value){return String(value||'').trim().replace(/\s+/g,' ').replace(/[\u2019\u2018]/g,"'").toLowerCase();}
// Index static reference names once. Live catalogue rows still win and can be ambiguous.
const fsGymReferenceNames=new Map(Object.keys(fsGymPublishedReference).map(name=>[fsGymNormalizeName(name),name]));
function fsGymReferenceFor(name,catalog){
 const key=fsGymNormalizeName(name),rows=(catalog?.rows||[]).filter(r=>fsGymNormalizeName(r.name)===key);
 if(rows.length>1)return null;
 const api=rows.length===1?fsGymCost({gym:{id:rows[0].id}},rows):null;
 const published=fsGymReferenceNames.get(key);
 if(!published)return api;
 const [cost,strength,speed,defense,dexterity]=fsGymPublishedReference[published],dots={strength,speed,defense,dexterity};
 if(api&&api.cost!==cost)return api; // live values override reference
 if(api&&Object.keys(api.dots).length===4)return api;
 return {id:api?.id??null,name:api?.name??published,cost,dots:{...dots,...api?.dots},unlocked:null,reference:true};
}
// A plain gym name qualifies only alongside the native own-energy summary.
// Do not infer the active gym from a gym catalogue, selected tab or hidden node.
function fsGymNativeReading(doc,catalog,now){
 if(!doc)return null;
 const root=doc.querySelector?.('#gymroot');
 if(!root?.querySelectorAll)return null;
 const visible=node=>node.getClientRects?.().length&&!node.closest?.('[data-fs-module],#factionstaxx-root,#factionstaxx-status-host');
 const usable=catalog&&Number.isFinite(catalog.at)&&catalog.at<=now&&now-catalog.at<86400000?catalog:null;
 const matches=new Map(),energyPattern=/\bYou have\s+([\d,]+)(?:\s*\/\s*[\d,]+)?\s*(?:energy\b|E\b)/i;
 for(const node of root.querySelectorAll('h1,h2,h3,h4,[aria-label],strong,b,span,div,[class*="name"],[class*="title"]')){
  if(node.tagName==='DIV'&&node.childElementCount>0&&!node.getAttribute('aria-label'))continue;
  const label=String(node.getAttribute('aria-label')||node.textContent||'').trim();
  if(label.length>100)continue;
  const explicit=label.match(/^(?:active|current) gym\s*:\s*(.{1,80})$/i)?.[1]?.trim();
  const reading=fsGymReferenceFor(explicit||label,usable);
  if(!reading||!visible(node))continue;
  let nativeEnergy=null;
  if(!explicit){
   let parent=node.parentElement;
   // Keep the evidence in a small nearby native summary, not the entire gym list.
   for(let depth=0;parent&&parent!==root&&depth<3;depth++,parent=parent.parentElement){
    const text=String(parent.innerText??parent.textContent??'').trim();
    if(text.length>280)break;
    const m=text.match(energyPattern);
    if(m){const n=Number(m[1].replace(/,/g,''));if(Number.isSafeInteger(n)&&n>=0)nativeEnergy=n;break;}
   }
   if(nativeEnergy===null)continue;
  }
  const key=fsGymNormalizeName(reading.name);
  if(matches.has(key)&&matches.get(key).nativeEnergy!==null&&nativeEnergy!==null&&matches.get(key).nativeEnergy!==nativeEnergy)return null;
  matches.set(key,{...reading,nativeEnergy:nativeEnergy??matches.get(key)?.nativeEnergy??null});
 }
 return matches.size===1?matches.values().next().value:null;
}
// Display-only own stats from the currently visible native gym, never storage,
// server responses, activity evidence or account identification.
function fsGymNativeStats(doc){
 const root=doc?.querySelector?.('#gymroot'),values={},conflicts=new Set();
 if(!root?.querySelectorAll)return values;
 for(const node of root.querySelectorAll('h1,h2,h3,h4,strong,b,span,div,[aria-label]')){
  // Skip unrelated controls without forcing a layout. Only rendered text
  // can supply the value, including when descendants are hidden.
  if(!/(?:strength|defen[cs]e|speed|dexterity)/i.test(node.textContent??node.innerText??''))continue;
  if(!node.getClientRects?.().length||node.closest?.('[data-fs-module],#factionstaxx-root,#factionstaxx-status-host'))continue;
  const text=String(node.innerText??node.textContent??'').trim().replace(/\s+/g,' ');
  if(text.length>60)continue;
  const m=text.match(/^(strength|defen[cs]e|speed|dexterity)\s*:?\s*(\d{1,3}(?:,\d{3})+|\d+)$/i);
  if(!m)continue;
  const stat=m[1].toLowerCase().replace('defence','defense'),n=Number(m[2].replace(/,/g,''));
  if(!Number.isSafeInteger(n)||n<0)continue;
  if(Object.hasOwn(values,stat)&&values[stat]!==n)conflicts.add(stat);
  else values[stat]=n;
 }
 for(const stat of conflicts)delete values[stat];
 return values;
}
function fsReadLocalGymSummary(now=Date.now(),native=null){
 // No identity, session, private cache, API or shared evidence is consulted.
 if(location.pathname!=='/gym.php'||document.hidden)return null;
 const gym=native?native.gym:fsGymNativeReading(document,null,now),
  energy=gym?.nativeEnergy??(native?native.visible:fsReadNativeEnergy(document))?.current,
  count=fsAvailableGymTrains(energy,gym?.cost),trainEnergy=count===null?null:count*gym.cost,
  happy=fsReadNativeGymHappy(document)?.current??null,values=fsGymNativeStats(document),dots=fsGymDots(gym?.dots);
 const stats=['strength','defense','speed','dexterity'].map(stat=>{
  const current=values[stat]??null,predictedGain=fsGymPredict(current,happy,dots[stat],gym?.cost,count,stat),
   single=fsGymPredict(current,happy,dots[stat],gym?.cost,1,stat,1,.5,true);
  return {stat,current,dots:dots[stat]??null,predictedGain,predictedRate:single===null?null:single/gym.cost};
 });
 return Object.freeze({localOnly:true,gymName:gym?.name??null,gymReference:gym?.reference===true,
  energyCost:gym?.cost??null,availableTrains:count,trainEnergy,unusedEnergy:trainEnergy===null?null:energy-trainEnergy,
  stats,happy,perksVerified:false});
}
function fsGymCachedCatalog(now){
 let cat=null;try{cat=fsGymCacheRead(fsGymCatalogKey,localStorage)}catch{}
 return cat&&Number.isFinite(cat.at)&&cat.at<=now&&now-cat.at<86400000&&Array.isArray(cat.rows)?cat:null;
}
function fsGymReadingFor(owner,now,allowNative=true){
 if(!allowNative||!fsGymPaintScope)return fsGymReadCurrent(owner,now,allowNative);
 if(fsGymPaintScope.owner!==owner){fsGymPaintScope.owner=owner;delete fsGymPaintScope.gym;}
 if(!Object.hasOwn(fsGymPaintScope,'gym'))fsGymPaintScope.gym=fsGymReadCurrent(owner,now,true);
 return fsGymPaintScope.gym;
}
function fsGymReadCurrent(owner,now,allowNative){
 if(!owner)return null;
 if(fsGymReading?.owner!==owner){try{fsGymReading=fsGymCacheRead(fsGymActiveKey+owner,sessionStorage)}catch{fsGymReading=null}}
 let g=fsGymReading;
 if(allowNative&&typeof document!=='undefined'&&location.pathname==='/gym.php'){
  const native=fsGymNativeReading(document,fsGymCachedCatalog(now),now);
  if(native){
   // DOM is presentation-only; do not persist it as API evidence or extend its TTL.
   const same=g?.owner===owner&&fsGymNormalizeName(g.name)===fsGymNormalizeName(native.name)&&Number.isFinite(g.at)&&g.at<=now&&now-g.at<600000;
   if(same&&native.reference&&Object.keys(fsGymDots(g.dots)).length===4)return {...g,nativeEnergy:native.nativeEnergy};
   return {...native,owner,at:now,id:same?g.id:native.id,dots:{...(same?fsGymDots(g.dots):{}),...native.dots},unlocked:same?g.unlocked:null};
  }
 }
 if(g?.owner===owner&&g.id&&Object.keys(fsGymDots(g.dots)).length<4){const cat=fsGymCacheRead(fsGymCatalogKey,localStorage),row=cat?.rows?.find(r=>r.id===g.id);if(row&&Number.isFinite(cat.at)&&cat.at<=now&&now-cat.at<86400000&&Object.keys(fsGymDots(row)).length===4)g={...g,dots:fsGymDots(row)};}
 return g?.owner===owner&&Number.isFinite(g.at)&&g.at<=now&&now-g.at<600000&&Number.isSafeInteger(g.cost)&&g.cost>0?g:null;
}
// Read-only shared summary boundary for contextual consumers. The existing
// status-bar scheduler continues to own all data acquisition and cache writes.
// In-memory, owner/connection-scoped feedback from visible Torn gym results.
// Never use an energy decrease alone, old result on entry, or inferred gain as evidence.
const fsGymFeedbackSlot='factionstaxx-gym-feedback-v1';
let fsGymFeedback=null,fsGymBefore=null,fsGymLastResult=null,fsGymCandidate=null;
function fsGymParseResult(text){
 const re=/\bYou gained\s+([\d,.]+)\s+(strength|defense|speed|dexterity)\b/gi;
 let m,last,occurrences=0;while((m=re.exec(String(text||'')))){last=m;occurrences++;}
 if(!last)return null;
 const actual=Number(last[1].replace(/,/g,'')),stat=last[2].toLowerCase();
 if(!Number.isFinite(actual)||actual<=0)return null;
 const prior=String(text).slice(Math.max(0,last.index-170),last.index).trimEnd();
 const count=Number(prior.match(/You completed\s+(\d+)\b[^\n]{0,140}$/i)?.[1]);
 return {actual,stat,count:Number.isSafeInteger(count)&&count>0?count:null,key:stat+':'+actual+':'+(count||0)+':'+occurrences};
}
function fsGymFeedbackFactor(samples,stat,gym,base,current,happy){
 const ratios=(samples||[]).filter(x=>x.stat===stat&&x.gym===gym&&x.base===base&&x.current>0&&Math.abs(current/x.current-1)<=.1&&Math.abs(happy-x.happy)<=Math.max(100,x.happy*.1)).map(x=>x.ratio).sort((a,b)=>a-b);
 if(!ratios.length)return 1;
 const mid=Math.floor(ratios.length/2),median=ratios.length%2?ratios[mid]:(ratios[mid-1]+ratios[mid])/2;
 return 1+Math.max(-.15,Math.min(.15,median-1))*Math.min(1,ratios.length/3);
}
function fsGymObserveTraining(now){
 if(!fsNativeGymToolbarAllowed()){
  fsGymBefore=null;fsGymLastResult=null;fsGymCandidate=null;return;
 }
 const owner=identity.id,proof=identityKeyProof,epoch=connectionEpoch;
 if(!proof){fsGymBefore=null;fsGymLastResult=null;fsGymCandidate=null;return;}
 if(!fsGymFeedback||fsGymFeedback.owner!==owner||fsGymFeedback.proof!==proof||fsGymFeedback.epoch!==epoch){
  const cached=readSession(fsGymFeedbackSlot);
  const valid=cached?.owner===owner&&cached.proof===proof&&cached.expires>now&&Array.isArray(cached.samples);
  fsGymFeedback={owner,proof,epoch,samples:valid?cached.samples.filter(x=>Number.isFinite(x.ratio)&&x.ratio>=.85&&x.ratio<=1.15&&Number.isFinite(x.at)&&now-x.at>=0&&now-x.at<=86400000).slice(-40):[],last:valid?cached.last:null};fsGymBefore=null;fsGymLastResult=null;fsGymCandidate=null;
 }
 const root=document.querySelector('#gymroot'),energy=fsReadNativeEnergy(document)?.current,happy=fsReadNativeGymHappy(document)?.current;
 const gym=fsGymReadingFor(owner,now,false),sample=fsGymStatsFor(owner,now),perks=fsGymPerksFor(owner,now);
 const presentation=fsGymReadingFor(owner,now);
 if(presentation?.reference||presentation?.id!==gym?.id||presentation?.cost!==gym?.cost){fsGymBefore=null;fsGymCandidate=null;fsGymLastResult=null;return;}
 if(!root||!Number.isSafeInteger(energy)||!Number.isFinite(happy)||!gym?.id||!sample)return;
 const result=fsGymParseResult(root.innerText),key=result?.key??'';
 const base=JSON.stringify(perks??null);
 if(fsGymBefore&&(fsGymBefore.gym!==gym.id||fsGymBefore.cost!==gym.cost||fsGymBefore.base!==base||now<fsGymBefore.at)){fsGymBefore=null;fsGymCandidate=null;fsGymLastResult=null;}
 if(fsGymLastResult===null){fsGymLastResult=key;}
 else if(key!==fsGymLastResult){
  fsGymLastResult=key;
  if(result&&fsGymBefore&&now-fsGymBefore.at<=15000)fsGymCandidate={result,before:fsGymBefore,at:now};
 }
 const pending=fsGymCandidate;
 if(pending){
  const b=pending.before,r=pending.result,spent=b.energy-energy,n=spent/b.cost;
  if(now<pending.at||now-pending.at>5000||b.gym!==gym.id||b.cost!==gym.cost||b.base!==base||spent<0){
   fsGymCandidate=null;fsGymBefore=null;
  }
  else if(Number.isSafeInteger(n)&&n>0&&n<=150&&(!r.count||r.count===n)){
   const current=b.values[r.stat],dots=b.dots[r.stat],mult=b.perks?.multipliers?.[r.stat]??1,drain=b.perks?.drain??.5;
   const raw=fsGymPredict(current,b.happy,dots,b.cost,n,r.stat,mult,drain,true);
   if(raw>0){
    const previousFactor=fsGymFeedbackFactor(fsGymFeedback.samples,r.stat,b.gym,b.base,current,b.happy);
    const predicted=raw*previousFactor,ratio=r.actual/raw;
    const comparable=ratio>=.85&&ratio<=1.15&&Math.abs(happy-b.happy)<=Math.max(100,spent);
    fsGymFeedback.samples=fsGymFeedback.samples.filter(x=>now>=x.at&&now-x.at<=86400000);
    if(comparable){fsGymFeedback.samples.push({stat:r.stat,gym:b.gym,base:b.base,current,happy:b.happy,ratio,at:now});fsGymFeedback.samples=fsGymFeedback.samples.slice(-40);}
    fsGymFeedback.last={stat:r.stat,actual:r.actual,predicted,energy:spent,at:now,learned:comparable};
    writeSession(fsGymFeedbackSlot,{owner,proof,expires:session.expires,samples:fsGymFeedback.samples,last:fsGymFeedback.last});
   }
   fsGymCandidate=null;fsGymBefore=null;
  }
 }
 // Keep the preceding snapshot briefly if energy drops before the result appears.
 if(!fsGymBefore||energy>=fsGymBefore.energy||now-fsGymBefore.at>15000){
  const values={...sample.values};
  // The existing API refresh owns confirmed stat readings; never fabricate a stat total.
  fsGymBefore={at:now,gym:gym.id,cost:gym.cost,energy,happy,values,dots:fsGymDots(gym.dots),perks,base};
 }
}
let fsGymForecastMemo=null;
function fsReadSharedGymSummary(now=Date.now()){
 if(!statusBarAllowed()||!verified?.permissions?.includes('personal')||!identity?.id||
  !fsGymSummaryEnabled()||warWorkspaceActive()||fsChristmasDisplayMode(now)==='event'||
  fsOtherActiveEvent(now)||!['training','peace'].includes(verified.war?.phase))return null;
 const gym=fsGymReadingFor(identity.id,now);
 const energy=fsGymDisplayEnergy(now),count=fsAvailableGymTrains(energy,gym?.cost),trainEnergy=count===null?null:count*gym.cost;
 const dots=fsGymDots(gym?.dots),rates=fsGymRecentRates(identity.id,now),sample=fsGymStatsFor(identity.id,now),goal=fsGymReadGoal(identity.id);
 const nativeStats=typeof document!=='undefined'&&typeof location!=='undefined'&&location.pathname==='/gym.php'?fsGymNativeStats(document):{};
 const resource=typeof freshWarResources==='function'?freshWarResources(now):null,visibleHappy=typeof fsReadNativeGymHappy==='function'?fsReadNativeGymHappy(document):null,happyBar=visibleHappy??resource?.happy,happy=happyBar?.current,perks=fsGymPerksFor(identity.id,now);
 const stats=['strength','defense','speed','dexterity'].map(stat=>{
  const current=nativeStats[stat]??sample?.values?.[stat]??null,feedback=fsGymFeedback?.owner===identity.id&&fsGymFeedback.proof===identityKeyProof&&fsGymFeedback.epoch===connectionEpoch?fsGymFeedback:null;
  const factor=fsGymFeedbackFactor(feedback?.samples.filter(x=>now>=x.at&&now-x.at<=86400000),stat,gym?.id,JSON.stringify(perks??null),current,happy),multiplier=(perks?.multipliers?.[stat]??1)*factor;
  const predictedGain=fsGymPredict(current,happy,dots[stat],gym?.cost,count,stat,multiplier,perks?.drain??0.5);
  const single=fsGymPredict(current,happy,dots[stat],gym?.cost,1,stat,multiplier,perks?.drain??0.5,true);
  return {stat,dots:dots[stat]??null,current,predictedGain,learnedFactor:factor,predictedRate:single!==null?single/gym.cost:null,perkMultiplier:perks?.multipliers?.[stat]??null,
   historicalGain:dots[stat]>0&&trainEnergy>0&&rates[stat]?Math.round(rates[stat].rate*trainEnergy):null,historicalRate:dots[stat]>0&&rates[stat]?rates[stat].rate:null};
 });
 const recommendation=fsGymRecommendation(stats,goal),selected=stats.find(r=>r.stat===recommendation?.stat),goalCurrent=goal?stats.find(r=>r.stat===goal.stat)?.current:null;
 const catalog=fsGymCacheRead(fsGymCatalogKey,localStorage),rows=Array.isArray(catalog?.rows)?catalog.rows:[],available=gym?.unlocked;
 const unlocked=Array.isArray(available)?available.map(u=>({...u,...rows.find(r=>r.id===u.id)})).filter(u=>u.name):null;
 const bestGyms=recommendation?.stat&&unlocked?unlocked.filter(u=>u.available===true&&fsGymDots(u)[recommendation.stat]>0).sort((a,b)=>fsGymDots(b)[recommendation.stat]-fsGymDots(a)[recommendation.stat]).slice(0,3).map(u=>({name:u.name,dots:fsGymDots(u)[recommendation.stat]})):[];
 const refill=typeof barObjectives!=='undefined'&&barObjectives?.day===Math.floor(now/86400000)*86400000?barObjectives.fields?.find(f=>f.key==='energyRefill'):null;
 let forecast=[];
 if(selected&&resource?.energy&&resource.energyRegen&&Number.isFinite(happy)){
  const r=resource.energyRegen,elapsed=Math.max(0,(now-resource.at)/1000),ticktime=elapsed<=r.ticktime?r.ticktime-elapsed:r.interval-((elapsed-r.ticktime)%r.interval);
  const key=JSON.stringify([identity.id,selected.stat,selected.current,selected.dots,gym.cost,energy,resource.energy.maximum,happy,happyBar.maximum,resource.at,perks,Math.floor(now/60000)]);
  if(fsGymForecastMemo?.key!==key)fsGymForecastMemo={key,forecast:[24,168].map(hours=>({hours,...fsGymNaturalForecast(selected.current,selected.stat,selected.dots,gym.cost,energy,resource.energy.maximum,happy,happyBar.maximum,{...r,ticktime},perks,now,hours)})).filter(f=>Number.isFinite(f.gain))};
  forecast=fsGymForecastMemo.forecast;
 }
 const feedback=fsGymFeedback?.owner===identity.id&&fsGymFeedback.proof===identityKeyProof&&fsGymFeedback.epoch===connectionEpoch?fsGymFeedback.last:null;
 return Object.freeze({feedback:feedback&&now-feedback.at<=600000?feedback:null,forecast,requirements:fsGymSpecialistRequirements(sample?.values),gymName:gym?.name??null,gymReference:gym?.reference===true,energyCost:gym?.cost??null,availableTrains:count,trainEnergy,unusedEnergy:trainEnergy===null?null:energy-trainEnergy,
  stats,recommendation,perksVerified:!!perks,statsRefreshing:!!fsGymStatsRequest||fsGymStatsNeedsRefresh,goal:goal?{...goal,current:goalCurrent}:null,statsAt:sample?.at??null,happy:happy??null,
  drugReadyAt:Number.isFinite(resource?.drugReadyAt)?resource.drugReadyAt:null,refill:refill?.known===true?(refill.actual>0?'recorded':'not recorded'):null,
  happyResetAt:Number.isFinite(happy)&&happy>happyBar.maximum?(Math.floor(now/900000)+1)*900000:null,
  unlocked:available?.filter(u=>u.available).length??null,listed:available?.length??null,bestGyms,unavailableGyms:unlocked?.filter(u=>!u.available).map(u=>u.name).slice(0,8)??[]});

}
// Lazily allocate subscribers only when an admitted consumer actually mounts.
// Subscribers receive an invalidation signal, never account data or credentials.
let fsGymSummarySubscribers=null;
function fsSubscribeSharedGymSummary(listener){
 if(typeof listener!=='function')throw Error('Invalid gym summary listener');
 const subscribers=fsGymSummarySubscribers??=new Set(),entry={listener};
 subscribers.add(entry);
 return ()=>{subscribers.delete(entry);if(!subscribers.size&&fsGymSummarySubscribers===subscribers)fsGymSummarySubscribers=null;};
}
function fsNotifySharedGymSummary(){
 const subscribers=fsGymSummarySubscribers;
 if(!subscribers?.size)return;
 for(const entry of [...subscribers]){
  if(!subscribers.has(entry))continue;
  try{entry.listener();}catch{}
 }
}
async function fsRefreshGymReading(now){
 if(!statusBarAllowed()||!verified.permissions.includes('personal')||!fsGymSummaryEnabled()||warWorkspaceActive()||fsChristmasDisplayMode(now)==='event'||fsOtherActiveEvent(now)||!['training','peace'].includes(verified.war?.phase))return;
 const owner=identity.id,epoch=connectionEpoch,preferenceEpoch=fsGymSummaryPreferenceEpoch,reading=fsGymReadingFor(owner,now,false),onGym=location.pathname==='/gym.php';
 const interval=onGym?60000:300000;
 if(fsGymRequest||reading&&Object.keys(fsGymDots(reading.dots)).length===4&&now-reading.at<interval||fsGymAttempt.owner===owner&&now-fsGymAttempt.at<60000)return;
 fsGymAttempt={owner,at:now};
 const fresh=()=>statusBarAllowed()&&identity?.id===owner&&connectionEpoch===epoch&&verified.permissions.includes('personal')&&fsGymSummaryEnabled()&&fsGymSummaryPreferenceEpoch===preferenceEpoch&&!warWorkspaceActive()&&fsChristmasDisplayMode(Date.now())!=='event'&&!fsOtherActiveEvent(Date.now())&&['peace','training'].includes(verified.war?.phase);
 const task=(async()=>{
  // Start both reads independently. Publish a usable cached/reduced catalogue
  // match as soon as personal gym evidence arrives, before optional enrichment.
  let catalog=fsGymCachedCatalog(now),body=null,published=false,gymObservedAt=0,lastPublished=null;
  const publish=()=>{
   if(!fresh()||!body||!catalog)return false;
   const gym=fsGymCost(body,catalog.rows);if(!gym)return false;
   const key=JSON.stringify(gym);
   if(lastPublished===key)return true;
   lastPublished=key;
   fsGymReading={...gym,owner,at:gymObservedAt};
   try{fsGymCacheWrite(fsGymActiveKey+owner,sessionStorage,fsGymReading)}catch{}
   published=true;paintStatusBar();return true;
  };
  const gymResult=Promise.resolve().then(()=>tornRead('gym')).then(result=>{
   if(!fresh())return;body=result;gymObservedAt=Date.now();
   if(!publish()){
    const activeId=Number(body?.gym?.id??body?.active_gym?.id??body?.gym??body?.active_gym);
    if(Number.isSafeInteger(activeId)&&activeId>0&&reading?.id&&reading.id!==activeId){
     fsGymReading=null;try{sessionStorage.removeItem(fsGymActiveKey+owner)}catch{};paintStatusBar();
    }
   }
  },()=>{});
  const needsCatalog=!catalog||!fsGymCatalogComplete(catalog.rows)&&(!catalog.directAttempted||now-(catalog.directAttemptAt??catalog.at)>=300000);
  if(needsCatalog)try{
   let directAttempted=false;
   const result=await fsReadPublicReference('gyms',()=>{directAttempted=true;return fsReadTornUrl('https://api.torn.com/v2/torn/gyms');},fresh);
   if(!fresh())return;
   const rows=fsGymCatalogRows(result.body);
   if(rows.length){
    // Do not replace a complete cached catalogue with a reduced response.
    if(!catalog||fsGymCatalogComplete(rows)||!fsGymCatalogComplete(catalog.rows)){
     catalog={at:result.observedAt,rows,directAttempted,directAttemptAt:directAttempted?now:null};
     fsGymCacheWrite(fsGymCatalogKey,localStorage,catalog);publish();
    }
    if(!fsGymCatalogComplete(catalog.rows)&&!directAttempted){
     catalog={...catalog,directAttempted:true,directAttemptAt:now};fsGymCacheWrite(fsGymCatalogKey,localStorage,catalog);
     try{const full=fsGymCatalogRows(await fsReadTornUrl('https://api.torn.com/v2/torn/gyms'));if(!fresh())return;
      if(fsGymCatalogComplete(full)){catalog={...catalog,rows:full};fsGymCacheWrite(fsGymCatalogKey,localStorage,catalog);publish();}
     }catch{}
    }
   }
  }catch{}
  await gymResult;if(!fresh()||!body)return;
  if(!published&&catalog&&!catalog.directAttempted&&(body?.gym?.id||body?.active_gym?.id)){
   catalog={...catalog,directAttempted:true,directAttemptAt:now};fsGymCacheWrite(fsGymCatalogKey,localStorage,catalog);
   try{const full=fsGymCatalogRows(await fsReadTornUrl('https://api.torn.com/v2/torn/gyms'));if(!fresh())return;
    if(full.length){catalog={...catalog,rows:full};fsGymCacheWrite(fsGymCatalogKey,localStorage,catalog);publish();}
   }catch{}
  }
  if(!fresh())return;
  // An actual different active gym must not leave a misleading previous count.
  const activeId=Number(body?.gym?.id??body?.active_gym?.id??body?.gym??body?.active_gym);
  if(!published&&Number.isSafeInteger(activeId)&&activeId>0&&fsGymReading?.owner===owner&&fsGymReading.id!==activeId){
   fsGymReading=null;try{sessionStorage.removeItem(fsGymActiveKey+owner)}catch{};paintStatusBar();
  }
 })();
 fsGymRequest=task;
 try{await task}catch{}finally{if(fsGymRequest===task)fsGymRequest=null;}
}
function fsPaintGymTrains(now,phase){
 const show=['training','peace'].includes(phase)&&verified.permissions.includes('personal')&&fsGymSummaryEnabled();
 barTrainCell.hidden=!show;barData.classList.toggle('fs-has-trains',show);
 if(!show)return;
 const gym=fsGymReadingFor(identity.id,now),energy=fsGymDisplayEnergy(now);
 const count=fsAvailableGymTrains(energy,gym?.cost);
 const value=count===null?'\u2014':String(count);
 if(barValues.trains.textContent!==value)barValues.trains.textContent=value;
 barValues.trains.style.color=count===null||count===0?'#94a3b8':'#4ade80';
 barTrainCell.title=gym?gym.name+' \u00b7 '+gym.cost+' E per train'+(count===null?' \u00b7 energy unavailable':' \u00b7 '+count+' available'):'Active gym not verified yet';
 barTrainCell.setAttribute('aria-label','Open gym; '+barTrainCell.title);
}

// Production contextual toolbar: native read-only module, not the remote
// preference pilot. The central activation boundary owns mount and cleanup.
let fsGymNativeFrame=null;
function fsGymNativeMutation(record){
 const el=record.target.nodeType===1?record.target:record.target.parentElement;
 if(!el||el.closest('[data-fs-module],#factionstaxx-root,#factionstaxx-status-host'))return false;
 if(fsNativeEnergyMutation(record)||el.closest('#sidebarroot,#sidebar')&&el.closest('[class*="happy_"],[class*="happiness_"]')&&record.type!=='attributes')return true;
 if(el.closest('#gymroot')){
  // Ignore animation class churn and unrelated attribute changes.
  if(record.type==='attributes')return record.attributeName==='aria-label';
  return record.type==='childList'||record.type==='characterData';
 }
 return record.type==='childList'&&[...record.addedNodes,...record.removedNodes].some(n=>n.nodeType===1&&(n.matches('#gymroot')||n.querySelector('#gymroot')));
}
function fsQueueNativeGymPaint(){
 if(fsGymNativeFrame!==null||!fsGymPlannerAllowed())return;
 fsGymNativeFrame=requestAnimationFrame(()=>{
  fsGymNativeFrame=null;
  if(fsGymPlannerAllowed())paintStatusBar();
 });
}
let fsNativeGymToolbar=null,fsNativeGymRetiring=null;
function fsNativeGymToolbarAllowed(){
 return fsGymShellReady&&!document.hidden&&!barHost.hidden&&barEnabled()&&!barResuming&&location.pathname==='/gym.php'&&statusBarAllowed()&&
  consentFor(identity.id)&&verified.permissions.includes('personal')&&fsGymSummaryEnabled()&&
  !warWorkspaceActive()&&fsChristmasDisplayMode(Date.now())!=='event'&&!fsOtherActiveEvent(Date.now())&&
  ['training','peace'].includes(verified.war?.phase);
}
// Keep the read-only page calculator mounted through verified preparation.
// Never resume training advice, historical calibration or API polling here.
function fsGymLocalPlannerAllowed(){
 if(document.hidden||location.pathname!=='/gym.php'||!barEnabled()||!fsGymSummaryEnabled())return false;
 if(!fsGymShellReady||!verified)return !fsGymShellReady||identity?.member!==false;
 const now=Date.now(),w=verified.war;
 return !barHost.hidden&&!barResuming&&statusBarAllowed()&&consentFor(identity.id)&&
  verified.permissions.includes('personal')&&verified.permissions.includes('war')&&
  ['preparing','stacking'].includes(warMode(w,now))&&Number.isSafeInteger(w.startAt)&&w.startAt>now&&
  fsChristmasDisplayMode(now)!=='event'&&!fsOtherActiveEvent(now);
}
function fsGymPlannerAllowed(){return fsNativeGymToolbarAllowed()||fsGymLocalPlannerAllowed();}
function fsReadNativePlannerSummary(){
 return fsNativeGymToolbarAllowed()?fsReadSharedGymSummary():fsGymLocalPlannerAllowed()?fsReadLocalGymSummary():null;
}
// Consume the cold DOM reading at most once. A new root, a completed shell
// or a change in access always requires a new reading under current authority.
function fsGymMountReader(initial){
 return ()=>{
  const first=initial;initial=null;
  if(first&&!fsGymShellReady&&fsGymLocalPlannerAllowed()&&document.querySelector('#gymroot')===first.root)return first.summary;
  return fsReadNativePlannerSummary();
 };
}
// Device display preference only. No player data or session access.
const fsGymCollapseKey='factionstaxx-gym-collapsed-v1';
let fsGymPlannerCollapsed=false;
try{fsGymPlannerCollapsed=localStorage.getItem(fsGymCollapseKey)==='1';}catch{}
function fsInstallGymToggle(admitted){
 if(!admitted())return;
 const panel=statusBarAnchor()?.querySelector('[data-fs-module="training.gym-context"]');
 const heading=panel?.querySelector('[data-fs-part=heading]');
 if(!heading)return;
 const existing=panel.querySelector('.fs-gym-toggle');if(existing)return existing;
 const toggle=document.createElement('button');
 toggle.type='button';toggle.className='fs-gym-toggle';
 function paint(){
  panel.dataset.collapsed=String(fsGymPlannerCollapsed);
  toggle.setAttribute('aria-expanded',String(!fsGymPlannerCollapsed));
  toggle.textContent=fsGymPlannerCollapsed?'Expand':'Collapse';
  toggle.setAttribute('aria-label',toggle.textContent+' Gym planner');
 }
 toggle.addEventListener('click',()=>{
  if(!admitted())return;
  fsGymPlannerCollapsed=!fsGymPlannerCollapsed;paint();
  try{localStorage.setItem(fsGymCollapseKey,fsGymPlannerCollapsed?'1':'0');}catch{}
 });
 paint();heading.after(toggle);return toggle;
}
function fsSyncNativeGymToolbar(initial=null){
 const eligible=fsGymPlannerAllowed(),owner=fsNativeGymToolbar;
 if(owner&&!eligible){
  fsNativeGymToolbar=null;
  fsNotifySharedGymSummary();
  fsNativeGymRetiring=Promise.resolve(owner.boundary.close()).then(result=>{if(result?.status==='CLOSED'){fsNativeGymRetiring=null;fsSyncNativeGymToolbar();}},()=>{});
  return;
 }
 if(eligible&&owner){if(!owner.toggle?.isConnected)owner.toggle=fsInstallGymToggle(owner.admitted);return;}
 if(!eligible||fsNativeGymRetiring)return;
 try{
  const entry={boundary:null};
  // Same DOM instance during local-to-verified transition. Every paint checks
  // current authority; no session token or protected snapshot is retained here.
  const admitted=()=>fsNativeGymToolbar===entry&&fsGymPlannerAllowed();
  entry.admitted=admitted;
  const platform={window,document},registration=fsCreateTrainingContextRegistration({platform,resolveAnchor:statusBarAnchor,isAdmitted:admitted,readPreference:()=>fsGymSummaryEnabled(),isGymForeground:fsGymPlannerAllowed,readSummary:initial?fsGymMountReader(initial):fsReadNativePlannerSummary,subscribeSummary:fsSubscribeSharedGymSummary});
  entry.boundary=fsCreateBrowserActivationBoundary({platform,...registration,admitted});fsNativeGymToolbar=entry;
  void entry.boundary.start().then(()=>{entry.toggle=fsInstallGymToggle(admitted);}).catch(()=>{});
 }catch{}
}

// Install the same scoped training geometry for the early and normal shell.
// No dependency on the later global typography or a second stylesheet.
function fsGymInstallLocalStyles(doc){
 const id='fs-gym-context-styles';
 if(doc.getElementById(id))return;
 const gymStyle=doc.createElement('style');gymStyle.id=id;
 gymStyle.textContent=`
[data-fs-module="training.gym-context"]{gap:4px!important;padding:8px!important}
[data-fs-module="training.gym-context"]>[data-fs-part=metric]{padding:3px 6px!important;margin:0!important;min-height:0!important}
[data-fs-module="training.gym-context"]>[data-fs-part=stats]{flex:0 0 100%;min-width:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px}
[data-fs-module="training.gym-context"] [data-stat]{margin:0;padding:6px;border:1px solid #51485e;border-radius:5px;background:#24232b;font-size:11px;overflow-wrap:anywhere}
[data-fs-module="training.gym-context"] [data-stat][data-state=unavailable]{color:#a2a0af}
[data-fs-module="training.gym-context"]>[data-fs-part=plan]{flex:0 0 100%;font-weight:700;color:#86efac;margin:0;font-size:12px}
[data-fs-module="training.gym-context"]>[data-fs-part=note]{flex:0 0 100%;margin:0;color:#a2a0af;font-size:10px}
[data-fs-module="training.gym-context"] [hidden]{display:none!important}
[data-fs-module="training.gym-context"] [data-stat]{font-size:12px;line-height:1.4;padding:8px}
[data-fs-module="training.gym-context"] [data-stat][data-recommended=true]{border-color:#86efac;border-inline-start:3px solid #86efac}
[data-fs-module="training.gym-context"] [data-stat]{display:grid;gap:2px;min-width:0}
[data-fs-module="training.gym-context"] [data-stat]>strong{font-size:16px;line-height:1.2;color:#86efac;font-variant-numeric:tabular-nums}
[data-fs-module="training.gym-context"] [data-stat]>small{font-size:10px;line-height:1.3;color:#b5b2c3}
[data-fs-module="training.gym-context"] [data-stat][data-state=unavailable]>strong,[data-fs-module="training.gym-context"] [data-stat][data-state=unknown]>strong{font-size:13px;color:#a2a0af}
@media(max-width:767px){[data-fs-module="training.gym-context"]{width:calc(100vw - 8px)!important;max-width:none!important;margin-inline:calc((100% - 100vw + 8px)/2)!important;box-sizing:border-box}}
[data-fs-module="training.gym-context"]>[data-fs-part=heading]{font-size:13px!important;flex:1 1 calc(100% - 96px)!important;min-width:0;align-self:center}
[data-fs-module="training.gym-context"]>.fs-gym-toggle{flex:0 0 auto;min-height:32px;padding:4px 10px;background:#302942;color:#e1d5ff;border:1px solid #766699;border-radius:6px;font:600 12px/1.25 system-ui;cursor:pointer}
[data-fs-module="training.gym-context"][data-collapsed=true]>:not([data-fs-part=heading]):not(.fs-gym-toggle){display:none!important}
[data-fs-module="training.gym-context"]>[data-fs-part=metric]{flex:1 1 42%;border:0!important;background:transparent!important;padding:1px 0!important;font-size:12px!important}
[data-fs-module="training.gym-context"]>[data-fs-part=details]{flex:0 0 100%;min-width:0;font-size:11px;color:#a2a0af}
[data-fs-module="training.gym-context"]>[data-fs-part=details]>summary{cursor:pointer;padding:5px 0;color:#c7b8f4}
[data-fs-module="training.gym-context"]>[data-fs-part=details]>p{margin:4px 0;line-height:1.4}
[data-fs-module="training.gym-context"]>[data-fs-part=feedback]{flex:0 0 100%;margin:0;padding:6px;color:#86efac;border:1px solid #396955;border-radius:5px;font-size:11px;box-sizing:border-box}
[data-fs-module="training.gym-context"] [data-stat]{padding:5px 7px}
[data-fs-module="training.gym-context"] [data-stat]>small:empty{display:none}
[data-fs-module="training.gym-context"]>[data-fs-part=metric]{min-height:3em!important}
[data-fs-module="training.gym-context"] [data-stat]{min-height:86px;box-sizing:border-box}
[data-fs-module="training.gym-context"]>[data-fs-part=plan]{min-height:1.4em}
[data-fs-module="training.gym-context"] [data-stat]>span{min-height:2.6em}
`;
 doc.head.append(gymStyle);
}
