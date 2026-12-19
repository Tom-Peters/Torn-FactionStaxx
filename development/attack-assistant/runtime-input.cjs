'use strict';
// Compose existing source projections into the shell's native input contract.
// No native producer registration, requests, timers or DOM access.
const {projectNativeObservations}=require('./native-observations.cjs');
const {projectOpponentSources}=require('./opponent-sources.cjs');
const {projectCombatSources}=require('./combat-sources.cjs');
const {projectOutsideFeeds}=require('./discovery.cjs');
function projectRuntimeInput(input,helpers){
 const {now,actorId,epoch,pageToken,identity,verified,session,scope,limits,sources={},opponentEvidence={},combatEvidence={},outsideEvidence,skips,sourceScope}=input||{};
 // Source scope must be explicitly established by the admitted caller.
 // Do not take actor, war or page identity from individual provider records.
 if(!sourceScope||sourceScope.actorId!==actorId||sourceScope.epoch!==epoch||sourceScope.pageToken!==pageToken||!Number.isSafeInteger(sourceScope.factionId)||sourceScope.factionId<=0)return null;
 const s={actorId,epoch,pageToken,factionId:sourceScope.factionId,warId:verified?.war?.mode==='war'?verified.war.warId:null,opponentId:verified?.war?.mode==='war'?verified.war.opponentId:null,ffGeneration:sourceScope.ffGeneration};
 const opponent=projectOpponentSources({...opponentEvidence,scope:s,now,limits});
 const combat=projectCombatSources({...combatEvidence,scope:s,now,limits});
 // Explicit whitelist: raw FF, reservations, opponents and combat from
 // unrelated input fields cannot bypass their dedicated source projections.
 const out=projectNativeObservations({now,actorId,epoch,pageToken,identity,verified,session,scope,limits,skips,sources:{ownLocation:sources.ownLocation,energy:sources.energy,chain:sources.chain,friendly:sources.friendly,history:sources.history,advice:sources.advice,decision:sources.decision,enemies:opponent.enemies,reservations:opponent.reservations,ff:opponent.ff,combat:combat.combat}},helpers);
 if(!out)return null;
 if(input.navigationOnly===true&&!out.combat)out.navigationOnly=true;
 if(combat.retaliation)out.retaliation=combat.retaliation;
 if(input.coreOutside===true)out.coreOutside=true;
 out.outsideFeeds=projectOutsideFeeds({scope:s,now,limits,profiles:outsideEvidence?.profiles,policy:outsideEvidence?.policy});
 out.diagnostics=[...new Set([...out.diagnostics,...opponent.diagnostics,...combat.diagnostics])];
 return out;
}
module.exports={projectRuntimeInput};
