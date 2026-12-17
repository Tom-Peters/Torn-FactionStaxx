'use strict';
// Pure preparation policy, no DOM, persistence or device effects.
function presentation(input){
 const {now,actor,view,layout,identity,assignment,preferences,limits}=input||{};
 const fresh=(at,age)=>Number.isFinite(now)&&Number.isFinite(at)&&Number.isFinite(age)&&age>0&&at<=now&&now-at<=age;
 const visible=!!view&&!['hidden','locked'].includes(view.state);
 const valid=visible&&Number.isSafeInteger(actor?.id)&&actor.id>0&&actor.authorized===true&&fresh(actor.authorizationAt,limits?.authorizationMs)&&Number.isSafeInteger(view.targetId)&&view.targetId>0;
 const name=valid&&identity?.targetId===view.targetId&&typeof identity.name==='string'?identity.name.trim().slice(0,80):'';
 const fits=Number.isFinite(layout?.availableNamePx)&&Number.isFinite(layout?.measuredNamePx)&&layout.measuredNamePx>0&&layout.availableNamePx>=layout.measuredNamePx;
 const ordered=valid&&assignment?.verified===true&&assignment.actorId===actor.id&&assignment.targetId===view.targetId&&assignment.warId===input.war?.id&&input.war?.active===true&&Number.isSafeInteger(input.war.id)&&input.war.id>0&&fresh(assignment.at,limits?.orderMs)&&Number.isFinite(assignment.expiresAt)&&assignment.expiresAt>now;
 const retal=valid&&view.queueMode==='retaliation'&&view.icon==='hospital';
 const modes=['war','chain','mug','overseas','retaliation','manual'];
 return {visible,showName:!!name&&fits,name:name&&fits?name:null,accessibleName:name||null,icon:retal?'hospital':'swords',tone:retal?'retaliation':view?.mode==='war'?'war':'normal',orderIcon:ordered?'clipboard-list':null,orderLabel:ordered?'Leadership-assigned target':null,ff:valid&&Number.isFinite(view.ff)?view.ff:null,count:visible&&Number.isSafeInteger(view.count)&&view.count>=0?view.count:0,canOpen:valid&&view.canOpen===true,dropdown:visible?{separateControl:true,label:'Attack modes and settings',modes:modes.map(id=>({id,preferred:id===preferences?.preferredMode,active:id===view.mode}))}:null};
}
function skipDurationMs(value){
 return Number.isSafeInteger(value)&&value>=1&&value<=1440?value*60000:null;
}
function retaliationHaptic(input){
 const {now,actor,view,opportunity,preferences,limits,capability,previous}=input||{};
 const none={effect:null,state:previous||null};
 const fresh=(at,age)=>Number.isFinite(now)&&Number.isFinite(at)&&Number.isFinite(age)&&age>0&&at<=now&&now-at<=age;
 if(!Number.isSafeInteger(actor?.id)||actor.id<=0||actor.authorized!==true||!fresh(actor.authorizationAt,limits?.authorizationMs))return {effect:null,state:null};
 const current=previous?.actorId===actor.id&&Array.isArray(previous.seen)?previous.seen.filter(e=>typeof e?.id==='string'&&Number.isFinite(e.until)&&e.until>now):[];
 const empty={effect:null,state:{actorId:actor.id,seen:current.slice(-100)}};
 if(preferences?.enabled!==true||preferences?.showTopBar!==true||!view||!['ready','fighting'].includes(view.state)||view.queueMode!=='retaliation'||view.icon!=='hospital'||!Number.isSafeInteger(view.targetId)||view.targetId<=0)return empty;
 if(opportunity?.verified!==true||opportunity.actorId!==actor.id||opportunity.targetId!==view.targetId||typeof opportunity.id!=='string'||!opportunity.id.trim()||opportunity.id.length>128||!fresh(opportunity.at,limits?.retaliationMs)||!Number.isFinite(opportunity.until)||opportunity.until<=now)return empty;
 if(current.some(e=>e.id===opportunity.id))return empty;
 // Fail closed when the bounded dedup store is full rather than re-alerting.
 if(current.length>=100)return empty;
 const state={actorId:actor.id,seen:[...current,{id:opportunity.id,until:opportunity.until}]};
 // Baseline or unsupported/disabled vibration still records the opportunity.
 // The eventual adapter must persist state before executing the optional effect.
 return {state,effect:preferences.vibrateRetaliation===true&&capability?.vibration===true&&capability?.foreground===true&&input.baseline!==true?{type:'vibrate',pattern:[120,70,120]}:null};
}
module.exports={presentation,skipDurationMs,retaliationHaptic};
