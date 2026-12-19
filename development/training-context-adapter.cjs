'use strict';
// First native contextual adapter candidate. The host and cached data reader
// are supplied by FactionStaxx; never locate or modify Torn training controls.
const ID='training.gym-context';
function createGymContextAdapter({resolveHost,readSummary,subscribeSummary,isAllowed}){
 if([resolveHost,readSummary,subscribeSummary,isAllowed].some(fn=>typeof fn!=='function'))throw Error('Invalid gym context dependencies');
 const allowed=()=>{try{return isAllowed()===true;}catch{return false;}};
 return Object.freeze({id:ID,required:Object.freeze([]),initialize(){},activate(scope){
  if(!allowed())return;
  const host=resolveHost();
  if(!host?.ownerDocument||typeof host.append!=='function')throw Error('Gym context host unavailable');
  const doc=host.ownerDocument,root=doc.createElement('section'),heading=doc.createElement('h2'),gym=doc.createElement('p'),trains=doc.createElement('p');
  root.setAttribute('data-fs-module',ID);root.setAttribute('aria-label','Gym training summary');
  heading.textContent='Gym planner';heading.setAttribute('data-fs-part','heading');
  gym.setAttribute('data-fs-part','metric');trains.setAttribute('data-fs-part','metric');trains.setAttribute('aria-live','polite');trains.setAttribute('aria-atomic','true');
  const setText=(node,value)=>{if(node.textContent!==value)node.textContent=value;};
  const detail=doc.createElement('p'),stats=doc.createElement('div'),note=doc.createElement('p'),advice=doc.createElement('p'),timing=doc.createElement('p'),gyms=doc.createElement('p');
  detail.setAttribute('data-fs-part','plan');stats.setAttribute('data-fs-part','stats');note.setAttribute('data-fs-part','note');
  const tiles=['strength','defense','speed','dexterity'].map(stat=>{const tile=doc.createElement('p');tile.setAttribute('data-stat',stat);stats.append(tile);return [stat,tile];});
  advice.setAttribute('data-fs-part','plan');timing.setAttribute('data-fs-part','note');gyms.setAttribute('data-fs-part','note');root.append(heading,gym,trains,detail,advice,stats,timing,gyms,note);
  const paint=scope.guard(()=>{
   // Recheck authority on every shared-data notification, not only navigation.
   if(!allowed()){root.hidden=true;setText(gym,'');setText(trains,'');setText(detail,'');setText(note,'');setText(advice,'');setText(timing,'');setText(gyms,'');for(const [,tile] of tiles)setText(tile,'');return;}
   let data;try{data=readSummary();}catch{data=null;}
   const cost=data?.energyCost,count=data?.availableTrains;
   const validCost=Number.isSafeInteger(cost)&&cost>0;
   const validCount=validCost&&Number.isSafeInteger(count)&&count>=0;
   const name=typeof data?.gymName==='string'&&data.gymName.trim()?data.gymName.trim().slice(0,80):'Active gym';
   root.hidden=false;
   gym.setAttribute('data-state',validCost?'known':'unavailable');
   trains.setAttribute('data-state',validCount?(count===0?'zero':'ready'):'unavailable');
   setText(gym,validCost?name+' - '+cost+' E per train':'Active gym not verified yet');
   setText(trains,validCount?count+' available '+(count===1?'train':'trains'):'Available trains not yet verified');
   const usable=validCount&&Number.isSafeInteger(data?.trainEnergy)&&data.trainEnergy===count*cost&&Number.isSafeInteger(data?.unusedEnergy)&&data.unusedEnergy>=0&&data.unusedEnergy<cost;
   detail.hidden=!usable;setText(detail,usable?data.trainEnergy+' E trainable now \u00b7 '+data.unusedEnergy+' E remaining':'');
   stats.hidden=!validCost||!Array.isArray(data?.stats);note.hidden=stats.hidden;
   for(const [stat,tile] of tiles){
    const row=data?.stats?.find?.(r=>r.stat===stat),dots=row?.dots,rate=row?.historicalRate,gain=row?.historicalGain,predicted=row?.predictedGain;
    const name=stat[0].toUpperCase()+stat.slice(1);
    const known=typeof dots==='number'&&Number.isFinite(dots)&&dots>=0&&dots<=10;
    const estimated=known&&dots>0&&usable&&Number.isFinite(gain)&&gain>=0&&Number.isFinite(rate)&&rate>0;
    tile.setAttribute('data-state',known&&dots===0?'unavailable':known?'known':'unknown');
    const model=known&&dots>0&&usable&&Number.isFinite(predicted)&&predicted>=0;
    tile.setAttribute('data-recommended',String(data?.recommendation?.stat===stat));
    setText(tile,name+(data?.recommendation?.stat===stat?' \u00b7 Recommended':'')+' \u00b7 '+(!known?'Availability unknown':dots===0?'Not trainable':model?'~+'+predicted.toLocaleString('en-GB')+' \u00b7 '+(data.trainEnergy>0?(predicted/data.trainEnergy).toFixed(2)+' / E':'0 E')+' (base)':estimated?'~+'+Math.round(gain).toLocaleString('en-GB')+' \u00b7 '+rate.toFixed(2)+' / E (historical)':dots+' dots \u00b7 Gain unavailable'));
   }
   const rec=data?.recommendation,goal=data?.goal;
   advice.hidden=!rec&&!goal;
   setText(advice,rec?.stat?'Train '+rec.stat+' \u00b7 '+rec.reason:rec?.reason|| (goal?'Goal: '+goal.stat+' '+goal.target.toLocaleString('en-GB'):''));
   if(goal&&Number.isFinite(goal.current))setText(advice,advice.textContent+' \u00b7 Goal '+Math.min(100,Math.floor(goal.current/goal.target*100))+'%');
   const clock=at=>new Date(at).toISOString().slice(11,16)+' TCT',lines=[];
   if(Number.isFinite(data?.drugReadyAt))lines.push('Drug cooldown: '+(data.drugReadyAt<=Date.now()?'elapsed \u2014 confirm in Torn':clock(data.drugReadyAt)));
   if(data?.refill)lines.push('Daily energy refill: '+data.refill+' in objectives');
   if(Number.isFinite(data?.happyResetAt))lines.push('Boosted happiness may reset at '+clock(data.happyResetAt));
   if(data?.trainEnergy>0)lines.unshift('Review training before using energy items or refills');
   timing.hidden=!lines.length;setText(timing,lines.join(' \u00b7 '));
   const gymLines=[];if(Number.isSafeInteger(data?.unlocked)&&Number.isSafeInteger(data?.listed))gymLines.push(data.unlocked+'/'+data.listed+' listed gyms available');
   if(data?.bestGyms?.length)gymLines.push('Available alternatives: '+data.bestGyms.map(g=>g.name+' ('+g.dots+' dots)').join(', '));
   if(data?.unavailableGyms?.length)gymLines.push('Currently unavailable: '+data.unavailableGyms.join(', '));
   gyms.hidden=!gymLines.length;setText(gyms,gymLines.join(' \u00b7 '));
   setText(note,stats.hidden?'':'Base predictions exclude unverified gym perks and use recent happiness and battle stats. Historical estimates use captured gains; results vary.');
  });
  scope.own(()=>root.remove());
  const header=host.querySelector?.(':scope > #factionstaxx-status-host');
  if(header?.parentElement===host&&typeof header.after==='function')header.after(root);else host.append(root);
  let unsubscribe=null;scope.own(()=>{if(unsubscribe)unsubscribe();});
  unsubscribe=subscribeSummary(paint);
  if(typeof unsubscribe!=='function'){unsubscribe=null;throw Error('Gym summary subscription unavailable');}
  paint();
 }});
}
function gymContextMountRule({permitted,available,enabled}){
 return Object.freeze({id:ID,contexts:Object.freeze(['gym']),requires:Object.freeze([]),permitted:permitted===true,available:available===true,enabled:enabled===true});
}
module.exports={createGymContextAdapter,gymContextMountRule};
