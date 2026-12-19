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
  heading.textContent='Training summary';heading.setAttribute('data-fs-part','heading');
  gym.setAttribute('data-fs-part','metric');trains.setAttribute('data-fs-part','metric');trains.setAttribute('aria-live','polite');trains.setAttribute('aria-atomic','true');
  const setText=(node,value)=>{if(node.textContent!==value)node.textContent=value;};
  root.append(heading,gym,trains);
  const paint=scope.guard(()=>{
   // Recheck authority on every shared-data notification, not only navigation.
   if(!allowed()){root.hidden=true;setText(gym,'');setText(trains,'');return;}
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
