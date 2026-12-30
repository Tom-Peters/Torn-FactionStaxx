'use strict';
// Independent v0.8 candidate; inspired by erebos_styx. No runtime integration.
const {outsideTargetEligibility}=require('./discovery.cjs');
function buildAttackPlan(input) {
  const modes=['war','chain','mug','overseas','retaliation','manual'];
  const {now,actor,mode,preferences,targets,war,limits}=input||{};
  const rejected=[],queue=[],wins=new Set();
  const finish=(state,reason)=>({state,reason,mode,queue:[],rejected});
  const positiveId=v=>Number.isSafeInteger(v)&&v>0;
  const fresh=(at,age)=>Number.isFinite(at)&&Number.isFinite(age)&&age>0&&at<=now&&now-at<=age;
  if(!Number.isFinite(now)||!actor||!positiveId(actor.id)||actor.authorized!==true||!fresh(actor.authorizationAt,limits?.authorizationMs))return finish('locked','Membership or permission unconfirmed');
  if(!modes.includes(mode)||!preferences||preferences.enabled!==true)return finish('disabled','Assistant not enabled');
  const p=preferences.modes?.[mode];
  if(!p||!Number.isFinite(p.minFF)||!Number.isFinite(p.maxFF)||p.minFF<1||p.maxFF>3||p.minFF>p.maxFF||!Number.isSafeInteger(p.queueSize)||p.queueSize<1||p.queueSize>(['chain','mug'].includes(mode)?50:5))return finish('unavailable','Mode preferences invalid');
  if(!fresh(actor.locationAt,limits?.locationMs)||typeof actor.location!=='string'||!actor.location||actor.travelling!==false)return finish('unavailable','Current location unconfirmed');
  if(mode==='war'&&(!war||war.active!==true||war.order!=='attack'||!fresh(war.at,limits?.orderMs)))return finish('hold','War attack order not confirmed');
  if(!Array.isArray(targets))return finish('unavailable','Target evidence unavailable');
  const counts=new Map();
  for(const t of targets)if(positiveId(t?.id))counts.set(t.id,(counts.get(t.id)||0)+1);
  for(const t of targets){
    const id=t?.id;
    const deny=reason=>rejected.push({id:positiveId(id)?id:null,reason});
    if(!positiveId(id)||id===actor.id||counts.get(id)!==1){deny('Invalid, self or duplicate target');continue;}
    if(t.relationship!=='opponent'||!fresh(t.relationshipAt,limits?.relationshipMs)){deny('Opponent relationship unconfirmed');continue;}
    const outsideReason=outsideTargetEligibility({mode,target:t,now,limits,preferences});
    if(outsideReason){deny(outsideReason);continue;}
    if(t.location!==actor.location||!fresh(t.statusAt,limits?.statusMs)||t.status!=='ready'){deny('Not confirmed available in current location');continue;}
    if(mode==='war'&&(t.warEligible!==true||t.warId!==war.id||!positiveId(war.id))){deny('Not in eligible war queue');continue;}
    if(mode==='retaliation'&&(!Number.isFinite(t.retaliationUntil)||t.retaliationUntil<=now)){deny('Retaliation opportunity expired or unconfirmed');continue;}
    if(mode==='overseas'&&actor.location==='Torn'){deny('Not overseas');continue;}
    if(t.reservation?.blocked!==false||!fresh(t.reservation.at,limits?.reservationMs)){deny('Reservation unavailable or blocked');continue;}
    if(t.ff?.actorId!==actor.id||!fresh(t.ff.at,limits?.ffMs)||!Number.isFinite(t.ff.value)||t.ff.value<p.minFF||t.ff.value>p.maxFF){deny('Personal FF outside range or unconfirmed');continue;}
    if(t.excluded!==false){deny('Excluded or exclusion status unknown');continue;}
    const h=t.history;
    const verified=h?.actorId===actor.id&&h?.targetId===id&&h.verified===true&&fresh(h.at,limits?.historyMs);
    const priorWin=verified&&h.lastResult==='win',priorLoss=verified&&h.lastResult==='loss';
    if(priorLoss&&p.allowRecentLoss!==true){deny('Verified recent loss');continue;}
    if(t.difficulty!=='standard'&&t.difficulty!=='hard'){deny('Difficulty unconfirmed');continue;}
    if(t.difficulty==='hard'&&p.allowHard!==true&&!priorWin){deny('Hard target; no verified prior win');continue;}
    // Input order comes from existing FS scheduling / mode ranking, not a second ranking engine.
    if(priorWin)wins.add(id);
    queue.push({id,ff:t.ff.value,warning:priorLoss?'Previous loss':t.difficulty==='hard'?(priorWin?'Hard target; previous win is not a guarantee':'Hard target; opt-in') : null});
  }
  // Preserve provider order within each group; never change war or retaliation ranking.
  if(['chain','mug'].includes(mode)&&preferences.outsideTargets?.preferWins!==false)queue.sort((a,b)=>Number(wins.has(b.id))-Number(wins.has(a.id)));
  return {state:queue.length?'prepared':'empty',reason:queue.length?null:'No confirmed eligible targets',mode,queue:queue.slice(0,p.queueSize),rejected};
}
module.exports={buildAttackPlan};
