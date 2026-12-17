'use strict';
// Candidate only: production sources remain byte-identical and fail closed.
// Never import this transformer from an installed userscript.
function prepareServerAdmittedTraining(source){
 const replace=(before,after)=>{
  if(source.split(before).length!==2)throw Error('Unexpected pilot source boundary');
  source=source.replace(before,after);
 };
 replace('function fsModulePilotTransportEnabled(){return false;}','function fsModulePilotTransportEnabled(){return true;}');
 replace(' const id=fsModulePilotEligiblePlayer();\n return id!==null&&fsModulePilotTransportOwner?.lifecycle.approvedPlayer()===id?id:null;',
 ' // The coordinated owner is the sole fresh server authority. Never consult cached grants or the legacy gate.\n return fsModulePilotTransportOwner?.lifecycle.approvedPlayer()??null;');
 replace('try{handle.owner.lifecycle.completeDispatch(handle.ticket,data);}catch{fsModulePilotTransportTransition();}',
 'try{handle.owner.lifecycle.completeDispatch(handle.ticket,data);fsSyncCoordinatedPilotSettings();}catch{fsModulePilotTransportTransition();}');
 replace('try{handle.owner.lifecycle.failDispatch(handle.ticket);}catch{fsModulePilotTransportTransition();}',
 'try{handle.owner.lifecycle.failDispatch(handle.ticket);fsSyncCoordinatedPilotSettings();}catch{fsModulePilotTransportTransition();}');
 replace('setTimer:(fn,delay)=>setTimeout(fn,delay),clearTimer:handle=>clearTimeout(handle),',
 'setTimer:(fn,delay)=>setTimeout(()=>{try{fn();if(fsModulePilotCoordinatedView)fsSyncCoordinatedPilotSettings();}catch{fsModulePilotTransportTransition();}},delay),clearTimer:handle=>clearTimeout(handle),');
 if(!source.includes('function fsModulePilotApprovedPlayer(){return null;}'))throw Error('Legacy pilot must remain disabled');
 return source;
}
module.exports={prepareServerAdmittedTraining};
