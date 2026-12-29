'use strict';
const {phaseWindow}=require('./discovery.cjs');
// Isolated candidate, no DOM, navigation, storage or network.
function topBarModel(input,buildPlan){
 const modes=['war','chain','mug','overseas','retaliation','manual'];
 const {now,actor,preferences,war,limits,fight,targets,skips=[]}=input||{};
 const preferred=preferences?.preferredMode;
 const fresh=(at,age)=>Number.isFinite(now)&&Number.isFinite(at)&&Number.isFinite(age)&&age>0&&at<=now&&now-at<=age;
 const make=(state,extra={})=>({state,mode:null,preferredMode:preferred||null,count:0,ff:null,targetId:null,canOpen:false,icon:'swords',...extra});
 if(!actor||!Number.isSafeInteger(actor.id)||actor.id<=0||actor.authorized!==true||!fresh(actor.authorizationAt,limits?.authorizationMs))return make('locked');
 if(preferences?.enabled!==true||preferences?.showTopBar!==true)return make('hidden');
 if(!modes.includes(preferred)||!fresh(war?.at,phaseWindow(war,preferred,limits,now))||typeof war.active!=='boolean')return make('checking',['stale','waiting','preparing','stacking'].includes(input.phaseHint)?{phaseHint:input.phaseHint}:{});
 // The war queue is unavailable before kickoff. Keep all action gates
 // intact, including the user's independently selected non-war modes.
 if(!war.active&&preferred==='war'&&['preparing','stacking'].includes(input.phaseHint))
  return make('checking',{phaseHint:input.phaseHint});
 const mode=war.active?'war':preferred;
 if(war.active&&war.order!=='attack')return make('hold',{mode});
 // War hold cannot be bypassed by a priority retaliation.
 const isSkipped=(t,m)=>Array.isArray(skips)&&skips.some(s=>s?.actorId===actor.id&&s.mode===m&&s.targetId===t?.id&&Number.isFinite(s.until)&&s.until>now);
 const plan=m=>buildPlan({now,actor,preferences,war,limits,mode:m,targets:Array.isArray(targets?.[m])?targets[m].filter(t=>!isSkipped(t,m)):undefined});
 const normal=plan(mode);
 const retal=mode==='retaliation'?normal:plan('retaliation');
 const separate=input.separateRetaliation===true&&mode!=='retaliation';
 const selected=!separate&&retal.state==='prepared'?retal:normal;
 const first=selected.queue?.[0],priority=selected.mode==='retaliation'&&!!first;
 const fightSafe=fight?.actorId===actor.id&&fresh(fight.at,limits?.fightMs)&&['idle','finished'].includes(fight.state);
 const navigationOnly=input.navigationOnly===true&&!fight&&selected.mode!=='retaliation';
 const outside=!war.active&&['chain','mug'].includes(selected.mode);
 const navigationEnergy=outside||actor.energyKnown===true&&Number.isFinite(actor.energy)&&actor.energy>=25&&fresh(actor.energyAt,limits?.energyMs);
 const view=make(!fightSafe&&!navigationOnly?(fight?.actorId===actor.id&&fight.state==='active'?'fighting':'checking'):first?(navigationOnly&&!outside?'confirm':'ready'):selected.state,{mode,queueMode:selected.mode,count:selected.queue?.length||0,ff:first?.ff??null,targetId:first?.id??null,icon:priority?'hospital':'swords',finishHint:priority?'Hospitalise manually':null,canOpen:!!first&&(fightSafe||navigationOnly&&navigationEnergy),...(navigationOnly&&first?{navigationOnly:true}:{}),canSkip:!!first,reason:navigationOnly&&first?(outside?'Start the fight manually':'Combat unverified; confirm opening attack page'):selected.reason||null});
 // An empty outside queue must not discard a verified upcoming match.
 // Carry the label only. Keep mode, actions, targets and retaliation gates.
 if(!war.active&&!first&&['preparing','stacking'].includes(input.phaseHint))view.phaseHint=input.phaseHint;
 if(separate){
  const r=retal?.state==='prepared'&&retal.mode==='retaliation'?retal.queue?.[0]:null;
  const energySafe=actor.energyKnown===true&&Number.isFinite(actor.energy)&&actor.energy>=25&&fresh(actor.energyAt,limits?.energyMs);
  view.retaliation=r&&Number.isSafeInteger(r.id)&&r.id>0&&Number.isFinite(r.ff)&&fightSafe&&energySafe?{state:'ready',targetId:r.id,queueMode:'retaliation',ff:r.ff,count:retal.queue.length,canOpen:true,canSkip:false,icon:'hospital'}:null;
 }
 return view;
}
function skipRecommendation(input,view,durationMs){
 const {now,actor,skips=[]}=input||{};
 if(!view?.canSkip||!Number.isSafeInteger(view.targetId)||view.targetId<=0||!Number.isSafeInteger(actor?.id)||actor.id<=0||!Number.isFinite(now)||!Number.isFinite(durationMs)||durationMs<=0||durationMs>86400000||!Number.isFinite(now+durationMs))return Array.isArray(skips)?skips.slice():[];
 const existing=(Array.isArray(skips)?skips:[]).filter(s=>s?.actorId===actor.id&&Number.isFinite(s.until)&&s.until>now&&!(s.mode===view.queueMode&&s.targetId===view.targetId));
 return [...existing.slice(-49),{actorId:actor.id,mode:view.queueMode,targetId:view.targetId,until:now+durationMs}];
}
module.exports={topBarModel,skipRecommendation};
