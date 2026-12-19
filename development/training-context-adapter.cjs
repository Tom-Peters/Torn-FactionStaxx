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
  const detail=doc.createElement('p'),stats=doc.createElement('div'),note=doc.createElement('p');
  detail.setAttribute('data-fs-part','plan');stats.setAttribute('data-fs-part','stats');note.setAttribute('data-fs-part','note');
  const tiles=['strength','defense','speed','dexterity'].map(stat=>{const tile=doc.createElement('p');tile.setAttribute('data-stat',stat);stats.append(tile);return [stat,tile];});
  root.append(heading,gym,trains,detail,stats,note);
  const paint=scope.guard(()=>{
   // Recheck authority on every shared-data notification, not only navigation.
   if(!allowed()){root.hidden=true;setText(gym,'');setText(trains,'');setText(detail,'');setText(note,'');for(const [,tile] of tiles)setText(tile,'');return;}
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
   detail.hidden=!usable;setText(detail,usable?data.trainEnergy+' E trainable now · '+data.unusedEnergy+' E remaining':'');
   stats.hidden=!validCost||!Array.isArray(data?.stats);note.hidden=stats.hidden;
   for(const [stat,tile] of tiles){
    const row=data?.stats?.find?.(r=>r.stat===stat),dots=row?.dots,rate=row?.historicalRate,gain=row?.historicalGain;
    const name=stat[0].toUpperCase()+stat.slice(1);
    const known=typeof dots==='number'&&Number.isFinite(dots)&&dots>=0&&dots<=10;
    const estimated=known&&dots>0&&usable&&Number.isFinite(gain)&&gain>=0&&Number.isFinite(rate)&&rate>0;
    tile.setAttribute('data-state',known&&dots===0?'unavailable':known?'known':'unknown');
    setText(tile,name+' · '+(!known?'Availability unknown':dots===0?'Not trainable':dots+' dots'+(estimated?' · ~+'+Math.round(gain).toLocaleString('en-GB')+' historical estimate':'')));
   }
   setText(note,stats.hidden?'':'Estimates use your latest captured gain per E, when available. Gym, stats, perks and happiness can change results.');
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
