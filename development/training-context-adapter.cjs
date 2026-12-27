'use strict';
// First native contextual adapter candidate. The host and cached data reader
// are supplied by FactionStaxx; never locate or modify Torn training controls.
const ID='training.gym-context';
// The prediction model returns whole gains. Avoid initialising browser
// locale data on the first mobile frame just to group decimal digits.
function formatGain(value){
 if(!Number.isSafeInteger(value))return value.toLocaleString('en-GB');
 const digits=String(value);
 return digits.length<=3?digits:digits.replace(/\B(?=(\d{3})+(?!\d))/g,',');
}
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
  const tiles=['strength','defense','speed','dexterity'].map(stat=>{const tile=doc.createElement('div'),label=doc.createElement('span'),value=doc.createElement('strong'),sub=doc.createElement('small');tile.setAttribute('data-stat',stat);tile.append(label,value,sub);stats.append(tile);return [stat,tile,label,value,sub];});
  advice.setAttribute('data-fs-part','plan');timing.setAttribute('data-fs-part','note');gyms.setAttribute('data-fs-part','note');const forecasts=doc.createElement('p'),requirements=doc.createElement('p');forecasts.setAttribute('data-fs-part','note');requirements.setAttribute('data-fs-part','note');const feedback=doc.createElement('p'),details=doc.createElement('details'),summary=doc.createElement('summary');
  feedback.setAttribute('data-fs-part','feedback');feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite');feedback.hidden=true;
  details.setAttribute('data-fs-part','details');summary.textContent='Timing, gyms and calculations';details.append(summary,advice,timing,gyms,forecasts,requirements,note);
  root.append(heading,gym,trains,detail,stats,feedback,details);
  const paint=scope.guard(()=>{
   // Recheck authority on every shared-data notification, not only navigation.
   if(!allowed()){root.hidden=true;feedback.hidden=true;setText(feedback,'');setText(gym,'');setText(trains,'');setText(detail,'');setText(note,'');setText(advice,'');setText(timing,'');setText(gyms,'');setText(forecasts,'');setText(requirements,'');for(const [,,label,value,sub] of tiles){setText(label,'');setText(value,'');setText(sub,'');}return;}
   let data;try{data=readSummary();}catch{data=null;}
   const cost=data?.energyCost,count=data?.availableTrains;
   const validCost=Number.isSafeInteger(cost)&&cost>0;
   const validCount=validCost&&Number.isSafeInteger(count)&&count>=0;
   const name=typeof data?.gymName==='string'&&data.gymName.trim()?data.gymName.trim().slice(0,80):'Active gym';
   root.hidden=false;
   setText(heading,data?.localOnly?'Gym planner · Local estimates':'Gym planner');
   gym.setAttribute('data-state',validCost?'known':'unavailable');
   trains.setAttribute('data-state',validCount?(count===0?'zero':'ready'):'unavailable');
   setText(gym,validCost?name+' - '+cost+' E per train'+(data?.gymReference?' (reference)':''):'Active gym not verified yet');
   setText(trains,validCount?count+' available '+(count===1?'train':'trains'):'Available trains not yet verified');
   const usable=validCount&&Number.isSafeInteger(data?.trainEnergy)&&data.trainEnergy===count*cost&&Number.isSafeInteger(data?.unusedEnergy)&&data.unusedEnergy>=0&&data.unusedEnergy<cost;
   detail.hidden=false;setText(detail,usable?data.trainEnergy+' E trainable now \u00b7 '+data.unusedEnergy+' E remaining':'Trainable energy pending');
   stats.hidden=false;note.hidden=!validCost||!Array.isArray(data?.stats);
   for(const [stat,tile,label,value,sub] of tiles){
    const row=data?.stats?.find?.(r=>r.stat===stat),dots=row?.dots,rate=row?.historicalRate,gain=row?.historicalGain,predicted=row?.predictedGain;
    const name=stat[0].toUpperCase()+stat.slice(1);
    const known=typeof dots==='number'&&Number.isFinite(dots)&&dots>=0&&dots<=10;
    const estimated=known&&dots>0&&usable&&Number.isFinite(gain)&&gain>=0&&Number.isFinite(rate)&&rate>0;
    tile.setAttribute('data-state',known&&dots===0?'unavailable':known?'known':'unknown');
    const model=known&&dots>0&&usable&&Number.isFinite(predicted)&&predicted>=0;
    tile.setAttribute('data-recommended',String(data?.recommendation?.stat===stat));
    setText(label,name+(data?.recommendation?.stat===stat?' \u00b7 Recommended':''));
    setText(value,!known?'Checking':dots===0?'Not trainable':model?'~+'+formatGain(predicted):estimated?'~+'+formatGain(Math.round(gain)):'Awaiting data');
    setText(sub,!known?'Gym ratings pending':dots===0?'Unavailable in this gym':model?(Number.isFinite(row.predictedRate)?row.predictedRate.toFixed(2)+' / E':'')+(row.learnedFactor!==1&&Number.isFinite(row.learnedFactor)?' (adjusted)':data.perksVerified?'':' (base)'):estimated?rate.toFixed(2)+' / E (historical)':dots+' dots');

   }
   const result=data?.feedback;
   feedback.hidden=!(Number.isFinite(result?.actual)&&Number.isFinite(result?.predicted)&&result.predicted>0);
   if(!feedback.hidden){
    const pct=(result.actual/result.predicted-1)*100,fmt=n=>n.toLocaleString('en-GB',{maximumFractionDigits:2});
    setText(feedback,'Last train: +'+fmt(result.actual)+' '+result.stat+' vs ~'+fmt(result.predicted)+' predicted ('+(pct>=0?'+':'')+pct.toFixed(1)+'%). '+(result.learned?'Prediction updated.':'Not used to adjust.'));
   }else setText(feedback,'');
   const rec=data?.recommendation,goal=data?.goal;
   advice.hidden=!rec&&!goal;
   let adviceText=rec?.stat?'Train '+rec.stat+' \u00b7 '+rec.reason:rec?.reason|| (goal?'Goal: '+goal.stat+' '+goal.target.toLocaleString('en-GB'):'');
   if(goal&&Number.isFinite(goal.current))adviceText+=' \u00b7 Goal '+Math.min(100,Math.floor(goal.current/goal.target*100))+'%';
   setText(advice,adviceText);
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
   const projection=data?.forecast||[];forecasts.hidden=!projection.length;setText(forecasts,projection.length?'Natural training (ideal, no drugs/refills): '+projection.map(f=>f.hours===24?'24h ~+'+f.gain.toLocaleString('en-GB'):'7d ~+'+f.gain.toLocaleString('en-GB')).join(' / '):'');
   const nearby=(data?.requirements||[]).filter(r=>r.gap>0).sort((a,b)=>a.gap-b.gap).slice(0,2);requirements.hidden=!nearby.length;setText(requirements,nearby.length?'Specialist stat ratios (not unlock confirmation): '+nearby.map(r=>r.name+' needs ~'+r.gap.toLocaleString('en-GB')+' '+r.focus).join('; '):'');
   setText(note,stats.hidden?'':'TrainingStaxx V2 mean estimate; random gains and happiness loss vary. '+(data?.perksVerified?'Recognised personal gym perks included.':'Waiting for verified gym perks; base estimate only.')+(data?.statsRefreshing?' Battle stats refreshing.':'')+' Historical estimates use captured gains.');
  });
  scope.own(()=>root.remove());
  let unsubscribe=null;scope.own(()=>{if(unsubscribe)unsubscribe();});
  unsubscribe=subscribeSummary(paint);
  if(typeof unsubscribe!=='function'){unsubscribe=null;throw Error('Gym summary subscription unavailable');}
  // Build the complete card while detached, before a host layout can be forced.
  paint();
  const header=host.querySelector?.(':scope > #factionstaxx-status-host');
  if(header?.parentElement===host&&typeof header.after==='function')header.after(root);else if(typeof host.prepend==='function')host.prepend(root);else host.append(root);
 }});
}
function gymContextMountRule({permitted,available,enabled}){
 return Object.freeze({id:ID,contexts:Object.freeze(['gym']),requires:Object.freeze([]),permitted:permitted===true,available:available===true,enabled:enabled===true});
}
module.exports={createGymContextAdapter,gymContextMountRule};
