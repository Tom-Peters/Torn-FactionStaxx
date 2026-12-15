'use strict';
// First contextual module registration. Authority, host and shared cache are
// supplied by FactionStaxx; this registration cannot grant access or fetch data.
const {createGymContextAdapter,gymContextMountRule}=require('./training-context-adapter.cjs');
function createTrainingContextRegistration({isAdmitted,readPreference,isGymForeground,resolveHost,readSummary,subscribeSummary}){
 if([isAdmitted,readPreference,isGymForeground,resolveHost,readSummary,subscribeSummary].some(fn=>typeof fn!=='function'))throw Error('Invalid training registration dependencies');
 function eligibility(){
  let permitted=false,enabled=false,available=false;
  try{
   permitted=isAdmitted()===true;
   if(permitted)enabled=readPreference()===true;
   if(permitted&&enabled&&isGymForeground()===true){
    const host=resolveHost();
    available=!!host?.ownerDocument&&typeof host.append==='function';
   }
  }catch{available=false;}
  return {permitted,enabled,available};
 }
 const adapter=createGymContextAdapter({
  resolveHost,readSummary,subscribeSummary,
  isAllowed:()=>{const s=eligibility();return s.permitted&&s.enabled&&s.available;}
 });
 const adapters=Object.freeze([adapter]);
 function readPlan(){
  return Object.freeze({mounts:Object.freeze([gymContextMountRule(eligibility())]),services:Object.freeze([])});
 }
 return Object.freeze({adapters,readPlan});
}
module.exports={createTrainingContextRegistration};
